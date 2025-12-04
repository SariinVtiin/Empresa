const winston = require('winston');
const path = require('path');

// Definir níveis de log personalizados com cores
const levels = {
    error: 0,
    warn: 1,
    info: 2,
    http: 3,
    debug: 4,
};

const colors = {
    error: 'red',
    warn: 'yellow',
    info: 'green',
    http: 'magenta',
    debug: 'blue',
};

winston.addColors(colors);

// Formato para console (colorido e legível)
const consoleFormat = winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.colorize({ all: true }),
    winston.format.printf((info) => {
        const { timestamp, level, message, ...meta } = info;
        let msg = `${timestamp} [${level}]: ${message}`;
        
        // Adicionar metadados se existirem
        if (Object.keys(meta).length > 0) {
            msg += `\n${JSON.stringify(meta, null, 2)}`;
        }
        
        return msg;
    })
);

// Formato para arquivo (JSON estruturado)
const fileFormat = winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.json()
);

// Criar diretório de logs se não existir
const logsDir = path.join(__dirname, '../../logs');
const fs = require('fs');
if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
}

// Configurar transports
const transports = [
    // Console: logs de info e acima
    new winston.transports.Console({
        format: consoleFormat,
        level: process.env.LOG_LEVEL || 'debug'
    }),
    
    // Arquivo: todos os logs
    new winston.transports.File({
        filename: path.join(logsDir, 'all.log'),
        format: fileFormat,
        level: 'debug',
        maxsize: 5242880, // 5MB
        maxFiles: 5
    }),
    
    // Arquivo: apenas erros
    new winston.transports.File({
        filename: path.join(logsDir, 'error.log'),
        format: fileFormat,
        level: 'error',
        maxsize: 5242880,
        maxFiles: 5
    }),
    
    // Arquivo: requisições HTTP
    new winston.transports.File({
        filename: path.join(logsDir, 'http.log'),
        format: fileFormat,
        level: 'http',
        maxsize: 5242880,
        maxFiles: 3
    })
];

// Criar logger
const logger = winston.createLogger({
    levels,
    transports,
    exitOnError: false
});

// Stream para Morgan
logger.stream = {
    write: (message) => logger.http(message.trim())
};

// Métodos auxiliares
logger.logRequest = (req, statusCode, responseTime) => {
    const meta = {
        method: req.method,
        url: req.originalUrl || req.url,
        ip: req.ip || req.connection.remoteAddress,
        userAgent: req.headers['user-agent'],
        statusCode,
        responseTime: `${responseTime}ms`,
        userId: req.user?.id,
        body: req.method !== 'GET' ? req.body : undefined
    };
    
    if (statusCode >= 500) {
        logger.error('Erro no servidor', meta);
    } else if (statusCode >= 400) {
        logger.warn('Requisição com erro', meta);
    } else {
        logger.http('Requisição processada', meta);
    }
};

logger.logError = (error, req = null) => {
    const meta = {
        error: {
            message: error.message,
            stack: error.stack,
            code: error.code
        }
    };
    
    if (req) {
        meta.request = {
            method: req.method,
            url: req.originalUrl || req.url,
            ip: req.ip,
            userId: req.user?.id,
            body: req.body
        };
    }
    
    logger.error('Erro capturado', meta);
};

module.exports = logger;
