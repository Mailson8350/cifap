USE universidade_db;

-- Inserir usuário administrador
INSERT INTO usuarios (nome, email, senha, cargo) 
VALUES (
    'Administrador',
    'admin@universidade.com',
    '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVKIUi', -- senha: admin123
    'administrador'
); 