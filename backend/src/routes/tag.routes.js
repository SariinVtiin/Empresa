const express = require('express');
const router = express.Router();
const PasswordController = require('../controllers/password.controller');
const { authenticate, isAdmin } = require('../middlewares/auth.middleware');

router.use(authenticate);

// GET /api/tags - Listar todas as tags
router.get('/', PasswordController.listTags);

// POST /api/tags - Criar nova tag (apenas admin)
router.post('/', isAdmin, PasswordController.createTag);

module.exports = router;