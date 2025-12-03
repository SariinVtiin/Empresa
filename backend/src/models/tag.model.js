const db = require('../config/database');

const TagModel = {
    async findAll() {
        const [rows] = await db.execute('SELECT * FROM tags ORDER BY name');
        return rows;
    },

    async findById(id) {
        const [rows] = await db.execute('SELECT * FROM tags WHERE id = ?', [id]);
        return rows[0];
    },

    async create(data) {
        const [result] = await db.execute(
            'INSERT INTO tags (name, color) VALUES (?, ?)',
            [data.name, data.color || '#3b82f6']
        );
        return result.insertId;
    },

    async update(id, data) {
        await db.execute(
            'UPDATE tags SET name = ?, color = ? WHERE id = ?',
            [data.name, data.color, id]
        );
    },

    async delete(id) {
        await db.execute('DELETE FROM password_tags WHERE tag_id = ?', [id]);
        await db.execute('DELETE FROM tags WHERE id = ?', [id]);
    }
};

module.exports = TagModel;