USE password_manager;

-- Inserir usuário admin padrão
-- Senha: Admin@123 (será trocada no primeiro acesso)
INSERT INTO users (name, email, password_hash, type, is_active) 
VALUES (
    'Administrador',
    'admin@empresa.com',
    '$2a$10$N9qo8uLOickgx2ZMRZoMy.MqrqvZrZ9VBs3/KqFGEqBUKbCJVJ6C2',
    'admin',
    TRUE
);

-- Inserir algumas tags padrão
INSERT INTO tags (name, color) VALUES
('Urgente', '#ef4444'),
('Financeiro', '#22c55e'),
('Suporte', '#3b82f6'),
('Desenvolvimento', '#8b5cf6'),
('Marketing', '#f59e0b'),
('RH', '#ec4899');