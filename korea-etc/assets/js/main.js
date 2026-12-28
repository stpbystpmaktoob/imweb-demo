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
