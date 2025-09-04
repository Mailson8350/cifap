-- Criação do banco de dados
CREATE DATABASE IF NOT EXISTS universidade_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE universidade_db;

-- Tabela de usuários administrativos
CREATE TABLE usuarios (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    cargo VARCHAR(50),
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ultimo_acesso TIMESTAMP,
    ativo BOOLEAN DEFAULT true
);

-- Tabela de notícias
CREATE TABLE noticias (
    id INT PRIMARY KEY AUTO_INCREMENT,
    titulo VARCHAR(200) NOT NULL,
    conteudo TEXT NOT NULL,
    imagem_url VARCHAR(255),
    data_publicacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP,
    autor_id INT,
    status ENUM('rascunho', 'publicado', 'arquivado') DEFAULT 'rascunho',
    FOREIGN KEY (autor_id) REFERENCES usuarios(id)
);

-- Tabela de eventos
CREATE TABLE eventos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    titulo VARCHAR(200) NOT NULL,
    descricao TEXT NOT NULL,
    data_inicio DATETIME NOT NULL,
    data_fim DATETIME,
    local VARCHAR(200),
    imagem_url VARCHAR(255),
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    organizador_id INT,
    status ENUM('agendado', 'em_andamento', 'concluido', 'cancelado') DEFAULT 'agendado',
    FOREIGN KEY (organizador_id) REFERENCES usuarios(id)
);

-- Tabela de cursos
CREATE TABLE cursos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(200) NOT NULL,
    descricao TEXT NOT NULL,
    area VARCHAR(100),
    duracao VARCHAR(50),
    coordenador_id INT,
    status ENUM('ativo', 'inativo') DEFAULT 'ativo',
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (coordenador_id) REFERENCES usuarios(id)
);

-- Tabela de candidaturas
CREATE TABLE candidaturas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome_candidato VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    telefone VARCHAR(20),
    curso_id INT,
    documento_cpf VARCHAR(14) NOT NULL,
    status ENUM('pendente', 'em_analise', 'aprovada', 'rejeitada') DEFAULT 'pendente',
    data_candidatura TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    observacoes TEXT,
    FOREIGN KEY (curso_id) REFERENCES cursos(id)
);

-- Tabela de documentos
CREATE TABLE documentos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    titulo VARCHAR(200) NOT NULL,
    tipo VARCHAR(50) NOT NULL,
    url VARCHAR(255) NOT NULL,
    candidatura_id INT,
    data_upload TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (candidatura_id) REFERENCES candidaturas(id)
);

-- Tabela para contatos/mensagens
CREATE TABLE contatos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    assunto VARCHAR(200),
    mensagem TEXT NOT NULL,
    data_envio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('novo', 'lido', 'respondido', 'arquivado') DEFAULT 'novo'
);

-- Inserir um usuário administrador inicial
INSERT INTO usuarios (nome, email, senha, cargo) 
VALUES ('Admin', 'admin@universidade.com', '$2b$10$YOUR_HASHED_PASSWORD', 'administrador'); 