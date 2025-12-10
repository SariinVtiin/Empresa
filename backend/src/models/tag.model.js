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

    async findByName(name) {
        const [rows] = await db.execute('SELECT * FROM tags WHERE name = ?', [name]);
        return rows[0];
    },

    async create(data) {
        const [result] = await db.execute(
            'INSERT INTO tags (name, color, icon, description) VALUES (?, ?, ?, ?)',
            [data.name, data.color || '#3b82f6', data.icon || null, data.description || null]
        );
        return result.insertId;
    },

    async update(id, data) {
        await db.execute(
            'UPDATE tags SET name = ?, color = ?, icon = ?, description = ? WHERE id = ?',
            [data.name, data.color, data.icon, data.description, id]
        );
    },

    async delete(id) {
        await db.execute('DELETE FROM password_tags WHERE tag_id = ?', [id]);
        await db.execute('DELETE FROM tags WHERE id = ?', [id]);
    }
};

module.exports = TagModel;