const CompanyModel = require('../models/company.model');
const FolderModel = require('../models/folder.model');
const AuditService = require('../services/audit.service');
const { getClientInfo } = require('../middlewares/auth.middleware');

const CompanyController = {
    // GET /api/companies
    async list(req, res) {
        try {
            const companies = await CompanyModel.findAll();
            res.json(companies);
        } catch (error) {
            console.error('Erro ao listar empresas:', error);
            res.status(500).json({ error: 'Erro ao listar empresas' });
        }
    },

    // GET /api/companies/:id
    async get(req, res) {
        try {
            const company = await CompanyModel.findById(req.params.id);
            if (!company) {
                return res.status(404).json({ error: 'Empresa não encontrada' });
            }
            
            // Buscar pastas da empresa
            company.folders = await FolderModel.findByCompany(company.id);
            
            res.json(company);
        } catch (error) {
            console.error('Erro ao buscar empresa:', error);
            res.status(500).json({ error: 'Erro ao buscar empresa' });
        }
    },

    // POST /api/companies
    async create(req, res) {
        try {
            const { name } = req.body;
            const { ip, userAgent } = getClientInfo(req);

            if (!name || name.trim() === '') {
                return res.status(400).json({ error: 'Nome é obrigatório' });
            }

            const id = await CompanyModel.create({
                name: name.trim(),
                created_by: req.user.id
            });

            await AuditService.log('COMPANY_CREATED', req.user.id, null, { company_id: id, name }, ip, userAgent);

            res.status(201).json({ id, message: 'Empresa criada com sucesso' });
        } catch (error) {
            console.error('Erro ao criar empresa:', error);
            res.status(500).json({ error: 'Erro ao criar empresa' });
        }
    },

    // PUT /api/companies/:id
    async update(req, res) {
        try {
            const { name } = req.body;
            const { ip, userAgent } = getClientInfo(req);

            if (!name || name.trim() === '') {
                return res.status(400).json({ error: 'Nome é obrigatório' });
            }

            const company = await CompanyModel.findById(req.params.id);
            if (!company) {
                return res.status(404).json({ error: 'Empresa não encontrada' });
            }

            await CompanyModel.update(req.params.id, { name: name.trim() });

            await AuditService.log('COMPANY_UPDATED', req.user.id, null, { company_id: req.params.id, name }, ip, userAgent);

            res.json({ message: 'Empresa atualizada com sucesso' });
        } catch (error) {
            console.error('Erro ao atualizar empresa:', error);
            res.status(500).json({ error: 'Erro ao atualizar empresa' });
        }
    },

    // DELETE /api/companies/:id
    async delete(req, res) {
        try {
            const { ip, userAgent } = getClientInfo(req);

            const company = await CompanyModel.findById(req.params.id);
            if (!company) {
                return res.status(404).json({ error: 'Empresa não encontrada' });
            }

            await CompanyModel.delete(req.params.id);

            await AuditService.log('COMPANY_DELETED', req.user.id, null, { company_id: req.params.id, name: company.name }, ip, userAgent);

            res.json({ message: 'Empresa excluída com sucesso' });
        } catch (error) {
            console.error('Erro ao excluir empresa:', error);
            res.status(500).json({ error: 'Erro ao excluir empresa' });
        }
    },

    // POST /api/companies/:id/folders
    async createFolder(req, res) {
        try {
            const { name, parent_folder_id } = req.body;

            if (!name || name.trim() === '') {
                return res.status(400).json({ error: 'Nome é obrigatório' });
            }

            const company = await CompanyModel.findById(req.params.id);
            if (!company) {
                return res.status(404).json({ error: 'Empresa não encontrada' });
            }

            const id = await FolderModel.create({
                name: name.trim(),
                company_id: req.params.id,
                parent_folder_id
            });

            res.status(201).json({ id, message: 'Pasta criada com sucesso' });
        } catch (error) {
            console.error('Erro ao criar pasta:', error);
            res.status(500).json({ error: 'Erro ao criar pasta' });
        }
    },

    // DELETE /api/folders/:id
    async deleteFolder(req, res) {
        try {
            const folder = await FolderModel.findById(req.params.id);
            if (!folder) {
                return res.status(404).json({ error: 'Pasta não encontrada' });
            }

            await FolderModel.delete(req.params.id);

            res.json({ message: 'Pasta excluída com sucesso' });
        } catch (error) {
            console.error('Erro ao excluir pasta:', error);
            res.status(500).json({ error: 'Erro ao excluir pasta' });
        }
    }
};

module.exports = CompanyController;