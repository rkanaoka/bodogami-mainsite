// Definição dos conteúdos gerenciáveis pelo painel.
// Cada recurso gera automaticamente: listagem, criação, edição, exclusão e ordenação.
//
// Tipos de campo: text, textarea, html (editor visual), image, number, price,
// checkbox, select, datetime, slug, stats (lista valor+rótulo), gallery (lista de imagens)

const SECTION_KINDS = [
  { value: 'hero', label: 'Abertura (tela cheia)' },
  { value: 'chapter', label: 'Capítulo (imagem + texto)' },
  { value: 'gallery', label: 'Galeria horizontal' },
  { value: 'events', label: 'Agenda (puxa os eventos)' },
  { value: 'visit', label: 'Visite (endereço, horários, mapa)' },
];

const THEMES = [
  { value: 'dark', label: 'Escuro (texto claro sobre a foto)' },
  { value: 'light', label: 'Claro (papel)' },
  { value: 'red', label: 'Vermelho Bodogami' },
];

module.exports = {
  home: {
    table: 'home_sections',
    label: 'Home',
    singular: 'Seção da home',
    icon: '◐',
    sortable: true,
    orderBy: 'position, id',
    help: 'Cada seção é um "capítulo" da página inicial, com efeito parallax. Arraste para reordenar.',
    list: [
      { key: 'title', label: 'Título', fmt: (r) => [r.title, r.title_italic].filter(Boolean).join(' ') || '(sem título)' },
      { key: 'kind', label: 'Tipo', fmt: (r) => (SECTION_KINDS.find((k) => k.value === r.kind) || {}).label || r.kind },
      { key: 'is_active', label: 'Visível', type: 'bool' },
    ],
    viewUrl: () => '/',
    fields: [
      { key: 'kind', label: 'Tipo de seção', type: 'select', options: SECTION_KINDS, required: true },
      { key: 'nav_label', label: 'Rótulo no menu de capítulos', help: 'Ex.: "A casa". Deixe vazio para não aparecer na navegação lateral.' },
      { key: 'eyebrow', label: 'Sobretítulo', help: 'Texto pequeno acima do título.' },
      { key: 'title', label: 'Título — linha 1' },
      { key: 'title_italic', label: 'Título — linha 2 (itálico, em destaque)' },
      { key: 'body', label: 'Texto', type: 'textarea', help: 'Use {couvert_semana} e {couvert_fds} para inserir os valores do couvert das Configurações.' },
      { key: 'image', label: 'Imagem de fundo', type: 'image' },
      { key: 'image_alt', label: 'Descrição da imagem (acessibilidade)' },
      { key: 'images', label: 'Imagens da galeria', type: 'gallery', help: 'Usado apenas no tipo "Galeria horizontal".' },
      { key: 'stats', label: 'Números em destaque', type: 'stats', help: 'Ex.: "700+" / "jogos no acervo".' },
      { key: 'cta_label', label: 'Botão — texto' },
      { key: 'cta_url', label: 'Botão — link', type: 'url' },
      { key: 'theme', label: 'Cor do fundo', type: 'select', options: THEMES },
      { key: 'is_active', label: 'Visível no site', type: 'checkbox', default: 1 },
    ],
  },

  pages: {
    table: 'pages',
    label: 'Páginas',
    singular: 'Página',
    icon: '▤',
    orderBy: 'show_in_menu DESC, menu_order, title',
    search: ['title', 'slug'],
    list: [
      { key: 'title', label: 'Título' },
      { key: 'slug', label: 'Endereço', fmt: (r) => `/${r.slug}` },
      { key: 'status', label: 'Status', type: 'status' },
      { key: 'show_in_menu', label: 'No menu', type: 'bool' },
      { key: 'updated_at', label: 'Atualizada', type: 'date' },
    ],
    viewUrl: (r) => `/${r.slug}${r.status === 'published' ? '' : '?preview=1'}`,
    fields: [
      { key: 'title', label: 'Título', required: true },
      { key: 'slug', label: 'Endereço (URL)', type: 'slug', from: 'title', prefix: '/', required: true },
      { key: 'subtitle', label: 'Subtítulo' },
      { key: 'hero_image', label: 'Imagem de capa (parallax)', type: 'image' },
      { key: 'content', label: 'Conteúdo', type: 'html' },
      { key: 'status', label: 'Status', type: 'select', options: [{ value: 'published', label: 'Publicada' }, { value: 'draft', label: 'Rascunho' }], side: true },
      { key: 'show_in_menu', label: 'Mostrar no menu principal', type: 'checkbox', side: true },
      { key: 'menu_order', label: 'Ordem no menu', type: 'number', side: true },
      { key: 'seo_title', label: 'Título para o Google', side: true },
      { key: 'seo_description', label: 'Descrição para o Google', type: 'textarea', side: true, max: 300 },
    ],
  },

  posts: {
    table: 'posts',
    label: 'Blog',
    singular: 'Post',
    icon: '✎',
    orderBy: 'COALESCE(published_at, created_at) DESC',
    search: ['title', 'slug'],
    list: [
      { key: 'title', label: 'Título' },
      { key: 'status', label: 'Status', type: 'status' },
      { key: 'published_at', label: 'Publicação', type: 'date' },
    ],
    viewUrl: (r) => `/blog/${r.slug}`,
    fields: [
      { key: 'title', label: 'Título', required: true },
      { key: 'slug', label: 'Endereço (URL)', type: 'slug', from: 'title', prefix: '/blog/', required: true },
      { key: 'excerpt', label: 'Resumo', type: 'textarea', help: 'Aparece na listagem do blog e no Google.' },
      { key: 'content', label: 'Conteúdo', type: 'html' },
      { key: 'status', label: 'Status', type: 'select', options: [{ value: 'published', label: 'Publicado' }, { value: 'draft', label: 'Rascunho' }], side: true },
      { key: 'published_at', label: 'Data de publicação', type: 'datetime', side: true, help: 'Posts com data futura ficam agendados.' },
      { key: 'cover_image', label: 'Imagem de capa', type: 'image', side: true },
    ],
  },

  events: {
    table: 'events',
    label: 'Agenda',
    singular: 'Evento',
    icon: '◷',
    sortable: true,
    orderBy: 'position, id',
    list: [
      { key: 'title', label: 'Evento' },
      { key: 'schedule_label', label: 'Quando' },
      { key: 'is_active', label: 'Visível', type: 'bool' },
    ],
    viewUrl: () => '/agenda',
    fields: [
      { key: 'title', label: 'Nome do evento', required: true },
      { key: 'schedule_label', label: 'Quando', help: 'Ex.: "Toda terça-feira, às 20h".' },
      { key: 'description', label: 'Descrição', type: 'textarea' },
      { key: 'image', label: 'Imagem', type: 'image' },
      { key: 'cta_label', label: 'Botão — texto' },
      { key: 'cta_url', label: 'Botão — link', type: 'url' },
      { key: 'is_active', label: 'Visível no site', type: 'checkbox', default: 1 },
    ],
  },

  'menu-categories': {
    table: 'menu_categories',
    label: 'Cardápio — seções',
    singular: 'Seção do cardápio',
    icon: '☰',
    sortable: true,
    orderBy: 'position, id',
    hideInNav: true,
    list: [
      { key: 'name', label: 'Seção' },
      { key: 'items_count', label: 'Itens' },
      { key: 'is_active', label: 'Visível', type: 'bool' },
    ],
    listQuery: 'SELECT c.*, (SELECT COUNT(*) FROM menu_items i WHERE i.category_id=c.id) AS items_count FROM menu_categories c ORDER BY c.position, c.id',
    viewUrl: () => '/cardapio',
    fields: [
      { key: 'name', label: 'Nome da seção', required: true },
      { key: 'description', label: 'Descrição (opcional)', type: 'textarea' },
      { key: 'is_active', label: 'Visível no site', type: 'checkbox', default: 1 },
    ],
  },

  'menu-items': {
    table: 'menu_items',
    label: 'Cardápio',
    singular: 'Item do cardápio',
    icon: '♨',
    sortable: true,
    orderBy: 'position, id',
    filter: { key: 'category_id', label: 'Seção', optionsQuery: 'SELECT id AS value, name AS label FROM menu_categories ORDER BY position, id' },
    search: ['name'],
    list: [
      { key: 'name', label: 'Item' },
      { key: 'category_name', label: 'Seção' },
      { key: 'price', label: 'Preço', type: 'price' },
      { key: 'is_active', label: 'Disponível', type: 'bool' },
    ],
    listQuery: 'SELECT i.*, c.name AS category_name FROM menu_items i JOIN menu_categories c ON c.id=i.category_id',
    listOrder: 'c.position, c.id, i.position, i.id',
    viewUrl: () => '/cardapio',
    fields: [
      { key: 'category_id', label: 'Seção', type: 'select', optionsQuery: 'SELECT id AS value, name AS label FROM menu_categories ORDER BY position, id', required: true },
      { key: 'name', label: 'Nome', required: true },
      { key: 'description', label: 'Descrição', type: 'textarea' },
      { key: 'price', label: 'Preço (R$)', type: 'price' },
      { key: 'tags', label: 'Etiquetas', help: 'Separadas por vírgula. Ex.: vegetariano, picante, mais pedido' },
      { key: 'image', label: 'Foto', type: 'image' },
      { key: 'is_active', label: 'Disponível', type: 'checkbox', default: 1 },
    ],
  },

  faqs: {
    table: 'faqs',
    label: 'Perguntas frequentes',
    singular: 'Pergunta',
    icon: '?',
    sortable: true,
    orderBy: 'position, id',
    list: [
      { key: 'question', label: 'Pergunta' },
      { key: 'is_active', label: 'Visível', type: 'bool' },
    ],
    viewUrl: () => '/contato#faq',
    fields: [
      { key: 'question', label: 'Pergunta', required: true },
      { key: 'answer', label: 'Resposta', type: 'html', required: true, small: true },
      { key: 'is_active', label: 'Visível no site', type: 'checkbox', default: 1 },
    ],
  },
};
