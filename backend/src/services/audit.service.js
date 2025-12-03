const db = require('../config/database');

const AuditService = {
    async log(eventType, userId, passwordId, details, ip, userAgent) {
        try {
            await db.execute(
                `INSERT INTO audit_logs (event_type, user_id, password_id, details, ip_address, user_agent, created_at) 
                 VALUES (?, ?, ?, ?, ?, ?, NOW())`,
                [eventType, userId, passwordId, JSON.stringify(details || {}), ip, userAgent]
            );
        } catch (error) {
            console.error('Erro ao registrar log:', error.message);
        }
    },

    async findAll(filters = {}) {
        let query = `
            SELECT al.*, u.name as user_name, u.email as user_email, p.title as password_title
            FROM audit_logs al
            LEFT JOIN users u ON al.user_id = u.id
            LEFT JOIN passwords p ON al.password_id = p.id
            WHERE 1=1
        `;
        
        const params = [];

        if (filters.event_type) {
            query += ' AND al.event_type = ?';
            params.push(filters.event_type);
        }

        if (filters.user_id) {
            query += ' AND al.user_id = ?';
            params.push(parseInt(filters.user_id));
        }

        query += ' ORDER BY al.created_at DESC';

        // LIMIT direto na query (sem placeholder) para evitar erro do MySQL2
        const limit = parseInt(filters.limit) || 100;
        query += ` LIMIT ${limit}`;

        const [rows] = await db.execute(query, params);
        return rows;
    }
};

module.exports = AuditService;