const AuthService = require('../services/auth.service');
const { getClientInfo } = require('../middlewares/auth.middleware');

const AuthController = {
    // POST /api/auth/login
    async login(req, res) {
        try {
            const { email, password } = req.body;
            const { ip, userAgent } = getClientInfo(req);

            if (!email || !password) {
                return res.status(400).json({ error: 'Email e senha são obrigatórios' });
            }

            const result = await AuthService.login(email, password, ip, userAgent);
            
            if (!result.success) {
                return res.status(401).json({ error: result.message });
            }

            res.json(result);
        } catch (error) {
            console.error('Erro no login:', error);
            res.status(500).json({ error: 'Erro interno do servidor' });
        }
    },

    // POST /api/auth/verify-2fa
    async verify2FA(req, res) {
        try {
            const { tempToken, code } = req.body;
            const { ip, userAgent } = getClientInfo(req);

            if (!tempToken || !code) {
                return res.status(400).json({ error: 'Token e código são obrigatórios' });
            }

            const result = await AuthService.verify2FA(tempToken, code, ip, userAgent);
            
            if (!result.success) {
                return res.status(401).json({ error: result.message });
            }

            res.json(result);
        } catch (error) {
            console.error('Erro na verificação 2FA:', error);
            res.status(500).json({ error: 'Erro interno do servidor' });
        }
    },

    // GET /api/auth/setup-2fa
    async setup2FA(req, res) {
        try {
            const result = await AuthService.setup2FA(req.user.id);
            res.json(result);
        } catch (error) {
            console.error('Erro ao configurar 2FA:', error);
            res.status(500).json({ error: 'Erro interno do servidor' });
        }
    },

    // POST /api/auth/activate-2fa
    async activate2FA(req, res) {
        try {
            const { code } = req.body;

            if (!code) {
                return res.status(400).json({ error: 'Código é obrigatório' });
            }

            const result = await AuthService.activate2FA(req.user.id, code);
            
            if (!result.success) {
                return res.status(400).json({ error: result.message });
            }

            res.json(result);
        } catch (error) {
            console.error('Erro ao ativar 2FA:', error);
            res.status(500).json({ error: 'Erro interno do servidor' });
        }
    },

    // GET /api/auth/me
    async me(req, res) {
        res.json({ user: req.user });
    },

    // POST /api/auth/logout
    async logout(req, res) {
        // O logout é feito no frontend removendo o token
        // Aqui apenas registramos o log
        const AuditService = require('../services/audit.service');
        const { ip, userAgent } = getClientInfo(req);
        
        await AuditService.log('LOGOUT', req.user.id, null, {}, ip, userAgent);
        
        res.json({ message: 'Logout realizado com sucesso' });
    }
};

module.exports = AuthController;