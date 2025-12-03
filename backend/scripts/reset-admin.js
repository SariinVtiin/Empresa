require('dotenv').config();
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

async function resetAdmin() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        user: process.env.DB_USERNAME,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_DATABASE
    });

    try {
        // Gerar novo hash
        const senha = 'Admin@123';
        const hash = await bcrypt.hash(senha, 10);
        
        console.log('Senha:', senha);
        console.log('Hash gerado:', hash);

        // Verificar se o hash funciona
        const confere = await bcrypt.compare(senha, hash);
        console.log('Verificação do hash:', confere);

        // Deletar admin existente
        await connection.execute('DELETE FROM users WHERE email = ?', ['admin@empresa.com']);
        console.log('Admin anterior removido');

        // Criar novo admin
        await connection.execute(
            'INSERT INTO users (name, email, password_hash, type, is_active) VALUES (?, ?, ?, ?, ?)',
            ['Administrador', 'admin@empresa.com', hash, 'admin', true]
        );
        console.log('Novo admin criado com sucesso!');

        // Verificar
        const [rows] = await connection.execute('SELECT id, name, email, password_hash FROM users WHERE email = ?', ['admin@empresa.com']);
        console.log('Usuário no banco:', rows[0]);

    } catch (error) {
        console.error('Erro:', error.message);
    } finally {
        await connection.end();
    }
}

resetAdmin();