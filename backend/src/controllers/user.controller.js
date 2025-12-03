const UserModel = require('../models/user.model');
const AuditService = require('../services/audit.service');
const { getClientInfo } = require('../middlewares/auth.middleware');

const UserController = {
    // GET /api/users
    async list(req, res) {
        try {
            const users = await UserModel.findAll();
            res.json(users);
        } catch (error) {
            console.error('Erro ao listar usuários:', error);
            res.status(500).json({ error: 'Erro ao listar usuários' });
        }
    },

    // GET /api/users/:id
    async get(req, res) {
        try {
            const user = await UserModel.findById(req.params.id);
            if (!user) {
                return res.status(404).json({ error: 'Usuário não encontrado' });
            }
            res.json(user);
        } catch (error) {
            console.error('Erro ao buscar usuário:', error);
            res.status(500).json({ error: 'Erro ao buscar usuário' });
        }
    },

    // POST /api/users
    async create(req, res) {
        try {
            const { name, email, password, type = 'user' } = req.body;
            const { ip, userAgent } = getClientInfo(req);

            if (!name || !email || !password) {
                return res.status(400).json({ error: 'Nome, email e senha são obrigatórios' });
            }

            // Verificar se email já existe
            const existing = await UserModel.findByEmail(email);
            if (existing) {
                return res.status(400).json({ error: 'Email já cadastrado' });
            }

            // Verificar limite de usuários comuns (máximo 3)
            if (type === 'user') {
                const count = await UserModel.countCommonUsers();
                if (count >= 3) {
                    return res.status(400).json({ error: 'Limite de 3 usuários comuns atingido' });
                }
            }

            const id = await UserModel.create({ name, email, password, type });

            await AuditService.log('USER_CREATED', req.user.id, null, { user_id: id, email }, ip, userAgent);

            res.status(201).json({ id, message: 'Usuário criado com sucesso' });
        } catch (error) {
            console.error('Erro ao criar usuário:', error);
            res.status(500).json({ error: 'Erro ao criar usuário' });
        }
    },

    // PUT /api/users/:id
    async update(req, res) {
        try {
            const { name, email, is_active } = req.body;
            const { ip, userAgent } = getClientInfo(req);

            const user = await UserModel.findById(req.params.id);
            if (!user) {
                return res.status(404).json({ error: 'Usuário não encontrado' });
            }

            // Verificar se email já existe (se estiver alterando)
            if (email && email !== user.email) {
                const existing = await UserModel.findByEmail(email);
                if (existing) {
                    return res.status(400).json({ error: 'Email já cadastrado' });
                }
            }

            await UserModel.update(req.params.id, { name, email, is_active });

            await AuditService.log('USER_UPDATED', req.user.id, null, { user_id: req.params.id }, ip, userAgent);

            res.json({ message: 'Usuário atualizado com sucesso' });
        } catch (error) {
            console.error('Erro ao atualizar usuário:', error);
            res.status(500).json({ error: 'Erro ao atualizar usuário' });
        }
    },

    // DELETE /api/users/:id
    async delete(req, res) {
        try {
            const { ip, userAgent } = getClientInfo(req);

            const user = await UserModel.findById(req.params.id);
            if (!user) {
                return res.status(404).json({ error: 'Usuário não encontrado' });
            }

            // Não permitir excluir a si mesmo
            if (user.id === req.user.id) {
                return res.status(400).json({ error: 'Você não pode excluir sua própria conta' });
            }

            await UserModel.delete(req.params.id);

            await AuditService.log('USER_DELETED', req.user.id, null, { user_id: req.params.id, email: user.email }, ip, userAgent);

            res.json({ message: 'Usuário excluído com sucesso' });
        } catch (error) {
            console.error('Erro ao excluir usuário:', error);
            res.status(500).json({ error: 'Erro ao excluir usuário' });
        }
    }
};

module.exports = UserController;