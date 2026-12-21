/* ============================================================
   BLANOS — 3층 쇼룸 건물 인터랙션 (index 전용)
   · 호버/포커스 : 해당 층 조명 + 안내 패널 전환
   · 클릭/탭    : 0.56초 줌인·페이드 뒤 해당 페이지로 이동
   · 모바일 탭  : 층 목록을 누르면 선택(조명+요약), 건물 층을 누르면 입장
   ============================================================ */
(function () {
  'use strict';

  var root = document.getElementById('hb');
  if (!root) return;

  var stage = root.querySelector('.hb-stage');
  if (!stage) return;

  var floors = Array.prototype.slice.call(root.querySelectorAll('.hb-floor'));
  var tags = Array.prototype.slice.call(root.querySelectorAll('.hb-tag'));
  var dirBtns = Array.prototype.slice.call(root.querySelectorAll('.hb-dir-btn'));
  var details = Array.prototype.slice.call(root.querySelectorAll('.hb-detail-item'));
  var glows = Array.prototype.slice.call(root.querySelectorAll('.hb-glow'));
  var shades = Array.prototype.slice.call(root.querySelectorAll('.hb-shade'));
  var goBtns = Array.prototype.slice.call(root.querySelectorAll('.hb-go'));
  var panel = root.querySelector('.hb-panel');
  function withinPanel(el) { return !!(panel && el && panel.contains(el)); }

  var FLOORS = { '3': { y: '26%' }, '2': { y: '54.5%' }, '1': { y: '79%' } };
  var selected = stage.getAttribute('data-active') || '3';
  var preview = null;
  var entering = false;

  var mqMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var mqTouch = window.matchMedia ? window.matchMedia('(hover: none), (pointer: coarse)') : null;
  function reduced() { return !!(mqMotion && mqMotion.matches); }
  function isTouch() { return !!(mqTouch && mqTouch.matches); }

  function paint(floor) {
    if (!FLOORS[floor]) floor = '3';
    stage.setAttribute('data-active', floor);
    stage.classList.add('has-active');
    stage.style.setProperty('--zy', FLOORS[floor].y);

    floors.forEach(function (el) { el.classList.toggle('on', el.getAttribute('data-floor') === floor); });
    tags.forEach(function (el) { el.classList.toggle('on', el.getAttribute('data-floor') === floor); });
    glows.forEach(function (el) { el.classList.toggle('on', el.classList.contains('f' + floor)); });
    shades.forEach(function (el) { el.classList.toggle('on', el.classList.contains('f' + floor)); });
    dirBtns.forEach(function (el) {
      var on = el.getAttribute('data-floor') === floor;
      el.classList.toggle('on', on);
      if (on) el.setAttribute('aria-current', 'true'); else el.removeAttribute('aria-current');
    });
    details.forEach(function (el) {
      if (el.getAttribute('data-floor') === floor) el.removeAttribute('hidden');
      else el.setAttribute('hidden', '');
    });
  }

  function current() { return preview || selected; }
  function refresh() { paint(current()); }
  function setPreview(floor) { if (entering || preview === floor) return; preview = floor; refresh(); }
  function clearPreview(floor) { if (preview === null) return; if (floor && preview !== floor) return; preview = null; refresh(); }
  function commit(floor) { if (entering) return; preview = null; if (FLOORS[floor]) selected = floor; paint(selected); }

  function go(floor, href) {
    if (entering || !href) return;
    entering = true;
    preview = null;
    paint(floor);
    if (reduced()) { window.location.href = href; return; }
    stage.classList.add('is-entering');
    root.classList.add('is-leaving');
    window.setTimeout(function () { window.location.href = href; }, 560);
  }

  function followLink(e, floor, anchor) {
    if (entering) { e.preventDefault(); return; }
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return;
    var href = anchor.getAttribute('href');
    if (!href) return;
    e.preventDefault();
    go(floor, href);
  }

  /* 건물 층 + 층 라벨 : 호버/포커스 시 미리보기, 클릭/탭 시 입장 */
  floors.concat(tags).forEach(function (el) {
    var f = el.getAttribute('data-floor');
    el.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') setPreview(f); });
    el.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') clearPreview(f); });
    el.addEventListener('focus', function () { setPreview(f); });
    el.addEventListener('blur', function () { clearPreview(f); });
    el.addEventListener('click', function (e) { followLink(e, f, el); });
  });

  /* 층 목록 : 데스크톱은 호버로 조명·안내가 바뀌고 클릭 시 입장, 터치 기기는 선택 후 [들어가기] 버튼으로 입장.
     호버한 층은 포인터가 패널 밖으로 나가면 선택 상태로 남는다(안내를 보고 버튼을 누르러 가도 유지). */
  dirBtns.forEach(function (btn) {
    var f = btn.getAttribute('data-floor');
    btn.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') setPreview(f); });
    btn.addEventListener('pointerleave', function (e) {
      if (e.pointerType === 'touch') return;
      if (withinPanel(e.relatedTarget)) return;
      commit(f);
    });
    btn.addEventListener('focus', function () { setPreview(f); });
    btn.addEventListener('blur', function (e) {
      if (withinPanel(e.relatedTarget)) return;
      clearPreview(f);
    });
    btn.addEventListener('click', function (e) {
      if (isTouch() && !entering) {
        e.preventDefault();
        preview = null;
        selected = f;
        paint(f);
        return;
      }
      followLink(e, f, btn);
    });
  });

  if (panel) {
    panel.addEventListener('pointerleave', function (e) {
      if (e.pointerType === 'touch') return;
      if (preview !== null) commit(preview);
    });
  }

  /* 안내 패널의 [들어가기] 버튼 : 줌인 뒤 입장 */
  goBtns.forEach(function (btn) {
    var f = btn.getAttribute('data-floor');
    btn.addEventListener('click', function (e) { followLink(e, f, btn); });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && preview !== null) { preview = null; refresh(); }
  });

  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    entering = false; preview = null;
    stage.classList.remove('is-entering');
    root.classList.remove('is-leaving');
    refresh();
  });

  refresh();
})();
