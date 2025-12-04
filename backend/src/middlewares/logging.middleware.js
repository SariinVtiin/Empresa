const logger = require('../config/logger');

// Middleware para logging detalhado de requisições
const requestLogger = (req, res, next) => {
    const startTime = Date.now();
    
    // Log da requisição entrante
    logger.debug('📥 Requisição recebida', {
        method: req.method,
        url: req.originalUrl,
        ip: req.ip || req.connection.remoteAddress,
        userAgent: req.headers['user-agent'],
        headers: filterSensitiveHeaders(req.headers),
        query: req.query,
        params: req.params,
        body: filterSensitiveData(req.body),
        user: req.user ? { id: req.user.id, email: req.user.email } : null
    });
    
    // Interceptar a resposta
    const originalSend = res.send;
    res.send = function(data) {
        res.send = originalSend;
        
        const responseTime = Date.now() - startTime;
        
        // Log da resposta
        const logData = {
            method: req.method,
            url: req.originalUrl,
            statusCode: res.statusCode,
            responseTime: `${responseTime}ms`,
            contentLength: res.get('Content-Length'),
            user: req.user ? { id: req.user.id } : null
        };
        
        // Adicionar corpo da resposta se for erro
        if (res.statusCode >= 400) {
            try {
                logData.response = JSON.parse(data);
            } catch (e) {
                logData.response = data?.toString().substring(0, 200);
            }
        }
        
        // Log de acordo com o status
        if (res.statusCode >= 500) {
            logger.error('📤 Resposta com erro 5xx', logData);
        } else if (res.statusCode >= 400) {
            logger.warn('📤 Resposta com erro 4xx', logData);
        } else if (res.statusCode >= 300) {
            logger.http('📤 Resposta com redirect', logData);
        } else {
            logger.http('📤 Resposta bem-sucedida', logData);
        }
        
        return originalSend.call(this, data);
    };
    
    next();
};

// Middleware para capturar erros
const errorLogger = (err, req, res, next) => {
    logger.error('🔥 Erro capturado pelo middleware', {
        error: {
            message: err.message,
            stack: err.stack,
            code: err.code,
            status: err.status || 500
        },
        request: {
            method: req.method,
            url: req.originalUrl,
            ip: req.ip,
            user: req.user ? { id: req.user.id, email: req.user.email } : null,
            body: filterSensitiveData(req.body),
            query: req.query,
            params: req.params
        }
    });
    
    next(err);
};

// Filtrar dados sensíveis do body
function filterSensitiveData(data) {
    if (!data) return null;
    
    const filtered = { ...data };
    const sensitiveFields = ['password', 'token', 'secret', 'authorization'];
    
    for (const field of sensitiveFields) {
        if (filtered[field]) {
            filtered[field] = '***HIDDEN***';
        }
    }
    
    return filtered;
}

// Filtrar headers sensíveis
function filterSensitiveHeaders(headers) {
    if (!headers) return null;
    
    const filtered = { ...headers };
    const sensitiveHeaders = ['authorization', 'cookie', 'x-api-key'];
    
    for (const header of sensitiveHeaders) {
        if (filtered[header]) {
            filtered[header] = '***HIDDEN***';
        }
    }
    
    return filtered;
}

module.exports = {
    requestLogger,
    errorLogger
};
