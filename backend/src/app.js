require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const morgan = require('morgan');
const logger = require('./config/logger');
const { requestLogger, errorLogger } = require('./middlewares/logging.middleware');

// Importar rotas
const authRoutes = require('./routes/auth.routes');
const companyRoutes = require('./routes/company.routes');
const passwordRoutes = require('./routes/password.routes');
const userRoutes = require('./routes/user.routes');
const statsRoutes = require('./routes/stats.routes');
const logsRoutes = require('./routes/logs.routes');
const tagRoutes = require('./routes/tag.routes');

const app = express();

// ==========================================
// CONFIGURAÇÃO DE LOGGING
// ==========================================

// Morgan para logs HTTP básicos (formato personalizado)
const morganFormat = ':method :url :status :response-time ms - :res[content-length]';
app.use(morgan(morganFormat, { stream: logger.stream }));

// Middleware de logging detalhado (apenas em desenvolvimento)
if (process.env.APP_ENV === 'development') {
    app.use(requestLogger);
}

// ==========================================
// MIDDLEWARES DE SEGURANÇA
// ==========================================

app.use(helmet({
    contentSecurityPolicy: false
}));

app.use(cors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true
}));

// ==========================================
// PARSER DE DADOS
// ==========================================

// Parser JSON com limite aumentado para upload de imagens
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ==========================================
// ARQUIVOS ESTÁTICOS
// ==========================================

app.use(express.static(path.join(__dirname, '../../frontend')));

// ==========================================
// ROTAS DA API
// ==========================================

app.use('/api/auth', authRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/passwords', passwordRoutes);
app.use('/api/users', userRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/logs', logsRoutes);
app.use('/api/tags', tagRoutes);

// ==========================================
// ROTA RAIZ
// ==========================================

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../../frontend/index.html'));
});

// ==========================================
// TRATAMENTO DE ERROS
// ==========================================

// Middleware de logging de erros
app.use(errorLogger);

// Middleware de tratamento de erros
app.use((err, req, res, next) => {
    logger.error('Erro não tratado', {
        error: {
            message: err.message,
            stack: err.stack,
            code: err.code
        },
        request: {
            method: req.method,
            url: req.originalUrl,
            user: req.user?.id
        }
    });
    
    const statusCode = err.status || 500;
    const message = process.env.APP_ENV === 'development' 
        ? err.message 
        : 'Erro interno do servidor';
    
    res.status(statusCode).json({ 
        error: message,
        ...(process.env.APP_ENV === 'development' && { stack: err.stack })
    });
});

// ==========================================
// INICIAR SERVIDOR
// ==========================================

const PORT = process.env.APP_PORT || 3000;

app.listen(PORT, () => {
    logger.info('🚀 Servidor iniciado', {
        port: PORT,
        environment: process.env.APP_ENV || 'development',
        node: process.version
    });
    
    logger.info('📋 Rotas registradas', {
        routes: [
            '/api/auth',
            '/api/companies',
            '/api/passwords',
            '/api/users',
            '/api/stats',
            '/api/logs',
            '/api/tags'
        ]
    });
});

// Tratamento de erros não capturados
process.on('unhandledRejection', (reason, promise) => {
    logger.error('Promise não tratada', {
        reason: reason,
        promise: promise
    });
});

process.on('uncaughtException', (error) => {
    logger.error('Exceção não capturada', {
        error: {
            message: error.message,
            stack: error.stack
        }
    });
    process.exit(1);
});

module.exports = app;