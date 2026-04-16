-- Execute no MySQL para criar base e tabelas usadas pelo server.js
CREATE DATABASE IF NOT EXISTS escola;
USE escola;

CREATE TABLE IF NOT EXISTS alunos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    idade INT NOT NULL
);

CREATE TABLE IF NOT EXISTS chapas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    numero INT NOT NULL UNIQUE,
    lider VARCHAR(255) NOT NULL,
    vice VARCHAR(255) NOT NULL,
    sala VARCHAR(20) NOT NULL,
    votos INT NOT NULL DEFAULT 0
);

-- Tabela para registrar cada voto por aluno, referência a `alunos` e ao número da chapa
CREATE TABLE IF NOT EXISTS votos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    aluno_id INT NOT NULL,
    chapa_numero INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (aluno_id) REFERENCES alunos(id) ON DELETE CASCADE,
    FOREIGN KEY (chapa_numero) REFERENCES chapas(numero) ON DELETE CASCADE
);
