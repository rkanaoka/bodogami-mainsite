/* Cria (ou redefine a senha de) um usuário do painel.
   Uso: npm run admin:create -- "Seu Nome" email@dominio.com.br "senha-forte"
   Sem senha, uma senha aleatória é gerada e exibida. */
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const db = require('../src/db');

(async () => {
  const [name, emailArg, passArg] = process.argv.slice(2);
  const email = String(emailArg || '').trim().toLowerCase();
  if (!name || !/^[^\s@]+@[^\s@]+$/.test(email)) {
    console.log('Uso: npm run admin:create -- "Nome" email@dominio.com.br [senha]');
    process.exit(1);
  }
  const password = passArg || crypto.randomBytes(9).toString('base64url');
  if (password.length < 8) { console.log('A senha precisa ter pelo menos 8 caracteres.'); process.exit(1); }
  const hash = await bcrypt.hash(password, 10);
  await db.query(
    'INSERT INTO users (name, email, password_hash) VALUES (?,?,?) ON DUPLICATE KEY UPDATE name=VALUES(name), password_hash=VALUES(password_hash)',
    [name, email, hash]
  );
  console.log(`✓ Usuário ${email} pronto.${passArg ? '' : `\n  Senha gerada: ${password}\n  (troque em Painel → Usuários depois do primeiro acesso)`}`);
  await db.pool.end();
})().catch(async (e) => { console.error(e.message); await db.pool.end(); process.exit(1); });
