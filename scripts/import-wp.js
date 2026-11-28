/* Importa posts e páginas secundárias do WordPress atual (www.bodogami.com.br)
   pela API REST pública, limpa o HTML do Elementor, baixa as imagens usadas e
   grava tudo em db/seed/wp.json (que o `npm run db:seed` carrega no banco).

   Uso (uma vez, em desenvolvimento):  npm run import:wp
   Requer as devDependencies (cheerio). */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const cheerio = require('cheerio');
const { execFileSync } = require('child_process');

let CONVERT = false;
try { execFileSync('convert', ['-version'], { stdio: 'ignore' }); CONVERT = true; } catch { /* sem ImageMagick */ }
const { cleanHtml, slugify } = require('../src/lib/util');

const WP = process.env.WP_URL || 'https://www.bodogami.com.br';
const OUT = path.join(__dirname, '..', 'db', 'seed', 'wp.json');
const IMG_DIR = path.join(__dirname, '..', 'public', 'uploads', 'wp');
const UA = { 'User-Agent': 'Mozilla/5.0 (site-migration)' };

// Páginas secundárias importadas automaticamente (as principais foram reescritas à mão em seed-data.js)
const PAGES = [
  'restaurant-week', 'cardapio-one-piece', 'dia-das-maes-voucher', 'venha-conhecer',
  'parceria-cna', 'contrapartida', 'studiok', 'fmu', 'fecap', 'itiban',
];

async function getJson(url) {
  const r = await fetch(url, { headers: UA });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.json();
}

