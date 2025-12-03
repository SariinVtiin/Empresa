const jwt = require('jsonwebtoken');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const UserModel = require('../models/user.model');
const AuditService = require('./audit.service');
const TelegramService = require('./telegram.service');

// Armazenar secrets temporários (em produção, usar Redis)
const tempSecrets = new Map();

const AuthService = {
    generateToken(user) {
        return jwt.sign(
            { 
                id: user.id, 
                email: user.email, 
                type: user.type 
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '10m' }
        );
    },

    verifyToken(token) {
        return jwt.verify(token, process.env.JWT_SECRET);
    },

    async login(email, password, ip, userAgent) {
        const user = await UserModel.findByEmail(email);
        
        if (!user) {
            return { success: false, message: 'Credenciais inválidas' };
        }

        if (user.locked_until && new Date(user.locked_until) > new Date()) {
            const minutesLeft = Math.ceil((new Date(user.locked_until) - new Date()) / 60000);
            return { 
                success: false, 
                message: `Conta bloqueada. Tente novamente em ${minutesLeft} minutos.` 
            };
        }

        if (!user.is_active) {
            return { success: false, message: 'Conta desativada. Contate o administrador.' };
        }

        const validPassword = await UserModel.verifyPassword(password, user.password_hash);
        
        if (!validPassword) {
            const attempts = user.failed_login_attempts + 1;
            const maxAttempts = parseInt(process.env.MAX_LOGIN_ATTEMPTS) || 4;
            
            if (attempts >= maxAttempts) {
                const lockoutTime = parseInt(process.env.LOGIN_LOCKOUT_TIME) || 15;
                const lockedUntil = new Date(Date.now() + lockoutTime * 60000);
                await UserModel.updateFailedAttempts(user.id, attempts, lockedUntil);
                
                await AuditService.log('ACCOUNT_LOCKED', user.id, null, { attempts }, ip, userAgent);
                
                // Notificar via Telegram
                TelegramService.notifyAccountLocked(email, ip);
                
                return { 
                    success: false, 
                    message: `Conta bloqueada por ${lockoutTime} minutos após ${maxAttempts} tentativas.` 
                };
            }
            
            await UserModel.updateFailedAttempts(user.id, attempts);
            
            await AuditService.log('LOGIN_FAILED', user.id, null, { attempts }, ip, userAgent);
            
            return { 
                success: false, 
                message: `Credenciais inválidas. ${maxAttempts - attempts} tentativa(s) restante(s).` 
            };
        }

        await UserModel.resetFailedAttempts(user.id);

        if (user.totp_enabled) {
            const tempToken = jwt.sign(
                { id: user.id, step: '2fa_pending' },
                process.env.JWT_SECRET,
                { expiresIn: '5m' }
            );
            
            return { 
                success: true, 
                requires2FA: true, 
                tempToken,
                message: 'Digite o código do autenticador' 
            };
        }

        const token = this.generateToken(user);
        
        await AuditService.log('LOGIN_SUCCESS', user.id, null, {}, ip, userAgent);
        
        return { 
            success: true, 
            requires2FA: false,
            needsSetup2FA: !user.totp_secret || !user.totp_enabled,
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                type: user.type
            }
        };
    },

    async verify2FA(tempToken, totpCode, ip, userAgent) {
        try {
            const decoded = jwt.verify(tempToken, process.env.JWT_SECRET);
            
            if (decoded.step !== '2fa_pending') {
                return { success: false, message: 'Token inválido' };
            }

            const user = await UserModel.findByEmail(
                (await UserModel.findById(decoded.id)).email
            );

            const verified = speakeasy.totp.verify({
                secret: user.totp_secret,
                encoding: 'base32',
                token: totpCode,
                window: 1
            });

            if (!verified) {
                await AuditService.log('2FA_FAILED', user.id, null, {}, ip, userAgent);
                return { success: false, message: 'Código inválido' };
            }

            const token = this.generateToken(user);
            
            await AuditService.log('LOGIN_SUCCESS', user.id, null, { with2FA: true }, ip, userAgent);

            return { 
                success: true, 
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    type: user.type
                }
            };
        } catch (error) {
            return { success: false, message: 'Token expirado ou inválido' };
        }
    },

    // Gerar secret e QR Code - NÃO SALVA NO BANCO AINDA
    async setup2FA(userId) {
        const user = await UserModel.findById(userId);
        
        const secret = speakeasy.generateSecret({
            name: `${process.env.APP_NAME || 'Password Manager'}:${user.email}`,
            length: 20
        });

        // Salvar temporariamente na memória (expira em 10 minutos)
        tempSecrets.set(userId, {
            secret: secret.base32,
            expires: Date.now() + 10 * 60 * 1000
        });

        // Limpar secrets expirados
        this.cleanupTempSecrets();

        const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url);

        return {
            secret: secret.base32,
            qrCode: qrCodeUrl
        };
    },

    // Ativar 2FA - AGORA SIM SALVA NO BANCO
    async activate2FA(userId, totpCode) {
        const tempData = tempSecrets.get(userId);
        
        if (!tempData) {
            return { success: false, message: 'Sessão expirada. Gere um novo QR Code.' };
        }

        if (Date.now() > tempData.expires) {
            tempSecrets.delete(userId);
            return { success: false, message: 'QR Code expirado. Gere um novo.' };
        }

        const verified = speakeasy.totp.verify({
            secret: tempData.secret,
            encoding: 'base32',
            token: totpCode,
            window: 1
        });

        if (!verified) {
            return { success: false, message: 'Código inválido. Tente novamente.' };
        }

        // Agora sim, salvar no banco
        await UserModel.saveTotpSecret(userId, tempData.secret);
        await UserModel.enableTotp(userId);
        
        // Remover da memória
        tempSecrets.delete(userId);
        
        await AuditService.log('2FA_ENABLED', userId, null, {});

        return { success: true, message: '2FA ativado com sucesso' };
    },

    // Limpar secrets temporários expirados
    cleanupTempSecrets() {
        const now = Date.now();
        for (const [userId, data] of tempSecrets.entries()) {
            if (now > data.expires) {
                tempSecrets.delete(userId);
            }
        }
    }
};

module.exports = AuthService;