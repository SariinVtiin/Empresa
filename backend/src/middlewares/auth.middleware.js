const AuthService = require('../services/auth.service');
const UserModel = require('../models/user.model');

// Verificar se está autenticado
const authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'Token não fornecido' });
        }

        const token = authHeader.split(' ')[1];
        const decoded = AuthService.verifyToken(token);
        
        const user = await UserModel.findById(decoded.id);
        
        if (!user || !user.is_active) {
            return res.status(401).json({ error: 'Usuário não encontrado ou inativo' });
        }

        req.user = user;
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ error: 'Sessão expirada', code: 'TOKEN_EXPIRED' });
        }
        return res.status(401).json({ error: 'Token inválido' });
    }
};

// Verificar se é admin
const isAdmin = (req, res, next) => {
    if (req.user.type !== 'admin') {
        return res.status(403).json({ error: 'Acesso negado. Apenas administradores.' });
    }
    next();
};

// Obter IP e User Agent
const getClientInfo = (req) => {
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];
    return { ip, userAgent };
};

module.exports = { authenticate, isAdmin, getClientInfo };