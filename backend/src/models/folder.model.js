const db = require('../config/database');

const FolderModel = {
    async findByCompany(companyId) {
        const [rows] = await db.execute(
            'SELECT * FROM folders WHERE company_id = ? ORDER BY name',
            [companyId]
        );
        return rows;
    },

    async findById(id) {
        const [rows] = await db.execute('SELECT * FROM folders WHERE id = ?', [id]);
        return rows[0];
    },

    async create(data) {
        const [result] = await db.execute(
            'INSERT INTO folders (name, company_id, parent_folder_id, created_at) VALUES (?, ?, ?, NOW())',
            [data.name, data.company_id, data.parent_folder_id || null]
        );
        return result.insertId;
    },

    async update(id, data) {
        await db.execute(
            'UPDATE folders SET name = ? WHERE id = ?',
            [data.name, id]
        );
    },

    async delete(id) {
        await db.execute(
            'UPDATE passwords SET folder_id = NULL WHERE folder_id = ?',
            [id]
        );
        await db.execute('DELETE FROM folders WHERE id = ?', [id]);
    }
};

module.exports = FolderModel;