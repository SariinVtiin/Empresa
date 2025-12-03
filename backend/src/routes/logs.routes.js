const express = require('express');
const router = express.Router();
const StatsController = require('../controllers/stats.controller');
const { authenticate, isAdmin } = require('../middlewares/auth.middleware');

// GET /api/logs - Logs de auditoria (apenas admin)
router.get('/', authenticate, isAdmin, StatsController.getLogs);

module.exports = router;