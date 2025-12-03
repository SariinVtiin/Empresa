const PasswordModel = require('../models/password.model');
const TagModel = require('../models/tag.model');
const AuditService = require('../services/audit.service');
const TelegramService = require('../services/telegram.service');
const { getClientInfo } = require('../middlewares/auth.middleware');

const PasswordController = {
    // GET /api/passwords
    async list(req, res) {
        try {
            const filters = {
                company_id: req.query.company_id,
                folder_id: req.query.folder_id,
                search: req.query.search,
                limit: req.query.limit
            };

            const passwords = await PasswordModel.findAll(filters);
            res.json(passwords);
        } catch (error) {
            console.error('Erro ao listar senhas:', error);
            res.status(500).json({ error: 'Erro ao listar senhas' });
        }
    },

    // GET /api/passwords/:id
    async get(req, res) {
        try {
            const password = await PasswordModel.findById(req.params.id);
            if (!password) {
                return res.status(404).json({ error: 'Senha não encontrada' });
            }
            res.json(password);
        } catch (error) {
            console.error('Erro ao buscar senha:', error);
            res.status(500).json({ error: 'Erro ao buscar senha' });
        }
    },

    // GET /api/passwords/:id/reveal
    async reveal(req, res) {
        try {
            const { ip, userAgent } = getClientInfo(req);
            
            const password = await PasswordModel.findById(req.params.id);
            if (!password) {
                return res.status(404).json({ error: 'Senha não encontrada' });
            }

            const decryptedPassword = PasswordModel.decryptPassword(password.password_encrypted);

            // Registrar visualização no log
            await AuditService.log('PASSWORD_VIEWED', req.user.id, password.id, { title: password.title }, ip, userAgent);

            // Notificar via Telegram
            TelegramService.notifyPasswordViewed(password.title, req.user.name);

            res.json({ password: decryptedPassword });
        } catch (error) {
            console.error('Erro ao revelar senha:', error);
            res.status(500).json({ error: 'Erro ao revelar senha' });
        }
    },

    // POST /api/passwords
    async create(req, res) {
        try {
            const { title, username, password, url, notes, company_id, folder_id, tags } = req.body;
            const { ip, userAgent } = getClientInfo(req);

            if (!title || !username || !password || !company_id) {
                return res.status(400).json({ error: 'Título, usuário, senha e empresa são obrigatórios' });
            }

            const id = await PasswordModel.create({
                title,
                username,
                password,
                url,
                notes,
                company_id,
                folder_id,
                created_by: req.user.id,
                tags
            });

            await AuditService.log('PASSWORD_CREATED', req.user.id, id, { title }, ip, userAgent);

            // Notificar via Telegram
            TelegramService.notifyPasswordCreated(title, req.user.name);

            res.status(201).json({ id, message: 'Senha criada com sucesso' });
        } catch (error) {
            console.error('Erro ao criar senha:', error);
            res.status(500).json({ error: 'Erro ao criar senha' });
        }
    },

    // PUT /api/passwords/:id
    async update(req, res) {
        try {
            const { ip, userAgent } = getClientInfo(req);

            const existing = await PasswordModel.findById(req.params.id);
            if (!existing) {
                return res.status(404).json({ error: 'Senha não encontrada' });
            }

            await PasswordModel.update(req.params.id, req.body, req.user.id);

            await AuditService.log('PASSWORD_UPDATED', req.user.id, req.params.id, { title: req.body.title || existing.title }, ip, userAgent);

            res.json({ message: 'Senha atualizada com sucesso' });
        } catch (error) {
            console.error('Erro ao atualizar senha:', error);
            res.status(500).json({ error: 'Erro ao atualizar senha' });
        }
    },

    // DELETE /api/passwords/:id (soft delete)
    async delete(req, res) {
        try {
            const { ip, userAgent } = getClientInfo(req);

            const password = await PasswordModel.findById(req.params.id);
            if (!password) {
                return res.status(404).json({ error: 'Senha não encontrada' });
            }

            await PasswordModel.delete(req.params.id, req.user.id);

            await AuditService.log('PASSWORD_DELETED', req.user.id, req.params.id, { title: password.title }, ip, userAgent);

            // Notificar via Telegram
            TelegramService.notifyPasswordDeleted(password.title, req.user.name);

            res.json({ message: 'Senha movida para lixeira' });
        } catch (error) {
            console.error('Erro ao excluir senha:', error);
            res.status(500).json({ error: 'Erro ao excluir senha' });
        }
    },

    // GET /api/passwords/trash
    async trash(req, res) {
        try {
            const passwords = await PasswordModel.findTrashed();
            res.json(passwords);
        } catch (error) {
            console.error('Erro ao listar lixeira:', error);
            res.status(500).json({ error: 'Erro ao listar lixeira' });
        }
    },

    // POST /api/passwords/:id/restore
    async restore(req, res) {
        try {
            const { ip, userAgent } = getClientInfo(req);

            const password = await PasswordModel.findById(req.params.id);
            
            await PasswordModel.restore(req.params.id);

            await AuditService.log('PASSWORD_RESTORED', req.user.id, req.params.id, { title: password?.title }, ip, userAgent);

            // Notificar via Telegram
            if (password) {
                TelegramService.notifyPasswordRestored(password.title, req.user.name);
            }

            res.json({ message: 'Senha restaurada com sucesso' });
        } catch (error) {
            console.error('Erro ao restaurar senha:', error);
            res.status(500).json({ error: 'Erro ao restaurar senha' });
        }
    },

    // DELETE /api/passwords/:id/permanent
    async permanentDelete(req, res) {
        try {
            const { ip, userAgent } = getClientInfo(req);

            const password = await PasswordModel.findById(req.params.id);

            await PasswordModel.permanentDelete(req.params.id);

            await AuditService.log('PASSWORD_PERMANENT_DELETE', req.user.id, req.params.id, { title: password?.title }, ip, userAgent);

            // Notificar via Telegram
            if (password) {
                TelegramService.notifyPasswordPermanentDelete(password.title, req.user.name);
            }

            res.json({ message: 'Senha excluída permanentemente' });
        } catch (error) {
            console.error('Erro ao excluir permanentemente:', error);
            res.status(500).json({ error: 'Erro ao excluir permanentemente' });
        }
    },

    // GET /api/tags
    async listTags(req, res) {
        try {
            const tags = await TagModel.findAll();
            res.json(tags);
        } catch (error) {
            console.error('Erro ao listar tags:', error);
            res.status(500).json({ error: 'Erro ao listar tags' });
        }
    },

    // POST /api/tags
    async createTag(req, res) {
        try {
            const { name, color } = req.body;

            if (!name || name.trim() === '') {
                return res.status(400).json({ error: 'Nome é obrigatório' });
            }

            const id = await TagModel.create({ name: name.trim(), color });

            res.status(201).json({ id, message: 'Tag criada com sucesso' });
        } catch (error) {
            console.error('Erro ao criar tag:', error);
            res.status(500).json({ error: 'Erro ao criar tag' });
        }
    }
};

module.exports = PasswordController;