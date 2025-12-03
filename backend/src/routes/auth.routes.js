const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/auth.controller');
const { authenticate } = require('../middlewares/auth.middleware');

// Rotas públicas
router.post('/login', AuthController.login);
router.post('/verify-2fa', AuthController.verify2FA);

// Rotas autenticadas
router.get('/me', authenticate, AuthController.me);
router.get('/setup-2fa', authenticate, AuthController.setup2FA);
router.post('/activate-2fa', authenticate, AuthController.activate2FA);
router.post('/logout', authenticate, AuthController.logout);

module.exports = router;