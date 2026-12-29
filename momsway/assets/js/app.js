/* mom's way — 시안 인터랙션: KR/EN 전환 · KRW/USD 전환 · 카테고리 필터 · 장바구니 드로어 · 가이드 */
(function () {
  'use strict';
  var CATS = window.MW_CATS || [];
  var PRODUCTS = window.MW_PRODUCTS || [];
  var RATE = window.MW_RATE || 1337;

  var DICT = {
    ko: {
      'notice': '디지털 상품 · 결제 후 마이페이지에서 바로 다운로드 · 실물 교재는 배송되지 않습니다',
      'nav.shop': '모든 상품', 'nav.cats': '카테고리', 'nav.guide': '운영 가이드',
      'hero.eyebrow': '유아 영어 홈스쿨 · 출력용 PDF',
      'hero.h1': '엄마는 편하게,<br><em>아이는 즐겁게.</em><span class="hero-dots" id="heroDots" aria-hidden="true"><i></i><i></i><i></i></span>',
      'hero.lead': '출력해서 바로 쓰는 유아 영어 워크시트. 알파벳부터 파닉스까지 60일 홈스쿨 과정을, 집에서 그대로 따라 합니다.',
      'hero.c1': '현직 유아 영어 강사가 직접 제작',
      'hero.c2': '출력용 PDF · 약 180쪽 · 60일 과정',
      'hero.c3': '카테고리 5개 · 한국어·English 같은 구조',
      'hero.cta1': '알파벳·파닉스 1단계 담기', 'hero.cta2': '카테고리 보기',
      'hero.title': '알파벳·기본파닉스(1단계) 프린터블',
      'hero.meta': 'PDF · 약 180쪽 · 60일 홈스쿨',
      'hero.priceNote': '결제 후 마이페이지에서 다운로드', 'hero.add': '장바구니 담기',
      'badge.pdf': '출력용 PDF', 'badge.real': '실제 판매 상품', 'badge.sample': '샘플 예시',
      'sec.cats.title': '5개 카테고리, 한국어·English 같은 이름',
      'sec.cats.sub': '카테고리를 만들고 순서를 정리했습니다. 두 언어 사이트가 같은 5개 항목을 그대로 씁니다.',
      'sec.cats.link': '전체 상품 보기',
      'sec.prod.title': '전체 상품',
      'sec.prod.sub': '실제 판매 중인 상품 1종과, 구조를 보여드리기 위한 샘플 예시 8종입니다.',
      'sec.prod.note': '샘플 상품은 카테고리·가격·통화 표시 구조를 보여드리기 위한 예시입니다. 실제 등록 상품은 ‘알파벳·기본파닉스(1단계) 프린터블’ 1종입니다.',
      'band.title': '결제 후, 마이페이지에서 바로 내려받습니다',
      'band.sub': '한국어몰과 English 몰, 같은 주문·다운로드 구조입니다.',
      'band.s1t': '장바구니 담기 → 결제', 'band.s1d': '카드 결제는 확인 즉시, 무통장 입금은 입금 확인 후 다운로드가 열립니다.',
      'band.s2t': '마이페이지 › 주문내역', 'band.s2d': '구매한 상품 옆의 다운로드 버튼을 누릅니다.',
      'band.s3t': 'PDF 내려받아 출력', 'band.s3d': '다운로드 기간·횟수는 상품별로 설정합니다 (최대 180일 · 10,000회).',
      'mock.head': '마이페이지 · 주문내역', 'mock.status': '결제 완료',
      'mock.name': '알파벳·기본파닉스(1단계) 프린터블', 'mock.sub': '2026.12.30 주문 · PDF · 약 180쪽',
      'mock.dl': 'PDF 다운로드', 'mock.tag': '화면 예시입니다',
      'lang.title': '언어를 바꿔도, 같은 몰',
      'lang.sub': '우측 상단에서 한국어 ↔ English, ₩ KRW ↔ $ USD를 바꿔 보세요. 같은 카테고리 5개, 같은 상품, 같은 옵션이 언어별로 이어집니다.',
      'lang.krNote': '통화 KRW · 원화 표시', 'lang.enNote': '통화 USD · 달러 표시',
      'lang.krProd': '알파벳·기본파닉스(1단계) 프린터블', 'lang.krMeta': 'PDF · 약 180쪽 · 60일 홈스쿨',
      'lang.enProd': 'Alphabet & Basic Phonics (Level 1) — Printable', 'lang.enMeta': 'PDF · about 180 pages · 60-day course',
      'lang.note': '언어 사이트마다 통화는 하나 — 한국어몰은 KRW, English 몰은 USD로 설정합니다.',
      'guide.teaser.title': '운영 교육 가이드 미리보기',
      'guide.teaser.p': '상품 등록, 번역, 카테고리 연결, PC·모바일 확인, 주문 확인 — 직접 운영하실 때 자주 쓰는 순서만 추렸습니다.',
      'guide.teaser.btn': '가이드 미리보기',
      'guide.list1b': '카테고리 5개 이름표 (한/영)', 'guide.list1s': '같은 순서, 같은 이름으로 두 언어 사이트에 연결',
      'guide.list2b': '새 상품 등록 7단계', 'guide.list2s': '디지털 상품 파일·다운로드 한도 설정까지',
      'guide.list3b': '한/영 노출 확인표', 'guide.list3s': '카테고리·상품명·옵션·가격·사업자정보 체크',
      'guide.list4b': '주문·PDF 다운로드 테스트', 'guide.list4s': '결제 → 마이페이지 → 다운로드까지 한 번에',
      'footer.tag': '엄마는 편하게, 아이는 즐겁게.', 'footer.h1': '쇼핑몰', 'footer.h2': '사업자정보',
      'footer.note': '현재 언어에 맞는 사업자정보만 표시됩니다 — 한국어몰·English 몰 각각 한 번씩 (예시 배치).',
      'footer.demo': '아임웹 리뉴얼 구조 시안 · 실제 판매 사이트가 아닙니다',
      'cart.title': '장바구니', 'cart.total': '합계', 'cart.checkout': '결제하기',
      'cart.note': '시안 화면입니다 — 실제 결제는 진행되지 않습니다.',
      'menu.title': '메뉴',
      'ui.add': '담기', 'ui.added': '담았어요 ✓', 'ui.all': '전체',
      'ui.count': '{n}종', 'ui.empty': '장바구니가 비어 있습니다.', 'ui.remove': '빼기',
      'ui.demoMsg': '시안 화면입니다 — 실제 결제는 진행되지 않습니다.',
      'ui.sorted': '추천순', 'ui.low': '낮은 가격순', 'ui.high': '높은 가격순', 'ui.countAll': '총 {n}개 상품',
      'shop.sub': '카테고리별로 모아 보거나, 가격순으로 정렬해 보세요.', 'shop.sort': '정렬', 'skip': '본문으로 건너뛰기'
    },
    en: {
      'notice': 'Digital download · Grab your file in My Page right after payment · No physical books are shipped',
      'nav.shop': 'All products', 'nav.cats': 'Categories', 'nav.guide': 'Operations guide',
      'hero.eyebrow': 'English home-school worksheets · Print-at-home PDF',
      'hero.h1': 'Easy for mom,<br><em>fun for little ones.</em><span class="hero-dots" id="heroDots" aria-hidden="true"><i></i><i></i><i></i></span>',
      'hero.lead': 'Print-and-go English worksheets for young learners. Follow a 60-day home-school phonics course from the alphabet, right at home.',
      'hero.c1': 'Made by a working early-years English teacher',
      'hero.c2': 'Print-at-home PDF · about 180 pages · 60-day course',
      'hero.c3': 'Five categories · same structure in Korean and English',
      'hero.cta1': 'Add Phonics Level 1', 'hero.cta2': 'Browse categories',
      'hero.title': 'Alphabet & Basic Phonics (Level 1) — Printable',
      'hero.meta': 'PDF · about 180 pages · 60-day home-school course',
      'hero.priceNote': 'Download from My Page after payment', 'hero.add': 'Add to cart',
      'badge.pdf': 'Printable PDF', 'badge.real': 'Real product', 'badge.sample': 'Sample item',
      'sec.cats.title': 'Five categories — same names in Korean and English',
      'sec.cats.sub': 'We created the categories and set their order. Both language sites use the same five.',
      'sec.cats.link': 'View all products',
      'sec.prod.title': 'All products',
      'sec.prod.sub': 'One real product on sale, plus eight sample items that show how the structure works.',
      'sec.prod.note': 'Sample items only illustrate how category, price and currency display work. The only real product registered so far is ‘Alphabet & Basic Phonics (Level 1) — Printable’.',
      'band.title': 'After checkout, download straight from My Page',
      'band.sub': 'The Korean and English stores share one order and download flow.',
      'band.s1t': 'Add to cart and pay', 'band.s1d': 'Card payments unlock the download the moment payment is confirmed; bank transfers unlock after the deposit is confirmed.',
      'band.s2t': 'My Page › Orders', 'band.s2d': 'Press the download button next to the product you bought.',
      'band.s3t': 'Download the PDF and print', 'band.s3d': 'Download period and count are set per product (up to 180 days · 10,000 downloads).',
      'mock.head': 'My Page · Orders', 'mock.status': 'Paid',
      'mock.name': 'Alphabet & Basic Phonics (Level 1) — Printable', 'mock.sub': 'Ordered 30 Dec 2026 · PDF · about 180 pages',
      'mock.dl': 'Download PDF', 'mock.tag': 'Illustrative screen',
      'lang.title': 'Switch the language, not the shop',
      'lang.sub': 'Use the switches in the header: 한국어 ↔ English and ₩ KRW ↔ $ USD. The same five categories, the same products and the same options carry over in each language.',
      'lang.krNote': 'Currency KRW · Korean won', 'lang.enNote': 'Currency USD · US dollar',
      'lang.krProd': '알파벳·기본파닉스(1단계) 프린터블', 'lang.krMeta': 'PDF · 약 180쪽 · 60일 홈스쿨',
      'lang.enProd': 'Alphabet & Basic Phonics (Level 1) — Printable', 'lang.enMeta': 'PDF · about 180 pages · 60-day course',
      'lang.note': 'One currency per language site — KRW for the Korean store, USD for the English store.',
      'guide.teaser.title': 'A peek at the operations guide',
      'guide.teaser.p': 'Adding products, translating, linking categories, checking PC and mobile, checking orders — only the steps you will use most, in order.',
      'guide.teaser.btn': 'Preview the guide',
      'guide.list1b': 'Category name sheet (KR / EN)', 'guide.list1s': 'Same order, same names, linked to both language sites',
      'guide.list2b': 'Add a new product in 7 steps', 'guide.list2s': 'Including the digital file and download limits',
      'guide.list3b': 'KR / EN visibility checklist', 'guide.list3s': 'Category, product name, options, price, store information',
      'guide.list4b': 'Order and PDF download test', 'guide.list4s': 'Payment → My Page → download, end to end',
      'footer.tag': 'print. practice. perceive', 'footer.h1': 'Shop', 'footer.h2': 'Store information',
      'footer.note': 'Only the store information for the current language is shown — once for the Korean store and once for the English store (example layout).',
      'footer.demo': 'Imweb redesign structure demo · not the live store',
      'cart.title': 'Cart', 'cart.total': 'Total', 'cart.checkout': 'Checkout',
      'cart.note': 'Demo screen — no real payment is taken.',
      'menu.title': 'Menu',
      'ui.add': 'Add', 'ui.added': 'Added ✓', 'ui.all': 'All',
      'ui.count': '{n} items', 'ui.empty': 'Your cart is empty.', 'ui.remove': 'Remove',
      'ui.demoMsg': 'This is a demo — checkout is not enabled.',
      'ui.sorted': 'Recommended', 'ui.low': 'Price: low to high', 'ui.high': 'Price: high to low', 'ui.countAll': '{n} products',
      'shop.sub': 'Browse by category, or sort by price.', 'shop.sort': 'Sort', 'skip': 'Skip to content'
    }
  };
  if (window.MW_I18N_GUIDE) {
    ['ko', 'en'].forEach(function (l) { for (var k in window.MW_I18N_GUIDE[l]) DICT[l][k] = window.MW_I18N_GUIDE[l][k]; });
  }

  var TITLES = {
    index: { ko: "mom's way | 유아 영어 홈스쿨 프린터블 워크시트", en: "mom's way | Printable English Worksheets for Young Learners" },
    shop: { ko: "모든 상품 | mom's way", en: "All products | mom's way" },
    guide: { ko: "운영 교육 가이드 | mom's way", en: "Operations guide | mom's way" }
  };

  var PAGE = /shop\.html/.test(location.pathname) ? 'shop'
    : /guide\.html/.test(location.pathname) ? 'guide' : 'index';

  var state = { lang: 'ko', ccy: 'KRW', cart: [], filter: 'all', sort: 'default' };
  try {
    var sl = localStorage.getItem('mw_lang'); if (sl === 'ko' || sl === 'en') state.lang = sl;
    var sc = localStorage.getItem('mw_ccy'); if (sc === 'KRW' || sc === 'USD') state.ccy = sc;
    var sk = localStorage.getItem('mw_cart'); if (sk) state.cart = JSON.parse(sk) || [];
    var sq = new URLSearchParams(location.search);
    if (sq.get('lang') === 'en' || sq.get('lang') === 'ko') state.lang = sq.get('lang');
    if (sq.get('ccy') === 'USD' || sq.get('ccy') === 'KRW') state.ccy = sq.get('ccy');
    else if (sq.get('lang')) state.ccy = state.lang === 'en' ? 'USD' : 'KRW';
    if (sq.get('cat')) state.filter = sq.get('cat');
  } catch (e) {}
  function save() {
    try { localStorage.setItem('mw_lang', state.lang); localStorage.setItem('mw_ccy', state.ccy); localStorage.setItem('mw_cart', JSON.stringify(state.cart)); } catch (e) {}
  }

  function t(key) { return (DICT[state.lang] && DICT[state.lang][key]) || (DICT.ko[key] || key); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function fmt(krw) {
    if (state.ccy === 'USD') return '$' + (Math.round(krw / RATE * 100) / 100).toFixed(2);
    return krw.toLocaleString('ko-KR') + '원';
  }
  function catById(id) { for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i]; return null; }
  function prodById(id) { for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return PRODUCTS[i]; return null; }
  function catName(c) { return c ? (state.lang === 'ko' ? c.kr : c.en) : ''; }
  function prodName(p) { return state.lang === 'ko' ? p.kr : p.en; }
  function prodMeta(p) { return state.lang === 'ko' ? p.krMeta : p.enMeta; }
  function prodNote(p) { return state.lang === 'ko' ? p.krNote : p.enNote; }

  /* ── SVG 워크시트 썸네일 ── */
  var SANS = "'Baloo 2',Jua,sans-serif";
  function sheet(inner, tint, rot, dx) {
    return '<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-hidden="true">' +
      '<rect width="400" height="300" fill="' + tint + '"/>' +
      '<g transform="translate(' + (dx || 0) + ' 0) rotate(' + (rot || 0) + ' 200 150)">' +
      '<rect x="122" y="28" width="156" height="244" rx="10" fill="#fff" stroke="#E4D1B5" stroke-width="2"/>' +
      inner + '</g></svg>';
  }
  function thumb(p) {
    var c = catById(p.cat) || { tint: '#FFF3D6' };
    var tint = c.tint;
    var ghost = '#D9DEF0';
    if (p.kind === 'trace') {
      var rows = [150, 196, 242];
      var inner = '<text x="200" y="112" text-anchor="middle" font-family="' + SANS + '" font-size="56" font-weight="700" fill="#14205A">Aa</text>';
      rows.forEach(function (y) {
        inner += '<line x1="138" y1="' + (y - 30) + '" x2="262" y2="' + (y - 30) + '" stroke="#F0C7D2" stroke-width="1.6" stroke-dasharray="5 5"/>' +
          '<line x1="138" y1="' + (y - 6) + '" x2="262" y2="' + (y - 6) + '" stroke="#DCE8F7" stroke-width="1.4"/>' +
          '<line x1="138" y1="' + y + '" x2="262" y2="' + y + '" stroke="#CBD5EA" stroke-width="1.6"/>' +
          '<text x="200" y="' + (y - 4) + '" text-anchor="middle" font-family="' + SANS + '" font-size="30" fill="' + ghost + '">Aa  Aa  Aa</text>';
      });
      return sheet(inner, tint, -2.5);
    }
    if (p.kind === 'cards') {
      var words = ['the', 'and', 'you', 'for'];
      var inner2 = '';
      words.forEach(function (w, i) {
        var x = 140 + (i % 2) * 64, y = 62 + Math.floor(i / 2) * 92;
        inner2 += '<rect x="' + x + '" y="' + y + '" width="56" height="76" rx="8" fill="#FFF7EA" stroke="#E4D1B5" stroke-width="1.6"/>' +
          '<text x="' + (x + 28) + '" y="' + (y + 46) + '" text-anchor="middle" font-family="' + SANS + '" font-size="21" font-weight="700" fill="#14205A">' + w + '</text>' +
          '<circle cx="' + (x + 28) + '" cy="' + (y + 64) + '" r="3.5" fill="' + (i === 1 ? '#FFD23F' : i === 2 ? '#22C3F3' : '#E8275F') + '"/>';
      });
      return sheet(inner2, tint, 2);
    }
    if (p.kind === 'sentence') {
      var tiles = ['I', 'can', 'see', 'the', 'cat'];
      var inner3 = '<text x="200" y="78" text-anchor="middle" font-family="' + SANS + '" font-size="22" font-weight="700" fill="#14205A">Make a sentence</text>';
      var x0 = 140;
      tiles.forEach(function (w, i) {
        var wd = 22 + w.length * 9;
        inner3 += '<rect x="' + x0 + '" y="100" width="' + wd + '" height="34" rx="7" fill="#FFF3D6" stroke="#E4D1B5" stroke-width="1.4"/>' +
          '<text x="' + (x0 + wd / 2) + '" y="124" text-anchor="middle" font-family="' + SANS + '" font-size="20" font-weight="700" fill="#14205A">' + w + '</text>';
        x0 += wd + 6;
      });
      inner3 += '<line x1="140" y1="176" x2="260" y2="176" stroke="#CBD5EA" stroke-width="1.6"/>' +
        '<line x1="140" y1="214" x2="260" y2="214" stroke="#CBD5EA" stroke-width="1.6"/>' +
        '<line x1="140" y1="252" x2="260" y2="252" stroke="#CBD5EA" stroke-width="1.6"/>' +
        '<text x="142" y="170" font-family="' + SANS + '" font-size="20" fill="' + ghost + '">I can see the cat.</text>';
      return sheet(inner3, tint, -1.5);
    }
    if (p.kind === 'vocab') {
      var v = [['cat', '#E8275F'], ['dog', '#FFD23F'], ['sun', '#22C3F3']];
      var inner4 = '';
      v.forEach(function (r, i) {
        var y = 58 + i * 68;
        inner4 += '<rect x="140" y="' + y + '" width="120" height="54" rx="9" fill="#FFF7EA" stroke="#E4D1B5" stroke-width="1.5"/>' +
          '<circle cx="160" cy="' + (y + 27) + '" r="10" fill="' + r[1] + '" opacity=".85"/>' +
          '<text x="182" y="' + (y + 36) + '" font-family="' + SANS + '" font-size="24" font-weight="700" fill="#14205A">' + r[0] + '</text>';
      });
      return sheet(inner4, tint, 2.5);
    }
    if (p.kind === 'words') {
      var v2 = ['red', 'blue', 'cat', 'dog', 'sun', 'hat'];
      var inner5 = '';
      v2.forEach(function (w, i) {
        var x = 140 + (i % 2) * 64, y = 58 + Math.floor(i / 2) * 66;
        inner5 += '<rect x="' + x + '" y="' + y + '" width="56" height="52" rx="8" fill="' + (i % 3 === 0 ? '#FFE9EF' : i % 3 === 1 ? '#FFF3D6' : '#E3F7FD') + '" stroke="#E4D1B5" stroke-width="1.4"/>' +
          '<text x="' + (x + 28) + '" y="' + (y + 33) + '" text-anchor="middle" font-family="' + SANS + '" font-size="18" font-weight="700" fill="#14205A">' + w + '</text>';
      });
      return sheet(inner5, tint, -2);
    }
    if (p.kind === 'color') {
      var inner6 = '<text x="196" y="186" text-anchor="middle" font-family="' + SANS + '" font-size="150" font-weight="700" fill="none" stroke="#E8275F" stroke-width="4" stroke-linejoin="round">C</text>' +
        '<circle cx="170" cy="212" r="7" fill="#FFD23F"/><circle cx="206" cy="226" r="7" fill="#22C3F3"/>';
      return sheet(inner6, tint, 2);
    }
    if (p.kind === 'maze') {
      var inner7 = '<path d="M142 70 H236 V118 H166 V164 H252 V212 H150 V254" fill="none" stroke="#F0C7D2" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M142 70 H236 V118 H166 V164 H252 V212 H150 V254" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 8"/>' +
        '<circle cx="216" cy="118" r="20" fill="#E3F7FD" stroke="#22C3F3" stroke-width="2.5"/>' +
        '<text x="216" y="125" text-anchor="middle" font-family="' + SANS + '" font-size="20" font-weight="700" fill="#14205A">a</text>';
      return sheet(inner7, tint, -1.5);
    }
    if (p.kind === 'bundle') {
      var inner8 = '';
      [0, 1, 2].forEach(function (i) {
        inner8 += '<g transform="translate(' + (i * 14) + ' ' + (i * 10) + ') rotate(' + (i * 3) + ' 200 150)">' +
          '<rect x="132" y="44" width="150" height="212" rx="10" fill="#fff" stroke="#E4D1B5" stroke-width="2"/>' +
          '<text x="207" y="112" text-anchor="middle" font-family="' + SANS + '" font-size="46" font-weight="700" fill="' + (i === 0 ? '#14205A' : i === 1 ? '#E8275F' : '#22C3F3') + '">' + (i === 0 ? '1' : i === 1 ? '2' : '★') + '</text>' +
          '<line x1="152" y1="140" x2="262" y2="140" stroke="#E4D1B5" stroke-width="2"/><line x1="152" y1="160" x2="246" y2="160" stroke="#E4D1B5" stroke-width="2"/>' +
          '</g>';
      });
      return '<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-hidden="true"><rect width="400" height="300" fill="' + tint + '"/>' + inner8 + '</svg>';
    }
    return sheet('', tint, 0);
  }

  /* ── 정적 문구 적용 ── */
  function applyStatic() {
    document.documentElement.lang = state.lang;
    document.title = TITLES[PAGE][state.lang];
    var es = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < es.length; i++) { es[i].textContent = t(es[i].getAttribute('data-i18n')); }
    var hs = document.querySelectorAll('[data-i18n-html]');
    for (var j = 0; j < hs.length; j++) { hs[j].innerHTML = t(hs[j].getAttribute('data-i18n-html')); }
    var blocks = document.querySelectorAll('[data-lang-block]');
    for (var k = 0; k < blocks.length; k++) { blocks[k].hidden = blocks[k].getAttribute('data-lang-block') !== state.lang; }
    document.querySelectorAll('[data-set-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-set-lang') === state.lang)); });
    document.querySelectorAll('[data-set-ccy]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-set-ccy') === state.ccy)); });
    document.querySelectorAll('[data-price]').forEach(function (el) { el.textContent = fmt(Number(el.getAttribute('data-price'))); });
    document.querySelectorAll('[data-catlist]').forEach(function (el) {
      var which = el.getAttribute('data-catlist');
      el.innerHTML = CATS.map(function (c) { return '<span>' + esc(which === 'ko' ? c.kr : c.en) + '</span>'; }).join('');
    });
  }

  /* ── 카테고리 카드 ── */
  function countIn(catId) { return PRODUCTS.filter(function (p) { return p.cat === catId; }).length; }
  function renderCats() {
    var host = document.getElementById('catGrid');
    if (!host) return;
    host.innerHTML = CATS.map(function (c) {
      var name = state.lang === 'ko' ? c.kr : c.en;
      var other = state.lang === 'ko' ? c.en : c.kr;
      var desc = state.lang === 'ko' ? c.krDesc : c.enDesc;
      return '<a class="cat-card" href="shop.html?cat=' + c.id + '" style="--tint:' + c.tint + ';--dot:' + c.dot + '">' +
        '<div class="cat-top"><span class="cat-glyph' + (state.lang === 'ko' ? '' : '') + '">' + esc(c.glyph) + '</span><span class="cat-dot" aria-hidden="true"></span></div>' +
        '<div class="cat-body"><span class="cat-name">' + esc(name) + '</span><span class="cat-en">' + esc(other) + '</span>' +
        '<span class="cat-desc">' + esc(desc) + '</span>' +
        '<span class="cat-foot"><span>' + t('ui.count').replace('{n}', countIn(c.id)) + '</span><span class="cat-arrow" aria-hidden="true">→</span></span></div></a>';
    }).join('');
  }

  /* ── 필터 칩 ── */
  function renderChips() {
    var host = document.getElementById('chips');
    if (!host) return;
    var html = '<button type="button" class="chip" data-filter="all" aria-pressed="' + (state.filter === 'all') + '">' + esc(t('ui.all')) + ' <span class="n">' + PRODUCTS.length + '</span></button>';
    CATS.forEach(function (c) {
      html += '<button type="button" class="chip" data-filter="' + c.id + '" aria-pressed="' + (state.filter === c.id) + '">' + esc(catName(c)) + ' <span class="n">' + countIn(c.id) + '</span></button>';
    });
    host.innerHTML = html;
  }

  /* ── 상품 그리드 ── */
  function visibleProducts() {
    var list = PRODUCTS.filter(function (p) { return state.filter === 'all' || p.cat === state.filter; });
    if (state.sort === 'low') list = list.slice().sort(function (a, b) { return a.krw - b.krw; });
    if (state.sort === 'high') list = list.slice().sort(function (a, b) { return b.krw - a.krw; });
    return list;
  }
  function cardHTML(p) {
    var c = catById(p.cat);
    var media = p.kind === 'real'
      ? '<img src="' + p.img + '" alt="' + esc(prodName(p)) + '" width="900" height="900" loading="lazy">'
      : thumb(p);
    var badges = '<span class="badge badge-pink">' + esc(t('badge.pdf')) + '</span>' +
      (p.real ? '<span class="badge badge-paper">' + esc(t('badge.real')) + '</span>' : '<span class="badge badge-paper">' + esc(t('badge.sample')) + '</span>');
    return '<article class="p-card' + (p.real ? ' is-real' : '') + '">' +
      '<div class="p-media">' + media + '<div class="badges">' + badges + '</div></div>' +
      '<div class="p-body"><span class="p-cat">' + esc(catName(c)) + '</span>' +
      '<h3 class="p-name">' + esc(prodName(p)) + '</h3>' +
      '<p class="p-meta">' + esc(prodMeta(p)) + '</p>' +
      '<p class="p-note">' + esc(prodNote(p)) + '</p>' +
      '<div class="p-foot"><span class="p-price">' + fmt(p.krw) + '</span>' +
      '<button type="button" class="add" data-add="' + p.id + '">' + esc(t('ui.add')) + '</button></div></div></article>';
  }
  function renderProducts() {
    var host = document.getElementById('productGrid');
    if (!host) return;
    var list = visibleProducts();
    host.innerHTML = list.length ? list.map(cardHTML).join('') : '<p class="empty">' + esc(t('ui.empty')) + '</p>';
    var cnt = document.getElementById('resultCount');
    if (cnt) cnt.textContent = t('ui.countAll').replace('{n}', list.length);
    document.querySelectorAll('[data-filter]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-filter') === state.filter)); });
    document.querySelectorAll('[data-catlink]').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-catlink') === state.filter); a.setAttribute('aria-current', a.getAttribute('data-catlink') === state.filter ? 'true' : 'false'); });
  }

  /* ── 장바구니 ── */
  function cartCount() { return state.cart.reduce(function (s, it) { return s + it.qty; }, 0); }
  function cartTotal() { return state.cart.reduce(function (s, it) { var p = prodById(it.id); return s + (p ? p.krw : 0) * it.qty; }, 0); }
  function updateCartUI() {
    document.querySelectorAll('[data-cart-count]').forEach(function (el) { el.textContent = cartCount(); });
    var list = document.getElementById('cartList');
    if (list) {
      if (!state.cart.length) list.innerHTML = '<li class="cart-empty">' + esc(t('ui.empty')) + '</li>';
      else list.innerHTML = state.cart.map(function (it) {
        var p = prodById(it.id); if (!p) return '';
        return '<li class="cart-item"><span class="ci-thumb" aria-hidden="true">Aa</span><div><p class="ci-name">' + esc(prodName(p)) + (it.qty > 1 ? ' × ' + it.qty : '') + '</p><p class="ci-meta">' + esc(prodMeta(p)) + '</p><button type="button" class="ci-rm" data-rm="' + p.id + '">' + esc(t('ui.remove')) + '</button></div><span class="ci-price">' + fmt(p.krw * it.qty) + '</span></li>';
      }).join('');
    }
    var tot = document.getElementById('cartTotal'); if (tot) tot.textContent = fmt(cartTotal());
  }
  function addToCart(id, btn) {
    var found = state.cart.filter(function (it) { return it.id === id; })[0];
    if (found) found.qty += 1; else state.cart.push({ id: id, qty: 1 });
    save(); updateCartUI();
    if (btn) {
      var old = btn.innerHTML, added = btn.classList.contains('btn');
      btn.classList.add('is-added');
      btn.textContent = t('ui.added');
      setTimeout(function () { btn.classList.remove('is-added'); if (added) btn.innerHTML = old; else btn.textContent = t('ui.add'); }, 1300);
    }
  }

  /* ── 드로어 ── */
  var overlay = document.getElementById('overlay');
  function openDrawer(el) {
    if (!el) return;
    closeAllDrawers();
    el.classList.add('open'); el.setAttribute('aria-hidden', 'false');
    if (overlay) overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeAllDrawers() {
    document.querySelectorAll('.drawer').forEach(function (d) { d.classList.remove('open'); d.setAttribute('aria-hidden', 'true'); });
    if (overlay) overlay.classList.remove('open');
    document.body.style.overflow = '';
    var mo = document.getElementById('menuOpen'); if (mo) mo.setAttribute('aria-expanded', 'false');
  }

  /* ── 이벤트 ── */
  document.addEventListener('click', function (e) {
    var langBtn = e.target.closest('[data-set-lang]');
    if (langBtn) {
      state.lang = langBtn.getAttribute('data-set-lang');
      state.ccy = state.lang === 'en' ? 'USD' : 'KRW';
      save(); applyStatic(); renderCats(); renderChips(); renderProducts(); updateCartUI(); initHeroDots();
      var cm = document.getElementById('cartMsg'); if (cm) cm.textContent = '';
      return;
    }
    var ccyBtn = e.target.closest('[data-set-ccy]');
    if (ccyBtn) { state.ccy = ccyBtn.getAttribute('data-set-ccy'); save(); applyStatic(); renderProducts(); updateCartUI(); return; }
    var addBtn = e.target.closest('[data-add]');
    if (addBtn) { addToCart(addBtn.getAttribute('data-add'), addBtn); return; }
    var rmBtn = e.target.closest('[data-rm]');
    if (rmBtn) { state.cart = state.cart.filter(function (it) { return it.id !== rmBtn.getAttribute('data-rm'); }); save(); updateCartUI(); return; }
    var chip = e.target.closest('[data-filter]');
    if (chip) { state.filter = chip.getAttribute('data-filter'); renderChips(); renderProducts(); return; }
    if (e.target.closest('#cartOpen')) { openDrawer(document.getElementById('cartDrawer')); return; }
    if (e.target.closest('#cartClose')) { closeAllDrawers(); return; }
    if (e.target.closest('#menuOpen')) { openDrawer(document.getElementById('menuDrawer')); var mo = document.getElementById('menuOpen'); if (mo) mo.setAttribute('aria-expanded', 'true'); return; }
    if (e.target.closest('#menuClose')) { closeAllDrawers(); return; }
    if (e.target === overlay) { closeAllDrawers(); return; }
    if (e.target.closest('#checkoutBtn')) { var cm2 = document.getElementById('cartMsg'); if (cm2) cm2.textContent = t('ui.demoMsg'); return; }
    if (e.target.closest('.drawer a')) { closeAllDrawers(); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAllDrawers(); });

  var sortSel = document.getElementById('sortSel');
  if (sortSel) sortSel.addEventListener('change', function () { state.sort = sortSel.value; renderProducts(); });

  /* ── 히어로 3색 닷츠 (로고 구름 속 점 색: 핑크·옐로·스카이) ──
     로드 시 히어로 가운데에서 모여들어 제목 끝에 앉고, 잔잔히 떠다니며 포인터에 살짝 밀린다. */
  var HD = { raf: 0, hero: null, cluster: null, dots: [], st: [], anchors: [], S: null, t: 0, launched: false, launchAt: 0, mx: null, my: null, bound: false };

  function hdMeasure() {
    var hero = HD.hero, cluster = HD.cluster, S = HD.S;
    if (!hero || !cluster || !S) return;
    var hr = hero.getBoundingClientRect();
    var prev = cluster.style.transform;
    cluster.style.transform = 'none';
    var cr = cluster.getBoundingClientRect();
    cluster.style.transform = prev;
    var cx = hr.width * 0.5, cy = hr.height * 0.46;
    var ccx = cr.left - hr.left + cr.width / 2, ccy = cr.top - hr.top + cr.height / 2;
    HD.anchors = HD.dots.map(function (el) {
      var r = el.getBoundingClientRect();
      return { x: r.left - hr.left + r.width / 2, y: r.top - hr.top + r.height / 2 };
    });
    if (!HD.launched) { S.dx = cx - ccx; S.dy = cy - ccy; S.sc = 2.0; S.vx = S.vy = S.vsc = 0; }
    cluster.classList.add('on');
  }

  function hdFrame() {
    var S = HD.S, dots = HD.dots, st = HD.st;
    if (!S || !dots.length) return;
    var now = performance.now();
    if (!HD.launched && now >= HD.launchAt) HD.launched = true;
    if (HD.launched) {
      S.vx = (S.vx + (0 - S.dx) * 0.07) * 0.78; S.dx += S.vx;
      S.vy = (S.vy + (0 - S.dy) * 0.07) * 0.78; S.dy += S.vy;
      S.vsc = (S.vsc + (1 - S.sc) * 0.075) * 0.78; S.sc += S.vsc;
      if (Math.abs(S.dx) < 0.02 && Math.abs(S.dy) < 0.02 && Math.abs(S.vx) < 0.03 && Math.abs(S.vy) < 0.03 && Math.abs(S.sc - 1) < 0.002) { S.dx = 0; S.dy = 0; S.sc = 1; S.vx = S.vy = S.vsc = 0; }
    }
    HD.cluster.style.transform = 'translate3d(' + S.dx.toFixed(2) + 'px,' + S.dy.toFixed(2) + 'px,0) scale(' + S.sc.toFixed(3) + ')';
    HD.t += 16;
    for (var i = 0; i < dots.length; i++) {
      var a = HD.anchors[i] || { x: 0, y: 0 };
      var tx = Math.sin(HD.t * 0.0011 + i * 1.9) * 2.2, ty = Math.cos(HD.t * 0.0009 + i * 2.3) * 2.2;
      if (HD.mx !== null) {
        var vx = a.x - HD.mx, vy = a.y - HD.my, d = Math.sqrt(vx * vx + vy * vy) || 1;
        if (d < 300) { var f = (1 - d / 300) * 16; tx += vx / d * f; ty += vy / d * f; }
      }
      var s = st[i];
      s.vx = (s.vx + (tx - s.x) * 0.14) * 0.78; s.x += s.vx;
      s.vy = (s.vy + (ty - s.y) * 0.14) * 0.78; s.y += s.vy;
      dots[i].style.transform = 'translate3d(' + s.x.toFixed(2) + 'px,' + s.y.toFixed(2) + 'px,0)';
    }
    HD.raf = requestAnimationFrame(hdFrame);
  }

  function initHeroDots() {
    if (HD.raf) { cancelAnimationFrame(HD.raf); HD.raf = 0; }
    HD.hero = document.querySelector('.hero');
    HD.cluster = document.getElementById('heroDots');
    HD.mx = null; HD.my = null;
    if (!HD.hero || !HD.cluster) return;
    HD.dots = Array.prototype.slice.call(HD.cluster.querySelectorAll('i'));
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { HD.cluster.classList.add('on'); return; }
    HD.st = HD.dots.map(function () { return { x: 0, y: 0, vx: 0, vy: 0 }; });
    HD.S = { dx: 0, dy: 0, sc: 1, vx: 0, vy: 0, vsc: 0 };
    HD.t = 0; HD.launched = false; HD.launchAt = performance.now() + 650;
    if (!HD.bound) {
      HD.bound = true;
      document.addEventListener('pointermove', function (e) {
        if (!HD.hero) return;
        var r = HD.hero.getBoundingClientRect();
        if (e.clientY < r.top - 100 || e.clientY > r.bottom + 60) { HD.mx = null; HD.my = null; return; }
        HD.mx = e.clientX - r.left; HD.my = e.clientY - r.top;
      }, { passive: true });
      document.addEventListener('touchmove', function (e) {
        if (!HD.hero || !e.touches || !e.touches.length) return;
        var r = HD.hero.getBoundingClientRect();
        HD.mx = e.touches[0].clientX - r.left; HD.my = e.touches[0].clientY - r.top;
      }, { passive: true });
      document.addEventListener('touchend', function () { HD.mx = null; HD.my = null; }, { passive: true });
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) { if (HD.raf) { cancelAnimationFrame(HD.raf); HD.raf = 0; } }
        else if (!HD.raf && HD.dots.length && HD.S) { HD.raf = requestAnimationFrame(hdFrame); }
      });
      window.addEventListener('resize', function () { if (HD.S && !HD.launched) hdMeasure(); });
    }
    hdMeasure();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!HD.launched) hdMeasure(); });
    HD.raf = requestAnimationFrame(hdFrame);
  }

  /* ── 스크롤 등장 ── */
  function initReveal() {
    var els = document.querySelectorAll('[data-reveal]');
    if (!('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ── 부팅 ── */
  if (state.lang === 'en' && !/lang=/.test(location.search)) { /* 저장된 언어 유지 */ }
  applyStatic(); renderCats(); renderChips(); renderProducts(); updateCartUI(); initHeroDots(); initReveal();
})();
