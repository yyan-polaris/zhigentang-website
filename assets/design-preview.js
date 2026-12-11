/*
 * Design preview toggles (Apple-style refinements).
 *
 * Loads in <head> so the chosen classes are on <html> before first paint.
 * On the live domain it does nothing unless the URL has ?design=1, so this
 * file is safe to merge: visitors see the site exactly as before until the
 * chosen refinements are made permanent.
 */
(function () {
  'use strict';

  var LIVE_HOSTS = ['chineseheritageacademy.com', 'www.chineseheritageacademy.com'];
  var STORE = 'zgt-design-preview';
  var FEATURES = [
    { id: 'header', name: 'Frosted sticky header', desc: 'Navigation stays in reach; content scrolls under a translucent bar, and the divider only appears once you scroll.' },
    { id: 'press', name: 'Instant press feedback', desc: 'Buttons and cards respond the moment they are pressed, not on release. Clear keyboard focus ring.' },
    { id: 'type', name: 'Refined typography', desc: 'Tighter tracking and leading on large headings, balanced line breaks, no extra gap after Chinese punctuation.' },
    { id: 'reveal', name: 'Materialize on scroll', desc: 'Sections come into focus on a calm, non-bouncy spring as you scroll. Off automatically with Reduce Motion.' },
    { id: 'depth', name: 'Soft depth on cards', desc: 'Cards sit on a soft layered shadow and lift slightly under the pointer.' }
  ];

  var params = new URLSearchParams(location.search);
  var onLive = LIVE_HOSTS.indexOf(location.hostname) !== -1;
  var forced = params.get('design');
  try {
    if (forced === '1') sessionStorage.setItem(STORE + '-on', '1');
    if (forced === '0') sessionStorage.removeItem(STORE + '-on');
    if (onLive && sessionStorage.getItem(STORE + '-on') !== '1') return;
  } catch (e) {
    if (onLive && forced !== '1') return;
  }

  // Inject the stylesheet next to this script (works from / and /en/).
  var me = document.currentScript;
  var base = me ? me.src.replace(/[^/]*$/, '') : 'assets/';
  var link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = base + 'design-preview.css';
  document.head.appendChild(link);

  var state = {};
  try { state = JSON.parse(localStorage.getItem(STORE) || '{}') || {}; } catch (e) { state = {}; }
  // Default: everything on, so the preview opens on the proposed design.
  FEATURES.forEach(function (f) { if (typeof state[f.id] !== 'boolean') state[f.id] = true; });

  var root = document.documentElement;
  function apply() {
    FEATURES.forEach(function (f) { root.classList.toggle('dp-' + f.id, state[f.id]); });
    try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {}
  }
  apply();

  function ready(fn) {
    if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    var header = document.querySelector('body > div > header');

    /* 1. Header: measure height for anchor offset; mark when scrolled. */
    function measure() { if (header) root.style.setProperty('--dp-head-h', header.offsetHeight + 'px'); }
    measure();
    addEventListener('resize', measure, { passive: true });
    var scrolled = false;
    function onScroll() {
      var s = scrollY > 4;
      if (s !== scrolled) { scrolled = s; root.classList.toggle('dp-scrolled', s); }
    }
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* 4. Reveal: tag below-the-fold blocks; never hide what is already visible. */
    var targets = document.querySelectorAll(
      'section .grid4 > *, section .grid3 > *, section .grid2 > *, section .split > *, ' +
      'section h2, section > div > p, section figure, section table, section blockquote'
    );
    var vh = innerHeight;
    var seen = new Set();
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        // Stagger siblings that enter together (60ms apart), like a list settling.
        var sibs = el.parentElement ? Array.prototype.filter.call(el.parentElement.children, function (c) { return c.classList.contains('dp-r'); }) : [];
        var i = Math.max(0, sibs.indexOf(el));
        el.style.transitionDelay = Math.min(i, 5) * 60 + 'ms';
        requestAnimationFrame(function () { el.classList.add('dp-in'); });
        setTimeout(function () { el.style.transitionDelay = ''; }, 1200);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }) : null;

    Array.prototype.forEach.call(targets, function (el) {
      if (!io || seen.has(el)) return;
      // Skip nested matches: only the outermost block animates.
      for (var p = el.parentElement; p; p = p.parentElement) if (seen.has(p)) return;
      if (el.closest('.dp-ui')) return;
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.92) return; // already on screen: leave it alone
      seen.add(el);
      el.classList.add('dp-r');
      io.observe(el);
    });

    /* Panel */
    var ui = document.createElement('div');
    ui.className = 'dp-ui';
    ui.setAttribute('lang', 'en');
    ui.innerHTML =
      '<div class="dp-panel" id="dp-panel" role="dialog" aria-label="Design preview">' +
        '<div class="dp-head"><span class="dp-title">Design preview</span><span class="dp-count"></span></div>' +
        '<p class="dp-sub">Top 5 Apple-style refinements. Colours unchanged. Choices are remembered across pages.</p>' +
        '<ul class="dp-list"></ul>' +
        '<div class="dp-foot"><button type="button" class="dp-btn" data-all="1">All on</button><button type="button" class="dp-btn" data-all="0">All off</button></div>' +
      '</div>' +
      '<button type="button" class="dp-fab" aria-expanded="false" aria-controls="dp-panel"><span class="dp-dot" aria-hidden="true"></span>Design <span class="dp-count"></span></button>';

    var list = ui.querySelector('.dp-list');
    FEATURES.forEach(function (f, n) {
      var li = document.createElement('li');
      li.className = 'dp-row';
      li.innerHTML =
        '<span class="dp-txt"><span class="dp-name" id="dp-n-' + f.id + '"><span class="dp-num">' + (n + 1) + '</span>' + f.name + '</span>' +
        '<span class="dp-desc">' + f.desc + '</span></span>' +
        '<button type="button" class="dp-sw" role="switch" aria-labelledby="dp-n-' + f.id + '" data-id="' + f.id + '"></button>';
      li.addEventListener('click', function (ev) {
        if (ev.target.closest('.dp-sw')) return;
        li.querySelector('.dp-sw').click();
      });
      list.appendChild(li);
    });

    function render() {
      var on = 0;
      ui.querySelectorAll('.dp-sw').forEach(function (b) {
        var v = state[b.getAttribute('data-id')];
        b.setAttribute('aria-checked', v ? 'true' : 'false');
        if (v) on++;
      });
      ui.querySelectorAll('.dp-count').forEach(function (c) { c.textContent = on + '/5'; });
    }

    ui.addEventListener('click', function (ev) {
      var sw = ev.target.closest('.dp-sw');
      var all = ev.target.closest('[data-all]');
      if (sw) {
        var id = sw.getAttribute('data-id');
        state[id] = !state[id];
      } else if (all) {
        var v = all.getAttribute('data-all') === '1';
        FEATURES.forEach(function (f) { state[f.id] = v; });
      } else return;
      apply(); render(); measure();
      // Turning reveal on mid-page should not blank out what is on screen.
      if (state.reveal) document.querySelectorAll('.dp-r:not(.dp-in)').forEach(function (el) {
        if (el.getBoundingClientRect().top < innerHeight) el.classList.add('dp-in');
      });
    });

    var fab = ui.querySelector('.dp-fab');
    function setOpen(o) {
      ui.classList.toggle('dp-open', o);
      fab.setAttribute('aria-expanded', o ? 'true' : 'false');
    }
    fab.addEventListener('click', function () { setOpen(!ui.classList.contains('dp-open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    document.addEventListener('pointerdown', function (e) { if (!ui.contains(e.target)) setOpen(false); });

    render();
    document.body.appendChild(ui);
  });
})();
