/* Bodogami — interações do site público
   - Lenis: rolagem suave (nativa por baixo, então sticky/âncoras continuam funcionando)
   - GSAP ScrollTrigger: parallax das imagens, revelação de textos, galeria horizontal fixada
   - Sem JS ou com "reduzir movimento": tudo aparece estático e legível. */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var header = document.querySelector('[data-header]');
  var toggle = document.querySelector('[data-menu-toggle]');
  var mobileNav = document.getElementById('mobile-nav');

  // ---------- Header: fundo sólido após rolar, some ao descer, volta ao subir ----------
  var lastY = 0;
  function onScroll(y) {
    if (!header) return;
    header.classList.toggle('is-scrolled', y > 40);
    var menuOpen = toggle && toggle.getAttribute('aria-expanded') === 'true';
    var delta = y - lastY;
    if (Math.abs(delta) < 4) return; // ignora micro-movimentos do fim da rolagem suave
    if (delta > 0 && y > 400 && !menuOpen) header.classList.add('is-hidden');
    else if (delta < 0 || y < 400) header.classList.remove('is-hidden');
    root.classList.toggle('header-hidden', header.classList.contains('is-hidden'));
    lastY = y;
  }

  // ---------- Menu mobile ----------
  var lenis = null;
  if (toggle && mobileNav) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      mobileNav.hidden = !open;
      header.classList.toggle('is-solid', open);
      if (lenis) open ? lenis.stop() : lenis.start();
      document.body.style.overflow = open ? 'hidden' : '';
    });
    mobileNav.addEventListener('click', function (e) {
      if (e.target.closest('a')) toggle.click();
    });
  }

  // ---------- Abas do cardápio: destaca a seção visível ----------
  var tabs = document.querySelector('[data-menu-tabs]');
  if (tabs && 'IntersectionObserver' in window) {
    var links = Array.prototype.slice.call(tabs.querySelectorAll('a'));
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) {
          var on = a.getAttribute('href') === '#' + en.target.id;
          a.classList.toggle('is-active', on);
          if (on) a.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    document.querySelectorAll('.menu-cat').forEach(function (s) { io.observe(s); });
  }

  // ---------- Sem GSAP ou com movimento reduzido: versão estática ----------
  if (reduce || !window.gsap || !window.ScrollTrigger) {
    root.classList.remove('anim');
    window.addEventListener('scroll', function () { onScroll(window.scrollY); }, { passive: true });
    onScroll(window.scrollY);
    setupChapterNavStatic();
    return;
  }

  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  // ---------- Rolagem suave ----------
  if (window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true, anchors: { offset: -70 } });
    lenis.on('scroll', function (e) { ScrollTrigger.update(); onScroll(e.scroll); });
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  } else {
    window.addEventListener('scroll', function () { onScroll(window.scrollY); }, { passive: true });
  }
  onScroll(window.scrollY);

  var ease = 'expo.out';

  // ---------- Abertura (hero) ----------
  var hero = document.querySelector('[data-hero]');
  if (hero) {
    var media = hero.querySelector('[data-hero-media] img');
    var tl = gsap.timeline({ defaults: { ease: ease } });
    if (media) tl.fromTo(media, { scale: 1.18 }, { scale: 1, duration: 2.4 }, 0);
    tl.to(hero.querySelectorAll('[data-hero-line]'), { y: 0, duration: 1.4, stagger: 0.12 }, 0.25)
      .to(hero.querySelectorAll('[data-hero-item]'), { opacity: 1, y: 0, duration: 1.2, stagger: 0.1 }, 0.7);

    // Ao rolar: a foto afunda mais devagar que o texto (parallax em camadas)
    if (media) {
      gsap.to(hero.querySelector('[data-hero-media]'), {
        yPercent: 22, ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
      });
    }
    gsap.to(hero.querySelector('.hero__content'), {
      yPercent: -18, opacity: 0.15, ease: 'none',
      scrollTrigger: { trigger: hero, start: 'center center', end: 'bottom top', scrub: true },
    });
  }

  // ---------- Textos que surgem ao entrar na tela ----------
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 90%',
    once: true,
    onEnter: function (batch) {
      gsap.to(batch, { opacity: 1, y: 0, duration: 1.15, ease: ease, stagger: 0.09, overwrite: true });
    },
  });

  // ---------- Imagens que se revelam como uma cortina ----------
  gsap.utils.toArray('[data-clip-reveal]').forEach(function (el) {
    gsap.to(el, {
      clipPath: 'inset(0% 0 0 0)', duration: 1.5, ease: 'expo.inOut',
      scrollTrigger: { trigger: el, start: 'top 85%', once: true },
    });
  });

  // ---------- Parallax das imagens ----------
  // A imagem é maior que a moldura (ver CSS) e desliza dentro dela conforme a rolagem.
  gsap.utils.toArray('[data-parallax]').forEach(function (img) {
    var s = parseFloat(img.getAttribute('data-parallax')) || 0.15;
    var trigger = img.closest('section, .mask, article') || img;
    gsap.fromTo(img, { yPercent: -s * 40 }, {
      yPercent: s * 40, ease: 'none',
      scrollTrigger: { trigger: trigger, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  // Texto dos capítulos em tela cheia flutua um pouco mais rápido que a foto
  gsap.utils.toArray('.chapter--full .chapter__text').forEach(function (el) {
    gsap.fromTo(el, { y: 80 }, {
      y: -60, ease: 'none',
      scrollTrigger: { trigger: el.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  // ---------- Números em destaque: contagem ----------
  gsap.utils.toArray('[data-count]').forEach(function (el) {
    var m = el.textContent.match(/^(\D*)([\d.]+)(.*)$/);
    if (!m) return;
    var target = parseFloat(m[2].replace(/\./g, ''));
    if (!isFinite(target) || target < 10) return;
    var obj = { v: 0 };
    // Mantém o formato original: "1.000+" ganha separador, "2016" (ano) não
    var useSep = m[2].indexOf('.') > -1;
    var fmt = function (n) { var r = Math.round(n); return m[1] + (useSep ? r.toLocaleString('pt-BR') : String(r)) + m[3]; };
    el.textContent = fmt(0);
    gsap.to(obj, {
      v: target, duration: 2, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      onUpdate: function () { el.textContent = fmt(obj.v); },
    });
  });

  // ---------- Galeria horizontal (desktop: fixa e desliza para o lado) ----------
  var mm = gsap.matchMedia();
  mm.add('(min-width: 861px)', function () {
    gsap.utils.toArray('[data-gallery]').forEach(function (section) {
      var track = section.querySelector('[data-gallery-track]');
      if (!track) return;
      var distance = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
      var tween = gsap.to(track, {
        x: function () { return -distance(); }, ease: 'none',
        scrollTrigger: {
          trigger: section, start: 'top top', end: function () { return '+=' + distance(); },
          pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1,
        },
      });
      // Cada foto anda numa velocidade vertical diferente → profundidade
      track.querySelectorAll('[data-speed]').forEach(function (item) {
        var sp = parseFloat(item.getAttribute('data-speed')) || 1;
        if (sp === 1) return;
        gsap.fromTo(item, { y: (sp - 1) * 260 }, {
          y: (1 - sp) * 260, ease: 'none',
          scrollTrigger: { trigger: item, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
        });
      });
    });
  });

  // ---------- Navegação lateral de capítulos ----------
  var nav = document.querySelector('[data-chapter-nav]');
  if (nav) {
    var navLinks = nav.querySelectorAll('[data-chapter-link]');
    var setActive = function (id) {
      navLinks.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('data-chapter-link') === id); });
    };
    gsap.utils.toArray('[data-chapter]').forEach(function (sec) {
      ScrollTrigger.create({
        trigger: sec, start: 'top 55%', end: 'bottom 55%',
        onToggle: function (self) { if (self.isActive) setActive(sec.id); },
      });
    });
    // Visível do primeiro ao último capítulo (some na abertura e no rodapé)
    var chapters = document.querySelectorAll('[data-chapter]');
    if (chapters.length) {
      ScrollTrigger.create({
        trigger: chapters[0], endTrigger: chapters[chapters.length - 1],
        start: 'top 80%', end: 'bottom 60%',
        onToggle: function (self) { nav.classList.toggle('is-visible', self.isActive); },
      });
    }
  }

  // Recalcula posições quando imagens/fontes terminam de carregar
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });

  function setupChapterNavStatic() {
    var n = document.querySelector('[data-chapter-nav]');
    if (n) n.classList.add('is-visible');
  }
})();
