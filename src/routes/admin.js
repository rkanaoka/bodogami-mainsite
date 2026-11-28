const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const multer = require('multer');
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit');

const db = require('../db');
const config = require('../config');
const settings = require('../lib/settings');
const resources = require('../admin/resources');
const { requireAuth } = require('../middleware');
const { slugify, cleanHtml, bool, int, safeUrl, brl, stripHtml } = require('../lib/util');

const router = express.Router();
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

router.use((req, res, next) => {
  res.locals.resources = resources;
  res.locals.path = req.path;
  res.locals.brl = brl;
  res.locals.user = null;
  res.set('Cache-Control', 'no-store');
  res.set('X-Robots-Tag', 'noindex');
  next();
});

// ---------------- Login ----------------
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false,
  handler: (req, res) => res.status(429).render('admin/login', { error: 'Muitas tentativas. Aguarde 15 minutos.', email: '' }) });

router.get('/login', (req, res) => {
  if (req.session.userId) return res.redirect('/admin');
  res.render('admin/login', { error: null, email: '' });
});

router.post('/login', loginLimiter, wrap(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const user = await db.one('SELECT * FROM users WHERE email=?', [email]);
  const ok = user && (await bcrypt.compare(String(req.body.password || ''), user.password_hash));
  if (!ok) return res.status(401).render('admin/login', { error: 'E-mail ou senha incorretos.', email });
  const returnTo = req.session.returnTo;
  req.session.regenerate((err) => {
    if (err) throw err;
    req.session.userId = user.id;
    req.session.csrf = crypto.randomBytes(24).toString('hex');
    db.query('UPDATE users SET last_login_at=NOW() WHERE id=?', [user.id]).catch(() => {});
    res.redirect(returnTo && returnTo.startsWith('/admin') ? returnTo : '/admin');
  });
}));

router.post('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/admin/login'));
});

// ---------------- Tudo abaixo exige login ----------------
router.use(requireAuth);
router.use(wrap(async (req, res, next) => {
  res.locals.user = await db.one('SELECT id, name, email FROM users WHERE id=?', [req.session.userId]);
  if (!res.locals.user) return req.session.destroy(() => res.redirect('/admin/login'));
  const [{ n }] = await db.query('SELECT COUNT(*) AS n FROM messages WHERE read_at IS NULL');
  res.locals.unread = n;
  next();
}));

router.get('/', wrap(async (req, res) => {
  const count = async (sql) => (await db.query(sql))[0].n;
  const stats = {
    pages: await count("SELECT COUNT(*) n FROM pages WHERE status='published'"),
    posts: await count("SELECT COUNT(*) n FROM posts WHERE status='published'"),
    menu: await count('SELECT COUNT(*) n FROM menu_items WHERE is_active=1'),
    events: await count('SELECT COUNT(*) n FROM events WHERE is_active=1'),
  };
  const messages = await db.query('SELECT * FROM messages ORDER BY created_at DESC LIMIT 5');
  const recent = await db.query("(SELECT 'pages' AS res, id, title, updated_at FROM pages) UNION ALL (SELECT 'posts', id, title, updated_at FROM posts) ORDER BY updated_at DESC LIMIT 6");
  res.render('admin/dashboard', { title: 'Painel', stats, messages, recent });
}));

// ---------------- Configurações ----------------
router.get('/settings', wrap(async (req, res) => {
  settings.invalidate();
  res.render('admin/settings', { title: 'Configurações', fields: settings.FIELDS, values: await settings.all() });
}));
router.post('/settings', wrap(async (req, res) => {
  await settings.save(req.body);
  req.flash('success', 'Configurações salvas.');
  res.redirect('/admin/settings');
}));

// ---------------- Mídia ----------------
const ALLOWED_MIME = {
  'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif',
  'image/svg+xml': '.svg', 'application/pdf': '.pdf', 'video/mp4': '.mp4',
};
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      const d = new Date();
      const dir = path.join(config.uploadDir, String(d.getFullYear()), String(d.getMonth() + 1).padStart(2, '0'));
      fs.mkdirSync(dir, { recursive: true });
      cb(null, dir);
    },
    filename: (req, file, cb) => {
      const base = slugify(path.parse(file.originalname).name).slice(0, 60) || 'arquivo';
      cb(null, `${base}-${crypto.randomBytes(3).toString('hex')}${ALLOWED_MIME[file.mimetype]}`);
    },
  }),
  limits: { fileSize: config.maxUploadMb * 1024 * 1024, files: 20 },
  fileFilter: (req, file, cb) => cb(null, Boolean(ALLOWED_MIME[file.mimetype])),
});

