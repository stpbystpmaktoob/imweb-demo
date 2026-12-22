/* ==========================================================================
   (주)렉스팜 리뉴얼 시안 — MotionSites motion system (vanilla JS)
   - topbar state / mobile overlay menu
   - scroll reveal (IntersectionObserver) + stagger groups
   - scroll-linked word opacity reveal
   - count-up statistics
   - seamless infinite marquee (certification strip)
   - pointer parallax + scroll parallax (hero stage, section figures)
   - magnetic primary buttons
   - sticky stacking process cards (scale-down)
   - form validation + receipt reference
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  doc.documentElement.classList.add('js');

  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var finePointer = !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
  var clamp = function (x, a, b) { return Math.min(b === undefined ? 1 : b, Math.max(a === undefined ? 0 : a, x)); };

  /* ── 1. Topbar scroll state ──────────────────────────────────────── */
  var topbar = doc.getElementById('topbar');
  function onTopbarScroll() {
    if (!topbar) return;
    topbar.classList.toggle('is-stuck', window.scrollY > 40);
  }
  window.addEventListener('scroll', onTopbarScroll, { passive: true });
  onTopbarScroll();

  /* ── 2. Mobile overlay menu ──────────────────────────────────────── */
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
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1180 && mnav.classList.contains('open')) closeMenu();
    });
  }

  /* ── 3. Reveal + stagger ─────────────────────────────────────────── */
  doc.querySelectorAll('[data-stagger]').forEach(function (group) {
    var step = +group.getAttribute('data-stagger') || 100;
    var base = +(group.getAttribute('data-stagger-base') || 0);
    group.querySelectorAll('[data-reveal]').forEach(function (el, i) {
      el.style.setProperty('--d', (base + i * step) + 'ms');
    });
  });

  var reveals = Array.prototype.slice.call(doc.querySelectorAll('[data-reveal]'));
  if (!('IntersectionObserver' in window) || reduce) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); revealIO.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { revealIO.observe(el); });
    // fail-safe: never leave content hidden after load
    window.addEventListener('load', function () {
      setTimeout(function () {
        reveals.forEach(function (el) {
          var r = el.getBoundingClientRect();
          if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('is-in');
        });
      }, 1600);
    });
  }

  /* ── 4. Scroll-linked word opacity reveal ────────────────────────── */
  function splitWords(root) {
    if (root.dataset.splitDone) return [];
    root.dataset.splitDone = '1';
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 1) {
          if (n.classList.contains('hl') || n.tagName === 'BR') return;
          walk(n); return;
        }
        if (n.nodeType !== 3) return;
        var frag = doc.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(doc.createTextNode(' ')); return; }
          var s = doc.createElement('span');
          s.className = 'sp';
          s.textContent = part;
          frag.appendChild(s);
        });
        n.parentNode.replaceChild(frag, n);
      });
    })(root);
    return Array.prototype.slice.call(root.querySelectorAll('.sp'));
  }

  var wordBlocks = [];
  doc.querySelectorAll('[data-word-reveal]').forEach(function (el) {
    var pieces = splitWords(el);
    if (!pieces.length) return;
    var block = { el: el, pieces: pieces, last: -1 };
    if (!reduce) pieces.forEach(function (s) { s.style.opacity = '0.16'; });
    wordBlocks.push(block);
  });

  /* ── 5. Scroll-driven updates (single rAF loop) ──────────────────── */
  var parallaxEls = Array.prototype.slice.call(doc.querySelectorAll('[data-parallax]'));
  var stage = doc.querySelector('.hero__bg, .hero__stage');
  var stackSections = Array.prototype.slice.call(doc.querySelectorAll('.stack'));
  var ticking = false;

  function updateWordBlocks() {
    var vh = window.innerHeight;
    wordBlocks.forEach(function (b) {
      if (reduce) { b.pieces.forEach(function (s) { s.style.opacity = '1'; }); return; }
      var r = b.el.getBoundingClientRect();
      var start = 0.84, end = 0.26;
      var p = clamp((start * vh - r.top) / ((start - end) * vh + r.height), 0, 1);
      if (Math.abs(p - b.last) < 0.0004) return;
      b.last = p;
      var N = b.pieces.length;
      b.pieces.forEach(function (s, i) {
        var a = i / N - 0.1, bb = i / N + 0.05;
        var t = clamp((p - a) / (bb - a), 0, 1);
        s.style.opacity = (0.16 + 0.84 * t).toFixed(3);
      });
    });
  }

  function updateParallax() {
    var vh = window.innerHeight;
    parallaxEls.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -120 || r.top > vh + 120) return;
      var strength = parseFloat(el.getAttribute('data-parallax')) || 1;
      var center = r.top + r.height / 2 - vh / 2;
      var max = Math.min(r.height * 0.055, 54) * strength;
      var y = -clamp(center / (vh / 2), -1, 1) * max;
      el.style.setProperty('--py', y.toFixed(1) + 'px');
    });
  }

  function updateStageScroll() {
    if (!stage) return;
    var vh = window.innerHeight;
    var r = stage.getBoundingClientRect();
    var p = clamp((vh - r.top) / (vh + r.height), 0, 1);
    stage.style.setProperty('--sy', ((p - 0.5) * 2).toFixed(3));
  }

  function updateStacks() {
    stackSections.forEach(function (section) {
      var cards = Array.prototype.slice.call(section.querySelectorAll('.stack-card'));
      var n = cards.length;
      if (!n) return;
      var desktop = window.matchMedia('(min-width: 1024px)').matches;
      if (!desktop || reduce) {
        cards.forEach(function (c) { c.style.transform = ''; });
        return;
      }
      var r = section.getBoundingClientRect();
      var p = clamp(-r.top / Math.max(1, r.height - window.innerHeight), 0, 1);
      cards.forEach(function (card, i) {
        var target = 1 - (n - 1 - i) * 0.03;
        var t = clamp((p - i / n) / (1 - i / n), 0, 1);
        card.style.transform = 'scale(' + (1 + (target - 1) * t).toFixed(4) + ')';
      });
    });
  }

  function onScrollFrame() {
    ticking = false;
    updateWordBlocks();
    updateParallax();
    updateStageScroll();
    updateStacks();
  }
  function requestScrollFrame() {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScrollFrame); }
  }
  window.addEventListener('scroll', requestScrollFrame, { passive: true });
  window.addEventListener('resize', requestScrollFrame);
  window.addEventListener('load', requestScrollFrame);
  requestScrollFrame();

  /* ── 6. Hero stage pointer parallax (lerp .12) ───────────────────── */
  if (stage && finePointer && !reduce) {
    var tx = 0, ty = 0, px = 0, py = 0, pxRaf = 0;
    var pxLoop = function () {
      px += (tx - px) * 0.12; py += (ty - py) * 0.12;
      stage.style.setProperty('--px', px.toFixed(4));
      stage.style.setProperty('--py', py.toFixed(4));
      pxRaf = (Math.abs(tx - px) > 0.0005 || Math.abs(ty - py) > 0.0005) ? window.requestAnimationFrame(pxLoop) : 0;
    };
    window.addEventListener('pointermove', function (e) {
      tx = clamp(e.clientX / window.innerWidth - 0.5, -0.5, 0.5);
      ty = clamp(e.clientY / window.innerHeight - 0.5, -0.5, 0.5);
      if (!pxRaf) pxRaf = window.requestAnimationFrame(pxLoop);
    }, { passive: true });
  }

  /* ── 7. Magnetic buttons ─────────────────────────────────────────── */
  if (finePointer && !reduce) {
    doc.querySelectorAll('[data-magnet]').forEach(function (wrap) {
      var inner = wrap.querySelector('.btn__in');
      if (!inner) return;
      var padding = +(wrap.getAttribute('data-padding') || 70);
      var strength = +(wrap.getAttribute('data-strength') || 3);
      var active = false, raf = 0, mx = 0, my = 0;
      inner.style.willChange = 'transform';
      var update = function () {
        raf = 0;
        var r = wrap.getBoundingClientRect();
        var dx = mx - (r.left + r.width / 2), dy = my - (r.top + r.height / 2);
        var inside = Math.abs(dx) < r.width / 2 + padding && Math.abs(dy) < r.height / 2 + padding;
        if (inside) {
          if (!active) { active = true; inner.style.transition = 'transform .3s ease-out'; }
          inner.style.transform = 'translate3d(' + (dx / strength).toFixed(1) + 'px,' + (dy / strength).toFixed(1) + 'px,0)';
        } else if (active) {
          active = false;
          inner.style.transition = 'transform .6s ease-in-out';
          inner.style.transform = 'translate3d(0,0,0)';
        }
      };
      window.addEventListener('mousemove', function (e) {
        mx = e.clientX; my = e.clientY;
        if (!raf) raf = window.requestAnimationFrame(update);
      }, { passive: true });
    });
  }

  /* ── 8. Seamless infinite marquee ────────────────────────────────── */
  function initMarquee(m) {
    var track = m.querySelector('.marquee__track');
    var group = track && track.querySelector('.marquee__group');
    if (!track || !group) return;
    var originals = Array.prototype.slice.call(group.children).filter(function (n) { return !n.hasAttribute('data-clone'); });
    var build = function () {
      if (reduce) return;
      track.querySelectorAll('.marquee__group[aria-hidden]').forEach(function (g) { g.remove(); });
      group.querySelectorAll('[data-clone]').forEach(function (n) { n.remove(); });
      var guard = 0;
      while (group.scrollWidth < m.clientWidth && guard++ < 8) {
        originals.forEach(function (n) {
          var c = n.cloneNode(true); c.setAttribute('data-clone', '1'); c.setAttribute('aria-hidden', 'true'); group.appendChild(c);
        });
      }
      var clone = group.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
      var speed = +(m.getAttribute('data-speed') || 46);
      var dur = Math.max(14, group.scrollWidth / speed);
      track.style.setProperty('--dur', dur.toFixed(2) + 's');
    };
    build();
    window.addEventListener('load', build);
    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(build, 220); });
  }
  doc.querySelectorAll('.marquee').forEach(initMarquee);

  /* ── 9. Count-up statistics ──────────────────────────────────────── */
  function countUp(el) {
    var to = parseFloat(el.getAttribute('data-count'));
    if (isNaN(to)) return;
    var dec = +(el.getAttribute('data-decimals') || 0);
    var prefix = el.getAttribute('data-prefix') || '';
    var suffix = el.getAttribute('data-suffix') || '';
    var nf = new Intl.NumberFormat('ko-KR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
    var fmt = function (v) { return prefix + nf.format(v) + suffix; };
    if (reduce) { el.textContent = fmt(to); return; }
    var dur = +(el.getAttribute('data-dur') || 1500);
    var delay = +(el.getAttribute('data-delay') || 0);
    el.textContent = fmt(0);
    setTimeout(function () {
      var t0 = performance.now();
      window.requestAnimationFrame(function f(now) {
        var t = Math.min(1, (now - t0) / dur);
        el.textContent = fmt(to * (1 - Math.pow(1 - t, 3)));
        if (t < 1) window.requestAnimationFrame(f);
      });
    }, delay);
  }
  var counters = Array.prototype.slice.call(doc.querySelectorAll('[data-count]'));
  if (counters.length) {
    if (!('IntersectionObserver' in window) || reduce) {
      counters.forEach(function (el) { el.textContent = (el.getAttribute('data-prefix') || '') + Number(el.getAttribute('data-count')).toLocaleString('ko-KR') + (el.getAttribute('data-suffix') || ''); });
    } else {
      var countIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { countIO.unobserve(en.target); countUp(en.target); }
        });
      }, { threshold: 0.3 });
      counters.forEach(function (el) { countIO.observe(el); });
    }
  }

  /* ── 10. Forms (validation + receipt reference) ──────────────────── */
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
