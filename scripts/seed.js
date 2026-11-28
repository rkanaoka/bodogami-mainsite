/* Carrega o conteúdo inicial (migrado do site WordPress) no banco.
   - Sem argumentos: só preenche o que estiver vazio (seguro para rodar de novo).
   - Com --force: APAGA e recria home, agenda, cardápio, FAQ, páginas e posts. */
const fs = require('fs');
const path = require('path');
const db = require('../src/db');
const data = require('../db/seed/seed-data');

const force = process.argv.includes('--force');
const wpFile = path.join(__dirname, '..', 'db', 'seed', 'wp.json');
const wp = fs.existsSync(wpFile) ? JSON.parse(fs.readFileSync(wpFile, 'utf8')) : { posts: [], pages: [] };

async function empty(table) {
  const [{ n }] = await db.query(`SELECT COUNT(*) AS n FROM ${table}`);
  return n === 0;
}
async function prepare(table) {
  if (force) { await db.query(`DELETE FROM ${table}`); return true; }
  return empty(table);
}

// Capas padrão para posts antigos sem imagem
const FALLBACK_COVERS = ['acervo-estante', 'mesa-jogando', 'pilha-jogos', 'amigos-mural', 'prateleira', 'acervo-detalhe', 'jogador', 'estante-2'].map((n) => `/uploads/seed/${n}.webp`);

(async () => {
  // Configurações: insere apenas chaves que ainda não existem (nunca sobrescreve edições)
  for (const [k, v] of Object.entries(data.settings)) {
    await db.query('INSERT IGNORE INTO settings (`key`, `value`) VALUES (?, ?)', [k, v]);
  }
  console.log('✓ configurações');

  if (await prepare('home_sections')) {
    let pos = 0;
    for (const s of data.home) {
      await db.query('INSERT INTO home_sections SET ?', [{
        position: ++pos, kind: s.kind, nav_label: s.nav_label || null, eyebrow: s.eyebrow || null,
        title: s.title || null, title_italic: s.title_italic || null, body: s.body || null,
        image: s.image || null, image_alt: s.image_alt || null,
        images: JSON.stringify(s.images || []), stats: JSON.stringify(s.stats || []),
        cta_label: s.cta_label || null, cta_url: s.cta_url || null, theme: s.theme || 'dark', is_active: 1,
      }]);
    }
    console.log(`✓ home (${data.home.length} seções)`);
  }

  if (await prepare('events')) {
    let pos = 0;
    for (const e of data.events) await db.query('INSERT INTO events SET ?', [{ position: ++pos, is_active: 1, ...e }]);
    console.log(`✓ agenda (${data.events.length} eventos)`);
  }

  if (force) await db.query('DELETE FROM menu_items');
  if (await prepare('menu_categories')) {
    let cpos = 0; let count = 0;
    for (const c of data.menu) {
      const r = await db.query('INSERT INTO menu_categories SET ?', [{ position: ++cpos, name: c.name, description: c.description || null }]);
      let ipos = 0;
      for (const [name, description, price, tags, image] of c.items) {
        await db.query('INSERT INTO menu_items SET ?', [{
          category_id: r.insertId, position: ++ipos, name, description: description || null,
          price: price ?? null, tags: tags || null, image: image || null, is_active: 1,
        }]);
        count++;
      }
    }
    console.log(`✓ cardápio (${data.menu.length} seções, ${count} itens)`);
  }

  if (await prepare('faqs')) {
    let pos = 0;
    for (const [question, answer] of data.faqs) await db.query('INSERT INTO faqs SET ?', [{ position: ++pos, question, answer }]);
    console.log(`✓ perguntas frequentes (${data.faqs.length})`);
  }

  if (await prepare('pages')) {
    const all = [...data.pages, ...wp.pages.map(({ _firstImage, ...p }) => p)];
    for (const p of all) {
      await db.query('INSERT INTO pages SET ?', [{
        slug: p.slug, title: p.title, subtitle: p.subtitle || null, hero_image: p.hero_image || null,
        content: p.content || '', seo_title: p.seo_title || null, seo_description: p.seo_description || null,
        status: p.status || 'published', show_in_menu: p.show_in_menu || 0, menu_order: p.menu_order || 0,
      }]);
    }
    console.log(`✓ páginas (${all.length})`);
  }

  if (await prepare('posts')) {
    let i = 0;
    for (const p of wp.posts) {
      await db.query('INSERT INTO posts SET ?', [{ ...p, cover_image: p.cover_image || FALLBACK_COVERS[i++ % FALLBACK_COVERS.length] }]);
    }
    console.log(`✓ blog (${wp.posts.length} posts)`);
  }

  // Biblioteca de mídia: registra os arquivos já existentes em /public/uploads
  const root = path.join(__dirname, '..', 'public', 'uploads');
  const mime = { '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.gif': 'image/gif', '.pdf': 'application/pdf' };
  let n = 0;
  const walk = (dir) => {
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]));
  };
  for (const f of walk(root)) {
    const ext = path.extname(f).toLowerCase();
    if (!mime[ext] || path.basename(f).startsWith('.')) continue;
    const url = '/uploads/' + path.relative(root, f).split(path.sep).join('/');
    const r = await db.query('INSERT IGNORE INTO media (url, original_name, mime, size) VALUES (?,?,?,?)', [url, path.basename(f), mime[ext], fs.statSync(f).size]);
    n += r.affectedRows;
  }
  console.log(`✓ mídia (${n} arquivos novos registrados)`);

  await db.pool.end();
  console.log(force ? '\nConteúdo recriado do zero.' : '\nPronto! (use --force para recriar o conteúdo do zero)');
})().catch(async (e) => { console.error('Erro no seed:', e.message); await db.pool.end(); process.exit(1); });
