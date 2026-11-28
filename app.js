// Arquivo de inicialização da aplicação.
// - Docker: `node app.js` (ver Dockerfile)
// - cPanel ("Setup Node.js App"): informe "app.js" como Application startup file.
const app = require('./src/app');
const config = require('./src/config');
const { pool } = require('./src/db');

const server = app.listen(config.port, () => {
  console.log(`Bodogami rodando em ${config.baseUrl} (porta ${config.port})`);
});

// Encerramento limpo (docker stop / restart): termina as requisições em andamento e fecha o banco
function shutdown(signal) {
  console.log(`${signal} recebido, encerrando…`);
  server.close(() => pool.end().finally(() => process.exit(0)));
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
