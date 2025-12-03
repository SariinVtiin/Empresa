const db = require('../config/database');
const { encrypt, decrypt } = require('../config/encryption');

const PasswordModel = {
    async findAll(filters = {}) {
        let query = `
            SELECT p.*, 
                   c.name as company_name, 
                   f.name as folder_name
            FROM passwords p
            LEFT JOIN companies c ON p.company_id = c.id
            LEFT JOIN folders f ON p.folder_id = f.id
            WHERE p.deleted_at IS NULL
        `;
        
        const params = [];

        if (filters.company_id) {
            query += ' AND p.company_id = ?';
            params.push(filters.company_id);
        }

        if (filters.folder_id) {
            query += ' AND p.folder_id = ?';
            params.push(filters.folder_id);
        }

        if (filters.tag_id) {
            query += ' AND p.id IN (SELECT password_id FROM password_tags WHERE tag_id = ?)';
            params.push(filters.tag_id);
        }

        if (filters.search) {
            query += ' AND (p.title LIKE ? OR p.username LIKE ? OR p.url LIKE ?)';
            const searchTerm = `%${filters.search}%`;
            params.push(searchTerm, searchTerm, searchTerm);
        }

        query += ' ORDER BY p.title ASC';

        if (filters.limit) {
            query += ' LIMIT ?';
            params.push(parseInt(filters.limit));
        }

        const [rows] = await db.execute(query, params);
        
        for (let row of rows) {
            row.tags = await this.getTags(row.id);
        }
        
        return rows;
    },

    async findById(id) {
        const [rows] = await db.execute(`
            SELECT p.*, c.name as company_name, f.name as folder_name
            FROM passwords p
            LEFT JOIN companies c ON p.company_id = c.id
            LEFT JOIN folders f ON p.folder_id = f.id
            WHERE p.id = ?
        `, [id]);
        
        if (rows.length === 0) return null;
        
        const password = rows[0];
        password.tags = await this.getTags(id);
        
        return password;
    },

    async create(data) {
        const encryptedPassword = encrypt(data.password);
        
        const [result] = await db.execute(`
            INSERT INTO passwords (title, username, password_encrypted, url, notes, company_id, folder_id, created_by, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
        `, [
            data.title,
            data.username,
            encryptedPassword,
            data.url || null,
            data.notes || null,
            data.company_id,
            data.folder_id || null,
            data.created_by
        ]);

        if (data.tags && data.tags.length > 0) {
            await this.setTags(result.insertId, data.tags);
        }

        return result.insertId;
    },

    async update(id, data, updatedBy) {
        let query = 'UPDATE passwords SET updated_at = NOW(), updated_by = ?';
        const params = [updatedBy];

        if (data.title !== undefined) {
            query += ', title = ?';
            params.push(data.title);
        }

        if (data.username !== undefined) {
            query += ', username = ?';
            params.push(data.username);
        }

        if (data.password) {
            query += ', password_encrypted = ?';
            params.push(encrypt(data.password));
        }

        if (data.url !== undefined) {
            query += ', url = ?';
            params.push(data.url);
        }

        if (data.notes !== undefined) {
            query += ', notes = ?';
            params.push(data.notes);
        }

        if (data.company_id !== undefined) {
            query += ', company_id = ?';
            params.push(data.company_id);
        }

        if (data.folder_id !== undefined) {
            query += ', folder_id = ?';
            params.push(data.folder_id);
        }

        query += ' WHERE id = ?';
        params.push(id);

        await db.execute(query, params);

        if (data.tags !== undefined) {
            await this.setTags(id, data.tags);
        }
    },

    async delete(id, deletedBy) {
        await db.execute(`
            UPDATE passwords SET deleted_at = NOW(), deleted_by = ? WHERE id = ?
        `, [deletedBy, id]);
    },

    async restore(id) {
        await db.execute(`
            UPDATE passwords SET deleted_at = NULL, deleted_by = NULL WHERE id = ?
        `, [id]);
    },

    async permanentDelete(id) {
        await db.execute('DELETE FROM password_tags WHERE password_id = ?', [id]);
        await db.execute('DELETE FROM passwords WHERE id = ?', [id]);
    },

    async findTrashed() {
        const [rows] = await db.execute(`
            SELECT p.*, c.name as company_name,
                   DATEDIFF(DATE_ADD(p.deleted_at, INTERVAL 30 DAY), NOW()) as days_remaining
            FROM passwords p
            LEFT JOIN companies c ON p.company_id = c.id
            WHERE p.deleted_at IS NOT NULL
            ORDER BY p.deleted_at DESC
        `);
        return rows;
    },

    decryptPassword(encryptedPassword) {
        return decrypt(encryptedPassword);
    },

    async getTags(passwordId) {
        const [rows] = await db.execute(`
            SELECT t.id, t.name, t.color
            FROM tags t
            JOIN password_tags pt ON t.id = pt.tag_id
            WHERE pt.password_id = ?
        `, [passwordId]);
        return rows;
    },

    async setTags(passwordId, tagIds) {
        await db.execute('DELETE FROM password_tags WHERE password_id = ?', [passwordId]);
        
        for (const tagId of tagIds) {
            await db.execute(
                'INSERT INTO password_tags (password_id, tag_id) VALUES (?, ?)',
                [passwordId, tagId]
            );
        }
    },

    async count() {
        const [rows] = await db.execute('SELECT COUNT(*) as count FROM passwords WHERE deleted_at IS NULL');
        return rows[0].count;
    },

    async countTrashed() {
        const [rows] = await db.execute('SELECT COUNT(*) as count FROM passwords WHERE deleted_at IS NOT NULL');
        return rows[0].count;
    }
};

module.exports = PasswordModel;