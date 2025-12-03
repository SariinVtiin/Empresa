const express = require('express');
const router = express.Router();
const TagController = require('../controllers/tag.controller');
const { authenticate, isAdmin } = require('../middlewares/auth.middleware');

// Todas as rotas requerem autenticação
router.use(authenticate);

// GET /api/tags - Listar todas (qualquer usuário)
router.get('/', TagController.list);

// GET /api/tags/:id - Buscar uma (qualquer usuário)
router.get('/:id', TagController.get);

// POST /api/tags - Criar (apenas admin)
router.post('/', isAdmin, TagController.create);

// PUT /api/tags/:id - Atualizar (apenas admin)
router.put('/:id', isAdmin, TagController.update);

// DELETE /api/tags/:id - Excluir (apenas admin)
router.delete('/:id', isAdmin, TagController.delete);

module.exports = router;