function publicUrl(absPath) {
  return '/uploads/' + path.relative(config.uploadDir, absPath).split(path.sep).join('/');
}

router.get('/media', wrap(async (req, res) => {
  const items = await db.query('SELECT * FROM media ORDER BY created_at DESC, id DESC LIMIT 500');
  if (req.query.format === 'json') return res.json(items);
  res.render('admin/media', { title: 'Mídia', items });
}));

router.post('/media', (req, res, next) => {
  upload.array('files')(req, res, async (err) => {
    try {
      if (err) throw err;
      const files = req.files || [];
      const saved = [];
      for (const f of files) {
        const url = publicUrl(f.path);
        await db.query('INSERT INTO media (url, original_name, mime, size) VALUES (?,?,?,?)', [url, f.originalname.slice(0, 250), f.mimetype, f.size]);
        saved.push({ url, original_name: f.originalname, mime: f.mimetype });
      }
      if (req.get('accept')?.includes('application/json')) return res.json({ files: saved });
      req.flash(saved.length ? 'success' : 'error', saved.length ? `${saved.length} arquivo(s) enviado(s).` : 'Nenhum arquivo válido (use JPG, PNG, WEBP, GIF, SVG, PDF ou MP4).');
      res.redirect('/admin/media');
    } catch (e) {
      const msg = e.code === 'LIMIT_FILE_SIZE' ? `Arquivo maior que ${config.maxUploadMb} MB.` : e.message;
      if (req.get('accept')?.includes('application/json')) return res.status(400).json({ error: msg });
      req.flash('error', msg);
      res.redirect('/admin/media');
    }
  });
});

router.post('/media/:id/alt', wrap(async (req, res) => {
  await db.query('UPDATE media SET alt=? WHERE id=?', [String(req.body.alt || '').slice(0, 250), int(req.params.id)]);
  res.json({ ok: true });
}));

