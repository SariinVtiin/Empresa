const PasswordModel = require('../models/password.model');
const CompanyModel = require('../models/company.model');
const UserModel = require('../models/user.model');
const AuditService = require('../services/audit.service');

const StatsController = {
    // GET /api/stats
    async get(req, res) {
        try {
            const [passwords, companies, users, trash] = await Promise.all([
                PasswordModel.count(),
                CompanyModel.count(),
                UserModel.count(),
                PasswordModel.countTrashed()
            ]);

            res.json({
                passwords,
                companies,
                users,
                trash
            });
        } catch (error) {
            console.error('Erro ao buscar estatísticas:', error);
            res.status(500).json({ error: 'Erro ao buscar estatísticas' });
        }
    },

    // GET /api/logs
    async getLogs(req, res) {
        try {
            const filters = {
                limit: req.query.limit || 100,
                event_type: req.query.event_type,
                user_id: req.query.user_id
            };

            const logs = await AuditService.findAll(filters);
            res.json(logs);
        } catch (error) {
            console.error('Erro ao buscar logs:', error);
            res.status(500).json({ error: 'Erro ao buscar logs' });
        }
    }
};

module.exports = StatsController;