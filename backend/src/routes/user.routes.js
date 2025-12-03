const express = require('express');
const router = express.Router();
const UserController = require('../controllers/user.controller');
const { authenticate, isAdmin } = require('../middlewares/auth.middleware');

router.use(authenticate);
router.use(isAdmin);

router.get('/', UserController.list);
router.get('/:id', UserController.get);
router.post('/', UserController.create);
router.put('/:id', UserController.update);
router.delete('/:id', UserController.delete);

module.exports = router;