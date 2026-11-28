const express = require('express');
const rateLimit = require('express-rate-limit');
const db = require('../db');
const config = require('../config');
const { siteLocals, csrf } = require('../middleware');
const { excerpt, parseJson } = require('../lib/util');
const mailer = require('../lib/mailer');

const router = express.Router();
router.use(siteLocals);

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// ---------- Home ----------
router.get('/', wrap(async (req, res) => {
  const sections = (await db.query('SELECT * FROM home_sections WHERE is_active=1 ORDER BY position, id')).map((s) => ({
    ...s,
    images: parseJson(s.images, []),
    stats: parseJson(s.stats, []),
  }));
  const events = await db.query('SELECT * FROM events WHERE is_active=1 ORDER BY position, id');
  res.render('public/home', { title: null, sections, events, isHome: true });
}));

// ---------- Cardápio ----------
router.get('/cardapio', wrap(async (req, res) => {
  const cats = await db.query('SELECT * FROM menu_categories WHERE is_active=1 ORDER BY position, id');
  const items = await db.query('SELECT * FROM menu_items WHERE is_active=1 ORDER BY position, id');
  for (const c of cats) c.items = items.filter((i) => i.category_id === c.id);
  const page = await db.one("SELECT * FROM pages WHERE slug='cardapio' AND status='published'");
  res.render('public/menu', { title: 'Cardápio', page, categories: cats.filter((c) => c.items.length) });
}));

// ---------- Agenda ----------
router.get('/agenda', wrap(async (req, res) => {
  const events = await db.query('SELECT * FROM events WHERE is_active=1 ORDER BY position, id');
  const page = await db.one("SELECT * FROM pages WHERE slug='agenda' AND status='published'");
  res.render('public/agenda', { title: 'Agenda', page, events });
}));

// ---------- Blog ----------
router.get('/blog', wrap(async (req, res) => {
  const posts = await db.query(
    "SELECT id, slug, title, excerpt, content, cover_image, published_at FROM posts WHERE status='published' AND published_at <= NOW() ORDER BY published_at DESC"
  );
  for (const p of posts) { p.summary = p.excerpt || excerpt(p.content, 160); delete p.content; }
  res.render('public/blog', { title: 'Blog', posts });
}));

router.get('/blog/:slug', wrap(async (req, res, next) => {
  const post = await db.one("SELECT * FROM posts WHERE slug=? AND status='published' AND published_at <= NOW()", [req.params.slug]);
  if (!post) return next();
  const more = await db.query(
    "SELECT slug, title, cover_image, published_at FROM posts WHERE status='published' AND published_at <= NOW() AND id<>? ORDER BY published_at DESC LIMIT 3",
    [post.id]
  );
  res.render('public/post', { title: post.title, description: post.excerpt || excerpt(post.content, 155), ogImage: post.cover_image, post, more });
}));

// ---------- Contato ----------
const contactLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 8, standardHeaders: true, legacyHeaders: false });

async function renderContact(req, res, extra = {}) {
  const page = await db.one("SELECT * FROM pages WHERE slug='contato' AND status='published'");
  const faqs = await db.query('SELECT * FROM faqs WHERE is_active=1 ORDER BY position, id');
  res.render('public/contact', { title: 'Contato', page, faqs, form: {}, errors: [], sent: false, ...extra });
}

router.get('/contato', csrf, wrap((req, res) => renderContact(req, res, { sent: req.query.enviado === '1' })));

