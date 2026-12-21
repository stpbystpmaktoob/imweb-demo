/* ============================================================
   BLANOS — multi-page brand mall (v3)
   Shared data + common UI + page logic
   ============================================================ */
(function () {
  'use strict';

  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  /* ============================================================
     1. DATA (actual BLANOS products · preview demo notes)
     ============================================================ */
  var ORDER = ['cozy', 'kan', 'nohead', 'kanto', 'sageblack', 'voice'];

  var MODELS = {
    cozy: {
      key: 'cozy', id: 'cozy', name: '코지 침대 3 (오크)', price: 1150000,
      wood: '오크', head: '라운드 헤드', img: 'img/prod-cozy.jpg', badge: '베스트',
      line: '둥근 헤드보드 · 낮은 플랫폼',
      alt: '둥근 헤드보드가 있는 오크 코지 침대 3',
      desc: '둥근 헤드보드와 낮은 플랫폼 프레임이 부드러운 인상을 주는 스테디셀러입니다. 오크 기본 구성으로, 원하는 수종과 사이즈로 1:1 제작할 수 있습니다.'
    },
    kan: {
      key: 'kan', id: 'kan', name: '칸 침대 02', price: 1270000,
      wood: '월넛', head: '와이드 패널 헤드', img: 'img/prod-kan.jpg', badge: '',
      line: '세로 패널 헤드 · 단정한 프레임',
      alt: '세로 패널 헤드보드가 있는 월넛 칸 침대 02',
      desc: '세로 패널을 나란히 세운 헤드보드가 단정한 인상을 주는 모델입니다. 월넛 기본 구성으로, 헤드 스타일과 사이즈를 원하는 대로 조정해 제작합니다.'
    },
    nohead: {
      key: 'nohead', id: 'sage-nohead', name: '무헤드 세이지 침대 03', price: 750000,
      wood: '애쉬', head: '헤드보드 없음', img: 'img/prod-sage-nohead.jpg', badge: '',
      line: '헤드보드 없는 낮은 플랫폼',
      alt: '헤드보드 없이 낮게 놓인 애쉬 무헤드 세이지 침대 03',
      desc: '헤드보드 없이 낮게 놓는 플랫폼 침대입니다. 애쉬 기본 구성으로, 벽면 아래로 낮게 깔리는 공간에 어울립니다.'
    },
    kanto: {
      key: 'kanto', id: 'kanto', name: '칸토 침대 2 (오크)', price: 1270000,
      wood: '오크', head: '낮은 직선 헤드', img: 'img/prod-kanto.jpg', badge: '',
      line: '낮은 직선 헤드 · 각진 원목 프레임',
      alt: '직선 헤드보드가 있는 오크 칸토 침대 2',
      desc: '낮은 직선 헤드보드와 각진 원목 프레임이 또렷한 라인을 만드는 모델입니다. 오크 기본 구성으로, 수종과 사이즈를 바꿔 제작할 수 있습니다.'
    },
    sageblack: {
      key: 'sageblack', id: 'sage-black', name: '세이지 침대 2 (오크블랙)', price: 1150000,
      wood: '오크블랙', head: '라운드 헤드', img: 'img/prod-sage-black.jpg', badge: '',
      line: '블랙 오크 · 차분한 라운드 라인',
      alt: '검은색으로 염색한 오크블랙 세이지 침대 2',
      desc: '라운드 라인에 오크블랙 염색을 더해 차분한 대비를 주는 모델입니다. 오크블랙 기본 구성으로, 사이즈와 헤드 스타일을 조정해 제작합니다.'
    },
    voice: {
      key: 'voice', id: 'voice', name: '보이스 침대 4', price: 2100000,
      wood: '월넛', head: '와이드 패널 헤드', img: 'img/prod-voice.jpg', badge: '',
      line: '와이드 패널 헤드 · 넉넉한 프레임',
      alt: '와이드 패널 헤드보드가 있는 월넛 보이스 침대 4',
      desc: '넓은 와이드 패널 헤드보드와 넉넉한 프레임이 돋보이는 모델입니다. 월넛 기본 구성입니다.'
    }
  };

  var WOOD_ORDER = ['오크', '애쉬', '월넛', '오크블랙'];
  var WOODS = {
    '오크':     { slug: 'oak',      feel: '밝고 은은한 결',   desc: '햇살 드는 밝은 침실에 잘 어울립니다',          img: 'img/wood-oak.jpg',    black: false, add: 0, dot: 'oak' },
    '애쉬':     { slug: 'ash',      feel: '연하고 가벼운 톤', desc: '화이트·베이지 인테리어와 편안하게 이어집니다', img: 'img/wood-ash.jpg',    black: false, add: 1, dot: 'ash' },
    '월넛':     { slug: 'walnut',   feel: '깊고 짙은 갈색',   desc: '차분하고 무게감 있는 공간에 어울립니다',       img: 'img/wood-walnut.jpg', black: false, add: 5, dot: 'walnut' },
    '오크블랙': { slug: 'oakblack', feel: '차분한 블랙 염색', desc: '모던한 공간에 또렷한 대비를 더합니다',         img: 'img/wood-oak.jpg',    black: true,  add: 4, dot: 'black' }
  };
  var SLUG_TO_WOOD = { oak: '오크', ash: '애쉬', walnut: '월넛', oakblack: '오크블랙' };

  var SIZE_NAME = { SS: 'SS · 슈퍼싱글', Q: 'Q · 퀸', K: 'K · 킹', LK: 'LK · 라지킹' };
  var SIZE_ADD = { SS: 0, Q: 0, K: 2, LK: 4 };
  var HEAD_ADD = { '헤드보드 없음': -2, '낮은 직선 헤드': 0, '라운드 헤드': 0, '와이드 패널 헤드': 3 };

  /* ============================================================
     2. HELPERS
     ============================================================ */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function todayStr() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function won(n) { return n.toLocaleString('ko-KR') + '원'; }

  function normWood(v) {
    if (!v) return null;
    v = String(v).trim();
    if (WOODS[v]) return v;
    return SLUG_TO_WOOD[v.toLowerCase()] || null;
  }
  function normSize(v) {
    if (!v) return null;
    v = String(v).trim().toUpperCase();
    return SIZE_NAME[v] ? v : null;
  }
  function normHead(v) {
    if (!v) return null;
    v = String(v).trim();
    return Object.prototype.hasOwnProperty.call(HEAD_ADD, v) ? v : null;
  }
  function normModel(v) {
    if (!v) return null;
    v = String(v).trim().toLowerCase();
    if (MODELS[v]) return v;
    for (var i = 0; i < ORDER.length; i++) { if (MODELS[ORDER[i]].id === v) return ORDER[i]; }
    return null;
  }

  function periodText(st) {
    var days = 14 + (WOODS[st.wood].add || 0) + (SIZE_ADD[st.size] || 0) + (HEAD_ADD[st.head] || 0);
    var w = Math.max(1, Math.round(days / 7));
    if (w < 2) return '약 1~2주';
    return '약 ' + w + '~' + (w + 1) + '주';
  }
  function condText(key, st) {
    var m = MODELS[key];
    return '[맞춤 견적 조건] ' + m.name + ' / 사이즈 ' + SIZE_NAME[st.size] + ' / 수종 ' + st.wood +
      ' / 헤드 ' + st.head + ' / 예상 제작 기간 ' + periodText(st) + ' (시안 예시)';
  }
  function toQuery(params) {
    return Object.keys(params).filter(function (k) { return params[k] !== null && params[k] !== undefined && params[k] !== ''; })
      .map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]); }).join('&');
  }
  function showroomUrl(key, st) {
    return 'showroom.html?' + toQuery({
      model: MODELS[key].id, size: st.size, wood: WOODS[st.wood].slug, head: st.head, cond: condText(key, st)
    }) + '#reserve';
  }
  function customUrl(key, st) {
    return 'custom.html?' + toQuery({
      model: MODELS[key].id, size: st.size, wood: WOODS[st.wood].slug, head: st.head
    });
  }
  function queryParam(name) {
    try { return new URLSearchParams(location.search).get(name); } catch (e) { return null; }
  }

  /* ============================================================
     3. COMMON UI (header, mobile menu, reveal)
     ============================================================ */
  var io = null;

  function revealRefresh(root) {
    var els = $$('.rv:not(.in)', root || document);
    if (io) { els.forEach(function (el) { io.observe(el); }); }
    else { els.forEach(function (el) { el.classList.add('in'); }); }
  }

  function initCommon() {
    var hd = $('#hd'), mbtn = $('#mbtn'), mnav = $('#mnav');

    function onScroll() { if (hd) hd.classList.toggle('sc', window.scrollY > 8); }
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

    if (mbtn && mnav) {
      var closeMenu = function () {
        mnav.classList.remove('open'); document.body.classList.remove('lock');
        mbtn.setAttribute('aria-expanded', 'false'); mbtn.setAttribute('aria-label', '메뉴 열기');
      };
      var openMenu = function () {
        mnav.classList.add('open'); document.body.classList.add('lock');
        mbtn.setAttribute('aria-expanded', 'true'); mbtn.setAttribute('aria-label', '메뉴 닫기');
      };
      mbtn.addEventListener('click', function () { mnav.classList.contains('open') ? closeMenu() : openMenu(); });
      $$('#mnav a').forEach(function (a) { a.addEventListener('click', closeMenu); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
      window.addEventListener('resize', function () { if (window.innerWidth > 960 && mnav.classList.contains('open')) closeMenu(); });
    }

    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
      }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    }
    revealRefresh(document);
  }

  /* ============================================================
     4. COLLECTION PAGE (filter + ?wood= query)
     ============================================================ */
  function initCollection() {
    var chips = $$('.chip[data-filter]'), cards = $$('.pcard[data-wood]'), colCount = $('#colCount');
    if (!cards.length) return;

    function applyFilter(f, updateUrl) {
      if (f !== 'all' && !WOODS[f]) f = 'all';
      chips.forEach(function (x) {
        var on = x.getAttribute('data-filter') === f;
        x.classList.toggle('on', on);
        x.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      var n = 0;
      cards.forEach(function (card) {
        var show = (f === 'all' || card.getAttribute('data-wood') === f);
        card.hidden = !show;
        if (show) {
          n++;
          if (card.animate) card.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease' });
        }
      });
      if (colCount) colCount.innerHTML = '<b>' + n + '</b>개 모델';
      if (updateUrl) {
        try {
          var q = f === 'all' ? '' : '?wood=' + WOODS[f].slug;
          history.replaceState(null, '', location.pathname + q + location.hash);
        } catch (e) { /* file:// may block replaceState — filter still works */ }
      }
    }

    chips.forEach(function (c) {
      c.addEventListener('click', function () { applyFilter(c.getAttribute('data-filter'), true); });
    });

    var w = normWood(queryParam('wood'));
    applyFilter(w || 'all', false);
  }

  /* ============================================================
     5. PRODUCT DETAIL PAGE (?id=cozy|kan|sage-nohead|kanto|sage-black|voice)
     ============================================================ */
  function pcardHTML(x) {
    var w = WOODS[x.wood];
    return '<a class="pcard compact rv" href="product.html?id=' + x.id + '" data-model="' + x.key + '">' +
      '<div class="ph">' + (x.badge ? '<span class="badge">' + x.badge + '</span>' : '') +
      '<img src="' + x.img + '" alt="' + x.alt + '" loading="lazy" width="1152" height="864"></div>' +
      '<div class="body"><div class="ptop"><span class="sp"><i class="dot ' + w.dot + '"></i>' + x.wood + '</span></div>' +
      '<h3>' + x.name + '</h3><p class="pline">' + x.line + '</p>' +
      '<div class="pfoot"><span class="pr">' + won(x.price) + '</span><span class="go">보기 ' +
      '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></div></div></a>';
  }

  function initProduct() {
    var info = $('#pdInfo');
    if (!info) return;

    var key = normModel(queryParam('id')) || 'cozy';
    var m = MODELS[key];
    var st = {
      size: normSize(queryParam('size')) || 'Q',
      wood: normWood(queryParam('wood')) || m.wood,
      head: normHead(queryParam('head')) || m.head
    };

    document.title = m.name + ' | 블라노스 BLANOS';

    var setText = function (sel, txt) { var el = $(sel); if (el) el.textContent = txt; };
    setText('#pdCrumbName', m.name);
    setText('#pdName', m.name);
    setText('#pdLine', m.line);
    setText('#pdPrice', won(m.price));
    setText('#pdDesc', m.desc);
    var img = $('#pdImg');
    if (img) { img.src = m.img; img.alt = m.alt; }
    var badge = $('#pdBadge');
    if (badge) { if (m.badge) { badge.textContent = m.badge; badge.hidden = false; } else { badge.hidden = true; } }
    var cap = $('#pdCap');
    if (cap) cap.textContent = m.name + ' · ' + m.line;

    var optSize = $$('#optSize .opt'), optWood = $$('#optWood .swbtn'), optHead = $$('#optHead .opt');

    function sync() {
      optSize.forEach(function (b) { var on = b.dataset.val === st.size; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      optWood.forEach(function (b) { var on = b.dataset.val === st.wood; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      optHead.forEach(function (b) { var on = b.dataset.val === st.head; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    }

    function render() {
      var wobj = WOODS[st.wood];
      var dot = $('#pdDot');
      if (dot) dot.className = 'dot ' + wobj.dot;
      setText('#pdWoodTop', st.wood);
      var pnote = $('#pdPnote');
      if (pnote) {
        pnote.textContent = (st.wood === m.wood)
          ? '표기 판매가 기준 · 옵션 추가금은 상담에서 확정합니다.'
          : m.wood + ' 기본 판매가 기준 · 수종 변경 추가금은 상담에서 확정합니다.';
      }
      setText('#pdCond', SIZE_NAME[st.size] + ' / ' + st.wood + ' / ' + st.head);
      setText('#pdPeriod', periodText(st));
      var rsv = $('#pdReserve'); if (rsv) rsv.href = showroomUrl(key, st);
      var cus = $('#pdCustom'); if (cus) cus.href = customUrl(key, st);
      sync();
    }

    optSize.forEach(function (b) { b.addEventListener('click', function () { st.size = b.dataset.val; render(); }); });
    optWood.forEach(function (b) { b.addEventListener('click', function () { st.wood = b.dataset.val; render(); }); });
    optHead.forEach(function (b) { b.addEventListener('click', function () { st.head = b.dataset.val; render(); }); });

    render();

    /* related models — same wood first, then the rest */
    var rel = $('#pdRelated');
    if (rel) {
      var others = ORDER.filter(function (k) { return k !== key; });
      others.sort(function (a, b) {
        var sa = MODELS[a].wood === m.wood ? 0 : 1, sb = MODELS[b].wood === m.wood ? 0 : 1;
        return sa - sb || ORDER.indexOf(a) - ORDER.indexOf(b);
      });
      rel.innerHTML = others.slice(0, 3).map(function (k) { return pcardHTML(MODELS[k]); }).join('');
      revealRefresh(rel);
    }
  }

  /* ============================================================
     6. CUSTOM ORDER PAGE (?model=&size=&wood=&head=)
     ============================================================ */
  function initCustom() {
    var modelSel = $('#modelSel');
    if (!modelSel) return;

    var state = { model: 'cozy', size: 'Q', wood: '오크', head: '라운드 헤드' };
    var mk = normModel(queryParam('model'));
    if (mk) { state.model = mk; state.wood = MODELS[mk].wood; state.head = MODELS[mk].head; }
    var sw = normWood(queryParam('wood')); if (sw) state.wood = sw;
    var ss = normSize(queryParam('size')); if (ss) state.size = ss;
    var sh = normHead(queryParam('head')); if (sh) state.head = sh;

    var rName = $('#rName'), rPrice = $('#rPrice'), rPriceNote = $('#rPriceNote'),
      rSize = $('#rSize'), rWood = $('#rWood'), rHead = $('#rHead'), rPeriod = $('#rPeriod'),
      rFeel = $('#rFeel'), rSw = $('#rSw'), rList = $('#rList'), estToReserve = $('#estToReserve');
    var optSize = $$('#optSize .opt'), optWood = $$('#optWood .wcard'), optHead = $$('#optHead .opt');
    var swapEls = [rSw, rName, rPrice, rPriceNote, rFeel, rList];

    function syncOpts() {
      optSize.forEach(function (b) { var on = b.dataset.val === state.size; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      optWood.forEach(function (b) { var on = b.dataset.val === state.wood; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      optHead.forEach(function (b) { var on = b.dataset.val === state.head; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    }
    function fill() {
      var m = MODELS[state.model], wi = WOODS[state.wood];
      modelSel.value = state.model;
      rName.textContent = m.name;
      rPrice.textContent = won(m.price);
      rPriceNote.textContent = (state.wood === m.wood)
        ? '표기 판매가 기준 · 옵션 추가금은 상담에서 확정합니다.'
        : m.wood + ' 기본 판매가 기준 · 수종 변경 추가금은 상담에서 확정합니다.';
      rSize.textContent = SIZE_NAME[state.size];
      rWood.textContent = state.wood;
      rHead.textContent = state.head;
      rPeriod.textContent = periodText(state);
      rFeel.innerHTML = '<b>' + state.wood + '</b> · ' + wi.feel + ' — ' + wi.desc;
      rSw.style.backgroundImage = 'url("' + wi.img + '")';
      rSw.classList.toggle('black', !!wi.black);
      if (estToReserve) estToReserve.href = showroomUrl(state.model, state);
      syncOpts();
    }
    var swapT = null;
    function smoothFill() {
      if (swapT) clearTimeout(swapT);
      swapEls.forEach(function (el) { el.classList.add('sw-out'); });
      swapT = setTimeout(function () {
        fill();
        swapEls.forEach(function (el) { el.classList.remove('sw-out'); });
        swapT = null;
      }, 130);
    }
    modelSel.addEventListener('change', function () {
      state.model = modelSel.value;
      var m = MODELS[state.model];
      state.wood = m.wood; state.head = m.head;
      smoothFill();
    });
    optSize.forEach(function (b) { b.addEventListener('click', function () { state.size = b.dataset.val; smoothFill(); }); });
    optWood.forEach(function (b) { b.addEventListener('click', function () { state.wood = b.dataset.val; smoothFill(); }); });
    optHead.forEach(function (b) { b.addEventListener('click', function () { state.head = b.dataset.val; smoothFill(); }); });

    fill();
  }

  /* ============================================================
     7. SHOWROOM PAGE (visit info + reservation form)
        ?model=&size=&wood=&head=&cond=  → auto-fill
     ============================================================ */
  function initShowroom() {
    var form = $('#resForm');
    if (!form) return;
    var done = $('#resDone');
    var fDate = $('#f-date'), fTime = $('#f-time'), fName = $('#f-name'), fTel = $('#f-tel'),
      fModel = $('#f-model'), fMsg = $('#f-msg'), fAgree = $('#f-agree');
    var fldDate = $('#fld-date'), fldName = $('#fld-name'), fldTel = $('#fld-tel'), errAgree = $('#err-agree');
    var prefill = $('#prefill');

    fDate.min = todayStr();

    /* --- prefill from URL query (product / custom → showroom) --- */
    var mk = normModel(queryParam('model'));
    var cond = queryParam('cond');
    var sz = normSize(queryParam('size'));
    var wd = normWood(queryParam('wood'));
    var hd = normHead(queryParam('head'));
    var prefilled = false;

    if (mk) fModel.value = mk;
    if (cond) {
      fMsg.value = cond + (cond.indexOf('방문 상담') >= 0 ? '' : '\n이 조건으로 방문 상담을 신청합니다.');
      prefilled = true;
    } else if (mk && (sz || wd || hd)) {
      var mm = MODELS[mk];
      var st = { size: sz || 'Q', wood: wd || mm.wood, head: hd || mm.head };
      fMsg.value = condText(mk, st) + '\n이 조건으로 방문 상담을 신청합니다.';
      prefilled = true;
    }
    if (prefilled && prefill) {
      var pm = $('#prefillModel');
      if (pm) pm.textContent = mk ? MODELS[mk].name : '관심 모델';
      prefill.hidden = false;
    }

    /* --- validate helpers --- */
    function setErr(fld, on) { if (fld) fld.classList.toggle('err', !!on); }
    [fDate, fName, fTel].forEach(function (el) {
      el.addEventListener('input', function () { var fld = el.closest('.fld'); if (fld) fld.classList.remove('err'); });
      el.addEventListener('change', function () { var fld = el.closest('.fld'); if (fld) fld.classList.remove('err'); });
    });
    fAgree.addEventListener('change', function () { if (fAgree.checked) { errAgree.style.display = 'none'; } });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = false, first = null;
      var dateOk = !!fDate.value && fDate.value >= todayStr();
      setErr(fldDate, !dateOk); if (!dateOk) { bad = true; first = first || fDate; }
      var nameOk = fName.value.trim().length >= 2;
      setErr(fldName, !nameOk); if (!nameOk) { bad = true; first = first || fName; }
      var telOk = /^0\d{1,2}-?\d{3,4}-?\d{4}$/.test(fTel.value.replace(/\s/g, ''));
      setErr(fldTel, !telOk); if (!telOk) { bad = true; first = first || fTel; }
      if (!fAgree.checked) { errAgree.style.display = 'block'; bad = true; first = first || fAgree; }
      if (bad) { if (first && first.focus) first.focus(); return; }

      var now = new Date();
      var no = 'BL-' + now.getFullYear() + pad(now.getMonth() + 1) + pad(now.getDate()) + '-' + String(Math.floor(1000 + Math.random() * 9000));
      $('#doneNo').textContent = no;
      var mLabel = fModel.value === '아직 정하지 않음' ? '상담 후 결정' : MODELS[fModel.value].name;
      var rows = [
        ['방문 희망일', fDate.value + ' · ' + fTime.value],
        ['성함', fName.value.trim()],
        ['연락처', fTel.value.trim()],
        ['관심 모델', mLabel],
        ['문의 내용', fMsg.value.trim() ? fMsg.value.trim().replace(/\n/g, ' / ') : '—']
      ];
      var dl = $('#doneList'); dl.innerHTML = '';
      rows.forEach(function (r) {
        var div = document.createElement('div');
        var dt = document.createElement('dt'); dt.textContent = r[0];
        var dd = document.createElement('dd'); dd.textContent = r[1];
        div.appendChild(dt); div.appendChild(dd); dl.appendChild(div);
      });
      form.hidden = true; done.hidden = false;
      done.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    $('#doneAgain').addEventListener('click', function () {
      form.reset(); errAgree.style.display = 'none'; fDate.min = todayStr();
      [fldDate, fldName, fldTel].forEach(function (f) { f.classList.remove('err'); });
      done.hidden = true; form.hidden = false;
      fDate.focus();
    });

    /* --- hash #reserve: guard scroll after fonts/images settle --- */
    if (location.hash === '#reserve') {
      setTimeout(function () {
        var el = $('#reserve'); if (!el) return;
        var top = el.getBoundingClientRect().top;
        if (top < 0 || top > window.innerHeight * 0.55) el.scrollIntoView();
      }, 140);
    }
  }

  /* ============================================================
     8. BOOT
     ============================================================ */
  function init() {
    initCommon();
    var page = document.body.getAttribute('data-page');
    if (page === 'collection') initCollection();
    if (page === 'product') initProduct();
    if (page === 'custom') initCustom();
    if (page === 'showroom') initShowroom();
  }

  window.BLANOS = {
    MODELS: MODELS, WOODS: WOODS, ORDER: ORDER, WOOD_ORDER: WOOD_ORDER,
    SIZE_NAME: SIZE_NAME, periodText: periodText, condText: condText,
    normWood: normWood, normModel: normModel, revealRefresh: revealRefresh
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
