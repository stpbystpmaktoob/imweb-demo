/* (주)코리아 이티씨 — home.html v2 interaction
   검색 · 카테고리 탭 · 정렬 · 히어로 색온도 배너 · 색온도 표 전환 · 스펙 드로어 · 문의 폼 검증 */
(function () {
  'use strict';
  var d = document;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function cut(s, n) { s = String(s); return s.length > n ? s.slice(0, n) + '…' : s; }

  /* ---------- toast (alert 금지) ---------- */
  var toastEl = d.getElementById('toast');
  var toastTimer = null;
  function showToast(kind, title, text) {
    if (!toastEl) return;
    var tTitle = d.getElementById('toastTitle');
    var tText = d.getElementById('toastText');
    if (tTitle) tTitle.textContent = title;
    if (tText) tText.textContent = text;
    toastEl.className = 'toast' + (kind === 'err' ? ' err' : '');
    toastEl.hidden = false;
    window.clearTimeout(toastTimer);
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () { toastEl.classList.add('is-on'); });
    });
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove('is-on');
      window.setTimeout(function () { toastEl.hidden = true; }, reduce ? 0 : 300);
    }, 4200);
  }

  /* ---------- header: 메뉴 (≤1160px 패널 / 모바일) ---------- */
  var menuBtn = d.getElementById('menuBtn');
  var nav = d.getElementById('nav');
  function closeNav() {
    if (!d.body.classList.contains('nav-open')) return;
    d.body.classList.remove('nav-open');
    if (menuBtn) { menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', '메뉴 열기'); }
  }
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = d.body.classList.toggle('nav-open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a')) closeNav();
    });
  }

  /* ============================================================
     HERO — 숫자 인디케이터(01 / 02 / 03)로 색온도 배너 전환
     ============================================================ */
  var HERO = {
    '3000': '3,000K 전구색 — 쇼룸·카페, 우드와 콘크리트 위로 켜지는 펜던트와 트랙조명',
    '4000': '4,000K 주백색 — 거실과 사무실, 색 왜곡이 적어 가장 많이 고르는 흰빛',
    '6500': '6,500K 주광색 — 주방·작업실·매장을 선명하게 밝히는 흰빛'
  };
  var hvNums = $$('.hv-num');
  var hvSlides = $$('.hv-slide');
  var heroCap = d.getElementById('heroCap');
  function setHero(k) {
    if (!HERO[k]) return;
    hvNums.forEach(function (b) {
      var on = b.getAttribute('data-k') === k;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    hvSlides.forEach(function (s) { s.classList.toggle('is-on', s.getAttribute('data-k') === k); });
    if (heroCap) heroCap.textContent = HERO[k];
  }
  hvNums.forEach(function (b, i) {
    b.addEventListener('click', function () { setHero(b.getAttribute('data-k')); });
    b.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      var n = hvNums[(i + (e.key === 'ArrowRight' ? 1 : hvNums.length - 1)) % hvNums.length];
      n.focus(); setHero(n.getAttribute('data-k'));
    });
  });

  /* ============================================================
     CATALOG — 검색 · 카테고리 탭 · 정렬
     ============================================================ */
  var CAT = { all: '전체', ceiling: '방등·직부등', down: '다운라이트', track: '트랙·스포트', industrial: '산업·창고등', parts: '전기·부자재' };
  var grid = d.getElementById('pgrid');
  var cards = $$('.pc', grid);
  var tabs = $$('.ct-tab');
  var qInput = d.getElementById('q');
  var qClear = d.getElementById('qClear');
  var searchForm = d.getElementById('searchForm');
  var sortSel = d.getElementById('sortSel');
  var ctCount = d.getElementById('ctCount');
  var ctEmpty = d.getElementById('ctEmpty');
  var emptyQ = d.getElementById('emptyQ');
  var emptyReset = d.getElementById('emptyReset');
  var total = cards.length;
  var activeCat = 'all';
  var origOrder = {};

  cards.forEach(function (c, i) {
    origOrder[c.getAttribute('data-pid')] = i;
    var nameEl = c.querySelector('.pc-name');
    var specEl = c.querySelector('.pc-spec');
    var hay = [
      c.getAttribute('data-code') || '',
      nameEl ? nameEl.textContent : '',
      specEl ? specEl.textContent : '',
      CAT[c.getAttribute('data-cat')] || '',
      c.getAttribute('data-kw') || ''
    ].join(' ').toLowerCase();
    c.setAttribute('data-hay', hay);
    c.setAttribute('data-order', String(i));
  });

  function applySort() {
    var v = sortSel ? sortSel.value : 'rec';
    var arr = cards.slice();
    arr.sort(function (a, b) {
      var ia = parseInt(a.getAttribute('data-order'), 10);
      var ib = parseInt(b.getAttribute('data-order'), 10);
      if (v === 'asc' || v === 'desc') {
        var aw = parseFloat(a.getAttribute('data-w'));
        var bw = parseFloat(b.getAttribute('data-w'));
        var aInf = isNaN(aw), bInf = isNaN(bw);
        if (aInf && bInf) return ia - ib;
        if (aInf) return 1;
        if (bInf) return -1;
        if (aw !== bw) return v === 'asc' ? aw - bw : bw - aw;
      }
      return ia - ib;
    });
    arr.forEach(function (c) { grid.appendChild(c); });
  }

  function applyFilter() {
    var q = qInput ? qInput.value.trim() : '';
    var ql = q.toLowerCase();
    var tokens = ql ? ql.split(/\s+/) : [];
    var shown = 0;
    cards.forEach(function (c) {
      var hay = c.getAttribute('data-hay') || '';
      var okQ = tokens.every(function (t) { return hay.indexOf(t) !== -1; });
      var okC = activeCat === 'all' || c.getAttribute('data-cat') === activeCat;
      var show = okQ && okC;
      c.hidden = !show;
      if (show) shown++;
    });

    if (qClear) qClear.hidden = !q;
    if (ctCount) {
      if (q) ctCount.innerHTML = '‘' + esc(cut(q, 22)) + '’ 검색 <b>' + shown + '</b>종 / 전체 ' + total + '종';
      else if (activeCat !== 'all') ctCount.innerHTML = CAT[activeCat] + ' <b>' + shown + '</b>종 / 전체 ' + total + '종';
      else ctCount.innerHTML = '전체 <b>' + total + '</b>종';
    }
    if (ctEmpty) ctEmpty.hidden = shown !== 0;
    if (emptyQ) emptyQ.textContent = q ? cut(q, 22) : (activeCat !== 'all' ? CAT[activeCat] : '전체');
  }

  function setTab(cat) {
    if (!CAT[cat]) return;
    activeCat = cat;
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-cat') === cat;
      t.classList.toggle('is-on', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.setAttribute('tabindex', on ? '0' : '-1');
    });
    applyFilter();
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { setTab(tab.getAttribute('data-cat')); });
    tab.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      var next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      next.focus(); setTab(next.getAttribute('data-cat'));
    });
  });

  if (qInput) {
    qInput.addEventListener('input', applyFilter);
    qInput.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && qInput.value) {
        e.preventDefault();
        qInput.value = '';
        applyFilter();
      }
    });
  }
  if (qClear) {
    qClear.addEventListener('click', function () {
      qInput.value = '';
      applyFilter();
      qInput.focus();
    });
  }
  if (searchForm) {
    searchForm.addEventListener('submit', function (e) {
      e.preventDefault();
      applyFilter();
      var catalog = d.getElementById('catalog');
      if (catalog) catalog.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    });
  }
  if (sortSel) sortSel.addEventListener('change', applySort);
  if (emptyReset) {
    emptyReset.addEventListener('click', function () {
      qInput.value = '';
      sortSel.value = 'rec';
      setTab('all');
      applySort();
      applyFilter();
      qInput.focus();
    });
  }

  /* ============================================================
     COLOR TEMPERATURE — 표 행 클릭 → 좌측 사진 전환
     ============================================================ */
  var CTP = { '3000': '3,000K · 전구색', '4000': '4,000K · 주백색', '6500': '6,500K · 주광색' };
  var ctpRows = $$('.ctp-row');
  var ctpImgs = $$('.ctp-media img');
  var ctpK = d.getElementById('ctpK');
  function setCtp(k) {
    if (!CTP[k]) return;
    ctpRows.forEach(function (r) {
      var on = r.getAttribute('data-k') === k;
      r.classList.toggle('is-on', on);
      r.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    ctpImgs.forEach(function (im) { im.classList.toggle('is-on', im.getAttribute('data-k') === k); });
    if (ctpK) ctpK.textContent = CTP[k];
  }
  ctpRows.forEach(function (r) {
    r.addEventListener('click', function () { setCtp(r.getAttribute('data-k')); });
  });

  /* ============================================================
     SPEC DRAWER — 직각 우측 드로어
     ============================================================ */
  var PRODUCTS = {
    '01': { code: 'KET-CL50W', cat: '방등·직부등', name: 'LED 방등 50W 직부형', flag: '샘플 제품', img: 'img/product-hero.webp', w: 1152, h: 864, alt: '흰색 사각 LED 방등 50W 샘플 제품 (예시 이미지)', temps: [3000, 4000, 6500], price: '24,900원~', priceNote: '예시 단가 · VAT 별도 · 실제 판매가 입력란', inq: '방등·직부등', specs: [['소비전력', '50 W'], ['광속', '5,000 lm · 광효율 약 100 lm/W'], ['색온도', '3,000K / 4,000K / 6,500K (3색 옵션)'], ['연색성', 'Ra 80 이상'], ['정격전압', 'AC 220V / 60Hz'], ['크기 · 무게', '600 × 600 × 30 mm · 약 1.9 kg'], ['설치 방식', '천장 직부형(표면 부착)'], ['인증 정보', 'KC 안전인증 번호 기재란 (실제 인증번호 입력)'], ['보증', '1년 (예시)']] },
    '02': { code: 'KET-CL100W', cat: '방등·직부등', name: 'LED 거실등 100W 사각', flag: '연출 이미지', img: 'img/room-4000.webp', w: 1152, h: 864, alt: '사각 LED 거실등을 켠 거실 연출 이미지 (예시 이미지)', temps: [4000], price: 'B2B 문의', priceNote: '수량·규격에 따라 견적 · VAT 별도', inq: '방등·직부등', specs: [['소비전력', '100 W'], ['광속', '10,000 lm'], ['색온도', '4,000K 주백색'], ['연색성', 'Ra 80 이상'], ['정격전압', 'AC 220V / 60Hz'], ['크기', '800 × 800 × 35 mm (예시)'], ['설치 방식', '천장 직부형'], ['인증 정보', 'KC 안전인증 번호 기재란 (실제 인증번호 입력)'], ['보증', '1년 (예시)']] },
    '03': { code: 'KET-DL12W', cat: '다운라이트·매입등', name: 'LED 다운라이트 6인치 12W', flag: '연출 이미지', img: 'img/hero-warm.webp', w: 1344, h: 756, alt: '트랙조명과 펜던트가 설치된 카페 천장 연출 이미지 (예시 이미지)', temps: [4000], price: 'B2B 문의', priceNote: '수량·규격에 따라 견적 · VAT 별도', inq: '다운라이트·매입등', specs: [['소비전력', '12 W'], ['광속', '1,080 lm'], ['색온도', '4,000K 주백색'], ['연색성', 'Ra 90 이상'], ['정격전압', 'AC 220V / 60Hz'], ['크기', 'Ø170 × 45 mm · 천장 컷아웃 Ø150 (예시)'], ['설치 방식', '매입형(천장 타공)'], ['인증 정보', 'KC 안전인증 번호 기재란 (실제 인증번호 입력)'], ['보증', '1년 (예시)']] },
    '04': { code: 'KET-TR20W', cat: '트랙·스포트', name: 'LED 트랙레일 스포트라이트 20W', flag: '샘플 제품', img: 'img/product-spot.webp', w: 1152, h: 864, alt: '흰색 LED 트랙레일 스포트라이트 20W 샘플 제품 (예시 이미지)', temps: [3000, 4000], price: 'B2B 문의', priceNote: '수량·규격에 따라 견적 · VAT 별도', inq: '트랙·스포트', specs: [['소비전력', '20 W'], ['광속', '1,800 lm'], ['색온도', '3,000K 전구색 / 4,000K 주백색'], ['연색성', 'Ra 90 이상'], ['정격전압', 'AC 220V / 60Hz'], ['크기', 'Ø60 × 140 mm'], ['설치 방식', '트랙레일 전용 (레일 규격 확인)'], ['인증 정보', 'KC 안전인증 번호 기재란 (실제 인증번호 입력)'], ['보증', '1년 (예시)']] },
    '05': { code: 'KET-HB100W', cat: '산업·창고등', name: 'LED 하이베이 창고등 100W', flag: '샘플 제품', img: 'img/product-highbay.webp', w: 1344, h: 756, alt: '흰색 원형 LED 하이베이 창고등 100W 샘플 제품 (예시 이미지)', temps: [6500], price: 'B2B 문의', priceNote: '수량·규격에 따라 견적 · VAT 별도', inq: '산업·창고등', specs: [['소비전력', '100 W'], ['광속', '13,000 lm'], ['색온도', '6,500K 주광색'], ['연색성', 'Ra 80 이상'], ['정격전압', 'AC 220V / 60Hz'], ['크기', 'Ø280 × 160 mm (예시)'], ['설치 방식', '천장 행잉형 (후크 · 체인)'], ['배광각', '90° (예시)'], ['인증 정보', 'KC 안전인증 번호 기재란 (실제 인증번호 입력)'], ['보증', '1년 (예시)']] },
    '06': { code: 'KET-CV50W', cat: '전기·부자재', name: 'LED 방등용 컨버터 50W', flag: '샘플 제품', img: 'img/product-back.webp', w: 1152, h: 864, alt: 'LED 방등 뒷면의 컨버터와 결선 단자부 (예시 이미지)', temps: [], price: 'B2B 문의', priceNote: '수량·규격에 따라 견적 · VAT 별도', inq: '전기·부자재', specs: [['출력', '50 W'], ['입력', 'AC 220V / 60Hz'], ['크기', '130 × 40 × 22 mm (예시)'], ['출력 방식', '2핀 커넥터 (예시)'], ['호환', 'LED 방등 50W 교체용 (예시)'], ['인증 정보', 'KC 안전인증 번호 기재란 (실제 인증번호 입력)']] },
    '07': { code: 'KET-CN3P', cat: '전기·부자재', name: '결선 커넥터 3구 키트', flag: '샘플 제품', img: 'img/install-wire.webp', w: 1152, h: 864, alt: 'LED 방등 결선 단자에 전선을 연결하는 장면 (예시 이미지)', temps: [], price: 'B2B 문의', priceNote: '수량·규격에 따라 견적 · VAT 별도', inq: '전기·부자재', specs: [['정격 전압', '300 V'], ['극수', '3구 (L · N · 접지)'], ['허용 전선', '0.5 ~ 2.5 ㎟ (예시)'], ['구성', '10개입 (예시)'], ['용도', 'LED 등기구 결선 · 연장'], ['인증 정보', 'KC 안전인증 번호 기재란 (실제 인증번호 입력)']] },
    '08': { code: 'KET-FR600', cat: '전기·부자재', name: 'LED 방등 프레임·확산 커버', flag: '샘플 제품', img: 'img/detail-frame.webp', w: 1152, h: 864, alt: 'LED 방등 알루미늄 프레임 모서리와 자 (예시 이미지)', temps: [], price: 'B2B 문의', priceNote: '수량·규격에 따라 견적 · VAT 별도', inq: '전기·부자재', specs: [['규격', '600 × 600 mm'], ['두께', '30 mm (예시)'], ['재질', '알루미늄 프레임 + PC 확산 커버 (예시)'], ['호환', 'LED 방등 50W 모듈 (예시)'], ['구성', '프레임 1개 · 확산 커버 1개'], ['인증 정보', 'KC 안전인증 번호 기재란 (실제 인증번호 입력)']] }
  };
  var TEMP_LABEL = { '3000': '3,000K 전구색', '4000': '4,000K 주백색', '6500': '6,500K 주광색' };
  var dr = d.getElementById('specDrawer');
  var drCloseFn = null;
  if (dr) {
    var drPanel = dr.querySelector('.dr-panel');
    var drCode = d.getElementById('drCode');
    var drImg = d.getElementById('drImg');
    var drFlag = d.getElementById('drFlag');
    var drCat = d.getElementById('drCat');
    var drName = d.getElementById('drName');
    var drNote = d.getElementById('drNote');
    var drSpec = d.getElementById('drSpec');
    var drTemp = d.getElementById('drTemp');
    var drPrice = d.getElementById('drPrice');
    var drPriceNote = d.getElementById('drPriceNote');
    var drInquire = d.getElementById('drInquire');
    var drPid = null;
    var drTimer = null;
    var lastTrigger = null;

    function openDrawer(pid, trigger) {
      var p = PRODUCTS[pid];
      if (!p) return;
      drPid = pid;
      lastTrigger = trigger || null;
      window.clearTimeout(drTimer);
      drCode.textContent = p.code + ' (예시)';
      drImg.src = p.img;
      drImg.alt = p.alt;
      drImg.width = p.w;
      drImg.height = p.h;
      drFlag.textContent = p.flag;
      drCat.textContent = p.cat;
      drName.textContent = p.name;
      drNote.textContent = p.flag === '연출 이미지'
        ? '(예시) 연출 이미지 · 샘플 제품 · 실제 정보로 교체 가능'
        : '(예시) 샘플 제품 · 실제 정보로 교체 가능';
      drSpec.innerHTML = p.specs.map(function (r) {
        return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>';
      }).join('');
      if (p.temps && p.temps.length) {
        drTemp.hidden = false;
        drTemp.innerHTML = '<b>색온도</b>' + p.temps.map(function (k) {
          return '<span class="dr-chip"><i class="sw-i k' + k + '" aria-hidden="true"></i>' + esc(TEMP_LABEL[String(k)]) + '</span>';
        }).join('');
      } else {
        drTemp.hidden = true;
        drTemp.innerHTML = '';
      }
      drPrice.textContent = p.price;
      drPriceNote.textContent = p.priceNote;
      dr.dataset.pid = pid;
      dr.hidden = false;
      d.body.classList.add('dr-open');
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () { dr.classList.add('is-on'); });
      });
      window.setTimeout(function () { if (drPanel) drPanel.focus(); }, 40);
    }

    function closeDrawer() {
      if (dr.hidden) return;
      dr.classList.remove('is-on');
      d.body.classList.remove('dr-open');
      window.clearTimeout(drTimer);
      if (reduce) dr.hidden = true;
      else drTimer = window.setTimeout(function () { dr.hidden = true; }, 380);
      if (lastTrigger && lastTrigger.focus) lastTrigger.focus();
      lastTrigger = null;
    }

    drCloseFn = closeDrawer;

    grid.addEventListener('click', function (e) {
      var card = e.target.closest ? e.target.closest('.pc') : null;
      if (!card) return;
      if (e.target.closest('a')) return;
      if (card.getAttribute('data-pid') === '01') { window.location.href = 'index.html'; return; }
      var trigger = card.querySelector('.pc-name button') || card.querySelector('.pc-media');
      openDrawer(card.getAttribute('data-pid'), trigger);
    });

    dr.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-dr-close]')) closeDrawer();
    });

    drPanel.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var f = $$('button, [href], input, select, textarea', drPanel).filter(function (el) {
        return !el.disabled && el.offsetParent !== null;
      });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (d.activeElement === first || d.activeElement === drPanel)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    if (drInquire) {
      drInquire.addEventListener('click', function () {
        var p = PRODUCTS[drPid];
        if (!p) return;
        var catSel = d.getElementById('fCategory');
        if (catSel && p.inq) {
          for (var i = 0; i < catSel.options.length; i++) {
            if (catSel.options[i].value === p.inq) { catSel.value = p.inq; break; }
          }
          catSel.removeAttribute('aria-invalid');
          var eCat = d.getElementById('errCategory');
          if (eCat) eCat.hidden = true;
        }
        var msg = d.getElementById('fMessage');
        if (msg) {
          var tag = '문의 제품: [' + p.code + '] ' + p.name;
          var rest = msg.value.replace(/^문의 제품: .*\n?/, '');
          msg.value = tag + '\n' + rest;
          msg.removeAttribute('aria-invalid');
          var eMsg = d.getElementById('errMessage');
          if (eMsg) eMsg.hidden = true;
        }
        closeDrawer();
        var inq = d.getElementById('inquiry');
        if (inq) inq.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        showToast('ok', '관심 제품을 문의 내용에 추가했습니다', p.name + ' — 수량과 납품 지역을 함께 적어 주세요.');
        window.setTimeout(function () { if (msg) msg.focus({ preventScroll: true }); }, reduce ? 0 : 450);
      });
    }
  }

  /* Esc: 드로어 → 메뉴 순서로 닫기 */
  d.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (dr && !dr.hidden && drCloseFn) { drCloseFn(); return; }
    closeNav();
  });

  /* ============================================================
     INQUIRY FORM — 프론트 검증만 (실제 전송 없음 · alert 금지)
     ============================================================ */
  var inqForm = d.getElementById('inquiryForm');
  if (inqForm) {
    var PHONE_RE = /^0\d{1,2}[- .]?\d{3,4}[- .]?\d{4}$/;
    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
    var FIELDS = [
      { el: d.getElementById('fCompany'), err: d.getElementById('errCompany'), test: function (v) { return v.trim() ? '' : '업체명을 입력해 주세요.'; } },
      { el: d.getElementById('fName'), err: d.getElementById('errName'), test: function (v) { return v.trim() ? '' : '담당자명을 입력해 주세요.'; } },
      { el: d.getElementById('fPhone'), err: d.getElementById('errPhone'), test: function (v) { var s = v.trim(); if (!s) return '연락처를 입력해 주세요.'; return PHONE_RE.test(s) ? '' : '연락처 형식을 확인해 주세요. (예: 010-XXXX-XXXX)'; } },
      { el: d.getElementById('fEmail'), err: d.getElementById('errEmail'), test: function (v) { var s = v.trim(); if (!s) return ''; return EMAIL_RE.test(s) ? '' : '이메일 형식을 확인해 주세요. (예: 이름@도메인.com)'; } },
      { el: d.getElementById('fType'), err: d.getElementById('errType'), test: function (v) { return v ? '' : '업태를 선택해 주세요.'; } },
      { el: d.getElementById('fQty'), err: d.getElementById('errQty'), test: function (v) { return v ? '' : '예상 수량을 선택해 주세요.'; } },
      { el: d.getElementById('fCategory'), err: d.getElementById('errCategory'), test: function (v) { return v ? '' : '관심 품목을 선택해 주세요.'; } },
      { el: d.getElementById('fMessage'), err: d.getElementById('errMessage'), test: function (v) { var s = v.trim(); if (!s) return '문의 내용을 입력해 주세요.'; return s.length >= 10 ? '' : '문의 내용을 10자 이상 적어 주세요.'; } }
    ];
    function setFieldError(f, msg) {
      if (!f.el || !f.err) return;
      if (msg) {
        f.err.textContent = msg;
        f.err.hidden = false;
        f.el.setAttribute('aria-invalid', 'true');
      } else {
        f.err.hidden = true;
        f.el.removeAttribute('aria-invalid');
      }
    }
    function validateField(f) {
      var msg = f.test(f.el.value || '');
      setFieldError(f, msg);
      return !msg;
    }
    inqForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      var badCount = 0;
      FIELDS.forEach(function (f) {
        if (!f.el) return;
        if (!validateField(f)) { badCount++; if (!firstBad) firstBad = f.el; }
      });
      var status = d.getElementById('formStatus');
      if (badCount) {
        if (status) {
          status.hidden = false;
          status.className = 'form-status err';
          status.textContent = '입력하지 않았거나 형식이 맞지 않는 항목이 ' + badCount + '개 있습니다. 표시된 항목을 확인해 주세요.';
        }
        showToast('err', '확인 필요', '표시된 항목을 확인한 뒤 다시 눌러 주세요. (시안 폼이라 실제 전송은 되지 않습니다)');
        if (firstBad && firstBad.focus) firstBad.focus();
      } else {
        if (status) {
          status.hidden = false;
          status.className = 'form-status';
          status.textContent = '입력 확인 완료 — 시안 데모라 실제로 전송되지 않았습니다. 실제 문의: 010-9503-2905 · stpbystp.maktoob@gmail.com';
        }
        showToast('ok', '문의 폼 확인 완료', '시안 데모라 실제로 전송되지 않았습니다. 실제 문의는 010-9503-2905 또는 stpbystp.maktoob@gmail.com으로 보내 주세요.');
      }
    });
    FIELDS.forEach(function (f) {
      if (!f.el) return;
      ['input', 'change'].forEach(function (ev) {
        f.el.addEventListener(ev, function () { if (f.err && !f.err.hidden) validateField(f); });
      });
    });
  }
})();
