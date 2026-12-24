/* SIWOO 시우 — 인터랙션·모션 (vanilla, self-contained) */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- hero entrance ---------- */
  function heroIn() {
    document.body.classList.add('is-loaded');
    $$('.hero-media').forEach(function (m) { m.classList.add('is-open'); });
  }
  if (document.readyState === 'complete') heroIn();
  else window.addEventListener('load', heroIn);
  // fail-safe: never leave the hero hidden if load is slow
  window.setTimeout(heroIn, 900);

  /* ---------- stagger delays ---------- */
  $$('[data-stagger]').forEach(function (p) {
    Array.prototype.forEach.call(p.children, function (c, i) {
      c.style.setProperty('--d', (i * 70) + 'ms');
    });
  });

  /* ---------- header state + scroll progress ---------- */
  var hdr = $('.hdr');
  var bar = $('.progress i');
  var ticking = false;
  function onScrollFrame() {
    ticking = false;
    var y = window.pageYOffset || doc.scrollTop;
    if (hdr) hdr.classList.toggle('is-scrolled', y > 24);
    if (bar) {
      var max = Math.max(1, doc.scrollHeight - window.innerHeight);
      bar.style.transform = 'scaleX(' + Math.min(1, Math.max(0, y / max)).toFixed(4) + ')';
    }
    sweep();
    parallax();
  }
  function requestFrame() {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScrollFrame); }
  }

  /* ---------- reveal sweep (rect based — robust with clip-path) ---------- */
  var reveals = $$('[data-reveal],[data-clip],.rule-draw');
  function sweep() {
    var vh = window.innerHeight || doc.clientHeight;
    for (var i = 0; i < reveals.length; i++) {
      var el = reveals[i];
      if (el.classList.contains('is-in')) continue;
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.9 && r.bottom > 0) el.classList.add('is-in');
    }
  }

  /* ---------- subtle parallax (translate property, no transition) ---------- */
  var plx = $$('[data-plx]');
  function parallax() {
    if (reduced || !plx.length) return;
    var vh = window.innerHeight || doc.clientHeight;
    for (var i = 0; i < plx.length; i++) {
      var el = plx[i];
      var r = el.getBoundingClientRect();
      if (r.bottom < -120 || r.top > vh + 120) continue;
      var speed = parseFloat(el.getAttribute('data-plx')) || 14;
      var c = (r.top + r.height / 2 - vh / 2) / vh;
      el.style.setProperty('--py', (-c * speed).toFixed(1) + 'px');
    }
  }

  window.addEventListener('scroll', requestFrame, { passive: true });
  window.addEventListener('resize', requestFrame);
  window.addEventListener('load', requestFrame);
  window.setTimeout(function () { sweep(); parallax(); }, 60);
  window.setTimeout(function () { sweep(); parallax(); }, 500);

  /* ---------- fullscreen mobile menu ---------- */
  var mmenu = $('.mmenu');
  var mbtn = $('.menu-btn');
  var mclose = $('.mmenu-close');
  function setMenu(open) {
    if (!mmenu) return;
    mmenu.classList.toggle('is-open', open);
    mmenu.setAttribute('aria-hidden', open ? 'false' : 'true');
    doc.classList.toggle('menu-open', open);
    if (mbtn) mbtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (mbtn) mbtn.addEventListener('click', function () { setMenu(true); });
  if (mclose) mclose.addEventListener('click', function () { setMenu(false); });
  if (mmenu) $$('a', mmenu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 1000) setMenu(false); });

  /* ---------- room-row hover preview (desktop only) ---------- */
  var rprev = $('.rprev');
  if (rprev && fine && !reduced) {
    var rimg = $('img', rprev);
    $$('.rrow[data-preview]').forEach(function (row) {
      row.addEventListener('mouseenter', function () { rimg.src = row.getAttribute('data-preview'); rprev.classList.add('is-on'); });
      row.addEventListener('mouseleave', function () { rprev.classList.remove('is-on'); });
      row.addEventListener('mousemove', function (e) {
        var maxLeft = window.innerWidth - 270 - 22;
        rprev.style.left = Math.min(e.clientX + 36, maxLeft) + 'px';
        rprev.style.top = (e.clientY - 6) + 'px';
      });
    });
  }

  /* ---------- copy buttons ---------- */
  $$('[data-copy]').forEach(function (btn) {
    var label = btn.textContent;
    var done = btn.getAttribute('data-copy-label') || '복사됨';
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      function ok() {
        btn.textContent = done;
        btn.classList.add('is-done');
        window.setTimeout(function () { btn.textContent = label; btn.classList.remove('is-done'); }, 1900);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(ok, function () { fallbackCopy(text, ok); });
      } else fallbackCopy(text, ok);
    });
  });
  function fallbackCopy(text, cb) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.left = '-999px';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta); cb();
  }

  /* ---------- FAQ accordion ---------- */
  $$('.qa').forEach(function (qa) {
    var q = $('.qa-q', qa), a = $('.qa-a', qa);
    if (!q || !a) return;
    q.setAttribute('aria-expanded', 'false');
    q.addEventListener('click', function () {
      var open = qa.classList.contains('is-open');
      $$('.qa.is-open').forEach(function (o) {
        if (o === qa) return;
        o.classList.remove('is-open');
        var oq = $('.qa-q', o), oa = $('.qa-a', o);
        if (oq) oq.setAttribute('aria-expanded', 'false');
        if (oa) oa.style.maxHeight = '0px';
      });
      qa.classList.toggle('is-open', !open);
      q.setAttribute('aria-expanded', !open ? 'true' : 'false');
      a.style.maxHeight = !open ? (a.scrollHeight + 'px') : '0px';
    });
  });

  /* ---------- anchor subnav scroll spy ---------- */
  var anavLinks = $$('.anav a[href^="#"]');
  if (anavLinks.length) {
    var targets = anavLinks.map(function (a) { return $(a.getAttribute('href')); }).filter(Boolean);
    var spy = function () {
      var pos = (window.pageYOffset || doc.scrollTop) + 160;
      var active = targets[0];
      targets.forEach(function (t) { if (t.offsetTop <= pos) active = t; });
      anavLinks.forEach(function (a) { a.classList.toggle('is-active', active && a.getAttribute('href') === '#' + active.id); });
    };
    window.addEventListener('scroll', function () { window.requestAnimationFrame(spy); }, { passive: true });
    window.addEventListener('load', spy);
    spy();
  }

  /* ---------- page transition veil (leave only) ---------- */
  var veil = $('.veil');
  if (veil && !reduced) {
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest ? e.target.closest('a') : null;
      if (!a) return;
      if (a.target === '_blank' || a.hasAttribute('download')) return;
      var href = a.getAttribute('href') || '';
      if (!/^(index|rooms|guide|location)\.html(#.*)?$/.test(href)) return;
      e.preventDefault();
      veil.classList.add('is-on');
      window.setTimeout(function () { window.location.href = href; }, 460);
    });
  }

  /* ---------- footer year ---------- */
  $$('[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });
})();
