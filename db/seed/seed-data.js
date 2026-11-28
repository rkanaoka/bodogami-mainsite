/* Conteúdo inicial do site, migrado de www.bodogami.com.br (nov/2026).
   Tudo aqui pode ser editado depois pelo painel /admin. */
const U = '/uploads/seed/';
const RESERVA = 'https://widget.getinapp.com.br/v1LyA26L';
const WHATS = 'https://wa.me/5511977028516';

const settings = {
  site_name: 'Bodogami',
  site_tagline: 'Restaurante e café com jogos de tabuleiro na Liberdade',
  site_description: 'A Bodogami mistura gastronomia japonesa com mais de mil jogos de tabuleiro. Restaurante lúdico na Av. da Liberdade, 456 — São Paulo. Venha comer, beber e jogar!',
  og_image: '/img/og.jpg',
  address: 'Av. da Liberdade, 456 — Liberdade, São Paulo – SP',
  address_note: 'Próximo à Praça da Liberdade, na mesma quadra da FECAP. 200 m da Estação Liberdade do metrô (saída 2) e estacionamentos a menos de 100 m.',
  maps_url: 'https://maps.google.com/?cid=15229366003196587158',
  maps_embed: 'https://www.google.com/maps?q=Bodogami%2C+Av.+da+Liberdade%2C+456+-+Liberdade%2C+S%C3%A3o+Paulo&output=embed',
  phone: '(11) 97702-8516',
  whatsapp: '5511977028516',
  email: 'atendimento@bodogami.com.br',
  contact_notify_email: 'atendimento@bodogami.com.br',
  hours: 'Seg. a Qui. | 11:00 às 22:00\nSex. e Sáb. | 11:00 às 22:30\nDomingo | 11:00 às 21:00',
  couvert_weekday: '28',
  couvert_weekend: '38',
  reservation_url: RESERVA,
  delivery_url: 'https://www.ifood.com.br/delivery/sao-paulo-sp/bodogami-cafe-e-restaurante-liberdade/8500363d-3c50-4695-87d9-8466177bc973',
  games_catalog_url: 'https://bodogami.acervodejogos.com.br/',
  menu_pdf_url: U + 'cardapio-bodogami.pdf',
  instagram: 'https://www.instagram.com/bodogami/',
  facebook: 'https://www.facebook.com/bodogami',
  youtube: 'https://www.youtube.com/channel/UCpBl80TYGaLiSLDg0E7IBhQ',
  tiktok: '',
  company_name: 'BODOGAMI JOGOS LTDA – ME',
  cnpj: '26.391.907/0001-12',
  head_scripts: '',
};

// Capítulos da home, na ordem
const home = [
  {
    kind: 'hero', theme: 'dark',
    eyebrow: 'Restaurante lúdico · Liberdade, São Paulo',
    title: 'Comer, beber', title_italic: 'e jogar.',
    body: 'Gastronomia japonesa e mais de mil jogos de tabuleiro na mesma mesa. Desconecte do mundo e conecte-se com quem está com você.',
    image: U + 'estante-2.webp', image_alt: 'Salão da Bodogami com mural de torii, teto de hexágonos e estantes de jogos',
    cta_label: 'Reservar mesa', cta_url: RESERVA,
  },
  {
    kind: 'chapter', theme: 'dark', nav_label: 'A casa',
    eyebrow: 'Diversão offline',
    title: 'Desconecte do mundo.', title_italic: 'Conecte-se à mesa.',
    body: 'O lugar perfeito para reunir amigos e família e criar aquelas memórias nostálgicas que dão saudade.\n\nNão sabe jogar? Pode vir sem medo: nossos monitores sugerem e ensinam jogos selecionados do acervo.',
    image: U + 'amigos-mural.webp', image_alt: 'Amigos jogando Takenoko em frente ao mural da Bodogami',
    stats: [{ value: '1.000+', label: 'jogos no acervo' }, { value: '3.500', label: 'jogadores por mês' }, { value: '2016', label: 'desde' }],
    cta_label: 'Nossa história', cta_url: '/sobre',
  },
  {
    kind: 'chapter', theme: 'light', nav_label: 'A cozinha',
    eyebrow: 'Gastronomia japonesa all day',
    title: 'Do lamen artesanal', title_italic: 'ao dango da sobremesa.',
    body: 'Cardápio completo para almoço, jantar, café da tarde e happy hour. Nosso lamen tem massa e caldo de produção própria, com umami 100% natural dos ingredientes.\n\nTem opções vegetarianas, sandos, donburis, karê e drinks temáticos para acompanhar a partida.',
    image: U + 'pratos-mesa.webp', image_alt: 'Mesa com donburis, karê e porções da Bodogami',
    cta_label: 'Ver cardápio', cta_url: '/cardapio',
  },
  {
    kind: 'gallery', theme: 'dark',
    eyebrow: 'Da cozinha para a mesa',
    title: 'Feito para dividir', title_italic: 'entre uma rodada e outra.',
    images: ['lamen-hashi', 'karaage-chopp', 'parfait', 'lamen-mesa', 'frito-crocante', 'sobremesa-oreo', 'korokke', 'drink-fireteam', 'tartelete', 'mini-burguer'].map((n) => U + n + '.webp'),
    cta_label: 'Cardápio completo', cta_url: '/cardapio',
  },
  {
    kind: 'chapter', theme: 'red', nav_label: 'O acervo',
    eyebrow: 'Couvert lúdico',
    title: 'Mais de mil jogos.', title_italic: 'Jogue quanto quiser.',
    body: 'Para jogar no restaurante é cobrado o couvert lúdico, por pessoa, para jogar quantos jogos quiser e pelo tempo que quiser. Só paga quem for jogar: veio só para comer? Não tem couvert.',
    image: U + 'acervo-estante.webp', image_alt: 'Estante com jogos de tabuleiro',
    stats: [{ value: '{couvert_semana}', label: 'seg. a sex.' }, { value: '{couvert_fds}', label: 'fins de semana e feriados' }],
    cta_label: 'Alugar jogos', cta_url: '/acervo-jogos',
  },
  {
    kind: 'events', theme: 'dark', nav_label: 'Agenda',
    eyebrow: 'Toda semana tem',
    title: 'Trivia, Dojo', title_italic: 'e happy hour.',
    body: 'Eventos e promoções fixas da casa. Em feriados e emendas a programação pode mudar — confirme com a gente pelo WhatsApp.',
    image: U + 'trivia-trofeu.webp',
    cta_label: 'Agenda completa', cta_url: '/agenda',
  },
  {
    kind: 'chapter', theme: 'dark', nav_label: 'Grupos',
    eyebrow: 'Aniversários, empresas e happy hours',
    title: 'Traga a turma.', title_italic: 'A gente cuida do resto.',
    body: 'Pacotes para grupos a partir de 10 pessoas com porções, couvert lúdico e bebidas. Também fazemos buffet corporativo, trivia personalizada e monitoria de jogos exclusiva para o seu evento.',
    image: U + 'evento-grupo.webp', image_alt: 'Salão cheio durante um evento na Bodogami',
    stats: [{ value: '10+', label: 'pessoas por pacote' }, { value: '4h', label: 'de diversão' }],
    cta_label: 'Ver pacotes', cta_url: '/pacotes',
  },
  {
    kind: 'chapter', theme: 'light', nav_label: 'Locação',
    eyebrow: 'Locadora de jogos',
    title: 'A diversão', title_italic: 'continua em casa.',
    body: 'Todo o acervo está disponível para locação: alugue por 7 dias a partir de R$10, ou assine um plano e troque de jogo quantas vezes quiser, sem fidelidade.',
    image: U + 'pilha-jogos.webp', image_alt: 'Pilha de jogos de tabuleiro',
    stats: [{ value: 'R$10', label: 'a partir de' }, { value: '7 dias', label: 'por locação' }],
    cta_label: 'Como funciona', cta_url: '/acervo-jogos',
  },
  {
    kind: 'visit', theme: 'light', nav_label: 'Visite',
    eyebrow: 'Venha conhecer',
    title: 'Av. da Liberdade,', title_italic: '456.',
    body: 'Venha direto ou reserve sua mesa. Aos fins de semana e feriados, as reservas são para a abertura da casa, das 11h às 12h.',
    image: U + 'fachada.webp', image_alt: 'Letreiro da Bodogami na fachada',
    cta_label: 'Dúvidas frequentes', cta_url: '/contato#faq',
  },
];

