/* 아조딜 시안 — 공통 스크립트 */
(function () {
  var hd = document.getElementById('hd');
  if (hd) {
    var onScroll = function () {
      if (window.scrollY > 8) hd.classList.add('scrolled');
      else hd.classList.remove('scrolled');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  var burger = document.getElementById('burger');
  var mmenu = document.getElementById('mmenu');
  var mclose = document.getElementById('mclose');
  if (burger && mmenu) {
    var open = function () {
      mmenu.classList.add('on');
      document.body.classList.add('lock');
      burger.setAttribute('aria-expanded', 'true');
    };
    var close = function () {
      mmenu.classList.remove('on');
      document.body.classList.remove('lock');
      burger.setAttribute('aria-expanded', 'false');
    };
    burger.addEventListener('click', open);
    if (mclose) mclose.addEventListener('click', close);
    mmenu.addEventListener('click', function (e) {
      if (e.target.closest('a')) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mmenu.classList.contains('on')) close();
    });
  }

  /* 복약 가이드 — 섹션 바로가기 활성 표시 */
  var gnav = document.querySelectorAll('.guide-nav a[href^="#"]');
  if (gnav.length) {
    var secs = [];
    gnav.forEach(function (a) {
      var el = document.querySelector(a.getAttribute('href'));
      if (el) secs.push({ a: a, el: el });
    });
    var mark = function () {
      var y = window.scrollY + 160;
      var cur = secs[0];
      secs.forEach(function (s) { if (s.el.offsetTop <= y) cur = s; });
      gnav.forEach(function (a) { a.classList.toggle('on', cur && a === cur.a); });
    };
    window.addEventListener('scroll', mark, { passive: true });
    mark();
  }
})();
