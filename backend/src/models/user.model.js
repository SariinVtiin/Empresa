const db = require('../config/database');
const bcrypt = require('bcryptjs');

const UserModel = {
    async findByEmail(email) {
        const [rows] = await db.execute(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );
        return rows[0];
    },

    async findById(id) {
        const [rows] = await db.execute(
            'SELECT id, name, email, type, totp_enabled, totp_secret, is_active, created_at FROM users WHERE id = ?',
            [id]
        );
        return rows[0];
    },

    async create(data) {
        const hashedPassword = await bcrypt.hash(data.password, 10);
        
        const [result] = await db.execute(
            'INSERT INTO users (name, email, password_hash, type, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, NOW(), NOW())',
            [data.name, data.email, hashedPassword, data.type || 'user', true]
        );
        
        return result.insertId;
    },

    async verifyPassword(password, hash) {
        return bcrypt.compare(password, hash);
    },

    async updateFailedAttempts(userId, attempts, lockedUntil = null) {
        await db.execute(
            'UPDATE users SET failed_login_attempts = ?, locked_until = ? WHERE id = ?',
            [attempts, lockedUntil, userId]
        );
    },

    async resetFailedAttempts(userId) {
        await db.execute(
            'UPDATE users SET failed_login_attempts = 0, locked_until = NULL WHERE id = ?',
            [userId]
        );
    },

    async saveTotpSecret(userId, secret) {
        await db.execute(
            'UPDATE users SET totp_secret = ? WHERE id = ?',
            [secret, userId]
        );
    },

    async enableTotp(userId) {
        await db.execute(
            'UPDATE users SET totp_enabled = TRUE WHERE id = ?',
            [userId]
        );
    },

    async findAll() {
        const [rows] = await db.execute(
            'SELECT id, name, email, type, totp_enabled, is_active, created_at FROM users ORDER BY name'
        );
        return rows;
    },

    async countCommonUsers() {
        const [rows] = await db.execute(
            "SELECT COUNT(*) as count FROM users WHERE type = 'user'"
        );
        return rows[0].count;
    },

    async update(id, data) {
        const fields = [];
        const values = [];

        if (data.name !== undefined) {
            fields.push('name = ?');
            values.push(data.name);
        }

        if (data.email !== undefined) {
            fields.push('email = ?');
            values.push(data.email);
        }

        if (data.is_active !== undefined) {
            fields.push('is_active = ?');
            values.push(data.is_active);
        }

        if (data.password) {
            const hashedPassword = await bcrypt.hash(data.password, 10);
            fields.push('password_hash = ?');
            values.push(hashedPassword);
        }

        if (fields.length === 0) return;

        fields.push('updated_at = NOW()');
        values.push(id);

        await db.execute(
            `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
            values
        );
    },

    async delete(id) {
        await db.execute('DELETE FROM users WHERE id = ?', [id]);
    },

    async count() {
        const [rows] = await db.execute('SELECT COUNT(*) as count FROM users');
        return rows[0].count;
    }
};

module.exports = UserModel;