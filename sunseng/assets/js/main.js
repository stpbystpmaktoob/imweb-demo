/* 線生 SUNSENG — site runtime (demo) */
(function () {
  "use strict";

  var PRODUCTS = window.SUNSENG_PRODUCTS || [];
  var TIERS = window.SUNSENG_TIERS || {};
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var CART_KEY = "sunseng_cart_v1";

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function won(n) { return Number(n).toLocaleString("ko-KR") + "원"; }
  function byId(id) { for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return PRODUCTS[i]; return null; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]; }); }

  /* ---------- toast ---------- */
  var toastEl, toastTimer;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "toast"; toastEl.setAttribute("role", "status"); document.body.appendChild(toastEl); }
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-on"); }, 2600);
  }

  /* ---------- cart storage ---------- */
  function readCart() { try { var v = JSON.parse(localStorage.getItem(CART_KEY) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function writeCart(list) { try { localStorage.setItem(CART_KEY, JSON.stringify(list)); } catch (e) {} updateBadge(); }
  function updateBadge() {
    var n = readCart().length;
    $$("#cartN").forEach(function (el) { el.textContent = String(n); el.setAttribute("data-n", String(n)); });
  }

  /* ---------- header scroll state (transparent over hero → sand) ---------- */
  function initHdr() {
    var hdr = $("#hdr");
    if (!hdr || !document.body.classList.contains("is-home")) return;
    function upd() { hdr.classList.toggle("is-scrolled", window.scrollY > 24); }
    window.addEventListener("scroll", upd, { passive: true });
    upd();
  }

  /* ---------- overlays (drawer / modal) ---------- */
  var drawerRoot, modalRoot;
  function ensureOverlays() {
    if (!drawerRoot) {
      drawerRoot = document.createElement("div");
      drawerRoot.className = "drawer-root";
      drawerRoot.id = "drawerRoot";
      drawerRoot.innerHTML = '<div class="drawer-bg" data-close></div><aside class="drawer" role="dialog" aria-modal="true" aria-label="상품 정보"><div class="drawer-head"><h2 id="drawerTitle">프레임 정보</h2><button class="drawer-x" type="button" data-close aria-label="닫기">×</button></div><div class="drawer-body" id="drawerBody"></div><div class="drawer-foot" id="drawerFoot"></div></aside>';
      document.body.appendChild(drawerRoot);
      drawerRoot.addEventListener("click", function (e) { if (e.target.closest("[data-close]")) closeDrawer(); });
    }
    if (!modalRoot) {
      modalRoot = document.createElement("div");
      modalRoot.className = "modal-root";
      modalRoot.id = "kakaoModal";
      modalRoot.innerHTML =
        '<div class="modal-bg" data-close></div>' +
        '<div class="modal-panel" role="dialog" aria-modal="true" aria-labelledby="kakaoTitle">' +
          '<button class="drawer-x mx" type="button" data-close aria-label="닫기">×</button>' +
          '<div class="modal-ico"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4C6.9 4 3 7.2 3 11.1c0 2.4 1.5 4.6 3.8 5.9l-.8 3.1 3.4-1.9c.8.2 1.7.3 2.6.3 5.1 0 9-3.2 9-7.4S17.1 4 12 4Z" stroke="#2C2B29" stroke-width="1.6" stroke-linejoin="round"/></svg></div>' +
          '<h3 id="kakaoTitle">카카오톡 1:1 상담</h3>' +
          '<p>얼굴 사진 한 장과 궁금한 프레임 이름을 보내주시면, 안경선생님이 1:1로 답해드립니다.</p>' +
          '<ul><li><b>상담 예시</b><span>“라운드 프레임은 처음인데, 얼굴형에 맞을까요?”</span></li><li><b>진행</b><span>추천 후보 2~3종 → 매장 피팅 예약 → 방문 조정</span></li></ul>' +
          '<div class="modal-actions"><button class="btn btn-dark btn-block" type="button" id="kakaoGo">카카오톡 채널 열기</button><a class="btn btn-line btn-block" href="fitting.html#book">피팅 예약 안내 보기</a></div>' +
          '<p class="modal-note">시안 단계에서는 실제 카카오톡 채널로 연결되지 않습니다. 오픈 시 채널 ‘線生 SUNSENG’ 1:1 상담으로 연결됩니다.</p>' +
        '</div>';
      document.body.appendChild(modalRoot);
      modalRoot.addEventListener("click", function (e) {
        if (e.target.closest("[data-close]")) closeModal();
        if (e.target.closest("#kakaoGo")) toast("시안에서는 실제 카카오톡 채널로 연결되지 않습니다 — 오픈 시 연결됩니다.");
      });
    }
  }
  function openModal() { ensureOverlays(); modalRoot.classList.add("is-open"); document.body.classList.add("no-scroll"); }
  function closeModal() { if (modalRoot) modalRoot.classList.remove("is-open"); syncScrollLock(); }
  function closeDrawer() { if (drawerRoot) drawerRoot.classList.remove("is-open"); syncScrollLock(); }
  function syncScrollLock() {
    var anyOpen = (drawerRoot && drawerRoot.classList.contains("is-open")) || (modalRoot && modalRoot.classList.contains("is-open")) || (mnav && mnav.classList.contains("is-open"));
    document.body.classList.toggle("no-scroll", !!anyOpen);
  }

  /* ---------- mobile nav ---------- */
  var mnav;
  function initNav() {
    mnav = $("#mnav");
    if (!mnav) return;
    var open = $("#mnavOpen"), close = $("#mnavClose");
    function setOpen(v) { mnav.classList.toggle("is-open", v); syncScrollLock(); if (open) open.setAttribute("aria-expanded", v ? "true" : "false"); }
    if (open) open.addEventListener("click", function () { setOpen(true); });
    if (close) close.addEventListener("click", function () { setOpen(false); });
    $$("a", mnav).forEach(function (a) { a.addEventListener("click", function () { setOpen(false); }); });
  }

  /* ---------- reveal ---------- */
  var revObs;
  function observeReveals() {
    var els = $$("[data-rev]:not(.in)");
    if (!els.length) return;
    if (REDUCED || !("IntersectionObserver" in window)) { els.forEach(function (el) { el.classList.add("in"); }); return; }
    if (!revObs) {
      revObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); revObs.unobserve(en.target); } });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    }
    els.forEach(function (el) { revObs.observe(el); });
  }

  /* ---------- hero slider ---------- */
  function initHero() {
    var hero = $("#hero");
    if (!hero) return;
    var slides = $$(".hero-media img", hero);
    var dots = $$(".hero-dots button", hero);
    var cap = $("#heroCap");
    var capNo = $("#heroCapNo"), capTxt = $("#heroCapTxt"), capPr = $("#heroCapPr");
    if (slides.length < 2) return;
    var idx = 0, timer = null, STEP = 7000;
    function show(i) {
      idx = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle("is-on", k === idx); });
      dots.forEach(function (d, k) {
        d.classList.toggle("is-on", k === idx);
        d.setAttribute("aria-current", k === idx ? "true" : "false");
        if (k === idx) { d.style.animation = "none"; void d.offsetWidth; d.style.animation = ""; }
      });
      var nowEl = $("#heroNow");
      if (nowEl) nowEl.textContent = (idx + 1 < 10 ? "0" : "") + (idx + 1);
      var d = dots[idx];
      if (d) {
        if (cap) { cap.href = d.getAttribute("data-href") || "shop.html"; }
        if (capNo) capNo.textContent = d.getAttribute("data-no") || "";
        if (capTxt) capTxt.textContent = d.getAttribute("data-cap") || "";
        if (capPr) capPr.textContent = d.getAttribute("data-pr") || "";
      }
    }
    function start() { clearInterval(timer); if (!REDUCED) timer = setInterval(function () { show(idx + 1); }, STEP); }
    dots.forEach(function (d, k) { d.addEventListener("click", function () { show(k); start(); }); });
    hero.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { show(idx + 1); start(); }
      if (e.key === "ArrowLeft") { show(idx - 1); start(); }
    });
    show(0); start();
  }

  /* ---------- product card ---------- */
  function cardHTML(p, i) {
    var t = TIERS[p.tier] || {};
    var sws = p.colors.map(function (c, k) {
      return '<button class="sw' + (k === 0 ? " is-on" : "") + '" type="button" style="--c:' + c.hex + '" data-c="' + k + '" aria-label="' + esc(c.name) + '로 보기" aria-pressed="' + (k === 0 ? "true" : "false") + '"></button>';
    }).join("");
    var flag = p.tier === "artisan" ? '<span class="card-flag">수제</span>' : (p.tier === "sunglasses" ? '<span class="card-flag">UV400</span>' : "");
    return '<article class="card" data-id="' + p.id + '" data-tier="' + p.tier + '" data-rev style="--d:' + (i % 4) * 70 + 'ms">' +
      '<button class="card-media" type="button" data-open="' + p.id + '" aria-label="' + esc(p.name) + ' 상세 보기">' + flag +
        '<img class="a" src="' + p.colors[0].img + '" alt="' + esc(p.name) + ' ' + esc(p.colors[0].name) + '" width="800" height="800" loading="lazy">' +
        '<img class="b" src="' + p.colors[1].img + '" alt="' + esc(p.name) + ' ' + esc(p.colors[1].name) + '" width="800" height="800" loading="lazy">' +
      '</button>' +
      '<div class="card-info">' +
        '<div class="card-top"><span class="card-tier">' + t.en + '</span><span class="card-code">' + p.code + '</span></div>' +
        '<button class="card-name" type="button" data-open="' + p.id + '">' + esc(p.name) + '</button>' +
        '<p class="card-sub"><span>' + esc(p.colors[0].name) + ' · ' + esc(p.colors[1].name) + '</span><span class="card-size">' + p.size + '</span></p>' +
        '<div class="card-foot"><span class="card-price">' + Number(p.price).toLocaleString("ko-KR") + '<small>원</small></span><div class="sws" role="group" aria-label="컬러 전환">' + sws + '</div></div>' +
      '</div></article>';
  }

  function bindCardEvents(root) {
    root.addEventListener("click", function (e) {
      var sw = e.target.closest(".sw");
      if (sw) {
        e.preventDefault(); e.stopPropagation();
        var card = sw.closest(".card"), c = sw.getAttribute("data-c");
        var media = $(".card-media", card);
        if (media) media.classList.toggle("is-alt", c === "1");
        $$(".sw", card).forEach(function (b) { var on = b === sw; b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
        return;
      }
      var openBtn = e.target.closest("[data-open]");
      if (openBtn) { openQuick(openBtn.getAttribute("data-open")); }
    });
  }

  /* ---------- quick view ---------- */
  var cartMode = false;
  function openQuick(id, colorIdx) {
    var p = byId(id); if (!p) return;
    ensureOverlays(); cartMode = false;
    var cur = colorIdx || 0;
    var t = TIERS[p.tier] || {};
    var colorBtns = p.colors.map(function (c, k) { return '<button class="dv-color' + (k === cur ? " is-on" : "") + '" type="button" data-dvcolor="' + k + '" aria-pressed="' + (k === cur ? "true" : "false") + '"><i style="--c:' + c.hex + '"></i>' + esc(c.name) + '</button>'; }).join("");
    var feats = p.feats.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("");
    $("#drawerTitle").textContent = "프레임 정보";
    $("#drawerBody").innerHTML =
      '<div class="dv-media" id="dvMedia" data-c="' + cur + '"><img src="' + p.colors[0].img + '" alt="' + esc(p.name) + ' ' + esc(p.colors[0].name) + '" width="800" height="800"><img src="' + p.colors[1].img + '" alt="' + esc(p.name) + ' ' + esc(p.colors[1].name) + '" width="800" height="800"></div>' +
      '<div class="dv-tier"><span class="en">' + t.en + '</span><span>' + p.code + ' · ' + t.ko + ' 라인</span></div>' +
      '<h3 class="dv-name">' + esc(p.name) + '</h3>' +
      '<div class="dv-price">' + Number(p.price).toLocaleString("ko-KR") + '<small>원</small> <span style="font-size:13.5px;color:var(--muted);font-weight:500;margin-left:6px">VAT 포함 · 매장 피팅 포함</span></div>' +
      '<p class="dv-desc">' + esc(p.desc) + '</p>' +
      '<div class="dv-sec"><h4>컬러</h4><div class="dv-colors">' + colorBtns + '</div></div>' +
      '<div class="dv-sec"><h4>사이즈</h4><dl class="dv-spec">' +
        '<div><dt>안구 폭</dt><dd>' + p.eye + 'mm</dd></div><div><dt>브릿지</dt><dd>' + p.bridge + 'mm</dd></div><div><dt>다리 길이</dt><dd>' + p.temple + 'mm</dd></div>' +
        '<div><dt>렌즈 세로</dt><dd>' + p.lensH + 'mm</dd></div><div><dt>무게</dt><dd>' + p.weight + '</dd></div><div><dt>모델</dt><dd>' + p.code + '</dd></div>' +
      '</dl></div>' +
      '<div class="dv-sec"><h4>설계</h4><p class="dv-desc" style="margin-top:0">' + esc(p.material) + '</p><ul class="dv-feats" style="margin-top:8px">' + feats + '</ul></div>';
    $("#drawerFoot").innerHTML =
      '<button class="btn btn-dark" type="button" id="dvAdd">장바구니 담기</button>' +
      '<button class="btn btn-line" type="button" data-kakao>카카오 상담</button>' +
      '<p class="note">결제는 아임웹 오픈 후 PG(카드·네이버페이·카카오페이)로 연결됩니다. 매장 피팅은 무료입니다.</p>';
    var body = $("#drawerBody");
    body.scrollTop = 0;
    $$("[data-dvcolor]", body).forEach(function (b) {
      b.addEventListener("click", function () {
        cur = Number(b.getAttribute("data-dvcolor"));
        $("#dvMedia").setAttribute("data-c", String(cur));
        $$("[data-dvcolor]", body).forEach(function (x) { var on = x === b; x.classList.toggle("is-on", on); x.setAttribute("aria-pressed", on ? "true" : "false"); });
      });
    });
    $("#dvAdd").addEventListener("click", function () {
      var list = readCart();
      var exists = list.some(function (it) { return it.id === p.id && it.c === cur; });
      if (exists) { toast("이미 장바구니에 담겨 있습니다 — " + p.name + " · " + p.colors[cur].name); }
      else { list.push({ id: p.id, c: cur }); writeCart(list); toast("장바구니에 담았습니다 — " + p.name + " · " + p.colors[cur].name); }
    });
    drawerRoot.classList.add("is-open");
    document.body.classList.add("no-scroll");
  }

  function openCart() {
    ensureOverlays(); cartMode = true;
    var list = readCart();
    $("#drawerTitle").textContent = "장바구니";
    var body = $("#drawerBody"), foot = $("#drawerFoot");
    if (!list.length) {
      body.innerHTML = '<div class="cart-empty"><svg width="42" height="42" viewBox="0 0 42 42" fill="none" aria-hidden="true"><path d="M7 12h28l-2.4 21.5a2 2 0 0 1-2 1.8H11.4a2 2 0 0 1-2-1.8L7 12Z" stroke="#2C2B29" stroke-width="1.5" stroke-linejoin="round"/><path d="M15 15v-2a6 6 0 0 1 12 0v2" stroke="#2C2B29" stroke-width="1.5" stroke-linecap="round"/></svg><h3>장바구니가 비어 있습니다</h3><p>마음에 드는 프레임의 컬러를 골라 담아보세요.</p><a class="btn btn-dark" href="shop.html">프레임 보러 가기</a></div>';
      foot.innerHTML = "";
    } else {
      var total = 0;
      var rows = list.map(function (it, k) {
        var p = byId(it.id); if (!p) return "";
        var c = p.colors[it.c] || p.colors[0]; total += p.price;
        return '<div class="citem"><img src="' + c.img + '" alt="' + esc(p.name) + ' ' + esc(c.name) + '" width="76" height="76"><div><h4>' + esc(p.name) + '</h4><p>' + c.name + ' · ' + p.size + '</p><button class="rm" type="button" data-rm="' + k + '">빼기</button></div><span class="pr">' + won(p.price) + '</span></div>';
      }).join("");
      body.innerHTML = '<div class="cart-list">' + rows + '</div><div class="cart-sum"><span>합계 · ' + list.length + '개</span><b>' + won(total) + '</b></div><p class="cart-note">가격은 VAT 포함입니다. 시안에서는 실제 결제가 진행되지 않으며, 아임웹 오픈 후 카드·네이버페이·카카오페이 PG로 결제가 연결됩니다.</p>';
      foot.innerHTML = '<button class="btn btn-dark btn-block" type="button" id="cartGo">주문하기</button><p class="note" style="grid-column:1/-1">매장에서 받으실 경우 피팅 후 수령 — 온라인 배송은 아임웹 오픈 시 연결됩니다.</p>';
      $$("[data-rm]", body).forEach(function (b) {
        b.addEventListener("click", function () { var l = readCart(); l.splice(Number(b.getAttribute("data-rm")), 1); writeCart(l); openCart(); });
      });
      $("#cartGo").addEventListener("click", function () { toast("시안에서는 결제가 진행되지 않습니다 — 아임웹 오픈 후 PG 결제가 연결됩니다."); });
    }
    drawerRoot.classList.add("is-open");
    document.body.classList.add("no-scroll");
  }

  /* ---------- shop ---------- */
  function initShop() {
    var grid = $("#shopGrid"); if (!grid) return;
    var tabs = $$(".ctab");
    var search = $("#shopSearch"), sort = $("#shopSort"), count = $("#shopCount"), empty = $("#shopEmpty");
    var params = new URLSearchParams(location.search);
    var state = {
      cat: params.get("cat") || "all",
      q: (params.get("q") || "").trim(),
      sort: params.get("sort") || "default"
    };
    var valid = { all: 1, everyday: 1, standard: 1, artisan: 1, sunglasses: 1 };
    if (!valid[state.cat]) state.cat = "all";
    if (search) search.value = state.q;
    if (sort) sort.value = state.sort;

    function sync() {
      var u = new URLSearchParams();
      if (state.cat !== "all") u.set("cat", state.cat);
      if (state.q) u.set("q", state.q);
      if (state.sort !== "default") u.set("sort", state.sort);
      var qs = u.toString();
      try { history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "")); } catch (e) {}
    }
    function render() {
      var list = PRODUCTS.filter(function (p) {
        if (state.cat !== "all" && p.tier !== state.cat) return false;
        if (state.q) {
          var hay = [p.name, p.code, p.material, TIERS[p.tier].ko, TIERS[p.tier].en].concat(p.colors.map(function (c) { return c.name; })).join(" ").toLowerCase();
          if (hay.indexOf(state.q.toLowerCase()) === -1) return false;
        }
        return true;
      });
      if (state.sort === "price-asc") list.sort(function (a, b) { return a.price - b.price; });
      else if (state.sort === "price-desc") list.sort(function (a, b) { return b.price - a.price; });
      else if (state.sort === "name") list.sort(function (a, b) { return a.name.localeCompare(b.name, "ko"); });
      grid.innerHTML = list.map(cardHTML).join("");
      if (empty) empty.hidden = list.length > 0;
      if (count) count.innerHTML = '<b>' + list.length + '</b>개의 프레임';
      tabs.forEach(function (t) { var on = t.getAttribute("data-cat") === state.cat; t.classList.toggle("is-on", on); t.setAttribute("aria-pressed", on ? "true" : "false"); });
      observeReveals();
    }
    tabs.forEach(function (t) { t.addEventListener("click", function () { state.cat = t.getAttribute("data-cat"); sync(); render(); }); });
    if (search) {
      var tmr;
      search.addEventListener("input", function () { clearTimeout(tmr); tmr = setTimeout(function () { state.q = search.value.trim(); sync(); render(); }, 140); });
    }
    if (sort) sort.addEventListener("change", function () { state.sort = sort.value; sync(); render(); });
    var reset = $("#shopReset");
    if (reset) reset.addEventListener("click", function () { state = { cat: "all", q: "", sort: "default" }; if (search) search.value = ""; if (sort) sort.value = "default"; sync(); render(); });

    bindCardEvents(grid);
    render();

    var pid = params.get("p");
    if (pid && byId(pid)) setTimeout(function () { openQuick(pid); }, 350);
  }

  /* ---------- home picks ---------- */
  function initPicks() {
    var grid = $("#pickGrid"); if (!grid) return;
    var picks = ["morning", "sunset", "celluloid", "sun-atelier"];
    grid.innerHTML = picks.map(function (id, i) { return cardHTML(byId(id), i); }).join("");
    bindCardEvents(grid);
    observeReveals();
  }

  /* ---------- accordions ---------- */
  function initAccordions() {
    document.addEventListener("click", function (e) {
      var btn = e.target.closest(".acc-btn, .post-btn");
      if (!btn) return;
      var item = btn.closest(".acc-item, .post");
      if (!item) return;
      var open = !item.classList.contains("is-open");
      item.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      var p = btn.getAttribute("aria-controls");
      if (p) { var panel = document.getElementById(p); if (panel) panel.setAttribute("aria-hidden", open ? "false" : "true"); }
    });
  }

  /* ---------- community tabs ---------- */
  function initCTabs() {
    var tabs = $$(".ctabs .tab[data-tab]"); if (!tabs.length) return;
    var panels = $$("[data-panel]");
    function on(tab) {
      tabs.forEach(function (t) { var a = t.getAttribute("data-tab") === tab; t.classList.toggle("is-on", a); t.setAttribute("aria-selected", a ? "true" : "false"); });
      panels.forEach(function (p) { p.hidden = p.getAttribute("data-panel") !== tab; });
      try { var u = new URL(location.href); u.searchParams.set("tab", tab); history.replaceState(null, "", u.pathname + "?" + u.searchParams.toString()); } catch (e) {}
      observeReveals();
    }
    var init = new URLSearchParams(location.search).get("tab") || tabs[0].getAttribute("data-tab");
    var ok = tabs.some(function (t) { return t.getAttribute("data-tab") === init; });
    on(ok ? init : tabs[0].getAttribute("data-tab"));
    tabs.forEach(function (t) { t.addEventListener("click", function () { on(t.getAttribute("data-tab")); }); });
  }

  /* ---------- global delegated events ---------- */
  function initGlobal() {
    document.addEventListener("click", function (e) {
      if (e.target.closest("[data-kakao]")) { e.preventDefault(); openModal(); return; }
      var cartBtn = e.target.closest("[data-cart]");
      if (cartBtn) { e.preventDefault(); openCart(); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      if (modalRoot && modalRoot.classList.contains("is-open")) { closeModal(); return; }
      if (drawerRoot && drawerRoot.classList.contains("is-open")) { closeDrawer(); return; }
      if (mnav && mnav.classList.contains("is-open")) { mnav.classList.remove("is-open"); syncScrollLock(); var o = $("#mnavOpen"); if (o) o.setAttribute("aria-expanded", "false"); }
    });
    window.addEventListener("storage", function (e) { if (e.key === CART_KEY) updateBadge(); });
  }

  /* ---------- floating kakao + fab ---------- */
  function initFab() {
    var fab = $(".fab"); if (!fab) return;
    function upd() { fab.classList.toggle("is-on", window.scrollY > 460); }
    window.addEventListener("scroll", upd, { passive: true }); upd();
  }

  function init() {
    initNav(); initHero(); initHdr(); initGlobal(); initAccordions(); initCTabs();
    initShop(); initPicks(); initFab(); updateBadge(); observeReveals();
    var y = $("#yr"); if (y) y.textContent = String(new Date().getFullYear());
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