const events = [
  {
    title: 'Noite de Trivia', schedule_label: 'Toda terça-feira, às 20h',
    description: 'Nosso principal evento! Reúna o seu time e teste seus conhecimentos em quizzes temáticos. A inscrição está inclusa no couvert lúdico — reserve sua mesa para garantir a participação.\n\nEntre no grupo de WhatsApp “Bodogami – Trivia Clube” para saber os próximos temas e datas.',
    image: U + 'trivia-trofeu.webp', cta_label: 'Ranking da Liga de Trivia', cta_url: 'https://trivia.bodogami.tech/dashboardtrivia',
  },
  {
    title: 'Dojo do Tabuleiro', schedule_label: 'Toda quarta-feira, às 17h',
    description: 'Encontro para quem quer conhecer jogos e jogadores novos. Combine uma mesa pelo grupo de WhatsApp ou venha direto e encontre uma mesa aberta. A partir da segunda presença consecutiva, o couvert lúdico é por nossa conta.\n\nGame designers procurando voluntários para playtests também são bem-vindos!',
    image: U + 'mesa-jogando.webp', cta_label: 'Regras do Dojo', cta_url: '/dojo-do-tabuleiro-regras-de-conduta',
  },
  {
    title: 'Double Chopp', schedule_label: 'Toda quinta-feira, até às 20h',
    description: 'A cada 2 chopps Pilsen 300 ml, pague apenas 1. Promoção por tempo limitado e sujeita à disponibilidade — confirme pelo WhatsApp antes de vir.',
    image: U + 'karaage-chopp.webp', cta_label: 'Confirmar no WhatsApp', cta_url: WHATS,
  },
  {
    title: 'Double Caipirinha', schedule_label: 'Toda sexta-feira, até às 20h',
    description: 'A cada 2 caipirinhas (qualquer sabor), pague apenas 1. Promoção por tempo limitado e sujeita à disponibilidade.',
    image: U + 'drink-fireteam.webp', cta_label: 'Confirmar no WhatsApp', cta_url: WHATS,
  },
  {
    title: 'Corujão Bodogami', schedule_label: 'Datas especiais, das 23h às 6h',
    description: 'A madrugada mais divertida que você já viu: jogos, comida boa e risadas até o amanhecer, com monitoria, petiscos, bebidas à vontade e sorteios. Vagas limitadas.',
    image: U + 'salao-cheio.webp', cta_label: 'Saiba mais', cta_url: '/corujao',
  },
];

