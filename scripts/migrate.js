// Cria as tabelas (idempotente: pode rodar quantas vezes quiser).
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const config = require('../src/config');

(async () => {
  const sql = fs.readFileSync(path.join(__dirname, '..', 'db', 'schema.sql'), 'utf8');
  const conn = await mysql.createConnection({ ...config.db, multipleStatements: true, charset: 'utf8mb4' });
  await conn.query(sql);
  await conn.end();
  console.log(`✓ Tabelas criadas/atualizadas no banco "${config.db.database}".`);
})().catch((e) => { console.error('Erro na migração:', e.message); process.exit(1); });
