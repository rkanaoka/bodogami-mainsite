/* Painel Bodogami — interações (sem dependências além do Quill) */
(function () {
  'use strict';
  var csrf = (document.querySelector('meta[name="csrf-token"]') || {}).content || '';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  // ---------- Menu lateral no celular ----------
  var sbBtn = $('[data-sidebar-toggle]');
  if (sbBtn) sbBtn.addEventListener('click', function () {
    var open = document.body.classList.toggle('sidebar-open');
    sbBtn.setAttribute('aria-expanded', String(open));
  });

  // ---------- Confirmação antes de excluir ----------
  document.addEventListener('submit', function (e) {
    var msg = e.target.getAttribute('data-confirm');
    if (msg && !window.confirm(msg)) e.preventDefault();
  });

  // ---------- Aviso de alterações não salvas ----------
  $$('[data-dirty-guard]').forEach(function (form) {
    var dirty = false;
    form.addEventListener('input', function () { dirty = true; });
    form.addEventListener('change', function () { dirty = true; });
    form.addEventListener('submit', function () { dirty = false; });
    window.addEventListener('beforeunload', function (e) { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
    form._markDirty = function () { dirty = true; };
  });
  function markDirty(el) { var f = el.closest('form'); if (f && f._markDirty) f._markDirty(); }

  // ---------- Editor visual (Quill) ----------
  if (window.Quill) {
    $$('[data-editor]').forEach(function (el) {
      var input = el.parentNode.querySelector('[data-editor-input]');
      var small = el.classList.contains('editor--small');
      var q = new window.Quill(el, {
        theme: 'snow',
        modules: {
          toolbar: {
            container: small
              ? [['bold', 'italic', 'link'], [{ list: 'bullet' }], ['clean']]
              : [[{ header: [2, 3, 4, false] }], ['bold', 'italic', 'underline', 'strike'], [{ list: 'ordered' }, { list: 'bullet' }], ['blockquote', 'link', 'image', 'video'], [{ align: [] }], ['clean']],
            handlers: {
              image: function () {
                var editor = this.quill;
                openPicker(function (url) {
                  var range = editor.getSelection(true);
                  editor.insertEmbed(range ? range.index : editor.getLength(), 'image', url, 'user');
                });
              },
            },
          },
        },
      });
      q.on('text-change', function () {
        input.value = q.root.innerHTML === '<p><br></p>' ? '' : q.root.innerHTML;
        markDirty(el);
      });
    });
  }

  // ---------- Endereço (slug) gerado a partir do título ----------
  function slugify(s) {
    return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }
  $$('[data-slug-from]').forEach(function (slug) {
    var src = document.getElementById(slug.getAttribute('data-slug-from'));
    if (!src) return;
    var locked = slug.hasAttribute('data-slug-locked') && slug.value;
    slug.addEventListener('input', function () { locked = true; });
    src.addEventListener('input', function () { if (!locked) slug.value = slugify(src.value); });
  });

  // ---------- Upload ----------
  function upload(files, onDone, statusEl) {
    if (!files || !files.length) return;
    var fd = new FormData();
    Array.prototype.forEach.call(files, function (f) { fd.append('files', f); });
    if (statusEl) statusEl.textContent = 'Enviando ' + files.length + ' arquivo(s)…';
    fetch('/admin/media', { method: 'POST', body: fd, headers: { 'X-CSRF-Token': csrf, Accept: 'application/json' } })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || 'Falha no envio'); return j; }); })
      .then(function (j) { if (statusEl) statusEl.textContent = j.files.length ? 'Pronto!' : 'Nenhum arquivo aceito (use JPG, PNG, WEBP, GIF, SVG, PDF ou MP4).'; onDone(j.files); })
      .catch(function (err) { if (statusEl) statusEl.textContent = 'Erro: ' + err.message; });
  }

  // Página Mídia: arrastar e soltar
  var dz = $('[data-dropzone]');
  if (dz) {
    var status = $('[data-upload-status]', dz);
    var reload = function () { window.location.reload(); };
    $('[data-upload-input]', dz).addEventListener('change', function (e) { upload(e.target.files, reload, status); });
    ['dragenter', 'dragover'].forEach(function (t) { dz.addEventListener(t, function (e) { e.preventDefault(); dz.classList.add('is-over'); }); });
    ['dragleave', 'drop'].forEach(function (t) { dz.addEventListener(t, function () { dz.classList.remove('is-over'); }); });
    dz.addEventListener('drop', function (e) { e.preventDefault(); upload(e.dataTransfer.files, reload, status); });
  }
  $$('[data-copy]').forEach(function (inp) {
    inp.addEventListener('click', function () {
      inp.select();
      if (navigator.clipboard) navigator.clipboard.writeText(inp.value);
      inp.classList.add('copied'); setTimeout(function () { inp.classList.remove('copied'); }, 1200);
    });
  });
  $$('[data-alt]').forEach(function (inp) {
    inp.addEventListener('change', function () {
      fetch('/admin/media/' + inp.getAttribute('data-alt') + '/alt', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf }, body: JSON.stringify({ alt: inp.value }),
      });
    });
  });

  // ---------- Seletor de mídia (modal) ----------
  var picker = $('#media-picker');
  var pickerCb = null;
  var pickerMulti = false;
  function renderPicker() {
    var grid = $('[data-picker-grid]', picker);
    grid.innerHTML = '<p class="muted">Carregando…</p>';
    fetch('/admin/media?format=json', { headers: { Accept: 'application/json' } }).then(function (r) { return r.json(); }).then(function (items) {
      grid.innerHTML = '';
      if (!items.length) grid.innerHTML = '<p class="muted">Nenhum arquivo ainda. Envie o primeiro acima.</p>';
      items.forEach(function (m) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'picker__item';
        b.title = m.original_name || m.url;
        b.innerHTML = (m.mime || '').indexOf('image/') === 0 ? '<img loading="lazy" alt="">' : '<span></span>';
        if (b.querySelector('img')) b.querySelector('img').src = m.url;
        else b.querySelector('span').textContent = (m.original_name || m.url).split('/').pop();
        b.addEventListener('click', function () {
          if (pickerMulti) { b.classList.toggle('is-selected'); return; }
          pickerCb([m.url][0]); picker.close();
        });
        b.dataset.url = m.url;
        grid.appendChild(b);
      });
      if (pickerMulti) {
        var done = document.createElement('div');
        done.className = 'picker__done';
        done.innerHTML = '<button type="button" class="btn btn--primary">Adicionar selecionadas</button>';
        done.querySelector('button').addEventListener('click', function () {
          var urls = $$('.picker__item.is-selected', grid).map(function (x) { return x.dataset.url; });
          pickerCb(urls); picker.close();
        });
        grid.appendChild(done);
      }
    });
  }
  function openPicker(cb, multi) {
    if (!picker) return;
    pickerCb = cb; pickerMulti = !!multi;
    picker.showModal();
    renderPicker();
  }
  if (picker) {
    $('[data-picker-upload]', picker).addEventListener('change', function (e) {
      upload(e.target.files, renderPicker, $('[data-picker-status]', picker));
      e.target.value = '';
    });
  }

  // Campo de imagem única
  $$('[data-imgfield]').forEach(function (box) {
    var input = $('[data-imgfield-input]', box);
    var prev = $('.imgfield__preview', box);
    var paint = function () {
      var v = input.value.trim();
      prev.innerHTML = '';
      if (!v) { prev.innerHTML = '<span>Sem imagem</span>'; return; }
      if (/\.(pdf|mp4)$/i.test(v)) { var s = document.createElement('span'); s.textContent = v.split('/').pop(); prev.appendChild(s); return; }
      var img = document.createElement('img'); img.src = v; img.alt = ''; prev.appendChild(img);
    };
    $('[data-pick]', box).addEventListener('click', function () { openPicker(function (url) { input.value = url; paint(); markDirty(box); }); });
    $('[data-clear]', box).addEventListener('click', function () { input.value = ''; paint(); markDirty(box); });
    input.addEventListener('change', paint);
  });

  // Campo de galeria (várias imagens, reordenáveis)
  $$('[data-gallery-field]').forEach(function (box) {
    var tiles = $('[data-tiles]', box);
    var name = box.getAttribute('data-name');
    var add = function (url) {
      var t = document.createElement('div');
      t.className = 'gallery-tile'; t.draggable = true;
      t.innerHTML = '<img alt=""><input type="hidden"><button type="button" data-remove-tile aria-label="Remover">✕</button>';
      t.querySelector('img').src = url;
      var h = t.querySelector('input'); h.name = name; h.value = url;
      tiles.appendChild(t);
    };
    $('[data-gallery-add]', box).addEventListener('click', function () {
      openPicker(function (urls) { [].concat(urls).forEach(add); markDirty(box); }, true);
    });
    tiles.addEventListener('click', function (e) {
      if (e.target.matches('[data-remove-tile]')) { e.target.parentNode.remove(); markDirty(box); }
    });
    makeSortable(tiles, '.gallery-tile', function () { markDirty(box); });
  });

  // Lista repetível (números em destaque)
  $$('[data-repeat]').forEach(function (box) {
    var tpl = $('template', box);
    $('[data-add-row]', box).addEventListener('click', function () {
      box.insertBefore(tpl.content.cloneNode(true), tpl);
    });
    box.addEventListener('click', function (e) {
      if (e.target.matches('[data-remove-row]')) { e.target.closest('.repeat__row').remove(); markDirty(box); }
    });
  });

  // ---------- Arrastar para reordenar ----------
  function makeSortable(container, itemSel, onEnd, handleSel) {
    var dragging = null;
    container.addEventListener('dragstart', function (e) {
      var item = e.target.closest(itemSel);
      if (!item || (handleSel && !e.target.closest(handleSel))) return;
      dragging = item; item.classList.add('is-dragging');
      e.dataTransfer.effectAllowed = 'move';
      try { e.dataTransfer.setData('text/plain', ''); } catch (err) { /* noop */ }
    });
    container.addEventListener('dragover', function (e) {
      if (!dragging) return;
      e.preventDefault();
      var over = e.target.closest(itemSel);
      if (!over || over === dragging) return;
      var r = over.getBoundingClientRect();
      var horizontal = getComputedStyle(container).display.indexOf('flex') > -1 || getComputedStyle(container).display.indexOf('grid') > -1;
      var after = horizontal ? e.clientX > r.left + r.width / 2 : e.clientY > r.top + r.height / 2;
      container.insertBefore(dragging, after ? over.nextSibling : over);
    });
    container.addEventListener('dragend', function () {
      if (!dragging) return;
      dragging.classList.remove('is-dragging'); dragging = null;
      if (onEnd) onEnd();
    });
  }
  $$('[data-sortable]').forEach(function (tbody) {
    var url = tbody.getAttribute('data-sortable');
    // Linhas da tabela: só a alça (⋮⋮, draggable no HTML) inicia o arraste
    makeSortable(tbody, 'tr', function () {
      var ids = $$('tr', tbody).map(function (tr) { return tr.getAttribute('data-id'); });
      fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf }, body: JSON.stringify({ ids: ids }) })
        .then(function (r) { if (!r.ok) throw new Error(); flashMsg('Ordem salva.'); })
        .catch(function () { flashMsg('Não foi possível salvar a ordem.', true); });
    }, '.handle');
  });

  function flashMsg(text, err) {
    var el = document.createElement('div');
    el.className = 'toast' + (err ? ' toast--error' : '');
    el.textContent = text;
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 2200);
  }
})();