// Cardápio (fonte: cardápio impresso de março/2025)
const menu = [
  { name: 'Entradas', items: [
    ['Corn Dog', 'Salsicha no palito coberta com uma deliciosa camada de massa frita.', 20],
    ['Berinjela Frita', 'Berinjela frita e empanada na farinha de trigo.', 25, 'vegetariano'],
    ['Salada de Batata', 'Salada de batata tradicional japonesa com presunto e maionese.', 8],
    ['Missoshiro', 'Sopa tradicional japonesa à base de missô.', 8],
    ['Kimchi', 'Acelga em conserva com toque de pimenta gochujang.', 7, 'vegetariano, picante'],
    ['Salada de Folhas', 'Mix de folhas, edamame, moyashi, cenoura, repolho roxo, ovo cozido e molho cítrico de laranja.', 25, 'vegetariano'],
  ] },
  { name: 'Para compartilhar', items: [
    ['Duo Onigiri', 'Duas unidades de onigiri tradicional ou recheado.', 15],
    ['Guioza Suíno', 'Massa fina recheada com lombo suíno moído e frito, 5 unidades.', 25],
    ['Guioza Vegetais', 'Massa fina recheada com cenoura, acelga, repolho e cebola, frito, 5 unidades.', 25, 'vegetariano', U + 'guioza.webp'],
    ['Tempurá de Vegetais', 'Finas tiras de legumes empanados, com um toque de páprica.', 40, 'vegetariano', U + 'tempura.webp'],
    ['Cubos de Frango', 'Cubos de frango temperado, empanados e fritos.', 48],
    ['Frango Picante', 'Cubos de frango temperado, empanados e fritos, com molho picante.', 50, 'picante', U + 'karaage-chopp.webp'],
    ['Bodofritas Jumanji', 'Batatas fritas crocantes cobertas com queijo muçarela e bacon.', 39],
    ['Couve-flor Empanada', 'Porção de couve-flor empanada com farinha panko.', 39, 'vegetariano'],
    ['Tapioca Jangadinho', 'Palitinhos de tapioca com queijo coalho e leite.', 40, 'vegetariano'],
    ['Korokke Kabotcha', 'Croquetes de kabocha recheados de muçarela.', 48, 'vegetariano', U + 'korokke.webp'],
    ['Korokke Teriyaki', 'Croquetes fantásticos recheados com frango teriyaki e muçarela.', 52, '', U + 'korokke-2.webp'],
  ] },
  { name: 'Pratos principais', items: [
    ['Donburi', 'Bowl com arroz japonês (gohan), cenoura temperada com óleo de gergelim, nori e ovo cozido marinado no shoyu. Acompanhamento à sua escolha: chickenkatsu, tonkatsu, hambúrguer de fraldinha, hambúrguer vegetariano, mix de vegetais, mix de cogumelos, frango teriyaki ou butadon.', 49, 'opção vegetariana'],
    ['Karê (curry japonês)', 'Karê caseiro, quente e reconfortante — um dos pratos mais populares da culinária japonesa. Escolha o acompanhamento: chickenkatsu, tonkatsu, karaage ou hambúrguer vegetariano.', 47, 'opção vegetariana', U + 'kare.webp'],
    ['Omurice', 'Omelete ao estilo japonês com kimchi rice (arroz frito com acelga fermentada e pimenta gochujang), bacon e um toque de manteiga.', 52],
  ] },
  { name: 'Lamen', description: 'Massa artesanal produzida apenas com farinha e sal. Umami 100% natural dos ingredientes, sem glutamato monossódico.', items: [
    ['Shoyu Lamen', 'Acompanha 2 guiozas suínos ou 2 vegetais. Com moyashi, cebolinha, narutomaki, óleo de alho e pimenta. Caldo artesanal à base de shoyu, saquê mirin e dashi natural da casa, de legumes, cogumelos e algas.', 54, '', U + 'lamen-hashi.webp'],
    ['Tantanmen Lamen', 'Com carne suína moída ou proteína de soja, tahine, bok choy, óleo de alho e pimenta. Caldo natural da casa, com dashi de legumes, cogumelos e algas.', 54, 'opção vegetariana, picante'],
    ['Tori Paitan Lamen', 'Macarrão artesanal e caldo de frango de produção própria, com óleo de alho, óleo de pimenta, tahine, frango empanado na fécula de batata, milho, tomate e repolho roxo.', 54, 'mais pedido', U + 'lamen-tori-paitan.webp'],
  ] },
  { name: 'Sandos e toasts', items: [
    ['Wanpaku Sando', 'Pão de forma recheado com alface, presunto, queijo, sunomono, cenoura, abacate, repolho roxo, maionese da casa e ovo cozido.', 46],
    ['Chickenkatsu Sando', 'Pão de forma com frango empanado, alface, sunomono, cenoura, abacate, repolho roxo e maionese da casa.', 46],
    ['Tonkatsu Sando', 'Pão de forma com lombo de porco empanado ao molho teriyaki, alface, sunomono, tomate, repolho roxo, cenoura e maionese da casa.', 46],
    ['Veggie Sando', 'Sanduíche vegetariano com alface, queijo, sunomono, cenoura, abacate, repolho roxo, maionese da casa e ovo cozido.', 44, 'vegetariano'],
    ['Tamago Sando', 'Pão de forma recheado com pasta de ovos com maionese, cebolinha e um toque de mostarda.', 30, 'vegetariano'],
    ['Toast Avocado', 'Fatia de pão coberta com pasta de avocado temperada, ovo molinho, furikake e alga nori.', 24, 'vegetariano'],
    ['Toast Cogumelos', 'Fatia de pão com mix de cogumelos, cebolinha, gergelim, togarashi e molho tarê.', 24, 'vegetariano'],
    ['Toast Teriyaki', 'Fatia de pão com frango desfiado ao molho teriyaki, repolho roxo e maionese de matchá.', 24],
  ] },
  { name: 'Hambúrgueres', items: [
    ['Hambúrguer Voraz', 'Fraldinha com shoyu e gengibre no pão australiano artesanal, com catupiry empanado, geleia de pimenta e rúcula.', 55],
    ['Mini Burguer', '3 mini burgers de carne com queijo muçarela derretido, alface, maionese da casa e um toque de mostarda.', 45, '', U + 'mini-burguer.webp'],
    ['Mini Burguer Bodogami', '3 sabores: faláfel com creme azedo, rúcula e tomate; fraldinha com cheddar e bacon; chickenkatsu com barbecue, sunomono e alface.', 54],
    ['Mini Veg Burguer', '3 mini burgers de vegetais empanados com muçarela, rúcula, tomate, mostarda e maionese de matchá da casa.', 43, 'vegetariano'],
  ] },
  { name: 'Sobremesas', items: [
    ['Dango', 'Doce típico japonês feito com farinha de arroz e servido com caramelo de shoyu. Três sabores no espetinho: matchá, morango e tradicional.', 10],
    ['Crepe John Lemon', 'Crepe de chocolate com creme de torta de limão, polvilhado com biscoito Oreo.', 30, 'mais pedido'],
    ['Gelatina de Café', 'Cubinhos de gelatina de café amargo cobertos com creme inglês e chantilly.', 20],
    ['Moti de Chocolate com Morango', 'Doce de farinha de arroz e chocolate meio amargo recheado com morango fresco.', 16],
    ['Tartelete Choco Baileys', 'Tartelete de ganache de chocolate com licor Baileys e mousse de chocolate.', 30, '', U + 'tartelete.webp'],
    ['Crepe Nutella e Ninho', 'Crepe de leite Ninho recheado com Nutella.', 37],
    ['Bodocake', 'Monte o seu bolo! Massa: red velvet, limão ou baunilha. Recheio: mousse de chocolate, mousse de limão, doce de leite ou coco.', 38],
  ] },
  { name: 'Cafés', items: [
    ['Espresso', '', 6], ['Espresso Duplo', '', 10], ['Americano', '', 8], ['Latte', '', 10], ['Matcha Latte', '', 10],
    ['Chocolate Quente', '', 17], ['Mocha', '', 16], ['Caramelo Macchiato', '', 16], ['Twix', '', 26],
    ['Chocolate Gelado', '', 17], ['Espresso Lemonade', '', 15], ['Iced Americano', '', 16], ['Iced Latte', '', 17],
    ['Iced Matcha Latte', '', 20], ['Espresso Tônica', '', 24], ['Orange Coffee', '', 24],
  ] },
  { name: 'Chás e bebidas', items: [
    ['Chá Mate Natural', 'Natural, sabor pêssego ou com limão.', 15],
    ['Chá Quente', 'Bancha, matchá ou sencha.', 8],
    ['Chai Latte', 'Chá preto com leite e especiarias: canela, cardamomo, gengibre, anis e cravo.', 15],
    ['Refri de Matchá', '', 17],
    ['Refrigerante lata', '', 8], ['Suco de Laranja', '', 15], ['Suco de Limão Natural', '', 12], ['Água mineral (com ou sem gás)', '', 6],
  ] },
  { name: 'Drinks sem álcool', items: [
    ['Soda Italiana', 'Monte a sua! Sabores: melão, blueberry, grenadine, morango, maçã verde ou lichia. Bobas: blueberry, morango, limão ou menta.', 16],
    ['Pink Lemonade', 'Bebida refrescante à base de suco de limão e xarope de grenadine.', 16],
    ['Butterbeer', 'Inspirado na cerveja amanteigada dos estudantes de magia: butterscotch e água com gás, finalizado com chantilly e açúcar mascavo.', 17],
    ['Lumpy Sunrise', 'Suco de laranja e xarope de grenadine finalizado com boba de mirtilo.', 18],
  ] },
  { name: 'Cervejas', items: [
    ['Chopp Pilsen 350 ml', '', 17], ['Chopp Pilsen 450 ml', '', 21],
    ['Eisenbahn Pilsen (lata)', '', 13], ['Eisenbahn Pale Ale (lata)', '', 15], ['Eisenbahn IPA (lata)', '', 15], ['Jaspion (long neck)', '', 21],
  ] },
  { name: 'Drinks', description: 'Beba com moderação. Se beber, não dirija.', items: [
    ['Apple Martini', 'Vodka, xarope de maçã verde e suco de limão.', 38],
    ['Negroni', 'Clássico com gin, vermute, Scarlett e laranja desidratada.', 39],
    ['Fada Insensata', 'Absinto, vodka, Sprite, boba de limão e boba de mirtilo — um leve formigamento na língua.', 39],
    ['Saquê Fresh', 'Escolha o sabor (melão, blueberry, grenadine, morango, maçã verde ou lichia) e misture com bobas saborizadas.', 32],
    ['Caipirinha', 'Limão, xarope simples da casa e o destilado à sua escolha.', 32],
    ['Hoshi Cooler', 'Saquê com chá verde, lichia, xarope de melão e bobas de limão.', 32],
    ['Whiskey Mate', 'Jameson, chá mate natural, xarope de pêssego e suco de limão.', 44],
    ['Gin Tônica', 'Gin, tônica e uma rodela de laranja.', 38],
    ['Irish Coffee', 'Whiskey irlandês, café de torra escura, chantilly e raspas de noz-moscada.', 34],
    ['Beijo de Língua', 'Batido de rum com morango e leite condensado, finalizado com chantilly.', 35],
    ['Batido Coco Loko', 'Coco ralado, leite condensado, leite e uma dose de rum.', 32],
    ['Chocobaileys', 'Batido de Ovomaltine com licor Baileys Original.', 42],
  ] },
];