const downloaded = new Map();
async function localImage(src) {
  if (!src) return null;
  let url = src.split('?')[0];
  if (url.startsWith('//')) url = 'https:' + url;
  if (!/bodogami\.com\.br\/wp-content\/uploads\//.test(url)) return src; // externa: mantém
  if (downloaded.has(url)) return downloaded.get(url);
  const ext = (path.extname(url) || '.jpg').toLowerCase();
  const base = slugify(path.basename(url, ext)).slice(0, 60) || 'img';
  const hash = crypto.createHash('md5').update(url).digest('hex').slice(0, 6);
  // Fotos são convertidas para WEBP (máx. 1600px) se o ImageMagick estiver instalado
  const canConvert = CONVERT && /\.(jpe?g|png)$/.test(ext);
  const name = `${base}-${hash}${canConvert ? '.webp' : ext}`;
  const dest = path.join(IMG_DIR, name);
  if (!fs.existsSync(dest)) {
    const r = await fetch(url, { headers: UA });
    if (!r.ok) { console.warn('  ! imagem não baixada', url, r.status); downloaded.set(url, src); return src; }
    const buf = Buffer.from(await r.arrayBuffer());
    if (canConvert) {
      const tmp = path.join(IMG_DIR, `.tmp-${hash}${ext}`);
      fs.writeFileSync(tmp, buf);
      execFileSync('convert', [tmp, '-auto-orient', '-resize', '1600x1600>', '-strip', '-quality', '80', dest]);
      fs.rmSync(tmp);
    } else {
      fs.writeFileSync(dest, buf);
    }
  }
  const pub = `/uploads/wp/${name}`;
  downloaded.set(url, pub);
  return pub;
}

function internalLink(href) {
  if (!href) return href;
  return href
    .replace(/^https?:\/\/(www\.)?bodogami\.com\.br\/\d{4}\/\d{2}\/\d{2}\/([^/]+)\/?/, '/blog/$2')
    .replace(/^https?:\/\/(www\.)?bodogami\.com\.br\/pacotes-para-grupos\/?/, '/pacotes')
    .replace(/^https?:\/\/(www\.)?bodogami\.com\.br\/([^?#]*?)\/?(?=$|[?#])/, (m, w, p) => '/' + p);
}

// Converte o HTML do Elementor em HTML simples e semântico
async function simplify(html) {
  const $ = cheerio.load(html, null, false);
  // Remove cabeçalho/rodapé/menus/formulários/widgets que o novo site já tem
  $('nav, form, script, style, noscript, svg, .elementor-nav-menu, .elementor-menu-toggle, .elementor-widget-nav-menu, .elementor-widget-wp-widget-search, .elementor-widget-google_maps, .elementor-widget-social-icons, .elementor-widget-icon-list:has(a[href*="facebook"]), .elementor-location-header, .elementor-location-footer, .grw-row, .wp-gr, .elementor-widget-shortcode, .elementor-widget-spacer, .elementor-widget-divider').remove();
  // Títulos do Elementor viram h2/h3
  $('.elementor-heading-title').each((i, el) => {
    const tag = el.tagName && /^h[1-6]$/.test(el.tagName) ? el.tagName : 'h3';
    $(el).replaceWith(`<${tag === 'h1' ? 'h2' : tag}>${$(el).html()}</${tag === 'h1' ? 'h2' : tag}>`);
  });
  // Botões do Elementor viram links destacados
  $('a.elementor-button, a.elementor-button-link').each((i, el) => {
    const text = $(el).text().trim();
    $(el).replaceWith(`<p><a class="btn" href="${$(el).attr('href') || '#'}">${text}</a></p>`);
  });
  // Imagens: prefere a URL original (data-src / srcset maior)
  for (const el of $('img').toArray()) {
    const $el = $(el);
    const src = $el.attr('data-src') || $el.attr('src');
    // Emojis que o WordPress troca por imagens: volta para o caractere
    if (src && /s\.w\.org\/images\/core\/emoji/.test(src)) { $el.replaceWith($el.attr('alt') || ''); continue; }
    // Logos antigos repetidos no topo das landing pages: o novo header já mostra a marca
    if (!src || src.startsWith('data:') || /logo[_-]|cropped-logo/i.test(src)) { $el.remove(); continue; }
    $el.attr('src', await localImage(src));
    ['srcset', 'sizes', 'data-src', 'data-srcset', 'class', 'style', 'width', 'height'].forEach((a) => $el.removeAttr(a));
  }
  $('a').each((i, el) => { const h = $(el).attr('href'); if (h) $(el).attr('href', internalLink(h)); });
  let out = cleanHtml($.html());
  // Limpa sobras: spans vazios, parágrafos vazios, quebras repetidas
  out = out
    .replace(/<span[^>]*>\s*<\/span>/g, '')
    .replace(/<\/?span[^>]*>/g, '')
    .replace(/<p>\s*(&nbsp;|<br \/>|\s)*\s*<\/p>/g, '')
    .replace(/\s*class="[^"]*"/g, (m) => (/btn|ql-align/.test(m) ? m : ''))
    .replace(/>[ \t]*\n[\s]*</g, '>\n<')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/<p>\s*<b>\s*<\/b>\s*<\/p>/g, '')
    .replace(/\n{2,}/g, '\n')
    .trim();
  return out;
}

async function main() {
  fs.mkdirSync(IMG_DIR, { recursive: true });
  console.log('Importando posts…');
  const posts = await getJson(`${WP}/wp-json/wp/v2/posts?per_page=100&_embed=wp:featuredmedia`);
  const outPosts = [];
  for (const p of posts) {
    const fm = p._embedded && p._embedded['wp:featuredmedia'] && p._embedded['wp:featuredmedia'][0];
    const cover = fm && fm.source_url ? await localImage(fm.source_url) : null;
    let content = await simplify(p.content.rendered);
    // Sem capa definida: usa a primeira imagem do texto
    let coverImage = cover;
    if (!coverImage) { const m = content.match(/<img[^>]+src="([^"]+)"/); if (m) coverImage = m[1]; }
    const ex = cheerio.load(p.excerpt.rendered).text().replace(/\s+/g, ' ').replace(/\[…\]|\[&hellip;\]/g, '…').trim();
    outPosts.push({
      slug: p.slug,
      title: cheerio.load(p.title.rendered).text(),
      excerpt: ex.slice(0, 300),
      content,
      cover_image: coverImage,
      status: 'published',
      published_at: p.date.replace('T', ' '),
    });
    console.log('  ✓', p.slug);
  }

  console.log('Importando páginas secundárias…');
  const pages = await getJson(`${WP}/wp-json/wp/v2/pages?per_page=100`);
  const outPages = [];
  for (const slug of PAGES) {
    const p = pages.find((x) => x.slug === slug);
    if (!p) { console.warn('  ! não encontrada', slug); continue; }
    const content = await simplify(p.content.rendered);
    const first = content.match(/<img[^>]+src="([^"]+)"/);
    outPages.push({
      slug: p.slug,
      title: cheerio.load(p.title.rendered).text().replace(/\s+[–-]\s+Bodogami$/i, ''),
      subtitle: null,
      hero_image: null,
      content,
      status: 'published',
      show_in_menu: 0,
      menu_order: 0,
      _firstImage: first ? first[1] : null,
    });
    console.log('  ✓', p.slug);
  }

  fs.writeFileSync(OUT, JSON.stringify({ importedAt: new Date().toISOString(), posts: outPosts, pages: outPages }, null, 2));
  console.log(`\nGravado em ${path.relative(process.cwd(), OUT)} — ${outPosts.length} posts, ${outPages.length} páginas, ${downloaded.size} imagens.`);
}

main().catch((e) => { console.error(e); process.exit(1); });
