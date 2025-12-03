const express = require('express');
const router = express.Router();
const StatsController = require('../controllers/stats.controller');
const { authenticate, isAdmin } = require('../middlewares/auth.middleware');

// GET /api/stats - Estatísticas gerais
router.get('/', authenticate, StatsController.get);

// GET /api/logs - Logs de auditoria (apenas admin)
router.get('/logs', authenticate, isAdmin, StatsController.getLogs);

module.exports = router;