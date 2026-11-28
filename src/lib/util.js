const sanitizeHtml = require('sanitize-html');

function slugify(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 150);
}

// HTML vindo do editor do painel ou da importação do WordPress
function cleanHtml(html) {
  return sanitizeHtml(html || '', {
    allowedTags: [
      'h2', 'h3', 'h4', 'p', 'br', 'hr', 'strong', 'b', 'em', 'i', 'u', 's', 'a',
      'ul', 'ol', 'li', 'blockquote', 'img', 'figure', 'figcaption', 'span',
      'table', 'thead', 'tbody', 'tr', 'th', 'td', 'iframe', 'pre', 'code',
    ],
    allowedAttributes: {
      a: ['href', 'target', 'rel'],
      img: ['src', 'alt', 'width', 'height', 'loading'],
      iframe: ['src', 'width', 'height', 'allow', 'allowfullscreen', 'frameborder', 'title'],
      '*': ['class'],
    },
    allowedClasses: {
      '*': ['ql-align-center', 'ql-align-right', 'ql-align-justify', 'ql-size-large', 'ql-size-small', 'lead', 'btn', 'btn-outline'],
    },
    allowedIframeHostnames: ['www.youtube.com', 'www.youtube-nocookie.com', 'player.vimeo.com', 'www.google.com', 'calendar.google.com'],
    transformTags: {
      h1: 'h2',
      h5: 'h4',
      h6: 'h4',
      a: (tagName, attribs) => {
        if (attribs.target === '_blank') attribs.rel = 'noopener noreferrer';
        return { tagName, attribs };
      },
      img: (tagName, attribs) => ({ tagName, attribs: { ...attribs, loading: 'lazy' } }),
    },
  });
}

function stripHtml(html) {
  return sanitizeHtml(html || '', { allowedTags: [], allowedAttributes: {} }).replace(/\s+/g, ' ').trim();
}

function excerpt(html, len = 180) {
  const t = stripHtml(html);
  return t.length > len ? t.slice(0, len).replace(/\s+\S*$/, '') + '…' : t;
}

function parseJson(str, fallback) {
  if (!str) return fallback;
  try { return JSON.parse(str); } catch { return fallback; }
}

function brl(n) {
  if (n === null || n === undefined || n === '') return '';
  return Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function bool(v) {
  return v === '1' || v === 'on' || v === 'true' || v === true || v === 1 ? 1 : 0;
}

function int(v, d = 0) {
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? n : d;
}

// Somente http(s), mailto, tel, âncoras e caminhos relativos
function safeUrl(u) {
  const s = String(u || '').trim();
  if (!s) return '';
  if (/^(https?:|mailto:|tel:|\/|#)/i.test(s)) return s;
  return '';
}

module.exports = { slugify, cleanHtml, stripHtml, excerpt, parseJson, brl, bool, int, safeUrl };
