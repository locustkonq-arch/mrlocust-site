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

// 2. Prepared Statements criados por consulta (protege contra SQL Injection e compatível com Node 22+)
function inserirLead(lead) {
  const stmt = db.prepare(`
    INSERT INTO leads (id, nome, contato, ramo, mensagem, criado_em)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    lead.id,
    lead.nome,
    lead.contato,
    lead.ramo,
    lead.mensagem,
    lead.criadoEm
  );
}

function listarLeads(ramo) {
  if (ramo) {
    const stmt = db.prepare(`
      SELECT id, nome, contato, ramo, mensagem, status, criado_em
      FROM leads
      WHERE ramo = ?
      ORDER BY criado_em DESC
    `);
    return stmt.all(ramo);
  }

  const stmt = db.prepare(`
    SELECT id, nome, contato, ramo, mensagem, status, criado_em
    FROM leads
    ORDER BY criado_em DESC
  `);
  return stmt.all();
}

module.exports = { inserirLead, listarLeads };