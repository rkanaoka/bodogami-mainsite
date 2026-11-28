const path = require('path');
const express = require('express');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const helmet = require('helmet');
const compression = require('compression');

const config = require('./config');
const { pool } = require('./db');
const { csrf, flash, siteLocals } = require('./middleware');

const app = express();
const root = path.join(__dirname, '..');

app.set('view engine', 'ejs');
app.set('views', path.join(root, 'views'));
if (config.trustProxy) app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(
  helmet({
    // CSP desligada: o painel permite colar scripts de analytics (Configurações → Avançado)
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  })
);
app.use(compression());

const cacheLong = { maxAge: config.isProd ? '30d' : 0 };
app.use(express.static(path.join(root, 'public'), { maxAge: config.isProd ? '7d' : 0 }));
// Bibliotecas de front-end servidas direto do node_modules (sem CDN, sem build)
app.use('/vendor/gsap', express.static(path.join(root, 'node_modules/gsap/dist'), cacheLong));
app.use('/vendor/lenis', express.static(path.join(root, 'node_modules/lenis/dist'), cacheLong));
app.use('/vendor/quill', express.static(path.join(root, 'node_modules/quill/dist'), cacheLong));

app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(express.json({ limit: '2mb' }));

app.use(
  session({
    name: 'bdg.sid',
    secret: config.sessionSecret,
    store: new MySQLStore({ createDatabaseTable: true, clearExpired: true }, pool),
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: config.isProd,
      maxAge: 1000 * 60 * 60 * 8,
    },
  })
);
app.use(flash);

// Sessão só é criada quando necessária (form de contato / painel)
app.use('/admin', csrf, require('./routes/admin'));
app.use('/', require('./routes/public'));

app.use((req, res, next) => {
  siteLocals(req, res, (err) => {
    if (err) return next(err);
    res.status(404).render('public/404', { title: 'Página não encontrada' });
  });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return;
  res.status(500).send(config.isProd ? 'Erro interno. Tente novamente em instantes.' : `<pre>${err.stack}</pre>`);
});

module.exports = app;
