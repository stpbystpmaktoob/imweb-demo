/* 아조딜 MotionSites 리디자인 — 공통 스크립트
   - 플로팅 필 내비 스크롤 상태 / 모바일 전체 메뉴
   - 안전한 등장(entrance) 시스템: .appear → .is-in
   - 문장 스태거 리빌(split-text masked word pull-up)
   - 뷰포트 스태거 리빌 ([data-reveal] + IntersectionObserver)
   - 스크롤 연동 단어 밝기 리빌 ([data-scroll-reveal])
   - 히어로 스크롤 패럴랙스 + 포인터 패럴랙스 (CSS 변수 --p / --mx / --my)
   - 복약 가이드 탭 인디케이터 + 스크롤 스파이
*/
(function () {
  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)');

  /* ── 1. header scroll state ─────────────────────────── */
  var hd = document.getElementById('hd');
  if (hd) {
    var onScroll = function () {
      if (window.scrollY > 24) hd.classList.add('scrolled');
      else hd.classList.remove('scrolled');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ── 2. mobile full menu ────────────────────────────── */
  var burger = document.getElementById('burger');
  var mmenu = document.getElementById('mmenu');
  var mclose = document.getElementById('mclose');
  if (burger && mmenu) {
    var setMenu = function (open) {
      mmenu.classList.toggle('on', open);
      document.body.classList.toggle('lock', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    };
    burger.addEventListener('click', function () {
      setMenu(!mmenu.classList.contains('on'));
    });
    if (mclose) mclose.addEventListener('click', function () { setMenu(false); });
    mmenu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mmenu.classList.contains('on')) { setMenu(false); burger.focus(); }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1023 && mmenu.classList.contains('on')) setMenu(false);
    });
  }

  /* ── 3. split-text helpers ──────────────────────────── */
  function splitWords(root, mode) {
    if (root.dataset.split === '1') return 0;
    root.dataset.split = '1';
    var i = 0;
    var walk = function (node) {
      var kids = Array.prototype.slice.call(node.childNodes);
      kids.forEach(function (n) {
        if (n.nodeType === 1) {
          if (n.tagName !== 'BR' && n.tagName !== 'SCRIPT' && n.tagName !== 'STYLE') walk(n);
          return;
        }
        if (n.nodeType !== 3) return;
        var parts = n.textContent.split(/(\s+)/);
        var frag = document.createDocumentFragment();
        parts.forEach(function (p) {
          if (!p) return;
          if (/^\s+$/.test(p)) {
            frag.appendChild(document.createTextNode(' '));
            return;
          }
          if (mode === 'mask') {
            var o = document.createElement('span');
            o.className = 'sw-o';
            var inner = document.createElement('span');
            inner.className = 'sw-i';
            inner.textContent = p;
            inner.style.setProperty('--i', i++);
            o.appendChild(inner);
            frag.appendChild(o);
          } else {
            var s = document.createElement('span');
            s.className = 'sp';
            s.textContent = p;
            s.style.setProperty('--i', i++);
            frag.appendChild(s);
          }
        });
        n.parentNode.replaceChild(frag, n);
      });
    };
    walk(root);
    return i;
  }

  /* masked headline (hero / page header) */
  var maskEls = Array.prototype.slice.call(document.querySelectorAll('[data-split="mask"]'));
  maskEls.forEach(function (el) { splitWords(el, 'mask'); });
  var startMasked = function () {
    maskEls.forEach(function (el) {
      el.classList.add('is-in');
      setTimeout(function () { el.classList.add('split-done'); }, 2200);
    });
  };
  if (document.fonts && document.fonts.ready) {
    var started = false;
    var go = function () { if (started) return; started = true; startMasked(); };
    document.fonts.ready.then(go);
    setTimeout(go, 900);
  } else {
    startMasked();
  }

  /* ── 4. safe entrance system (.appear) ──────────────── */
  var appearEls = Array.prototype.slice.call(document.querySelectorAll('.appear'));
  appearEls.forEach(function (el) {
    el.addEventListener('animationend', function (e) {
      if (e.target === el) el.classList.add('is-in');
    });
  });
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      var running = appearEls.some(function (el) {
        return el.getAnimations && el.getAnimations().some(function (a) {
          return a.playState === 'running' || a.playState === 'finished';
        });
      });
      if (!running) appearEls.forEach(function (el) { el.classList.add('is-in'); });
    });
  });
  setTimeout(function () { appearEls.forEach(function (el) { el.classList.add('is-in'); }); }, 2600);

  /* ── 5. viewport-triggered staggered reveal ─────────── */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  document.querySelectorAll('[data-stagger]').forEach(function (group) {
    var step = +group.dataset.stagger;
    var base = +(group.dataset.staggerBase || 0);
    group.querySelectorAll('[data-reveal]').forEach(function (el, idx) {
      el.style.setProperty('--d', (base + idx * step) + 'ms');
    });
  });
  if (revealEls.length) {
    var reveal = function (el) {
      el.classList.add('is-in');
      el.style.setProperty('--d', el.style.getPropertyValue('--d') || '0ms');
    };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            reveal(en.target);
            io.unobserve(en.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      revealEls.forEach(function (el) { io.observe(el); });
      /* failsafe: nothing stays hidden after load */
      var forceReveal = function () {
        revealEls.forEach(function (el) {
          var r = el.getBoundingClientRect();
          if (r.top < window.innerHeight && r.bottom > 0) reveal(el);
        });
      };
      window.addEventListener('load', function () { setTimeout(forceReveal, 1200); });
    } else {
      revealEls.forEach(reveal);
    }
  }

  /* ── 6. scroll-linked word opacity reveal (manifesto) ─ */
  var revealParagraphs = Array.prototype.slice.call(document.querySelectorAll('[data-scroll-reveal]'));
  if (revealParagraphs.length) {
    revealParagraphs.forEach(function (el) { splitWords(el, 'plain'); });
    var paraState = revealParagraphs.map(function (el) {
      return { el: el, pieces: Array.prototype.slice.call(el.querySelectorAll('.sp')), last: -1 };
    });
    var updateParagraphs = function () {
      var vh = window.innerHeight;
      paraState.forEach(function (st) {
        var r = st.el.getBoundingClientRect();
        var p = reduce.matches ? 1 : Math.min(1, Math.max(0, (0.82 * vh - r.top) / ((0.82 - 0.25) * vh + r.height)));
        if (Math.abs(p - st.last) < 0.0005) return;
        st.last = p;
        var N = st.pieces.length;
        st.pieces.forEach(function (s, i) {
          var a = (i / N) * 0.85, b = a + 0.15;
          var t = Math.min(1, Math.max(0, (p - a) / (b - a)));
          s.style.opacity = (0.16 + 0.84 * t).toFixed(3);
        });
      });
    };
    var tickingPara = false;
    window.addEventListener('scroll', function () {
      if (tickingPara) return;
      tickingPara = true;
      requestAnimationFrame(function () { tickingPara = false; updateParagraphs(); });
    }, { passive: true });
    window.addEventListener('resize', updateParagraphs);
    window.addEventListener('load', updateParagraphs);
    updateParagraphs();
  }

  /* ── 7. hero scroll + pointer parallax ──────────────── */
  var hero = document.querySelector('.hero');
  if (hero) {
    var tP = 0, cP = 0, tX = 0, tY = 0, cX = 0, cY = 0, raf = 0;
    var tick = function () {
      raf = 0;
      cP += (tP - cP) * 0.14;
      cX += (tX - cX) * 0.12;
      cY += (tY - cY) * 0.12;
      if (Math.abs(tP - cP) < 0.0008) cP = tP;
      if (Math.abs(tX - cX) < 0.0008) cX = tX;
      if (Math.abs(tY - cY) < 0.0008) cY = tY;
      hero.style.setProperty('--p', cP.toFixed(4));
      hero.style.setProperty('--mx', cX.toFixed(4));
      hero.style.setProperty('--my', cY.toFixed(4));
      if (cP !== tP || cX !== tX || cY !== tY) raf = requestAnimationFrame(tick);
    };
    var kick = function () { if (!raf) raf = requestAnimationFrame(tick); };
    var readScroll = function () {
      if (reduce.matches) { tP = 0; cP = 0; hero.style.setProperty('--p', '0'); return; }
      var span = Math.max(420, window.innerHeight * 0.92);
      tP = Math.min(1, Math.max(0, window.scrollY / span));
      kick();
    };
    window.addEventListener('scroll', readScroll, { passive: true });
    window.addEventListener('resize', readScroll);
    readScroll();
    if (!reduce.matches) {
      window.addEventListener('pointermove', function (e) {
        if (!canHover.matches) return;
        tX = e.clientX / window.innerWidth - 0.5;
        tY = e.clientY / window.innerHeight - 0.5;
        kick();
      }, { passive: true });
      /* touch scroll hint: start p from 0 */
      cP = tP;
      hero.style.setProperty('--p', cP.toFixed(4));
    }
  }

  /* ── 8. guide nav : sliding indicator + scroll spy ──── */
  var gnav = document.querySelector('.guide-nav');
  if (gnav) {
    var pill = gnav.querySelector('.gnav-pill');
    var ind = gnav.querySelector('.gind');
    var links = Array.prototype.slice.call(gnav.querySelectorAll('a[href^="#"]'));
    var secs = [];
    links.forEach(function (a) {
      var el = document.querySelector(a.getAttribute('href'));
      if (el) secs.push({ a: a, el: el });
    });
    var place = function (a) {
      if (!ind || !pill || !a) return;
      ind.style.width = a.offsetWidth + 'px';
      ind.style.transform = 'translate3d(' + a.offsetLeft + 'px,0,0)';
    };
    var setActive = function (a) {
      if (!a) return;
      links.forEach(function (x) { x.classList.toggle('on', x === a); x.setAttribute('aria-current', x === a ? 'true' : 'false'); });
      place(a);
    };
    var mark = function () {
      var y = window.scrollY + 180;
      var cur = secs[0];
      secs.forEach(function (s) { if (s.el.offsetTop <= y) cur = s; });
      if (cur) setActive(cur.a);
    };
    links.forEach(function (a) {
      a.addEventListener('click', function () { setActive(a); });
    });
    var tickingNav = false;
    window.addEventListener('scroll', function () {
      if (tickingNav) return;
      tickingNav = true;
      requestAnimationFrame(function () { tickingNav = false; mark(); });
    }, { passive: true });
    window.addEventListener('resize', function () { mark(); });
    window.addEventListener('load', function () { mark(); });
    mark();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(mark);
  }
})();
