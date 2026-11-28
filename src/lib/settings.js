const db = require('../db');

// Campos editáveis em Admin → Configurações. A ordem aqui é a ordem do formulário.
const FIELDS = [
  { group: 'Geral', key: 'site_name', label: 'Nome do site' },
  { group: 'Geral', key: 'site_tagline', label: 'Slogan / descrição curta (SEO)' },
  { group: 'Geral', key: 'site_description', label: 'Descrição padrão (SEO)', type: 'textarea' },
  { group: 'Geral', key: 'og_image', label: 'Imagem de compartilhamento (URL)', type: 'image' },
  { group: 'Contato', key: 'address', label: 'Endereço' },
  { group: 'Contato', key: 'address_note', label: 'Referência / como chegar', type: 'textarea' },
  { group: 'Contato', key: 'maps_url', label: 'Link do Google Maps' },
  { group: 'Contato', key: 'maps_embed', label: 'URL de incorporação do mapa (iframe src)' },
  { group: 'Contato', key: 'phone', label: 'Telefone (exibição)' },
  { group: 'Contato', key: 'whatsapp', label: 'WhatsApp (somente números, com DDI)' },
  { group: 'Contato', key: 'email', label: 'E-mail de atendimento' },
  { group: 'Contato', key: 'contact_notify_email', label: 'Receber mensagens do formulário em' },
  { group: 'Funcionamento', key: 'hours', label: 'Horários (um por linha: "Seg. a Qui. | 11:00 às 22:00")', type: 'textarea' },
  { group: 'Funcionamento', key: 'couvert_weekday', label: 'Couvert lúdico — seg. a sex. (R$)' },
  { group: 'Funcionamento', key: 'couvert_weekend', label: 'Couvert lúdico — fins de semana e feriados (R$)' },
  { group: 'Links', key: 'reservation_url', label: 'Link de reservas' },
  { group: 'Links', key: 'delivery_url', label: 'Link do delivery (iFood)' },
  { group: 'Links', key: 'games_catalog_url', label: 'Link do acervo de jogos' },
  { group: 'Links', key: 'menu_pdf_url', label: 'Cardápio em PDF (opcional)', type: 'image' },
  { group: 'Redes sociais', key: 'instagram', label: 'Instagram (URL)' },
  { group: 'Redes sociais', key: 'facebook', label: 'Facebook (URL)' },
  { group: 'Redes sociais', key: 'youtube', label: 'YouTube (URL)' },
  { group: 'Redes sociais', key: 'tiktok', label: 'TikTok (URL)' },
  { group: 'Rodapé', key: 'company_name', label: 'Razão social' },
  { group: 'Rodapé', key: 'cnpj', label: 'CNPJ' },
  { group: 'Avançado', key: 'head_scripts', label: 'Código extra no <head> (Google Analytics, Pixel…)', type: 'code' },
];

let cache = null;
let cacheAt = 0;

async function all() {
  if (cache && Date.now() - cacheAt < 30_000) return cache;
  const rows = await db.query('SELECT `key`, `value` FROM settings');
  const s = {};
  for (const r of rows) s[r.key] = r.value || '';
  s.hoursList = (s.hours || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [days, time] = l.split('|').map((x) => (x || '').trim());
      return { days, time: time || '' };
    });
  s.whatsappUrl = s.whatsapp ? `https://wa.me/${s.whatsapp.replace(/\D/g, '')}` : '';
  cache = s;
  cacheAt = Date.now();
  return s;
}

async function save(values) {
  const keys = FIELDS.map((f) => f.key);
  for (const k of keys) {
    if (!(k in values)) continue;
    await db.query(
      'INSERT INTO settings (`key`, `value`) VALUES (?, ?) ON DUPLICATE KEY UPDATE `value` = VALUES(`value`)',
      [k, String(values[k] ?? '').trim()]
    );
  }
  invalidate();
}

function invalidate() {
  cache = null;
}

module.exports = { FIELDS, all, save, invalidate };