const faqs = [
  ['Quanto custa para jogar? Como funciona o restaurante?', '<p>De segunda a sexta-feira, o couvert lúdico é de <strong>R$28 por pessoa</strong> para jogar à vontade: quantos jogos e por quanto tempo quiser. Aos sábados, domingos, feriados e emendas, o couvert é de <strong>R$38 por pessoa</strong> — e você pode jogar todos os nossos jogos ou trazer os seus.</p><p>Se vier só para experimentar o cardápio de comidas e drinks, não é cobrado o couvert lúdico.</p>'],
  ['Quais os dias e horários de funcionamento?', '<p>Abrimos todos os dias:</p><ul><li>Segunda a quinta, das 11:00 às 22:00</li><li>Sexta e sábado, das 11:00 às 22:30</li><li>Domingo, das 11:00 às 21:00</li></ul><p>Temos cardápio para o dia inteiro: almoço, café da tarde, jantar e happy hour.</p>'],
  ['É possível reservar mesa? Como funciona a fila de espera?', '<p>Sim! Você pode vir direto ou reservar pelo WhatsApp (11) 97702-8516 ou pelo nosso link de reservas. As reservas devem ser feitas com pelo menos 1 dia de antecedência. De segunda a sexta, para chegada entre 11:00 e 19:00. Aos sábados, domingos, feriados e emendas, apenas para a abertura, das 11:00 às 12:00.</p><ul><li>A mesa é liberada para a quantidade de pessoas presentes. Assim que o restante do grupo chegar, acomodamos todos conforme a disponibilidade.</li><li>Não há tolerância de atraso: a maioria do grupo deve estar presente no horário combinado. Recomendamos chegar 15 minutos antes.</li><li>A fila de espera é controlada por aplicativo e o aviso chega por SMS. Após a notificação, o grupo tem 5 minutos para se apresentar.</li></ul>'],
  ['Vocês têm estacionamento?', '<p>Não temos estacionamento próprio, mas há opções bem próximas:</p><ul><li>Sistop — Av. da Liberdade, 472 (25 m)</li><li>Multipark — Av. da Liberdade, 532 (39 m)</li><li>Trevo 24 Horas — Av. da Liberdade, 706 (250 m)</li></ul><p>De metrô, estamos a 200 m da Estação Liberdade (saída 2).</p>'],
  ['Quais as formas de pagamento? Aceita vale-refeição?', '<p>Aceitamos cartões de crédito e débito Visa, Mastercard, Elo, American Express, Diners Club, JCB, entre outros. Também aceitamos Sodexo Refeição, VR, Alelo Refeição, Ticket Restaurante e Ben Visa Refeição.</p>'],
  ['Tem opções vegetarianas e veganas?', '<p>Temos várias opções vegetarianas! Como todos os pratos são preparados no mesmo espaço que as carnes, ainda não temos opções totalmente veganas.</p>'],
  ['Posso deixar meu currículo?', '<p>Com certeza! Envie seu currículo para <a href="mailto:vagas@bodogami.com.br">vagas@bodogami.com.br</a> e entraremos em contato quando surgir uma oportunidade.</p>'],
  ['Vocês fazem parcerias?', '<p>Sim! Estamos sempre abertos a novas parcerias. Escreva para <a href="mailto:contato@bodogami.com.br">contato@bodogami.com.br</a> que retornamos o contato.</p>'],
];

