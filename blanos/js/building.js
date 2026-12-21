/* ============================================================
   BLANOS — v5 fullscreen 3-storey building entrance (index only)
   · scene fit      : 이미지 비율(16:9 데스크톱 / 9:16 모바일)을 덮도록 cover 배치,
                      실측 슬래브 경계를 화면 px 로 환산해 히트박스·라벨 높이를 맞춤
   · 데스크톱       : 호버 → 해당 층 조명 + 디밍 + 미니 플로팅 바, 클릭 → 줌인 뒤 입장
   · 모바일(터치)   : 1탭 → 조명 + 미니 안내(선택), 2탭(또는 들어가기) → 줌인 뒤 입장
   ============================================================ */
(function () {
  'use strict';

  var root = document.getElementById('v5Hero');
  if (!root) return;

  var scene = document.getElementById('v5Scene');
  var imgD = root.querySelector('.v5-img-d');
  var imgM = root.querySelector('.v5-img-m');
  var zones = Array.prototype.slice.call(root.querySelectorAll('.v5-zone'));
  var labs = Array.prototype.slice.call(root.querySelectorAll('.v5-lab'));
  var dims = Array.prototype.slice.call(root.querySelectorAll('.v5-dim'));
  var glows = Array.prototype.slice.call(root.querySelectorAll('.v5-glow'));
  var menuBtn = document.getElementById('v5MenuBtn');
  var menu = document.getElementById('v5Menu');
  var html = document.documentElement;

  var mqTall = window.matchMedia ? window.matchMedia('(max-width: 600px) and (orientation: portrait) and (max-aspect-ratio: 5/8)') : null;
  var mqMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var mqTouch = window.matchMedia ? window.matchMedia('(hover: none), (pointer: coarse)') : null;

  var FLOORS = ['3', '2', '1'];
  var zcenter = { '3': '28.5%', '2': '54%', '1': '79.3%' };
  var active = null;
  var locked = null;      /* touch 기기에서 1탭으로 선택된 층 */
  var entering = false;

  function isTouch() { return !!(mqTouch && mqTouch.matches); }
  function reduced() { return !!(mqMotion && mqMotion.matches); }

  /* ---------- fit : cover the hero with the chosen image, map slabs to px ---------- */
  function fit() {
    if (!scene) return;
    var tall = !!(mqTall && mqTall.matches);
    html.classList.toggle('tall', tall);

    var cw = root.clientWidth;
    var ch = root.clientHeight;
    if (!cw || !ch) return;

    var img = tall ? imgM : imgD;
    if (!img) return;
    var nw = img.naturalWidth || parseInt(img.getAttribute('width'), 10) || (tall ? 756 : 1344);
    var nh = img.naturalHeight || parseInt(img.getAttribute('height'), 10) || (tall ? 1344 : 756);
    var ratio = nw / nh;

    var w, h;
    if (cw / ch > ratio) { w = cw; h = cw / ratio; }
    else { h = ch; w = ch * ratio; }
    var left = (cw - w) / 2;
    var top = (ch - h) / 2;

    scene.style.width = w + 'px';
    scene.style.height = h + 'px';
    scene.style.left = left + 'px';
    scene.style.top = top + 'px';

    var cs = window.getComputedStyle(root);
    FLOORS.forEach(function (f) {
      var tp = parseFloat(cs.getPropertyValue('--f' + f + '-t'));
      var hp = parseFloat(cs.getPropertyValue('--f' + f + '-h'));
      if (!isFinite(tp) || !isFinite(hp)) return;

      var zt = top + h * tp / 100;
      var zb = top + h * (tp + hp) / 100;
      var vt = Math.max(0, zt);
      var vb = Math.min(ch, zb);
      root.style.setProperty('--z' + f + 't', vt.toFixed(2) + 'px');
      root.style.setProperty('--z' + f + 'h', Math.max(0, vb - vt).toFixed(2) + 'px');

      var cy = (zt + zb) / 2;
      cy = Math.max(70, Math.min(ch - 36, cy));
      root.style.setProperty('--c' + f, cy.toFixed(1) + 'px');

      zcenter[f] = (tp + hp / 2) + '%';
    });

    if (active) root.style.setProperty('--zy', zcenter[active] || '55%');
  }

  /* ---------- paint : light the active floor, dim the rest ---------- */
  function paint(f) {
    active = f && zcenter[f] ? f : null;
    root.classList.toggle('has-active', !!active);
    if (active) root.setAttribute('data-active', active); else root.removeAttribute('data-active');

    zones.forEach(function (z) { z.classList.toggle('on', z.getAttribute('data-floor') === active); });
    labs.forEach(function (l) { l.classList.toggle('on', l.getAttribute('data-floor') === active); });
    dims.forEach(function (d) { d.classList.toggle('on', !!active && d.classList.contains('f' + active)); });
    glows.forEach(function (g) { g.classList.toggle('on', !!active && g.classList.contains('f' + active)); });

    if (active) root.style.setProperty('--zy', zcenter[active]);
  }

  /* ---------- enter : zoom into the chosen floor (0.56s) then navigate ---------- */
  function go(f, href) {
    if (entering || !href) return;
    entering = true;
    locked = null;
    paint(f);
    if (reduced()) { window.location.href = href; return; }
    root.classList.add('is-entering', 'is-leaving');
    window.setTimeout(function () { window.location.href = href; }, 560);
  }

  function follow(e, f, a) {
    if (entering) { e.preventDefault(); return; }
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return;
    var href = a.getAttribute('href');
    if (!href) return;
    e.preventDefault();
    go(f, href);
  }

  /* ---------- floor zones (full-width hitboxes on the slabs) ---------- */
  zones.forEach(function (zone) {
    var f = zone.getAttribute('data-floor');
    var hit = zone.querySelector('.v5-hit');

    zone.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'touch' || isTouch() || entering) return;
      paint(f);
    });
    zone.addEventListener('pointerleave', function (e) {
      if (e.pointerType === 'touch' || isTouch() || locked !== null || entering) return;
      if (active === f) paint(null);
    });
    zone.addEventListener('focusin', function () {
      if (isTouch() || entering) return;
      paint(f);
    });
    zone.addEventListener('focusout', function (e) {
      if (isTouch() || entering) return;
      if (e.relatedTarget && zone.contains(e.relatedTarget)) return;
      if (locked === null && active === f) paint(null);
    });

    if (hit) {
      hit.addEventListener('click', function (e) {
        if (entering) { e.preventDefault(); return; }
        if (isTouch() && locked !== f) { e.preventDefault(); locked = f; paint(f); return; }
        follow(e, f, hit);
      });
    }
    Array.prototype.slice.call(zone.querySelectorAll('a[data-enter]')).forEach(function (a) {
      if (a === hit) return;
      a.addEventListener('click', function (e) { follow(e, f, a); });
    });
  });

  /* ---------- quiet floating floor labels ---------- */
  labs.forEach(function (lab) {
    var f = lab.getAttribute('data-floor');
    lab.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'touch' || isTouch() || entering) return;
      paint(f);
    });
    lab.addEventListener('pointerleave', function (e) {
      if (e.pointerType === 'touch' || isTouch() || locked !== null || entering) return;
      if (active === f) paint(null);
    });
    lab.addEventListener('click', function (e) {
      if (entering) { e.preventDefault(); return; }
      if (isTouch() && locked !== f) { e.preventDefault(); locked = f; paint(f); return; }
      follow(e, f, lab);
    });
  });

  /* ---------- overlay menu ---------- */
  function menuOpen() { return !!(menu && !menu.hidden); }
  function openMenu() {
    if (!menu || !menuBtn) return;
    menu.hidden = false;
    root.classList.add('menu-open');
    document.body.classList.add('lock');
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.setAttribute('aria-label', '메뉴 닫기');
    window.requestAnimationFrame(function () { menu.classList.add('open'); });
  }
  function closeMenu() {
    if (!menu || !menuBtn || menu.hidden) return;
    menu.classList.remove('open');
    root.classList.remove('menu-open');
    document.body.classList.remove('lock');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', '메뉴 열기');
    window.setTimeout(function () { if (menu && !menu.classList.contains('open')) menu.hidden = true; }, 320);
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function () { menuOpen() ? closeMenu() : openMenu(); });
    Array.prototype.slice.call(menu.querySelectorAll('a')).forEach(function (a) {
      a.addEventListener('click', function () { closeMenu(); });
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (menuOpen()) { closeMenu(); return; }
    if (active !== null || locked !== null) { locked = null; paint(null); }
  });

  /* ---------- keep fitted on resize / rotation / image load ---------- */
  var raf = 0;
  function onResize() {
    if (raf) return;
    raf = window.requestAnimationFrame(function () { raf = 0; fit(); });
  }
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', onResize);
  window.addEventListener('load', fit);
  [imgD, imgM].forEach(function (im) {
    if (!im) return;
    im.addEventListener('load', fit);
    if (im.decode) im.decode().then(fit).catch(function () {});
  });
  if (mqTall) {
    if (mqTall.addEventListener) mqTall.addEventListener('change', fit);
    else if (mqTall.addListener) mqTall.addListener(fit);
  }

  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    entering = false;
    locked = null;
    root.classList.remove('is-entering', 'is-leaving', 'menu-open');
    if (menu) { menu.classList.remove('open'); menu.hidden = true; }
    document.body.classList.remove('lock');
    if (menuBtn) {
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.setAttribute('aria-label', '메뉴 열기');
    }
    fit();
    paint(null);
  });

  fit();
  paint(null);
})();
