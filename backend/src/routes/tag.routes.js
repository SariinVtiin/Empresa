const express = require('express');
const router = express.Router();
const TagController = require('../controllers/tag.controller');
const { authenticate, isAdmin } = require('../middlewares/auth.middleware');

router.use(authenticate);

// GET /api/tags - Listar todas as tags
router.get('/', TagController.list);

// GET /api/tags/:id - Buscar tag por ID
router.get('/:id', TagController.get);

// POST /api/tags - Criar nova tag (apenas admin)
router.post('/', isAdmin, TagController.create);

// PUT /api/tags/:id - Atualizar tag (apenas admin)
router.put('/:id', isAdmin, TagController.update);

// DELETE /api/tags/:id - Excluir tag (apenas admin)
router.delete('/:id', isAdmin, TagController.delete);

module.exports = router;