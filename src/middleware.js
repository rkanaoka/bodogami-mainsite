const crypto = require('crypto');
const settings = require('./lib/settings');
const db = require('./db');
const { brl, parseJson } = require('./lib/util');

// Muda a cada reinício do app → força o navegador a baixar CSS/JS novos após um deploy
const ASSET_VERSION = Date.now().toString(36);

// Token CSRF por sessão; aceito no corpo (_csrf) ou no header X-CSRF-Token.
function csrf(req, res, next) {
  if (!req.session.csrf) req.session.csrf = crypto.randomBytes(24).toString('hex');
  res.locals.csrf = req.session.csrf;
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const sent = (req.body && req.body._csrf) || req.get('x-csrf-token') || '';
    const a = Buffer.from(String(sent));
    const b = Buffer.from(req.session.csrf);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return res.status(403).send('Sessão expirada ou formulário inválido. Volte e recarregue a página.');
    }
  }
  next();
}

function flash(req, res, next) {
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;
  req.flash = (type, message) => { req.session.flash = { type, message }; };
  next();
}

function requireAuth(req, res, next) {
  if (req.session.userId) return next();
  req.session.returnTo = req.originalUrl;
  res.redirect('/admin/login');
}

// Variáveis disponíveis em todas as views públicas
async function siteLocals(req, res, next) {
  try {
    res.locals.site = await settings.all();
    res.locals.menuPages = await db.query(
      "SELECT slug, title FROM pages WHERE status='published' AND show_in_menu=1 ORDER BY menu_order, title"
    );
    res.locals.path = req.path;
    res.locals.brl = brl;
    res.locals.parseJson = parseJson;
    const s = res.locals.site;
    // Substitui marcadores nos textos da home pelos valores das Configurações
    res.locals.fill = (t) => String(t || '')
      .replace(/\{couvert_semana\}/g, s.couvert_weekday ? `R$${s.couvert_weekday}` : '')
      .replace(/\{couvert_fds\}/g, s.couvert_weekend ? `R$${s.couvert_weekend}` : '');
    res.locals.assetVersion = ASSET_VERSION;
    res.locals.fmtDate = (d) => (d ? new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' }) : '');
    next();
  } catch (e) {
    next(e);
  }
}

module.exports = { csrf, flash, requireAuth, siteLocals };
