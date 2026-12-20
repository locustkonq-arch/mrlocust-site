const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

// Garante que a pasta backend/data exista (já protegida pelo .gitignore!)
const DATA_DIR = path.join(__dirname, 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });

// Abre (ou cria) o arquivo real do banco de dados SQLite
const DB_PATH = path.join(DATA_DIR, 'mrlocust.db');
const db = new DatabaseSync(DB_PATH);

// 1. Cria a tabela de leads se ela ainda não existir (SQL DDL)
db.exec(`
    CREATE TABLE IF NOT EXISTS leads(
    id TEXT PRIMARY KEY,
    nome TEXT NOT NULL,
    contato TEXT NOT NULL,
    ramo TEXT NOT NULL,
    mensagem TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'novo',
    criado_em TEXT NOT NULL
   ); 
`);

// 2. Prepared Statements( o '?' protege contra ataques de SQL Injection!)
const stmtInserir = db.prepare(`
    
   INSERT INTO leads(id, nome, contato, ramo, mensagem, criado_em)
    VALUES (?, ?, ?, ?, ?, ?)
`);

const stmtListarTodos = db.prepare(`
     SELECT id, nome, contato, ramo, mensagem, status, criado_em
    FROM leads
    ORDER BY criado_em DESC
`);

const stmtListarPorRamo = db.prepare(`
    SELECT id, nome, contato, ramo, mensagem, status, criado_em
    FROM leads
    WHERE ramo = ?
    ORDER BY criado_em DESC
`);

function inserirLead(lead) {
    stmtInserir.run(
        lead.id,
        lead.nome,
        lead.contato,
        lead.ramo,
        lead.mensagem,
        lead.criadoEm
    );
}

function listarLeads(ramo) {
    if(ramo) {
        return stmtListarPorRamo.all(ramo);
    }
    return stmtListarTodos.all();
}

module.exports = {inserirLead, listarLeads };