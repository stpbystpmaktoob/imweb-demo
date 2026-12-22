/* (주)렉스팜 리뉴얼 시안 — 공통 스크립트 */
(function () {
  'use strict';
  var doc = document;
  doc.documentElement.classList.add('js');

  /* ── 헤더 스크롤 그림자 ─────────────────────────────── */
  var head = doc.querySelector('.site-head');
  function onScroll() {
    if (!head) return;
    if (window.scrollY > 4) head.classList.add('is-stuck');
    else head.classList.remove('is-stuck');
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ── 모바일 메뉴 ─────────────────────────────────────── */
  var burger = doc.querySelector('.burger');
  var mnav = doc.getElementById('mnav');
  if (burger && mnav) {
    var openMenu = function () {
      mnav.classList.add('open');
      mnav.setAttribute('aria-hidden', 'false');
      burger.setAttribute('aria-expanded', 'true');
      doc.body.classList.add('menu-open');
      var first = mnav.querySelector('a');
      if (first) first.focus();
    };
    var closeMenu = function () {
      mnav.classList.remove('open');
      mnav.setAttribute('aria-hidden', 'true');
      burger.setAttribute('aria-expanded', 'false');
      doc.body.classList.remove('menu-open');
    };
    burger.addEventListener('click', openMenu);
    mnav.querySelectorAll('[data-close-menu]').forEach(function (el) {
      el.addEventListener('click', function () { closeMenu(); burger.focus(); });
    });
    mnav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { closeMenu(); });
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mnav.classList.contains('open')) { closeMenu(); burger.focus(); }
    });
  }

  /* ── 등장 모션 ───────────────────────────────────────── */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rvs = doc.querySelectorAll('.rv');
  if (!('IntersectionObserver' in window) || reduce) {
    rvs.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.04 });
    rvs.forEach(function (el) { io.observe(el); });
  }

  /* ── 폼 공통 검증 ─────────────────────────────────────── */
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  function setBad(el, bad) {
    var w = el.closest('.field');
    if (!w) return;
    w.classList.toggle('is-invalid', !!bad);
    if (bad) el.setAttribute('aria-invalid', 'true');
    else el.removeAttribute('aria-invalid');
  }
  function validateField(el) {
    var v = (el.value || '').trim();
    var bad = false;
    if (el.type === 'checkbox') bad = !el.checked;
    else if (el.required && !v) bad = true;
    else if (v && el.type === 'email' && !emailRe.test(v)) bad = true;
    else if (v && el.type === 'tel' && v.replace(/\D/g, '').length < 9) bad = true;
    setBad(el, bad);
    return !bad;
  }
  doc.querySelectorAll('form[data-form]').forEach(function (form) {
    form.setAttribute('novalidate', 'novalidate');
    var fields = Array.prototype.slice.call(form.querySelectorAll('[required]'));
    fields.forEach(function (el) {
      var handler = function () {
        var w = el.closest('.field');
        if (w && w.classList.contains('is-invalid')) validateField(el);
      };
      el.addEventListener('input', handler);
      el.addEventListener('change', handler);
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      fields.forEach(function (el) {
        var ok = validateField(el);
        if (!ok && !firstBad) firstBad = el;
      });
      if (firstBad) { firstBad.focus(); return; }
      var d = new Date();
      var pad = function (n) { return (n < 10 ? '0' : '') + n; };
      var ymd = '' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
      var rnd = String(Math.floor(1000 + Math.random() * 9000));
      var prefix = form.getAttribute('data-prefix') || 'RP';
      var ref = prefix + '-' + ymd + '-' + rnd;
      var done = doc.getElementById(form.getAttribute('data-done') || '');
      if (!done) return;
      var refEl = done.querySelector('[data-ref]');
      if (refEl) refEl.textContent = ref;
      var sumEl = done.querySelector('[data-summary]');
      if (sumEl) {
        var first = form.querySelector('input[type=text], input[type=email]');
        var nameVal = first ? first.value.trim() : '';
        sumEl.textContent = nameVal ? ' · ' + nameVal + ' 님' : '';
      }
      form.style.display = 'none';
      done.classList.add('show');
      if (done.scrollIntoView) done.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
      var btn = done.querySelector('button');
      if (btn) btn.focus();
    });
    var again = form.getAttribute('data-done') ? doc.getElementById(form.getAttribute('data-done')) : null;
    if (again) {
      var resetBtn = again.querySelector('[data-reset]');
      if (resetBtn) resetBtn.addEventListener('click', function () {
        form.reset();
        form.querySelectorAll('.field.is-invalid').forEach(function (w) { w.classList.remove('is-invalid'); });
        form.querySelectorAll('[aria-invalid]').forEach(function (el) { el.removeAttribute('aria-invalid'); });
        again.classList.remove('show');
        form.style.display = '';
        var firstInput = form.querySelector('input, select, textarea');
        if (firstInput) firstInput.focus();
      });
    }
  });
})();
