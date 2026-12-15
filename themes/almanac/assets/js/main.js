/* Almanac - menu, search and small page behaviours. Vanilla JS, no build step. */
(function () {
  'use strict';

  var body = document.body;
  function byId(id) { return document.getElementById(id); }

  /* ---------- menu + search overlays ---------- */
  function toggleMenu() {
    var overlay = byId('menu-overlay');
    var button = document.querySelector('.menu-toggle');
    if (!overlay) return;
    var open = overlay.classList.toggle('open');
    body.style.overflow = open ? 'hidden' : '';
    if (button) button.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function openSearch() {
    var overlay = byId('search-overlay');
    if (!overlay) return;
    overlay.classList.add('open');
    body.style.overflow = 'hidden';
    loadIndex();
    setTimeout(function () { var input = byId('search-input'); if (input) input.focus(); }, 100);
  }

  function closeSearch() {
    var overlay = byId('search-overlay');
    if (!overlay) return;
    overlay.classList.remove('open');
    body.style.overflow = '';
  }

  window.toggleMenu = toggleMenu;
  window.openSearch = openSearch;
  window.closeSearch = closeSearch;

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var menu = byId('menu-overlay'), search = byId('search-overlay');
    if (menu && menu.classList.contains('open')) toggleMenu();
    if (search && search.classList.contains('open')) closeSearch();
  });

  /* ---------- search ---------- */
  var MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var index = null, loading = null;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function fmtDate(iso) {
    var p = String(iso).split('-');
    return p.length === 3 ? (+p[2]) + ' ' + MONTHS[+p[1] - 1] + ' ' + p[0] : '';
  }

  function loadIndex() {
    if (index) return Promise.resolve(index);
    if (loading) return loading;
    var overlay = byId('search-overlay');
    var url = overlay && overlay.getAttribute('data-index');
    if (!url) { index = []; return Promise.resolve(index); }
    loading = fetch(url)
      .then(function (r) { return r.json(); })
      .then(function (list) {
        index = list.map(function (p) {
          return {
            p: p,
            title: String(p.title || '').toLowerCase(),
            hay: [p.title, p.category, (p.tags || []).join(' '), p.author, p.description, p.content].join(' ').toLowerCase()
          };
        });
        return index;
      })
      .catch(function () { index = []; return index; });
    return loading;
  }

  function renderResults(query) {
    var box = byId('search-results');
    if (!box) return;
    var terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) { box.innerHTML = ''; return; }
    loadIndex().then(function (list) {
      if (byId('search-input').value.toLowerCase().split(/\s+/).filter(Boolean).join(' ') !== terms.join(' ')) return;
      var hits = list.filter(function (e) {
        return terms.every(function (t) { return e.hay.indexOf(t) >= 0; });
      }).sort(function (a, b) {
        var at = terms.every(function (t) { return a.title.indexOf(t) >= 0; }) ? 0 : 1;
        var bt = terms.every(function (t) { return b.title.indexOf(t) >= 0; }) ? 0 : 1;
        return at - bt;
      }).slice(0, 8);
      if (!hits.length) { box.innerHTML = '<p class="search-empty">No results found.</p>'; return; }
      box.innerHTML = hits.map(function (e) {
        var p = e.p, meta = [p.category, fmtDate(p.date)].filter(Boolean).join(' · ');
        return '<a class="search-result" href="' + esc(p.url) + '">' +
          '<span class="search-result-meta">' + esc(meta) + '</span>' +
          '<span class="search-result-title">' + esc(p.title) + '</span>' +
          (p.description ? '<span class="search-result-desc">' + esc(p.description) + '</span>' : '') +
          '</a>';
      }).join('');
    });
  }

  var searchInput = byId('search-input');
  if (searchInput) searchInput.addEventListener('input', function () { renderResults(this.value); });

  /* ---------- images fade in as they load ---------- */
  document.querySelectorAll('img').forEach(function (img) {
    if (img.complete) return;
    img.style.opacity = '0';
    img.style.transition = 'opacity 0.6s ease';
    function show() { img.style.opacity = '1'; }
    img.addEventListener('load', show);
    img.addEventListener('error', show);
  });

  /* ---------- header shadow + reading progress on posts ---------- */
  var header = document.querySelector('.site-header');
  var bar = null;
  if (document.querySelector('.single-post')) {
    bar = document.createElement('div');
    bar.className = 'reading-progress';
    body.appendChild(bar);
  }
  window.addEventListener('scroll', function () {
    if (header) header.style.boxShadow = window.pageYOffset > 50 ? '0 1px 12px rgba(0,0,0,0.06)' : 'none';
    if (bar) {
      var d = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (d > 0 ? window.pageYOffset / d * 100 : 0) + '%';
    }
  }, { passive: true });
})();
