/* (주)코리아 이티씨 조명 상세페이지 샘플 — interaction */
(function () {
  'use strict';
  var d = document;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  d.documentElement.classList.add('js');

  /* ---------- mobile nav ---------- */
  var menuBtn = d.querySelector('.menu-btn');
  var nav = d.querySelector('.nav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = d.body.classList.toggle('nav-open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a')) {
        d.body.classList.remove('nav-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && d.body.classList.contains('nav-open')) {
        d.body.classList.remove('nav-open');
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.focus();
      }
    });
  }

  /* ---------- header scroll state ---------- */
  var hdr = d.querySelector('.hdr');
  if (hdr) {
    var onScroll = function () { hdr.classList.toggle('scrolled', window.scrollY > 6); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- gallery ---------- */
  var galMain = d.getElementById('galMain');
  var thumbs = Array.prototype.slice.call(d.querySelectorAll('.gal-thumb'));
  if (galMain && thumbs.length) {
    thumbs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var src = btn.getAttribute('data-src');
        var alt = btn.getAttribute('data-alt') || '';
        if (galMain.getAttribute('src') === src) return;
        thumbs.forEach(function (b) {
          b.classList.toggle('is-on', b === btn);
          b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
        });
        if (reduce) { galMain.src = src; galMain.alt = alt; return; }
        galMain.classList.add('fade');
        var swap = function () {
          galMain.src = src;
          galMain.alt = alt;
          var done = function () { galMain.classList.remove('fade'); };
          if (galMain.decode) { galMain.decode().then(done, done); } else { galMain.onload = done; }
        };
        window.setTimeout(swap, 170);
      });
    });
  }

  /* ---------- colour temperature ---------- */
  var TEMP = {
    '3000': {
      k: '3,000K', name: '전구색 · 따뜻한 빛',
      title: '전구색 — 따뜻하고 편안한 빛',
      desc: '노란빛이 도는 온화한 빛입니다. 저녁 시간 오래 머무는 공간이나 분위기가 중요한 자리에 어울립니다.',
      where: '침실 · 거실 · 카페 · 식당',
      mood: '노란빛이 도는 부드러운 분위기',
      tip: '저녁에 오래 머무는 공간',
      pos: 0
    },
    '4000': {
      k: '4,000K', name: '주백색 · 자연스러운 흰빛',
      title: '주백색 — 가장 무난한 흰빛',
      desc: '자연광에 가까운 흰빛입니다. 집 안 거의 모든 공간에서 색 왜곡이 적어 기본 옵션으로 가장 많이 고릅니다.',
      where: '거실 · 주방 · 사무실 · 복도',
      mood: '자연광에 가까운 깨끗한 흰빛',
      tip: '집 전체 기본 색온도로 고를 때',
      pos: 50
    },
    '6500': {
      k: '6,500K', name: '주광색 · 선명한 흰빛',
      title: '주광색 — 밝고 선명한 빛',
      desc: '푸른기가 도는 밝은 흰빛입니다. 작업·청소처럼 선명함이 필요한 공간이나 습기가 많은 곳에 잘 맞습니다.',
      where: '주방 · 욕실 · 작업실 · 세탁실',
      mood: '낮처럼 밝고 선명한 흰빛',
      tip: '작업이나 청소가 많은 공간',
      pos: 100
    }
  };
  var tempTabs = Array.prototype.slice.call(d.querySelectorAll('.temp-tab'));
  var tempImgs = Array.prototype.slice.call(d.querySelectorAll('.temp-img img'));
  var tCapK = d.getElementById('tempCapK');
  var tCapN = d.getElementById('tempCapName');
  var tTitle = d.getElementById('tempTitle');
  var tDesc = d.getElementById('tempDesc');
  var tWhere = d.getElementById('tempWhere');
  var tMood = d.getElementById('tempMood');
  var tTip = d.getElementById('tempTip');
  var tMark = d.getElementById('tempMark');

  function setTemp(k) {
    var t = TEMP[k];
    if (!t) return;
    tempTabs.forEach(function (b) {
      var on = b.getAttribute('data-k') === k;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.setAttribute('tabindex', on ? '0' : '-1');
    });
    tempImgs.forEach(function (im) { im.classList.toggle('is-on', im.getAttribute('data-k') === k); });
    if (tCapK) tCapK.textContent = t.k;
    if (tCapN) tCapN.textContent = t.name;
    if (tTitle) tTitle.textContent = t.title;
    if (tDesc) tDesc.textContent = t.desc;
    if (tWhere) tWhere.textContent = t.where;
    if (tMood) tMood.textContent = t.mood;
    if (tTip) tTip.textContent = t.tip;
    if (tMark) tMark.style.left = t.pos + '%';
  }
  if (tempTabs.length) {
    tempTabs.forEach(function (b, i) {
      b.addEventListener('click', function () { setTemp(b.getAttribute('data-k')); });
      b.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        var next = tempTabs[(i + (e.key === 'ArrowRight' ? 1 : tempTabs.length - 1)) % tempTabs.length];
        next.focus();
        setTemp(next.getAttribute('data-k'));
      });
    });
  }

  /* ---------- compatibility checklist ---------- */
  var checks = Array.prototype.slice.call(d.querySelectorAll('[data-check]'));
  var ckDone = d.getElementById('ckDone');
  var ckBar = d.getElementById('ckBar');
  var ckMsg = d.getElementById('ckMsg');
  var CK_DEFAULT = '체크한 내용은 이 브라우저에만 남고, 어디에도 전송되지 않습니다.';
  var CK_ALL = '6가지 조건을 모두 확인했습니다. 조광기 사용 여부는 조광기 모델명과 함께 문의해 주세요.';
  function updateChecks() {
    var n = 0;
    checks.forEach(function (c) {
      var item = c.closest('.check-item');
      if (item) item.classList.toggle('is-done', c.checked);
      if (c.checked) n++;
    });
    if (ckDone) ckDone.textContent = String(n);
    if (ckBar) ckBar.style.width = (n / checks.length * 100) + '%';
    if (ckMsg) {
      ckMsg.textContent = n === checks.length ? CK_ALL : CK_DEFAULT;
      ckMsg.classList.toggle('ok', n === checks.length);
    }
  }
  checks.forEach(function (c) { c.addEventListener('change', updateChecks); });
  if (checks.length) updateChecks();

  /* ---------- CSV (catalog page) ---------- */
  var CSV_DATA = [
    ['상품코드', '상품명', '브랜드', '카테고리', '옵션', '소비전력', '광속', '색온도', 'CRI', '정격전압', '크기(mm)', '인증', '원산지'],
    ['KE-SAMPLE-01', 'LED 방등 50W 직부형 (샘플)', '코리아 이티씨', '조명>실내등>방등', '4000K 주백색', '50W', '5000lm', '4000K', 'Ra80', '220V/60Hz', '600x600x30', 'KC 인증번호 입력', '대한민국'],
    ['KE-SAMPLE-01', 'LED 방등 50W 직부형 (샘플)', '코리아 이티씨', '조명>실내등>방등', '6500K 주광색', '50W', '5000lm', '6500K', 'Ra80', '220V/60Hz', '600x600x30', 'KC 인증번호 입력', '대한민국'],
    ['KE-SAMPLE-01', 'LED 방등 50W 직부형 (샘플)', '코리아 이티씨', '조명>실내등>방등', '3000K 전구색', '50W', '5000lm', '3000K', 'Ra80', '220V/60Hz', '600x600x30', 'KC 인증번호 입력', '대한민국'],
    ['KE-SAMPLE-02', 'LED 트랙레일 스포트라이트 20W (샘플)', '코리아 이티씨', '조명>실내등>스포트', '4000K 주백색', '20W', '1800lm', '4000K', 'Ra90', '220V/60Hz', '60x140', 'KC 인증번호 입력', '대한민국'],
    ['KE-SAMPLE-02', 'LED 트랙레일 스포트라이트 20W (샘플)', '코리아 이티씨', '조명>실내등>스포트', '3000K 전구색', '20W', '1800lm', '3000K', 'Ra90', '220V/60Hz', '60x140', 'KC 인증번호 입력', '대한민국']
  ];
  function csvCell(v) {
    var s = String(v);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function csvText() {
    return '\uFEFF' + CSV_DATA.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n') + '\r\n';
  }
  var dlBtn = d.getElementById('csvDownload');
  var cpBtn = d.getElementById('csvCopy');
  var csvStatus = d.getElementById('csvStatus');
  function say(msg) { if (csvStatus) csvStatus.textContent = msg; }
  if (dlBtn) {
    dlBtn.addEventListener('click', function () {
      try {
        var blob = new Blob([csvText()], { type: 'text/csv;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = d.createElement('a');
        a.href = url;
        a.download = 'korea-etc_sample_products.csv';
        d.body.appendChild(a);
        a.click();
        a.remove();
        window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        say('샘플 CSV를 내려받았습니다. (Excel에서 바로 열립니다)');
      } catch (err) {
        say('내려받기가 막히면 아래 CSV 미리보기를 복사해 쓰시면 됩니다.');
      }
    });
  }
  if (cpBtn) {
    cpBtn.addEventListener('click', function () {
      var text = csvText().replace(/^\uFEFF/, '');
      var done = function () { say('CSV 전체를 복사했습니다.'); };
      var fail = function () {
        try {
          var pre = d.getElementById('csvPre');
          if (pre) {
            var rng = d.createRange();
            rng.selectNodeContents(pre);
            var sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(rng);
          }
        } catch (e) {}
        say('미리보기 영역을 선택해 두었습니다. Ctrl+C(복사)로 복사해 주세요.');
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, fail);
      } else {
        try {
          var ta = d.createElement('textarea');
          ta.value = text;
          d.body.appendChild(ta);
          ta.select();
          d.execCommand('copy');
          ta.remove();
          done();
        } catch (err) { fail(); }
      }
    });
  }

  /* ============================================================
     home.html — 카테고리 필터 · 색온도 밴드 · 스펙 모달 · 문의 폼 검증
     ============================================================ */

  /* ---------- home: toast ---------- */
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

  /* ---------- home: lineup filter tabs ---------- */
  var hTabs = Array.prototype.slice.call(d.querySelectorAll('.h-tab'));
  var hCards = Array.prototype.slice.call(d.querySelectorAll('.h-card'));
  var hCount = d.getElementById('lineupCount');
  if (hTabs.length && hCards.length) {
    var setHFilter = function (cat) {
      var n = 0;
      hCards.forEach(function (c) {
        var show = cat === 'all' || c.getAttribute('data-cat') === cat;
        c.hidden = !show;
        if (show) n++;
      });
      if (hCount) hCount.textContent = String(n);
    };
    hTabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () {
        hTabs.forEach(function (t) {
          var on = t === tab;
          t.classList.toggle('is-on', on);
          t.setAttribute('aria-selected', on ? 'true' : 'false');
          t.setAttribute('tabindex', on ? '0' : '-1');
        });
        setHFilter(tab.getAttribute('data-cat'));
      });
      tab.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        var next = hTabs[(i + (e.key === 'ArrowRight' ? 1 : hTabs.length - 1)) % hTabs.length];
        next.focus();
        next.click();
      });
    });
  }

  /* ---------- home: colour temperature band ---------- */
  var HT = {
    '3000': { k: '3,000K', name: '전구색 · 따뜻한 빛', line: '노란빛이 도는 온화한 빛 — 저녁에 오래 머무는 공간', where: '침실 · 거실 · 카페 · 식당', mood: '노란빛이 도는 부드러운 분위기', tip: '저녁에 오래 머무는 공간' },
    '4000': { k: '4,000K', name: '주백색 · 자연스러운 흰빛', line: '자연광에 가까운 흰빛 — 거의 모든 공간의 기본 옵션', where: '거실 · 주방 · 사무실 · 복도', mood: '자연광에 가까운 깨끗한 흰빛', tip: '집 전체 기본 색온도로 고를 때' },
    '6500': { k: '6,500K', name: '주광색 · 선명한 흰빛', line: '푸른기가 도는 밝은 흰빛 — 작업·청소가 많은 공간', where: '주방 · 욕실 · 작업실 · 세탁실', mood: '낮처럼 밝고 선명한 흰빛', tip: '작업이나 청소가 많은 공간' }
  };
  var hTempTabs = Array.prototype.slice.call(d.querySelectorAll('.h-temp-tab'));
  var hTempImgs = Array.prototype.slice.call(d.querySelectorAll('.h-temp-fig img'));
  if (hTempTabs.length) {
    var setHTemp = function (k) {
      var t = HT[k];
      if (!t) return;
      hTempTabs.forEach(function (b) {
        var on = b.getAttribute('data-k') === k;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        b.setAttribute('tabindex', on ? '0' : '-1');
      });
      hTempImgs.forEach(function (im) { im.classList.toggle('is-on', im.getAttribute('data-k') === k); });
      var el;
      el = d.getElementById('htCapK'); if (el) el.textContent = t.k;
      el = d.getElementById('htCapName'); if (el) el.textContent = t.name;
      el = d.getElementById('htLine'); if (el) el.textContent = t.line;
      el = d.getElementById('htWhere'); if (el) el.textContent = t.where;
      el = d.getElementById('htMood'); if (el) el.textContent = t.mood;
      el = d.getElementById('htTip'); if (el) el.textContent = t.tip;
    };
    hTempTabs.forEach(function (b, i) {
      b.addEventListener('click', function () { setHTemp(b.getAttribute('data-k')); });
      b.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        var next = hTempTabs[(i + (e.key === 'ArrowRight' ? 1 : hTempTabs.length - 1)) % hTempTabs.length];
        next.focus();
        setHTemp(next.getAttribute('data-k'));
      });
    });
  }

  /* ---------- home: spec preview modal ---------- */
  var H_PRODUCTS = {
    '01': { cat: '방등·직부등', name: 'LED 방등 50W 직부형', flag: '샘플', img: 'img/product-hero.webp', w: 1152, h: 864, alt: '흰색 사각 LED 방등 50W 샘플 제품 (시안용 예시 이미지)', note: '샘플(예시) 제품 · 실제 정보로 교체 가능 (사진·스펙·인증번호 교체)', inq: '방등·직부등', specs: [['소비전력', '50 W'], ['광속', '5,000 lm · 광효율 약 100 lm/W'], ['색온도', '3,000K / 4,000K / 6,500K (3색 옵션)'], ['연색성', 'Ra 80 이상'], ['정격전압', 'AC 220V / 60Hz'], ['크기 · 무게', '600 × 600 × 30 mm · 약 1.9 kg'], ['설치 방식', '천장 직부형(표면 부착)'], ['인증 정보', 'KC 안전인증 번호 기재란 (실제 인증번호 입력)'], ['보증', '1년 (예시)']] },
    '02': { cat: '방등·직부등', name: 'LED 거실등 100W 사각', flag: '연출 이미지', img: 'img/room-4000.webp', w: 1152, h: 864, alt: '사각 LED 거실등을 켠 거실 연출 이미지', note: '연출 이미지 · 샘플(예시) 제품 · 실제 정보로 교체 가능', inq: '방등·직부등', specs: [['소비전력', '100 W'], ['광속', '10,000 lm'], ['색온도', '4,000K 주백색'], ['연색성', 'Ra 80 이상'], ['정격전압', 'AC 220V / 60Hz'], ['크기', '800 × 800 × 35 mm (예시)'], ['설치 방식', '천장 직부형'], ['인증 정보', 'KC 안전인증 번호 기재란 (실제 인증번호 입력)'], ['보증', '1년 (예시)']] },
    '03': { cat: '다운라이트·매입등', name: 'LED 다운라이트 6인치 12W', flag: '연출 이미지', img: 'img/hero-space.webp', w: 1344, h: 756, alt: '매입형 다운라이트가 설치된 매장 천장 연출 이미지', note: '연출 이미지 · 샘플(예시) 제품 · 실제 정보로 교체 가능', inq: '다운라이트·매입등', specs: [['소비전력', '12 W'], ['광속', '1,080 lm'], ['색온도', '4,000K 주백색'], ['연색성', 'Ra 90 이상'], ['정격전압', 'AC 220V / 60Hz'], ['크기', 'Ø170 × 45 mm · 천장 컷아웃 Ø150 (예시)'], ['설치 방식', '매입형(천장 타공)'], ['인증 정보', 'KC 안전인증 번호 기재란 (실제 인증번호 입력)'], ['보증', '1년 (예시)']] },
    '04': { cat: '트랙·스포트', name: 'LED 트랙레일 스포트라이트 20W', flag: '샘플', img: 'img/product-spot.webp', w: 1152, h: 864, alt: '흰색 LED 트랙레일 스포트라이트 20W 샘플 제품 (시안용 예시 이미지)', note: '샘플(예시) 제품 · 실제 정보로 교체 가능 (사진·스펙·인증번호 교체)', inq: '트랙·스포트', specs: [['소비전력', '20 W'], ['광속', '1,800 lm'], ['색온도', '3,000K 전구색 / 4,000K 주백색'], ['연색성', 'Ra 90 이상'], ['정격전압', 'AC 220V / 60Hz'], ['크기', 'Ø60 × 140 mm'], ['설치 방식', '트랙레일 전용 (레일 규격 확인)'], ['인증 정보', 'KC 안전인증 번호 기재란 (실제 인증번호 입력)'], ['보증', '1년 (예시)']] },
    '05': { cat: '산업·창고등', name: 'LED 하이베이 창고등 100W', flag: '샘플', img: 'img/product-highbay.webp', w: 1344, h: 756, alt: '흰색 원형 LED 하이베이 창고등 100W 샘플 제품 (시안용 예시 이미지)', note: '샘플(예시) 제품 · 실제 정보로 교체 가능 (사진·스펙·인증번호 교체)', inq: '산업·창고등', specs: [['소비전력', '100 W'], ['광속', '13,000 lm'], ['색온도', '6,500K 주광색'], ['연색성', 'Ra 80 이상'], ['정격전압', 'AC 220V / 60Hz'], ['크기', 'Ø280 × 160 mm (예시)'], ['설치 방식', '천장 행잉형 (후크 · 체인)'], ['배광각', '90° (예시)'], ['인증 정보', 'KC 안전인증 번호 기재란 (실제 인증번호 입력)'], ['보증', '1년 (예시)']] },
    '06': { cat: '전기·부자재', name: 'LED 방등용 컨버터 50W', flag: '샘플', img: 'img/product-back.webp', w: 1152, h: 864, alt: 'LED 방등 뒷면의 컨버터(안정기)와 결선 단자부 (시안용 예시 이미지)', note: '샘플(예시) 부자재 · 실제 정보로 교체 가능 (모델·규격 교체)', inq: '전기·부자재', specs: [['출력', '50 W'], ['입력', 'AC 220V / 60Hz'], ['크기', '130 × 40 × 22 mm (예시)'], ['출력 방식', '2핀 커넥터 (예시)'], ['호환', 'LED 방등 50W 교체용 (예시)'], ['인증 정보', 'KC 안전인증 번호 기재란 (실제 인증번호 입력)']] },
    '07': { cat: '전기·부자재', name: '결선 커넥터 3구 키트', flag: '샘플', img: 'img/install-wire.webp', w: 1152, h: 864, alt: 'LED 방등 결선 단자에 전선을 연결하는 장면 (시안용 예시 이미지)', note: '샘플(예시) 부자재 · 실제 정보로 교체 가능 (모델·규격 교체)', inq: '전기·부자재', specs: [['정격 전압', '300 V'], ['극수', '3구 (L · N · 접지)'], ['허용 전선', '0.5 ~ 2.5 ㎟ (예시)'], ['구성', '10개입 (예시)'], ['용도', 'LED 등기구 결선 · 연장'], ['인증 정보', 'KC 안전인증 번호 기재란 (실제 인증번호 입력)']] },
    '08': { cat: '전기·부자재', name: 'LED 방등 프레임·확산 커버', flag: '샘플', img: 'img/detail-frame.webp', w: 1152, h: 864, alt: 'LED 방등 알루미늄 프레임 모서리와 자 (시안용 예시 이미지)', note: '샘플(예시) 부자재 · 실제 정보로 교체 가능 (모델·규격 교체)', inq: '전기·부자재', specs: [['규격', '600 × 600 mm'], ['두께', '30 mm (예시)'], ['재질', '알루미늄 프레임 + PC 확산 커버 (예시)'], ['호환', 'LED 방등 50W 모듈 (예시)'], ['구성', '프레임 1개 · 확산 커버 1개'], ['인증 정보', 'KC 안전인증 번호 기재란 (실제 인증번호 입력)']] }
  };
  var modal = d.getElementById('specModal');
  if (modal) {
    var mImg = d.getElementById('mImg');
    var mFlag = d.getElementById('mFlag');
    var mCat = d.getElementById('mCat');
    var mName = d.getElementById('mName');
    var mNote = d.getElementById('mNote');
    var mSpec = d.getElementById('mSpec');
    var mInquire = d.getElementById('mInquire');
    var mClose = modal.querySelector('.h-modal-x');
    var modalTimer = null;
    var lastTrigger = null;
    var closeModal = function () {
      if (modal.hidden) return;
      modal.classList.remove('is-on');
      d.body.classList.remove('modal-open');
      window.clearTimeout(modalTimer);
      if (reduce) {
        modal.hidden = true;
      } else {
        modalTimer = window.setTimeout(function () { modal.hidden = true; }, 200);
      }
      if (lastTrigger && lastTrigger.focus) lastTrigger.focus();
      lastTrigger = null;
    };
    var openModal = function (pid, trigger) {
      var p = H_PRODUCTS[pid];
      if (!p) return;
      lastTrigger = trigger || null;
      window.clearTimeout(modalTimer);
      mImg.src = p.img;
      mImg.alt = p.alt;
      mImg.width = p.w;
      mImg.height = p.h;
      mFlag.textContent = p.flag;
      mFlag.className = 'h-card-flag' + (p.flag === '연출 이미지' ? ' space' : '');
      mCat.textContent = p.cat;
      mName.textContent = p.name;
      mNote.textContent = p.note;
      mSpec.innerHTML = p.specs.map(function (r) {
        return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>';
      }).join('');
      modal.setAttribute('data-pid', pid);
      modal.hidden = false;
      d.body.classList.add('modal-open');
      window.requestAnimationFrame(function () { modal.classList.add('is-on'); });
      window.setTimeout(function () { if (mClose) mClose.focus(); }, 30);
    };
    Array.prototype.slice.call(d.querySelectorAll('.h-card[data-pid]')).forEach(function (btn) {
      btn.addEventListener('click', function () { openModal(btn.getAttribute('data-pid'), btn); });
    });
    modal.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-close]')) closeModal();
    });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !modal.hidden) closeModal();
    });
    modal.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var f = Array.prototype.slice.call(modal.querySelectorAll('button, [href], input, select, textarea')).filter(function (el) {
        return !el.disabled && el.offsetParent !== null;
      });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && d.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    if (mInquire) {
      mInquire.addEventListener('click', function () {
        var p = H_PRODUCTS[modal.getAttribute('data-pid')];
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
          var tag = '문의 제품: ' + p.name;
          var rest = msg.value.replace(/^문의 제품: .*\n?/, '');
          msg.value = tag + '\n' + rest;
          msg.removeAttribute('aria-invalid');
          var eMsg = d.getElementById('errMessage');
          if (eMsg) eMsg.hidden = true;
        }
        closeModal();
        var inq = d.getElementById('inquiry');
        if (inq) inq.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        showToast('ok', '관심 제품을 문의 내용에 추가했습니다', p.name + ' — 수량과 납품 지역을 함께 적어 주세요.');
        window.setTimeout(function () { if (msg) msg.focus({ preventScroll: true }); }, reduce ? 0 : 450);
      });
    }
  }

  /* ---------- home: inquiry form (front-end validation only · no sending) ---------- */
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
        if (firstBad) firstBad.focus();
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

  /* ---------- scroll reveal ---------- */
  var reveals = Array.prototype.slice.call(d.querySelectorAll('.reveal'));
  if (reveals.length) {
    if (reduce || !('IntersectionObserver' in window)) {
      reveals.forEach(function (el) { el.classList.add('in'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      reveals.forEach(function (el) { io.observe(el); });
    }
  }
})();
