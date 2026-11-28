// Arquivo de inicialização da aplicação.
// No cPanel ("Setup Node.js App") informe "app.js" como Application startup file.
// O Passenger define a porta automaticamente via process.env.PORT.
const app = require('./src/app');
const config = require('./src/config');

app.listen(config.port, () => {
  console.log(`Bodogami rodando em ${config.baseUrl} (porta ${config.port})`);
});
