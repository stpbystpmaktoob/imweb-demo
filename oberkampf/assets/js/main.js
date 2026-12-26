/* OBERKAMPF 오베르캄프 — 인터랙션·모션 (vanilla, self-contained) */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var won = function (n) { return Number(n).toLocaleString('ko-KR'); };

  /* ---------- hero entrance ---------- */
  function heroIn() {
    document.body.classList.add('is-loaded');
    $$('.hero-media').forEach(function (m) { m.classList.add('is-open'); });
  }
  if (document.readyState === 'complete') heroIn();
  else window.addEventListener('load', heroIn);
  window.setTimeout(heroIn, 800);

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
    if (hdr) hdr.classList.toggle('is-scrolled', y > 18);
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

  /* ---------- reveal sweep (rect based) ---------- */
  var reveals = $$('[data-reveal],[data-clip],.rule-draw');
  function sweep() {
    var vh = window.innerHeight || doc.clientHeight;
    for (var i = 0; i < reveals.length; i++) {
      var el = reveals[i];
      if (el.classList.contains('is-in')) continue;
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.92 && r.bottom > 0) el.classList.add('is-in');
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
      var speed = parseFloat(el.getAttribute('data-plx')) || 12;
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
  window.addEventListener('resize', function () { if (window.innerWidth > 1040) setMenu(false); });

  /* ---------- copy buttons ---------- */
  function fallbackCopy(text, cb) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.left = '-999px';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta); cb();
  }
  function bindCopy(btn, getText) {
    var label = btn.getAttribute('data-label') || btn.textContent;
    var done = btn.getAttribute('data-copy-label') || '복사됨';
    btn.setAttribute('data-label', label);
    btn.addEventListener('click', function () {
      var text = typeof getText === 'function' ? getText() : getText;
      function ok() {
        btn.textContent = done;
        btn.classList.add('is-done');
        window.setTimeout(function () { btn.textContent = label; btn.classList.remove('is-done'); }, 1900);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(ok, function () { fallbackCopy(text, ok); });
      } else fallbackCopy(text, ok);
    });
  }
  $$('[data-copy]').forEach(function (btn) { bindCopy(btn, btn.getAttribute('data-copy')); });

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

  /* ---------- page transition veil (leave only) ---------- */
  var veil = $('.veil');
  if (veil && !reduced) {
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest ? e.target.closest('a') : null;
      if (!a) return;
      if (a.target === '_blank' || a.hasAttribute('download')) return;
      var href = a.getAttribute('href') || '';
      if (!/^(index|about|menu|location|popup|order|recruit)\.html(#.*|\?.*)?$/.test(href)) return;
      if (a.getAttribute('aria-current') === 'page') { e.preventDefault(); return; }
      e.preventDefault();
      veil.classList.add('is-on');
      window.setTimeout(function () { window.location.href = href; }, 420);
    });
  }

  /* ---------- footer year ---------- */
  $$('[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  /* ============================================================
     BOX BUILDER (menu.html)
     state: size 4 | 6, orig = number of sourdough pieces (0..size)
     box price = size x 4,200 (any mix) · single: orig 4,200 / choco 4,500
     ============================================================ */
  var builder = $('#builder-widget');
  if (builder) {
    var state = { size: 4, orig: 2 };
    var segBtns = $$('[data-size]', builder);
    var out = $('#bb-orig');
    var minus = $('#bb-minus'), plus = $('#bb-plus');
    var mixOrig = $('#bb-mix-orig'), mixChoco = $('#bb-mix-choco');
    var lineSize = $('#bb-line-size'), lineCount = $('#bb-line-count'), lineTotal = $('#bb-total');
    var goBtn = $('#bb-go');
    var UNIT_BOX = 4200;

    function setDis(el, flag) { if (flag) el.setAttribute('disabled', 'disabled'); else el.removeAttribute('disabled'); }

    function render() {
      var choco = state.size - state.orig;
      segBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', Number(b.getAttribute('data-size')) === state.size ? 'true' : 'false');
      });
      out.textContent = String(state.orig);
      setDis(minus, state.orig <= 0);
      setDis(plus, state.orig >= state.size);
      mixOrig.textContent = '사워도우 ' + state.orig + '구';
      mixChoco.textContent = '솔티초코 ' + choco + '구';
      lineSize.textContent = state.size + '구 박스 (' + state.size + ' × 4,200원)';
      lineCount.textContent = '사워도우 ' + state.orig + ' · 솔티초코 ' + choco;
      lineTotal.textContent = won(state.size * UNIT_BOX) + '원';
      if (goBtn) goBtn.setAttribute('href', 'order.html?box=' + state.size + '&orig=' + state.orig);
    }
    segBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        var s = Number(b.getAttribute('data-size'));
        state.size = s;
        state.orig = Math.min(state.orig, s);
        if (state.orig === 0 && s === 4) state.orig = 2;
        render();
      });
    });
    if (minus) minus.addEventListener('click', function () { if (state.orig > 0) { state.orig--; render(); } });
    if (plus) plus.addEventListener('click', function () { if (state.orig < state.size) { state.orig++; render(); } });

    var qs = new URLSearchParams(window.location.search);
    if (qs.get('box') && /^[46]$/.test(qs.get('box'))) state.size = Number(qs.get('box'));
    if (qs.get('orig') !== null && /^\d+$/.test(qs.get('orig'))) state.orig = Math.max(0, Math.min(state.size, Number(qs.get('orig'))));
    render();
  }

  /* ============================================================
     ORDER MESSAGE BUILDER (order.html)
     ============================================================ */
  var orderForm = $('#order-form');
  if (orderForm) {
    var $o = function (id) { return document.getElementById(id); };
    // prefill from menu builder link (?box=4&orig=3)
    var q2 = new URLSearchParams(window.location.search);
    if (q2.get('box') && /^[46]$/.test(q2.get('box'))) {
      var bsize = Number(q2.get('box'));
      var bcount = Math.max(1, Math.min(10, Number(q2.get('orig') || Math.round(bsize / 2))));
      if ($o('ob4') && $o('ob6')) {
        if (bsize === 4) { $o('ob4').value = '1'; $o('ob6').value = '0'; } else { $o('ob4').value = '0'; $o('ob6').value = '1'; }
      }
      if ($o('omix')) $o('omix').value = bsize + '구 박스 · 사워도우 ' + bcount + '구 + 솔티초코 ' + (bsize - bcount) + '구';
    }
    var outBox = $('#order-out'), outPre = $('#order-pre'), copyBtn = $('#order-copy');
    orderForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = ($o('oname').value || '').trim();
      var tel = ($o('otel').value || '').trim();
      var date = $o('odate').value;
      var time = $o('otime').value;
      var b4 = Number($o('ob4').value || 0), b6 = Number($o('ob6').value || 0);
      var mix = ($o('omix').value || '').trim();
      var memo = ($o('omemo').value || '').trim();
      var errors = [];
      if (!name) errors.push('이름');
      if (!tel) errors.push('연락처');
      if (!date) errors.push('픽업 날짜');
      if (b4 + b6 === 0 && !mix) errors.push('주문 수량(박스 또는 구성)');
      if (errors.length) {
        outBox.hidden = false;
        outPre.textContent = '입력이 필요한 항목: ' + errors.join(', ') + '\n항목을 채우면 바로 문의 문구를 만들어 드립니다.';
        copyBtn.hidden = true;
        return;
      }
      var total = b4 * 16800 + b6 * 25200;
      var lines = [];
      lines.push('[오베르캄프 픽업 예약 문의]');
      lines.push('· 이름: ' + name);
      lines.push('· 연락처: ' + tel);
      lines.push('· 픽업 희망: ' + date + (time ? ' ' + time : ''));
      var qty = [];
      if (b4) qty.push('4구 박스 ' + b4 + '개');
      if (b6) qty.push('6구 박스 ' + b6 + '개');
      if (qty.length) lines.push('· 주문: ' + qty.join(', ') + ' (예상 ' + won(total) + '원)');
      if (mix) lines.push('· 구성: ' + mix);
      if (memo) lines.push('· 요청사항: ' + memo);
      lines.push('매장 확인 후 가능 여부와 픽업 시간을 안내해 주세요. 감사합니다.');
      outBox.hidden = false;
      outPre.textContent = lines.join('\n');
      copyBtn.hidden = false;
    });
    if (copyBtn && outPre) bindCopy(copyBtn, function () { return outPre.textContent; });
  }

  /* ============================================================
     RECRUIT APPLICATION (recruit.html)
     ============================================================ */
  var applyForm = $('#apply-form');
  if (applyForm) {
    var $r = function (id) { return document.getElementById(id); };
    $$('[data-apply-job]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var job = btn.getAttribute('data-apply-job');
        var sel = $r('ajob');
        if (sel) { sel.value = job; }
        applyForm.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        var f = $r('aname'); if (f) window.setTimeout(function () { f.focus({ preventScroll: true }); }, reduced ? 0 : 420);
      });
    });
    var aout = $('#apply-out'), apre = $('#apply-pre'), acopy = $('#apply-copy');
    applyForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = ($r('aname').value || '').trim();
      var tel = ($r('atel').value || '').trim();
      var job = $r('ajob').value;
      var start = $r('astart').value;
      var intro = ($r('aintro').value || '').trim();
      var errors = [];
      if (!name) errors.push('이름');
      if (!tel) errors.push('연락처');
      if (!intro) errors.push('간단한 자기소개');
      if (errors.length) {
        aout.hidden = false; apre.textContent = '입력이 필요한 항목: ' + errors.join(', ') + '\n항목을 채우면 지원서 요약을 만들어 드립니다.';
        acopy.hidden = true; return;
      }
      var lines = ['[오베르캄프 채용 지원]'];
      lines.push('· 이름: ' + name);
      lines.push('· 연락처: ' + tel);
      lines.push('· 지원 분야: ' + job);
      if (start) lines.push('· 근무 시작 가능일: ' + start);
      lines.push('· 자기소개: ' + intro);
      lines.push('작성한 지원서는 위 내용으로 정리됩니다. 감사합니다.');
      aout.hidden = false; apre.textContent = lines.join('\n'); acopy.hidden = false;
    });
    if (acopy && apre) bindCopy(acopy, function () { return apre.textContent; });
  }
})();
