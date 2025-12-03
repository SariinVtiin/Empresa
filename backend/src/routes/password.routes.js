const express = require('express');
const router = express.Router();
const PasswordController = require('../controllers/password.controller');
const { authenticate, isAdmin } = require('../middlewares/auth.middleware');

router.use(authenticate);

router.get('/', PasswordController.list);
router.get('/trash', isAdmin, PasswordController.trash);
router.get('/:id', PasswordController.get);
router.get('/:id/reveal', PasswordController.reveal);
router.post('/', isAdmin, PasswordController.create);
router.put('/:id', isAdmin, PasswordController.update);
router.delete('/:id', isAdmin, PasswordController.delete);
router.post('/:id/restore', isAdmin, PasswordController.restore);
router.delete('/:id/permanent', isAdmin, PasswordController.permanentDelete);

module.exports = router;