const btn = (href, label) => `<p><a class="btn" href="${href}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener noreferrer"' : ''}>${label}</a></p>`;

const pages = [
  {
    slug: 'sobre', title: 'Sobre nós', show_in_menu: 1, menu_order: 1,
    subtitle: 'Acreditamos que a felicidade está nas recordações alegres que criamos com outras pessoas.',
    hero_image: U + 'salao-vazio.webp',
    seo_description: 'Conheça a história da Bodogami, restaurante e café com jogos de tabuleiro fundado por dois primos apaixonados por jogos, no bairro da Liberdade.',
    content: `<p class="lead">Seja dando um simples bom dia ou servindo um bom café, nossa missão é deixar o dia de cada cliente mais alegre e divertido. Os jogos de tabuleiro são o meio que a Bodogami usa para fazer as pessoas se divertirem e se relacionarem — e ser uma pequena parte desses momentos nos motiva a espalhar essa felicidade para cada vez mais gente.</p>
<h2>Como surgiu?</h2>
<p>A Bodogami começou como uma loja virtual especializada em jogos de tabuleiro modernos, inaugurada em dezembro de 2016, com escritório no bairro da Liberdade, em São Paulo.</p>
<p>Foi fundada por dois primos apaixonados por jogos, Rafael Kanaoka e Kazuo Fukuda. Vindos de uma família de descendentes de japoneses, com tios e tias que amavam carteado, cresceram jogando cartas colecionáveis como Magic: The Gathering, Yu-Gi-Oh! e Pokémon, além de clássicos como Banco Imobiliário, War, Imagem &amp; Ação, Othello e xadrez. As memórias criadas em reuniões e viagens em família sustentam esse hobby até hoje.</p>
<p>Com o crescimento do mercado de jogos de tabuleiro no Brasil e a demanda por opções de lazer na capital paulista, a Bodogami decidiu realizar um sonho: abrir um espaço onde todos possam se divertir e conhecer um pouco da cultura japonesa através da gastronomia.</p>
<figure><img src="${U}time-bodogami.webp" alt="Equipe e clientes da Bodogami reunidos no salão" loading="lazy" /></figure>
<h2>O que significa Bodogami?</h2>
<p>Bodogami vem da palavra <em>boardgame</em> pronunciada em japonês: <em>Bōdogēmu</em>. Trocamos o final <em>gēmu</em> (jogo) por <em>gami</em> (deus), e ficou assim: <strong>“Deus do Tabuleiro”</strong>. Simples assim!</p>
<h2>Luz, Boardgame, Ação!</h2>
<p>Veja mais vídeos sobre jogos de tabuleiro, gastronomia e bastidores no nosso canal do YouTube.</p>
${btn('https://www.youtube.com/channel/UCpBl80TYGaLiSLDg0E7IBhQ', 'Assistir no YouTube')}`,
  },
  {
    slug: 'pacotes', title: 'Pacotes para grupos', show_in_menu: 1, menu_order: 2,
    subtitle: 'Integração de equipe, aniversário ou happy hour: um evento lúdico e delicioso a partir de 10 pessoas.',
    hero_image: U + 'evento-grupo.webp',
    seo_description: 'Pacotes para grupos e eventos corporativos na Bodogami: porções, couvert lúdico, bebidas, buffet corporativo, trivia personalizada e monitoria de jogos.',
    content: `<p class="lead">Pacotes disponíveis mediante reserva antecipada, de segunda a sexta-feira, conforme disponibilidade. Fale com a gente pelo WhatsApp <a href="${WHATS}" target="_blank" rel="noopener noreferrer">(11) 97702-8516</a> ou pelo e-mail <a href="mailto:atendimento@bodogami.com.br">atendimento@bodogami.com.br</a>.</p>
<p>Para eventos personalizados com uso exclusivo do salão, escreva para <a href="mailto:contato@bodogami.com.br">contato@bodogami.com.br</a>.</p>
<h2>Pacote 1 — Os 10 Samurais</h2>
<p><strong>R$880</strong> · até 10 jogadores · segunda a sexta</p>
<ul><li>2x Tempurá, 2x Korokke de Kabotcha, 2x Cubos de Frango, 2x Frango Picante, 2x Couve-flor Empanada</li><li>Até 10x couvert lúdico</li><li>Chá mate natural à vontade por até 4 horas</li></ul>
<h2>Pacote 2 — 14 Guerreiros e 1 Anão</h2>
<p><strong>R$1.320</strong> · até 15 jogadores · segunda a sexta</p>
<ul><li>3x Tempurá, 3x Korokke de Kabotcha, 3x Cubos de Frango, 3x Frango Picante, 3x Couve-flor Empanada</li><li>Até 15x couvert lúdico</li><li>Chá mate natural à vontade por até 4 horas</li></ul>
<h2>Pacote 3 — D20: Dano Crítico</h2>
<p><strong>R$1.760</strong> · até 20 jogadores · segunda a sexta</p>
<ul><li>4x Tempurá, 4x Korokke de Kabotcha, 4x Cubos de Frango, 4x Frango Picante, 4x Couve-flor Empanada</li><li>Até 20x couvert lúdico</li><li>Chá mate natural à vontade por até 4 horas</li></ul>
<h2>Pacote 4 — Rodízio Yakitori</h2>
<p><strong>R$97,90 por pessoa</strong> · a partir de 40 jogadores · segunda a sexta</p>
<ul><li>Espetos de carnes e vegetais na churrasqueira, com molho tarê da casa</li><li>Couvert lúdico incluso</li><li>Opcional: chopp à vontade por R$49,90 por pessoa</li><li>Duração máxima: 4 horas</li></ul>
<h2>Pacote 5 — Banquete de Odin</h2>
<p>1 entrada + 1 prato principal + 1 sobremesa + 1 soda italiana ou chá mate + couvert lúdico</p>
<ul><li><strong>Entradas:</strong> salada de maionese, kimchi ou missoshiro</li><li><strong>Principais:</strong> donburi, karê ou lamen</li><li><strong>Sobremesas:</strong> dango, moti de chocolate com morango ou gelatina de café</li></ul>
<p>A partir de 10 pessoas: <strong>R$105</strong> por pessoa · a partir de 20: <strong>R$100</strong> · a partir de 30: <strong>R$95</strong></p>
<h2>Pacote 6 — Festa Kids</h2>
<p><strong>R$95 por pessoa</strong> · a partir de 10 jogadores</p>
<ul><li>1 Mini Burguer Coronel Mustard ou Mini Burguer Faláfel (veggie), com mini fritas</li><li>Couvert lúdico</li><li>Chá mate natural e soda italiana à vontade por até 4 horas</li></ul>
<h2>Adicionais</h2>
<p>Válidos somente junto aos pacotes acima.</p>
<ul><li><strong>Sobremesa + espresso ou chá quente</strong> — R$15,40 por pessoa</li><li><strong>Convidado adicional</strong> (pacotes 1, 2 e 3) — R$38,50 por pessoa</li><li><strong>Chopp, chá mate e soda italiana à vontade</strong> (até 4 horas) — R$49,90 por pessoa</li><li><strong>Trivia personalizada</strong> — quiz com apresentador, 20 perguntas e cerca de 60 minutos — R$350</li><li><strong>Monitoria de jogos exclusiva</strong> — explicador dedicado ao seu grupo por 4 horas — R$250</li></ul>
<h2>Buffet corporativo</h2>
<p>Recepção, refeição, bebidas e couvert lúdico para todos os convidados durante o evento. De segunda a sexta, entre 11:00 e 18:00.</p>
<h3>Buffet Corporativo 1 — Coffee break</h3>
<p><strong>R$120 por pessoa</strong>, mínimo de 30 convidados (a partir de R$3.600) · 4 horas</p>
<ul><li>Recepção com mini porções de cubos de frango, berinjela frita e batata frita à vontade na primeira hora</li><li>1 sando por pessoa: Wanpaku, Chickenkatsu, Tonkatsu ou Veggie</li><li>1 sobremesa por pessoa: dango ou moti de chocolate com morango</li><li>Chá mate à vontade e couvert lúdico</li></ul>
<h3>Buffet Corporativo 2 — Uma tarde inteira</h3>
<p><strong>R$150 por pessoa</strong>, mínimo de 30 convidados (a partir de R$4.500) · até 6 horas</p>
<ul><li>Recepção com salada de batata, missoshiro e cubos de tapioca</li><li>Porções nas mesas: batata frita, berinjela frita e karaage</li><li>Almoço: donburi ou karê (chickenkatsu, tonkatsu, burger vegetariano ou mix de cogumelos)</li><li>Sobremesa: dango ou moti de chocolate com morango</li><li>Lanche da tarde: pipoca, amendoim e batata frita</li><li>Chá mate à vontade e couvert lúdico</li></ul>
<p><em>Ofertas promocionais por tempo limitado. Em feriados e emendas, a programação e as promoções podem mudar.</em></p>
${btn(WHATS, 'Montar meu evento pelo WhatsApp')}`,
  },
  {
    slug: 'acervo-jogos', title: 'Locação de jogos', show_in_menu: 1, menu_order: 3,
    subtitle: 'Todo o nosso acervo está disponível para locação — a diversão do restaurante continua na sua casa.',
    hero_image: U + 'acervo-detalhe.webp',
    seo_description: 'Alugue jogos de tabuleiro na Bodogami: locação por 7 dias a partir de R$10 e planos de assinatura com trocas ilimitadas, sem fidelidade.',
    content: `<p class="lead">Confira a lista completa de jogos, disponibilidade e valores no nosso acervo online. Todos os jogos podem ser alugados ou jogados aqui no restaurante.</p>
${btn('https://bodogami.acervodejogos.com.br/', 'Ver acervo de jogos')}
<h2>Quanto custa?</h2>
<p>O aluguel básico vale por 7 dias e o valor depende da categoria do jogo:</p>
<table><thead><tr><th>Categoria</th><th>7 dias</th></tr></thead><tbody><tr><td>Pocket</td><td>R$10</td></tr><tr><td>Gennin</td><td>R$20</td></tr><tr><td>Chunnin</td><td>R$30</td></tr><tr><td>Jounnin</td><td>R$40</td></tr><tr><td>Kage</td><td>R$50</td></tr></tbody></table>
<h2>Quantos dias?</h2>
<p>O aluguel vale por 7 dias corridos para até 4 jogos de qualquer categoria. Alugue 5 jogos ou mais e fique com eles por <strong>14 dias</strong>!</p>
<h2>Como retirar?</h2>
<p>Retire os jogos no nosso salão, na Av. da Liberdade, 456, ou peça um motoboy: combine a retirada com nossos atendentes pelo WhatsApp.</p>
${btn(WHATS, 'Alugar pelo WhatsApp')}
<h2>Planos de assinatura</h2>
<p>Trocas ilimitadas dos jogos alugados e sem fidelidade.</p>
<table><thead><tr><th>Plano</th><th>Jogos por vez</th><th>Mensalidade</th></tr></thead><tbody><tr><td><strong>Andarilho</strong></td><td>1</td><td>R$80</td></tr><tr><td><strong>Samurai</strong></td><td>2</td><td>R$120</td></tr><tr><td><strong>Shogun</strong></td><td>3</td><td>R$140</td></tr></tbody></table>
${btn('https://app.vindi.com.br/customer/pages/391a05c4-7590-40af-881f-179c08b46604/subscriptions/new', 'Assinar agora')}
<h2>Informações importantes</h2>
<p>O locatário, maior de 18 anos, é responsável pelas informações da ficha cadastral e pelo cumprimento das condições abaixo:</p>
<ol><li>O valor da locação é pago antecipadamente, até a retirada do(s) jogo(s).</li><li>A devolução deve ser feita no prazo estipulado.</li><li>O locatário é responsável por danos ao(s) jogo(s) até a devolução. Em caso de perda, avaria ou inutilização, deverá pagar o valor de mercado do jogo.</li><li>Retirada, devolução e frete são de responsabilidade do locatário.</li><li>Cada período de atraso na devolução gera multa no valor de uma nova locação. Devoluções: segunda a sábado, das 11:00 às 21:30; domingos, das 11:30 às 18:00.</li><li>O locatário deve conferir o bom estado do jogo (caixa e componentes) ao receber e ao devolver.</li></ol>`,
  },
  {
    slug: 'agenda', title: 'Agenda', show_in_menu: 0, menu_order: 0,
    subtitle: 'Trivia, Dojo do Tabuleiro, promoções e eventos especiais toda semana.',
    hero_image: U + 'salao-cheio.webp',
    content: `<h2>Agenda completa</h2>
<p>Adicione nossa agenda ao seu Google Agenda e fique por dentro de todos os eventos, lançamentos e novidades. Também estamos sempre atualizando o Instagram <a href="https://www.instagram.com/bodogami/" target="_blank" rel="noopener noreferrer">@bodogami</a>.</p>
<iframe src="https://calendar.google.com/calendar/embed?src=c_oq7llu81a7nnbu55nd53o6149c%40group.calendar.google.com&amp;ctz=America%2FSao_Paulo" title="Agenda de eventos da Bodogami"></iframe>
<p><em>Atenção: em feriados e emendas a programação e as promoções podem mudar. Fale com a gente para confirmar.</em></p>`,
  },
  {
    slug: 'cardapio', title: 'Cardápio', show_in_menu: 0, menu_order: 0,
    subtitle: 'Gastronomia japonesa all day: lamen artesanal, donburis, sandos, sobremesas e drinks.',
    hero_image: U + 'lamen-mesa.webp',
    content: '',
  },
  {
    slug: 'contato', title: 'Contato', show_in_menu: 0, menu_order: 0,
    subtitle: 'Reservas, dúvidas, eventos e parcerias.',
    hero_image: null,
    content: `<h3>Dúvidas gerais</h3>
<p>Mais abaixo nesta página estão as perguntas frequentes dos nossos clientes — é bem provável que sua resposta esteja lá! Se não encontrar, envie o formulário ao lado.</p>
<h3>Reservas</h3>
<p>Venha direto ou reserve pelo WhatsApp <a href="${WHATS}" target="_blank" rel="noopener noreferrer">(11) 97702-8516</a> ou pelo <a href="${RESERVA}" target="_blank" rel="noopener noreferrer">link de reservas</a>. Leia nosso <a href="/reservas">aviso sobre reservas</a>.</p>
<h3>Trabalhe com a gente</h3>
<p>Seu currículo é sempre bem-vindo! Envie para <a href="mailto:vagas@bodogami.com.br">vagas@bodogami.com.br</a>.</p>
<h3>Parcerias e eventos</h3>
<p>Para propostas de parceria, divulgação ou eventos corporativos, escreva para <a href="mailto:contato@bodogami.com.br">contato@bodogami.com.br</a> ou veja a página <a href="/empresas">Bodogami para empresas</a>.</p>
<h3>Como chegar</h3>
<p>Av. da Liberdade, 456 — próximo à Praça da Liberdade, na mesma quadra da FECAP.</p>
<ul><li><strong>Metrô:</strong> 200 m da Estação Liberdade (saída 2)</li><li><strong>Ônibus:</strong> ponto em frente ao restaurante (Metrô Jabaquara 5290-10 e Div. Diadema N604-11)</li><li><strong>Carro:</strong> estacionamentos a menos de 100 m na Av. da Liberdade</li></ul>`,
  },
  {
    slug: 'reservas', title: 'Reservas', show_in_menu: 0, menu_order: 0,
    subtitle: 'Um aviso importante para garantir a melhor experiência para todos.',
    hero_image: U + 'mesa-jogando.webp',
    content: `<p class="lead">Queridos clientes, para garantir a melhor experiência possível, pedimos gentilmente que todos os membros do grupo cheguem no horário marcado da reserva.</p>
<p>Sabemos que imprevistos acontecem, mas quando parte do grupo se atrasa, isso pode afetar a disponibilidade da mesa reservada e, infelizmente, a qualidade do atendimento. Nosso objetivo é proporcionar um momento agradável e sem frustrações — por isso, pedimos que respeitem o horário da reserva.</p>
<ul><li>Reservas com pelo menos 1 dia de antecedência.</li><li>Segunda a sexta: chegada entre 11:00 e 19:00.</li><li>Sábados, domingos, feriados e emendas: apenas para a abertura, das 11:00 às 12:00.</li><li>Não há tolerância de atraso — recomendamos chegar 15 minutos antes.</li></ul>
<p>Agradecemos pela compreensão e colaboração!</p>
${btn(RESERVA, 'Reservar mesa')}`,
  },
  {
    slug: 'empresas', title: 'Bodogami para empresas', show_in_menu: 0, menu_order: 0,
    subtitle: 'Divulgação de marca, eventos corporativos, lançamento de jogos e parcerias.',
    hero_image: U + 'salao-cheio.webp',
    content: `<h2>Divulgação da marca</h2>
<p>Conecte sua marca ao nosso público. A Bodogami recebe em média <strong>3.500 pessoas por mês</strong> no restaurante e tem mais de <strong>790 clientes cadastrados</strong> na locadora de jogos.</p>
<ul><li><strong>Porta-copos:</strong> sua arte em um dos lados dos nossos porta-copos — R$300 a cada 1.000 unidades (sujeito à aprovação da arte).</li><li><strong>TV multimídia:</strong> seu anúncio rodando em uma TV de 43" no salão (sujeito à aprovação).</li><li><strong>Redes sociais:</strong> apresente seus produtos e serviços para o nosso público.</li></ul>
<h2>Eventos corporativos</h2>
<p>Confraternizações de fim de ano e encontros especiais da sua equipe, com pacotes especiais para dias de semana.</p>
<ul><li><strong>Salão aberto:</strong> combos de pratos e couvert lúdico para grupos a partir de 10 convidados. Veja os <a href="/pacotes">pacotes para grupos</a>.</li><li><strong>Salão fechado:</strong> buffet completo, acesso a todo o acervo e equipe com monitoria de jogos. Orçamento personalizado, com no mínimo 1 mês de antecedência. A partir de R$20.000 — <a href="mailto:eventos@bodogami.com.br">eventos@bodogami.com.br</a>.</li></ul>
<h2>Lançamento de jogos de tabuleiro</h2>
<p>Coloque seu jogo no nosso acervo e encontre potenciais compradores. Deixamos o jogo em destaque na prateleira de “Lançamentos” por 1 mês para os clientes da casa, e podemos organizar um evento de lançamento.</p>
${btn('mailto:contato@bodogami.com.br', 'Falar com a Bodogami')}`,
  },
  {
    slug: 'dojo-do-tabuleiro-regras-de-conduta', title: 'Dojo do Tabuleiro', show_in_menu: 0, menu_order: 0,
    subtitle: 'Toda quarta-feira, das 17h às 22h. Missão, regras de conduta e benefícios.',
    hero_image: U + 'mesa-jogando.webp',
    content: `<p class="lead">O Dojo do Tabuleiro cria oportunidades para novos jogadores conhecerem pessoas para jogar. Combine uma mesa pelo grupo de WhatsApp ou venha direto e encontre uma mesa.</p>
<h2>Como funciona</h2>
<ul><li>O Dojo acontece todas as quartas-feiras, das 17h às 22h. Pedimos que respeitem o horário de encerramento da casa.</li><li>Para entrar em uma mesa, adicione seu nome em uma das mesas abertas no grupo ou abra uma nova no formato: <em>Dojo &lt;data&gt; — Mesa &lt;jogo&gt; : &lt;horário&gt; ✅ jogador 1 ✅ jogador 2…</em></li><li>Mesas combinadas pelo grupo com até 1 dia de antecedência (horário limite 19:00) viram reserva, seguindo a política de reservas do restaurante.</li></ul>
<h2>Política de reservas</h2>
<p>Não há tolerância de atraso. Se o grupo não estiver completo e houver mesas livres sem fila, acomodamos quem já chegou e os demais se juntam conforme forem chegando. Se houver fila e o grupo não chegar, podemos remanejar as mesas para atender quem está presente. Criar exceções para alguns seria injusto com outros — buscamos ser justos com todos.</p>
<h2>Regras de conduta</h2>
<ul><li>Respeite funcionários e clientes, prezando pelo bom convívio.</li><li>Não ocupe mesas vazias com pertences, louças ou sujeira — se precisar de limpeza, chame um funcionário.</li><li>No grupo de WhatsApp, o foco são os jogos de tabuleiro: bom senso com mensagens sobre outros assuntos.</li><li>Quem for desrespeitoso, ofensivo ou agressivo será removido do grupo.</li><li>Sugestões e críticas construtivas são bem-vindas, diretamente com a gente pelo e-mail contato@bodogami.com.br.</li></ul>
<h2>Benefícios</h2>
<ul><li>A partir da segunda presença consecutiva, o couvert lúdico do jogador é gratuito, mediante apresentação do <strong>cartão fidelidade</strong> com o carimbo do último Dojo.</li><li>Não aceitamos justificativas de falta. A promoção não vale em feriados.</li><li>Não é permitido consumir alimentos e bebidas comprados em outro estabelecimento.</li><li>Ainda não tem o cartão? Retire no caixa na sua primeira visita ao Dojo.</li><li>Game designers procurando voluntários para playtests são sempre bem-vindos!</li></ul>
<p>Obrigado pela compreensão e boa jogatina a todos! ♟️🧩</p>`,
  },
  {
    slug: 'corujao', title: 'Corujão Bodogami', show_in_menu: 0, menu_order: 0,
    subtitle: 'A madrugada mais divertida que você já viu — das 23h às 6h da manhã.',
    hero_image: U + 'salao-cheio.webp',
    content: `<p class="lead">Quer viver uma noite diferente, cheia de jogos, comida boa e risadas até o amanhecer? Traga os amigos, a família, o crush, os colegas da firma — todo mundo é bem-vindo (adolescentes acompanhados, claro)!</p>
<p>Confira a próxima data com nossos atendentes pelo WhatsApp <a href="${WHATS}" target="_blank" rel="noopener noreferrer">(11) 97702-8516</a>.</p>
<h2>Ingresso: R$120 por pessoa</h2>
<p>Vagas limitadas. Incluso no ingresso:</p>
<ul><li>🍗 1 porção de Frango Picante ou opção vegetariana (Korokke Kabotcha)</li><li>🍙 1 onigiri</li><li>🥞 1 dorayaki recheado com Nutella</li><li>🧠 Monitoria de jogos para todo mundo jogar, até quem nunca jogou</li><li>🍿 Pipoca e amendoim liberados</li><li>🧉 Chá mate e energético à vontade (para aguentar a madrugada!)</li><li>🎁 1 copo personalizado exclusivo</li><li>🎉 Sorteios especiais durante a noite</li></ul>
${btn(RESERVA, 'Quero reservar!')}`,
  },
];

module.exports = { settings, home, events, menu, faqs, pages };