router.post('/contato', contactLimiter, csrf, wrap(async (req, res) => {
  const b = req.body;
  const form = {
    name: String(b.name || '').trim().slice(0, 160),
    email: String(b.email || '').trim().slice(0, 190),
    phone: String(b.phone || '').trim().slice(0, 40),
    subject: String(b.subject || '').trim().slice(0, 200),
    message: String(b.message || '').trim().slice(0, 5000),
  };
  // Honeypot anti-spam: campo invisível que humanos não preenchem
  if (b.website) return res.redirect('/contato?enviado=1');

  const errors = [];
  if (!form.name) errors.push('Informe seu nome.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.push('Informe um e-mail válido.');
  if (form.message.length < 5) errors.push('Escreva sua mensagem.');
  if (errors.length) return renderContact(req, res, { form, errors });

  await db.query('INSERT INTO messages (name, email, phone, subject, message, ip) VALUES (?,?,?,?,?,?)', [
    form.name, form.email, form.phone, form.subject, form.message, req.ip,
  ]);
  mailer.notifyContact(res.locals.site, form).catch((e) => console.error('Falha ao enviar e-mail de contato:', e.message));
  res.redirect('/contato?enviado=1#formulario');
}));

// ---------- SEO ----------
router.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(`User-agent: *\nDisallow: /admin\nSitemap: ${config.baseUrl}/sitemap.xml\n`);
});

router.get('/sitemap.xml', wrap(async (req, res) => {
  const pages = await db.query("SELECT slug, updated_at FROM pages WHERE status='published'");
  const posts = await db.query("SELECT slug, updated_at FROM posts WHERE status='published' AND published_at <= NOW()");
  const urls = [
    { loc: '/', lastmod: new Date() },
    { loc: '/cardapio' }, { loc: '/agenda' }, { loc: '/blog' }, { loc: '/contato' },
    ...pages.filter((p) => !['cardapio', 'agenda', 'contato'].includes(p.slug)).map((p) => ({ loc: `/${p.slug}`, lastmod: p.updated_at })),
    ...posts.map((p) => ({ loc: `/blog/${p.slug}`, lastmod: p.updated_at })),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${config.baseUrl}${u.loc}</loc>${u.lastmod ? `<lastmod>${new Date(u.lastmod).toISOString().slice(0, 10)}</lastmod>` : ''}</url>`)
    .join('\n')}\n</urlset>`;
  res.type('application/xml').send(xml);
}));

// ---------- Redirecionamentos das URLs antigas do WordPress ----------
const LEGACY = {
  'pacotes-para-grupos': '/pacotes',
  'bodogami-yakiteria-_-versao-2': '/empresas',
  'imprimir-aluguel': '/acervo-jogos',
  'blog-2': '/blog',
  'bodogami-restaurante-e-jogos-de-tabuleiro-copy': '/',
  'elementor-30': '/',
  'category/blog': '/blog',
  'category/sugestoes-de-jogos': '/blog',
  'loja': '/acervo-jogos',
  'delivery': '/',
  'imprimir-aluguel': '/acervo-jogos',
};
router.get(/^\/(\d{4})\/(\d{2})\/(\d{2})\/([^/]+)\/?$/, (req, res) => res.redirect(301, `/blog/${req.params[3]}`));
router.get(/^\/(category\/[^/]+)\/?$/, (req, res) => res.redirect(301, LEGACY[req.params[0]] || '/blog'));
router.get(/^\/wp-(admin|login\.php).*/, (req, res) => res.redirect(302, '/admin'));
router.get('/feed', (req, res) => res.redirect(301, '/blog'));

// ---------- Páginas do CMS (precisa ficar por último) ----------
router.get('/:slug', wrap(async (req, res, next) => {
  const slug = req.params.slug;
  if (LEGACY[slug]) {
    // Só redireciona se não existir uma página publicada com esse slug
    const exists = await db.one("SELECT id FROM pages WHERE slug=? AND status='published'", [slug]);
    if (!exists) return res.redirect(301, LEGACY[slug]);
  }
  const preview = req.query.preview === '1' && req.session && req.session.userId;
  const page = await db.one(`SELECT * FROM pages WHERE slug=? ${preview ? '' : "AND status='published'"}`, [slug]);
  if (page) {
    return res.render('public/page', {
      title: page.seo_title || page.title,
      description: page.seo_description || excerpt(page.content, 155),
      ogImage: page.hero_image,
      page,
    });
  }
  const post = await db.one("SELECT slug FROM posts WHERE slug=? AND status='published'", [slug]);
  if (post) return res.redirect(301, `/blog/${post.slug}`);
  next();
}));

module.exports = router;
