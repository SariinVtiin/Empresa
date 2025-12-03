const db = require('../config/database');

const CompanyModel = {
    async findAll() {
        const [rows] = await db.execute(`
            SELECT c.*, 
                   (SELECT COUNT(*) FROM passwords WHERE company_id = c.id AND deleted_at IS NULL) as passwords_count
            FROM companies c 
            ORDER BY c.name
        `);
        return rows;
    },

    async findById(id) {
        const [rows] = await db.execute('SELECT * FROM companies WHERE id = ?', [id]);
        
        if (rows.length === 0) return null;
        
        const company = rows[0];
        
        const [folders] = await db.execute(`
            SELECT f.*, 
                   (SELECT COUNT(*) FROM passwords WHERE folder_id = f.id AND deleted_at IS NULL) as passwords_count
            FROM folders f 
            WHERE f.company_id = ? 
            ORDER BY f.name
        `, [id]);
        
        company.folders = folders;
        
        return company;
    },

    async create(data) {
        const [result] = await db.execute(
            'INSERT INTO companies (name, created_by, created_at) VALUES (?, ?, NOW())',
            [data.name, data.created_by]
        );
        return result.insertId;
    },

    async update(id, data) {
        await db.execute(
            'UPDATE companies SET name = ? WHERE id = ?',
            [data.name, id]
        );
    },

    async delete(id) {
        await db.execute(
            'UPDATE passwords SET deleted_at = NOW() WHERE company_id = ?',
            [id]
        );
        await db.execute('DELETE FROM folders WHERE company_id = ?', [id]);
        await db.execute('DELETE FROM companies WHERE id = ?', [id]);
    },

    async count() {
        const [rows] = await db.execute('SELECT COUNT(*) as count FROM companies');
        return rows[0].count;
    }
};

module.exports = CompanyModel;