router.post('/media/:id/delete', wrap(async (req, res) => {
  const m = await db.one('SELECT * FROM media WHERE id=?', [int(req.params.id)]);
  if (m) {
    const abs = path.join(config.uploadDir, m.url.replace(/^\/uploads\//, ''));
    if (abs.startsWith(config.uploadDir)) fs.rm(abs, { force: true }, () => {});
    await db.query('DELETE FROM media WHERE id=?', [m.id]);
    req.flash('success', 'Arquivo excluído.');
  }
  res.redirect('/admin/media');
}));

// ---------------- Mensagens ----------------
router.get('/messages', wrap(async (req, res) => {
  const items = await db.query('SELECT * FROM messages ORDER BY created_at DESC LIMIT 300');
  res.render('admin/messages', { title: 'Mensagens', items });
}));
router.get('/messages/:id', wrap(async (req, res, next) => {
  const m = await db.one('SELECT * FROM messages WHERE id=?', [int(req.params.id)]);
  if (!m) return next();
  if (!m.read_at) await db.query('UPDATE messages SET read_at=NOW() WHERE id=?', [m.id]);
  res.render('admin/message', { title: 'Mensagem', m });
}));
router.post('/messages/:id/delete', wrap(async (req, res) => {
  await db.query('DELETE FROM messages WHERE id=?', [int(req.params.id)]);
  req.flash('success', 'Mensagem excluída.');
  res.redirect('/admin/messages');
}));

// ---------------- Usuários ----------------
router.get('/users', wrap(async (req, res) => {
  const items = await db.query('SELECT id, name, email, last_login_at, created_at FROM users ORDER BY name');
  res.render('admin/users', { title: 'Usuários', items });
}));
router.post('/users', wrap(async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (!name || !/^[^\s@]+@[^\s@]+$/.test(email) || password.length < 8) {
    req.flash('error', 'Preencha nome, e-mail válido e senha com pelo menos 8 caracteres.');
    return res.redirect('/admin/users');
  }
  try {
    await db.query('INSERT INTO users (name, email, password_hash) VALUES (?,?,?)', [name, email, await bcrypt.hash(password, 10)]);
    req.flash('success', `Usuário ${email} criado.`);
  } catch (e) {
    req.flash('error', e.code === 'ER_DUP_ENTRY' ? 'Já existe um usuário com esse e-mail.' : e.message);
  }
  res.redirect('/admin/users');
}));
router.post('/users/:id/delete', wrap(async (req, res) => {
  const id = int(req.params.id);
  if (id === req.session.userId) req.flash('error', 'Você não pode excluir o próprio usuário.');
  else { await db.query('DELETE FROM users WHERE id=?', [id]); req.flash('success', 'Usuário excluído.'); }
  res.redirect('/admin/users');
}));
router.post('/account/password', wrap(async (req, res) => {
  const u = await db.one('SELECT * FROM users WHERE id=?', [req.session.userId]);
  const { current, password } = req.body;
  if (!(await bcrypt.compare(String(current || ''), u.password_hash))) req.flash('error', 'Senha atual incorreta.');
  else if (String(password || '').length < 8) req.flash('error', 'A nova senha precisa ter pelo menos 8 caracteres.');
  else {
    await db.query('UPDATE users SET password_hash=? WHERE id=?', [await bcrypt.hash(password, 10), u.id]);
    req.flash('success', 'Senha alterada.');
  }
  res.redirect('/admin/users');
}));

// ---------------- CRUD genérico ----------------
function getRes(req) {
  const r = resources[req.params.res];
  if (!r) return null;
  return { ...r, key: req.params.res };
}

async function loadOptions(r) {
  const opts = {};
  for (const f of r.fields) if (f.optionsQuery) opts[f.key] = await db.query(f.optionsQuery);
  return opts;
}

function toDbValue(f, raw) {
  switch (f.type) {
    // hidden "0" + checkbox "1" chegam como ['0','1'] quando marcado: vale o último
    case 'checkbox': return bool(Array.isArray(raw) ? raw[raw.length - 1] : raw);
    case 'number': return int(raw);
    case 'price': {
      const s = String(raw ?? '').trim().replace(/[^\d,.-]/g, '');
      if (!s) return null;
      const n = Number(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s);
      return Number.isFinite(n) ? n : null;
    }
    case 'html': return cleanHtml(raw);
    case 'slug': return slugify(raw);
    case 'url': case 'image': return safeUrl(raw) || null;
    case 'datetime': return raw ? String(raw).replace('T', ' ') : null;
    case 'select': return raw === '' || raw === undefined ? null : String(raw);
    case 'stats': {
      const values = [].concat(raw?.value || []);
      const labels = [].concat(raw?.label || []);
      const list = values.map((v, i) => ({ value: String(v).trim(), label: String(labels[i] || '').trim() })).filter((s) => s.value || s.label);
      return JSON.stringify(list);
    }
    case 'gallery': {
      const list = [].concat(raw || []).map(safeUrl).filter(Boolean);
      return JSON.stringify(list);
    }
    default: {
      const s = String(raw ?? '').trim();
      return f.max ? s.slice(0, f.max) : s;
    }
  }
}

function collect(r, body) {
  const data = {};
  const errors = [];
  for (const f of r.fields) {
    let v = toDbValue(f, body[f.key]);
    if (f.type === 'slug' && !v && f.from) v = slugify(body[f.from]);
    const empty = v === null || v === '' || (f.type === 'html' && !stripHtml(v) && !/<img|<iframe/.test(v));
    if (f.required && empty) errors.push(`O campo "${f.label}" é obrigatório.`);
    data[f.key] = v;
  }
  return { data, errors };
}

router.get('/:res', wrap(async (req, res, next) => {
  const r = getRes(req);
  if (!r) return next();
  const where = [];
  const params = [];
  const alias = r.listQuery && r.listQuery.includes(' i JOIN ') ? 'i.' : '';
  if (r.filter && req.query[r.filter.key]) { where.push(`${alias}${r.filter.key}=?`); params.push(req.query[r.filter.key]); }
  const q = String(req.query.q || '').trim();
  if (q && r.search) { where.push('(' + r.search.map((c) => `${alias}${c} LIKE ?`).join(' OR ') + ')'); r.search.forEach(() => params.push(`%${q}%`)); }
  let sql;
  if (r.listQuery && !r.listOrder) sql = r.listQuery;
  else sql = `${r.listQuery || `SELECT * FROM ${r.table}`}${where.length ? ' WHERE ' + where.join(' AND ') : ''} ORDER BY ${r.listOrder || r.orderBy}`;
  const items = await db.query(sql, params);
  const filterOptions = r.filter ? await db.query(r.filter.optionsQuery) : [];
  res.render('admin/list', { title: r.label, r, items, q, filterOptions, filterValue: req.query[r.filter?.key] || '' });
}));

router.get('/:res/new', wrap(async (req, res, next) => {
  const r = getRes(req);
  if (!r) return next();
  const item = {};
  for (const f of r.fields) if (f.default !== undefined) item[f.key] = f.default;
  if (r.filter && req.query[r.filter.key]) item[r.filter.key] = req.query[r.filter.key];
  if (r.table === 'posts') { item.status = 'published'; item.published_at = new Date(); }
  if (r.table === 'pages') item.status = 'published';
  res.render('admin/form', { title: `Novo: ${r.singular}`, r, item, options: await loadOptions(r), errors: [] });
}));

router.post('/:res/reorder', wrap(async (req, res, next) => {
  const r = getRes(req);
  if (!r || !r.sortable) return next();
  const ids = [].concat(req.body.ids || []).map((x) => int(x)).filter(Boolean);
  for (let i = 0; i < ids.length; i++) await db.query(`UPDATE ${r.table} SET position=? WHERE id=?`, [i + 1, ids[i]]);
  res.json({ ok: true });
}));

router.post('/:res', wrap(async (req, res, next) => {
  const r = getRes(req);
  if (!r) return next();
  const { data, errors } = collect(r, req.body);
  if (errors.length) return res.status(422).render('admin/form', { title: `Novo: ${r.singular}`, r, item: data, options: await loadOptions(r), errors });
  if (r.sortable) {
    const [{ m }] = await db.query(`SELECT COALESCE(MAX(position),0) AS m FROM ${r.table}`);
    data.position = m + 1;
  }
  try {
    const result = await db.query(`INSERT INTO ${r.table} SET ?`, [data]);
    req.flash('success', `${r.singular} criado(a).`);
    res.redirect(`/admin/${r.key}/${result.insertId}/edit`);
  } catch (e) {
    if (e.code !== 'ER_DUP_ENTRY') throw e;
    res.status(422).render('admin/form', { title: `Novo: ${r.singular}`, r, item: data, options: await loadOptions(r), errors: ['Já existe um item com esse endereço (URL). Escolha outro.'] });
  }
}));

router.get('/:res/:id/edit', wrap(async (req, res, next) => {
  const r = getRes(req);
  if (!r) return next();
  const item = await db.one(`SELECT * FROM ${r.table} WHERE id=?`, [int(req.params.id)]);
  if (!item) return next();
  res.render('admin/form', { title: `Editar: ${r.singular}`, r, item, options: await loadOptions(r), errors: [] });
}));

router.post('/:res/:id', wrap(async (req, res, next) => {
  const r = getRes(req);
  if (!r) return next();
  const id = int(req.params.id);
  const { data, errors } = collect(r, req.body);
  if (errors.length) return res.status(422).render('admin/form', { title: `Editar: ${r.singular}`, r, item: { ...data, id }, options: await loadOptions(r), errors });
  try {
    await db.query(`UPDATE ${r.table} SET ? WHERE id=?`, [data, id]);
  } catch (e) {
    if (e.code !== 'ER_DUP_ENTRY') throw e;
    return res.status(422).render('admin/form', { title: `Editar: ${r.singular}`, r, item: { ...data, id }, options: await loadOptions(r), errors: ['Já existe um item com esse endereço (URL). Escolha outro.'] });
  }
  if (r.table === 'pages') settings.invalidate();
  req.flash('success', 'Alterações salvas.');
  res.redirect(`/admin/${r.key}/${id}/edit`);
}));

router.post('/:res/:id/duplicate', wrap(async (req, res, next) => {
  const r = getRes(req);
  if (!r) return next();
  const item = await db.one(`SELECT * FROM ${r.table} WHERE id=?`, [int(req.params.id)]);
  if (!item) return next();
  delete item.id; delete item.created_at; delete item.updated_at;
  if ('slug' in item) item.slug = `${item.slug}-copia-${crypto.randomBytes(2).toString('hex')}`;
  if ('title' in item) item.title = `${item.title} (cópia)`;
  if ('status' in item) item.status = 'draft';
  if ('is_active' in item) item.is_active = 0;
  const result = await db.query(`INSERT INTO ${r.table} SET ?`, [item]);
  req.flash('success', 'Cópia criada (oculta até você publicar).');
  res.redirect(`/admin/${r.key}/${result.insertId}/edit`);
}));

router.post('/:res/:id/delete', wrap(async (req, res, next) => {
  const r = getRes(req);
  if (!r) return next();
  await db.query(`DELETE FROM ${r.table} WHERE id=?`, [int(req.params.id)]);
  req.flash('success', `${r.singular} excluído(a).`);
  res.redirect(`/admin/${r.key}`);
}));

module.exports = router;
