/* AARETAM 아레땀 — front-end (static demo · no framework) */
(function () {
  "use strict";
  var D = window.AARETAM;
  if (!D) return;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var won = function (n) { return Number(n).toLocaleString("ko-KR"); };
  var pad2 = function (n) { return (n < 10 ? "0" : "") + n; };
  var page = document.body.getAttribute("data-page") || "";
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.documentElement.classList.add("js");

  function byId(id) { return D.products.filter(function (p) { return p.id === id; })[0]; }
  function sizeLabel(p) {
    if (p.sizes.length === 1) return p.sizes[0];
    if (/^\d+$/.test(p.sizes[0])) return p.sizes[0] + "~" + p.sizes[p.sizes.length - 1];
    return p.sizes.join(" · ");
  }

  /* ------------------------------------------------------------------
     header scroll state · scroll progress · reveal
     ------------------------------------------------------------------ */
  var sprog = document.createElement("div");
  sprog.className = "sprog";
  sprog.setAttribute("aria-hidden", "true");
  document.body.appendChild(sprog);

  function onScroll() {
    var y = window.scrollY || window.pageYOffset || 0;
    document.body.classList.toggle("scrolled", y > 140);
    var h = document.documentElement.scrollHeight - window.innerHeight;
    sprog.style.transform = "scaleX(" + (h > 0 ? Math.min(1, y / h) : 0) + ")";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var revealEls = $$("[data-reveal],[data-stagger]");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  }
  window.addEventListener("load", function () {
    setTimeout(function () { revealEls.forEach(function (el) { el.classList.add("is-in"); }); }, 1200);
  });

  /* ------------------------------------------------------------------
     mobile menu
     ------------------------------------------------------------------ */
  var mmenu = $("#mmenu"), mOpen = $("#menuOpen"), mClose = $("#menuClose");
  function setMenu(open) {
    if (!mmenu) return;
    mmenu.classList.toggle("is-open", open);
    mmenu.setAttribute("aria-hidden", open ? "false" : "true");
    if (mOpen) mOpen.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.style.overflow = open ? "hidden" : "";
    if (open && mClose) mClose.focus();
  }
  if (mOpen) mOpen.addEventListener("click", function () { setMenu(true); });
  if (mClose) mClose.addEventListener("click", function () { setMenu(false); if (mOpen) mOpen.focus(); });
  if (mmenu) {
    mmenu.addEventListener("click", function (e) {
      if (e.target === mmenu || e.target.classList.contains("mmenu-ovl")) setMenu(false);
    });
    $$("a", mmenu).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  }

  /* ------------------------------------------------------------------
     cart (localStorage)
     ------------------------------------------------------------------ */
  var CKEY = "aaretam_cart_v1";
  var cart = [];
  try { cart = JSON.parse(localStorage.getItem(CKEY) || "[]") || []; } catch (e) { cart = []; }
  if (!Array.isArray(cart)) cart = [];
  function saveCart() { try { localStorage.setItem(CKEY, JSON.stringify(cart)); } catch (e) {} }
  function cartCount() { return cart.reduce(function (n, it) { return n + it.qty; }, 0); }
  function cartSubtotal() { return cart.reduce(function (n, it) { var p = byId(it.id); return n + (p ? p.price * it.qty : 0); }, 0); }

  var ovl = $("#cartOvl"), drawer = $("#cartDrawer"), cartOpenBtn = $("#cartOpen"), cartCloseBtn = $("#cartClose");
  function openCart() {
    if (!drawer) return;
    renderCart();
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    ovl.classList.add("is-open");
    document.body.style.overflow = "hidden";
    if (cartCloseBtn) cartCloseBtn.focus();
  }
  function closeCart() {
    if (!drawer) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    ovl.classList.remove("is-open");
    document.body.style.overflow = "";
  }
  if (cartOpenBtn) cartOpenBtn.addEventListener("click", openCart);
  if (cartCloseBtn) cartCloseBtn.addEventListener("click", closeCart);
  if (ovl) ovl.addEventListener("click", closeCart);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (drawer && drawer.classList.contains("is-open")) closeCart();
      if (mmenu && mmenu.classList.contains("is-open")) setMenu(false);
    }
  });

  function addToCart(id, color, size, qty) {
    var key = id + "|" + color + "|" + size;
    var found = cart.filter(function (it) { return it.key === key; })[0];
    if (found) found.qty = Math.min(20, found.qty + qty);
    else cart.push({ key: key, id: id, color: color, size: size, qty: qty });
    saveCart();
    updateCartCount();
  }
  function updateCartCount() {
    var n = cartCount();
    $$("[data-cart-count]").forEach(function (el) { el.textContent = n; });
  }

  function renderCart() {
    var box = $("#cartItems");
    if (!box) return;
    var n = cartCount();
    var dc = $("#cartDrawerCount"); if (dc) dc.textContent = n;
    if (!cart.length) {
      box.innerHTML = '<div class="cart-empty"><b>장바구니가 비어 있어요.</b>마음에 드는 상품의 컬러와 사이즈를 골라 담아 보세요.<br><a class="textlink" href="shop.html" style="margin-top:12px">전체 상품 보기 <span class="ar">→</span></a></div>';
    } else {
      box.innerHTML = cart.map(function (it, i) {
        var p = byId(it.id); if (!p) return "";
        var c = p.colors[it.color] || p.colors[0];
        return '<div class="citem">'
          + '<a href="product.html?id=' + p.id + '&c=' + it.color + '" aria-label="' + p.name + ' 보기"><img src="' + c.img + '" alt="' + p.name + ' ' + c.name + '" width="72" height="72"></a>'
          + '<div><div class="citem-name">' + p.name + '</div>'
          + '<div class="citem-opt">' + c.name + ' · ' + it.size + '</div>'
          + '<div class="citem-row"><span class="citem-price">' + won(p.price * it.qty) + '원</span>'
          + '<span class="citem-qty"><button type="button" data-cq="-1" data-i="' + i + '" aria-label="수량 줄이기">−</button><span>' + it.qty + '</span><button type="button" data-cq="1" data-i="' + i + '" aria-label="수량 늘리기">+</button></span>'
          + '<button type="button" class="citem-del" data-cdel="' + i + '">삭제</button></div></div></div>';
      }).join("");
    }
    var sub = cartSubtotal();
    var sum = $("#cartSum"); if (sum) sum.textContent = won(sub) + "원";
    var ship = $("#cartShip");
    if (ship) {
      if (!cart.length) ship.textContent = "50,000원 이상 무료배송 · 미만 배송비 3,000원";
      else if (sub >= 50000) ship.innerHTML = "배송비 <b>무료</b> (50,000원 이상 무료배송)";
      else ship.innerHTML = "배송비 3,000원 · <b>" + won(50000 - sub) + "원</b> 더 담으면 무료배송";
    }
    var order = $("#cartOrder"); if (order) order.disabled = !cart.length;
  }
  document.addEventListener("click", function (e) {
    var q = e.target.closest ? e.target.closest("[data-cq]") : null;
    if (q) {
      var i = +q.getAttribute("data-i");
      cart[i].qty = Math.max(1, Math.min(20, cart[i].qty + (+q.getAttribute("data-cq"))));
      saveCart(); updateCartCount(); renderCart();
      return;
    }
    var del = e.target.closest ? e.target.closest("[data-cdel]") : null;
    if (del) {
      cart.splice(+del.getAttribute("data-cdel"), 1);
      saveCart(); updateCartCount(); renderCart();
    }
  });
  var orderBtn = $("#cartOrder");
  if (orderBtn) orderBtn.addEventListener("click", function () {
    var note = $("#cartNote");
    if (note) { note.hidden = false; }
    toast("시안에서는 실제 결제가 진행되지 않습니다.");
  });

  var toastEl = null, toastT = null;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "toast"; toastEl.setAttribute("role", "status"); toastEl.setAttribute("aria-live", "polite"); document.body.appendChild(toastEl); }
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove("is-on"); }, 2600);
  }

  updateCartCount();

  /* ------------------------------------------------------------------
     product card (shared)
     ------------------------------------------------------------------ */
  function cardHTML(p) {
    var c = p.colors;
    var sw = c.length > 1 ? '<div class="swatches" role="group" aria-label="' + p.name + ' 컬러 선택">' + c.map(function (col, i) {
      return '<button type="button" class="sw" style="--sw:' + col.hex + '" data-color="' + i + '" aria-pressed="' + (i === 0) + '" aria-label="' + p.name + " " + col.name + ' 컬러로 보기" title="' + col.name + '"></button>';
    }).join("") + "</div>" : "";
    return '<article class="card" data-id="' + p.id + '" data-active="0">'
      + '<a class="card-media" href="product.html?id=' + p.id + '" aria-label="' + p.name + ' 상세 보기">'
      + '<img class="img-a" src="' + c[0].img + '" alt="' + p.name + " " + c[0].name + '" loading="lazy" width="800" height="800">'
      + '<img class="img-b" src="' + c[1].img + '" alt="" aria-hidden="true" loading="lazy" width="800" height="800">'
      + '<span class="fc" aria-hidden="true"><i></i><i></i><i></i><i></i></span>'
      + (p.tag ? '<span class="card-tag">' + p.tag + "</span>" : "")
      + '<span class="card-cl" aria-hidden="true"><span class="cl-a">' + c[0].en + '</span><span class="cl-b">' + c[1].en + "</span></span>"
      + "</a>"
      + '<div class="card-body">'
      + '<a class="card-name" href="product.html?id=' + p.id + '">' + p.name + "</a>"
      + '<p class="card-meta">' + c.map(function (x) { return x.name; }).join(" / ") + " · " + sizeLabel(p) + "</p>"
      + '<div class="card-row"><span class="card-price">' + won(p.price) + "<small>원</small></span>" + sw + "</div>"
      + "</div></article>";
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".card .sw") : null;
    if (!b) return;
    e.preventDefault();
    var card = b.closest(".card");
    var idx = +b.getAttribute("data-color");
    card.setAttribute("data-active", String(idx));
    $$(".sw", card).forEach(function (s) { s.setAttribute("aria-pressed", String(+s.getAttribute("data-color") === idx)); });
    card.classList.add("is-flash");
    clearTimeout(card._ft);
    card._ft = setTimeout(function () { card.classList.remove("is-flash"); }, 900);
  });

  function setNavCurrent(selector) {
    $$(selector).forEach(function (a) { a.setAttribute("aria-current", "page"); });
  }

  /* ------------------------------------------------------------------
     HOME
     ------------------------------------------------------------------ */
  function initHome() {
    var hero = $(".hero");
    if (hero) requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add("is-ready"); }); });

    // featured hero card
    var fp = D.products.filter(function (p) { return p.featured; })[0] || D.products[0];
    var feat = $("#featCard");
    if (feat) {
      var c = fp.colors;
      var defSize = fp.sizes.indexOf("110") >= 0 ? "110" : fp.sizes[0];
      feat.setAttribute("data-id", fp.id);
      feat.setAttribute("data-active", "0");
      feat.innerHTML = '<div class="feat-top"><span><b>FEATURED</b> · 2027 S/S</span><span>' + (fp.tag || "NEW") + "</span></div>"
        + '<div class="feat-media">'
        + '<img class="img-a" src="' + c[0].img + '" alt="' + fp.name + " " + c[0].name + '" width="800" height="800">'
        + '<img class="img-b" src="' + c[1].img + '" alt="" aria-hidden="true" width="800" height="800">'
        + '<span class="fc on" aria-hidden="true"><i></i><i></i><i></i><i></i></span>'
        + '<span class="feat-cl" aria-hidden="true"><span class="cl-a">' + c[0].en + '</span><span class="cl-b">' + c[1].en + "</span></span>"
        + "</div>"
        + '<div class="feat-body">'
        + '<div class="feat-name-row"><a class="feat-name" href="product.html?id=' + fp.id + '">' + fp.name + '</a><span class="feat-meta">' + fp.category + " · " + sizeLabel(fp) + "</span></div>"
        + '<div class="feat-price-row"><span class="feat-price">' + won(fp.price) + "<small>원</small></span>"
        + '<div class="swatches" role="group" aria-label="컬러 선택">' + c.map(function (col, i) {
          return '<button type="button" class="sw" style="--sw:' + col.hex + '" data-color="' + i + '" aria-pressed="' + (i === 0) + '" aria-label="' + fp.name + " " + col.name + ' 컬러로 보기" title="' + col.name + '"></button>';
        }).join("") + "</div></div>"
        + '<div class="feat-opt"><span class="lb">사이즈</span><div class="feat-sizes" role="group" aria-label="사이즈 선택">' + fp.sizes.map(function (s) {
          return '<button type="button" class="sizebtn" data-size="' + s + '" aria-pressed="' + (s === defSize) + '">' + s + "</button>";
        }).join("") + "</div></div>"
        + '<button type="button" class="btn btn-primary btn-block" id="featAdd">장바구니 담기</button>'
        + "</div>";

      var featSize = defSize;
      feat.addEventListener("click", function (e) {
        var sw = e.target.closest(".sw");
        if (sw) {
          var idx = +sw.getAttribute("data-color");
          feat.setAttribute("data-active", String(idx));
          $$(".sw", feat).forEach(function (s) { s.setAttribute("aria-pressed", String(+s.getAttribute("data-color") === idx)); });
          return;
        }
        var sb = e.target.closest(".sizebtn");
        if (sb) {
          featSize = sb.getAttribute("data-size");
          $$(".sizebtn", feat).forEach(function (s) { s.setAttribute("aria-pressed", String(s === sb)); });
          return;
        }
        if (e.target.closest("#featAdd")) {
          var ci = +feat.getAttribute("data-active");
          addToCart(fp.id, ci, featSize, 1);
          openCart();
          toast("장바구니에 담았습니다 · " + fp.colors[ci].name + " / " + featSize);
        }
      });
    }

    // new arrivals (8)
    var grid = $("#newGrid");
    if (grid) {
      var list = D.products.slice().sort(function (a, b) { return a.order - b.order; }).slice(0, 8);
      grid.innerHTML = list.map(cardHTML).join("");
    }

    // lookbook strip
    var strip = $("#lookStrip");
    if (strip) {
      strip.innerHTML = D.lookbook.map(function (l) {
        return '<article class="lookcard">'
          + '<a class="lookpic" href="' + (l.links[0] ? "product.html?id=" + l.links[0].id + "&c=" + l.links[0].color : "shop.html") + '" aria-label="' + l.no + " " + l.title + '">'
          + '<img src="' + l.img + '" alt="' + l.no + " — " + l.title + '" width="640" height="800">'
          + '<span class="lookno">' + l.no + "</span></a>"
          + '<div class="lookcap"><h3>' + l.title + "</h3><p>" + l.desc + "</p>"
          + '<div class="looklinks">' + l.links.map(function (k) { return '<a href="product.html?id=' + k.id + "&c=" + k.color + '">' + k.label + " →</a>"; }).join("") + "</div>"
          + "</div></article>";
      }).join("");
      var prev = $("[data-strip-prev]"), next = $("[data-strip-next]");
      function step(dir) {
        var card = $(".lookcard", strip);
        var w = card ? card.getBoundingClientRect().width + 18 : 300;
        strip.scrollBy({ left: dir * w, behavior: reduceMotion ? "auto" : "smooth" });
      }
      if (prev) prev.addEventListener("click", function () { step(-1); });
      if (next) next.addEventListener("click", function () { step(1); });
    }

    // instagram
    var ig = $("#instaGrid");
    if (ig) {
      ig.innerHTML = D.insta.map(function (it) {
        return '<a class="insta-tile" href="' + D.brand.instagram + '" target="_blank" rel="noopener" aria-label="' + it.alt + '">'
          + '<img src="' + it.img + '" alt="' + it.alt + '" width="720" height="720" loading="lazy">'
          + '<span class="insta-ov"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 20V12a4 4 0 0 1 4-4h8M28 8h8a4 4 0 0 1 4 4v8M40 28v8a4 4 0 0 1-4 4h-8M20 40h-8a4 4 0 0 1-4-4v-8" fill="none" stroke="#fff" stroke-width="2.6"/><rect x="18" y="18" width="12" height="12" fill="#FF623F"/></svg>@aaretam.kr</span></a>';
      }).join("");
    }
  }

  /* ------------------------------------------------------------------
     SHOP
     ------------------------------------------------------------------ */
  function initShop() {
    var params = new URLSearchParams(location.search);
    var state = {
      cat: params.get("cat") || "ALL",
      q: (params.get("q") || "").trim(),
      sort: params.get("sort") || "new"
    };
    if (D.categories.indexOf(state.cat) < 0) state.cat = "ALL";
    if (["new", "price_asc", "price_desc", "name"].indexOf(state.sort) < 0) state.sort = "new";

    var grid = $("#shopGrid"), tabs = $("#catTabs"), sortSel = $("#sortSel"), countEl = $("#shopCount"), qnote = $("#qnote"), emptyEl = $("#shopEmpty");
    if (!grid) return;

    function catCount(cat) { return cat === "ALL" ? D.products.length : D.products.filter(function (p) { return p.category === cat; }).length; }

    tabs.innerHTML = D.categories.map(function (cat) {
      return '<button type="button" class="tab" role="tab" data-cat="' + cat + '" aria-selected="' + (cat === state.cat) + '">' + cat + "<sup>" + catCount(cat) + "</sup></button>";
    }).join("");
    sortSel.value = state.sort;

    function currentList() {
      var q = state.q.toLowerCase();
      var list = D.products.filter(function (p) {
        if (state.cat !== "ALL" && p.category !== state.cat) return false;
        if (q) {
          var hay = (p.name + " " + p.en + " " + p.category + " " + p.summary + " " + p.colors.map(function (c) { return c.name + " " + c.en; }).join(" ")).toLowerCase();
          if (hay.indexOf(q) < 0) return false;
        }
        return true;
      });
      if (state.sort === "price_asc") list.sort(function (a, b) { return a.price - b.price || a.order - b.order; });
      else if (state.sort === "price_desc") list.sort(function (a, b) { return b.price - a.price || a.order - b.order; });
      else if (state.sort === "name") list.sort(function (a, b) { return a.name.localeCompare(b.name, "ko"); });
      else list.sort(function (a, b) { return a.order - b.order; });
      return list;
    }

    function syncURL(push) {
      var qs = [];
      if (state.cat !== "ALL") qs.push("cat=" + encodeURIComponent(state.cat));
      if (state.q) qs.push("q=" + encodeURIComponent(state.q));
      if (state.sort !== "new") qs.push("sort=" + state.sort);
      var url = "shop.html" + (qs.length ? "?" + qs.join("&") : "");
      if (push) history.pushState(state, "", url); else history.replaceState(state, "", url);
    }

    function render(push) {
      var list = currentList();
      $$(".tab", tabs).forEach(function (t) { t.setAttribute("aria-selected", String(t.getAttribute("data-cat") === state.cat)); });
      grid.innerHTML = list.map(cardHTML).join("");
      countEl.innerHTML = "총 <b>" + list.length + "</b>개";
      if (state.q) {
        qnote.hidden = false;
        qnote.innerHTML = "<span>‘<b>" + state.q.replace(/[<>&]/g, "") + "</b>’ 검색 결과 <b>" + list.length + "</b>개</span><a href=\"shop.html" + (state.cat !== "ALL" ? "?cat=" + encodeURIComponent(state.cat) : "") + "\">검색 해제</a>";
      } else {
        qnote.hidden = true;
        qnote.innerHTML = "";
      }
      if (!list.length) {
        emptyEl.hidden = false;
        emptyEl.innerHTML = '<b>조건에 맞는 상품이 없습니다.</b>다른 카테고리를 골라 보시거나, 전체 상품에서 다시 찾아보세요.<br><a class="btn btn-line btn-sm" href="shop.html">전체 상품 보기</a>';
      } else {
        emptyEl.hidden = true;
        emptyEl.innerHTML = "";
      }
      syncURL(push);
      setNavCurrent('.gnb-cat a[data-cat="' + state.cat + '"]');
      onScroll();
    }

    tabs.addEventListener("click", function (e) {
      var t = e.target.closest(".tab");
      if (!t) return;
      state.cat = t.getAttribute("data-cat");
      render(true);
    });
    sortSel.addEventListener("change", function () { state.sort = sortSel.value; render(true); });
    window.addEventListener("popstate", function () {
      var p = new URLSearchParams(location.search);
      state.cat = p.get("cat") || "ALL";
      if (D.categories.indexOf(state.cat) < 0) state.cat = "ALL";
      state.q = (p.get("q") || "").trim();
      state.sort = p.get("sort") || "new";
      sortSel.value = state.sort;
      render(false);
    });
    render(false);
  }

  /* ------------------------------------------------------------------
     PRODUCT (PDP)
     ------------------------------------------------------------------ */
  function initProduct() {
    var params = new URLSearchParams(location.search);
    var p = byId(params.get("id")) || D.products[0];
    var ci = parseInt(params.get("c"), 10);
    if (!(ci >= 0 && ci < p.colors.length)) ci = 0;
    var state = { color: ci, size: null, qty: 1 };
    document.body.classList.add("has-pdpbar");
    document.title = p.name + " — 아레땀 AARETAM";

    var media = $("#pdpMedia"), imgA = $("#pdpImgA"), imgB = $("#pdpImgB"), cl = $("#pdpCl");
    var crumbCat = $("#crumbCat"), crumbName = $("#crumbName");
    imgA.src = p.colors[0].img; imgA.alt = p.name + " " + p.colors[0].name;
    imgB.src = p.colors[1].img; imgB.alt = "";
    if (crumbCat) { crumbCat.textContent = p.category; crumbCat.href = "shop.html?cat=" + encodeURIComponent(p.category); }
    if (crumbName) crumbName.textContent = p.name;
    $("#pdpCat").textContent = p.category;
    $("#pdpEn").textContent = p.en;
    $("#pdpName").textContent = p.name;
    $("#pdpSum").textContent = p.summary;
    $("#pdpPrice").textContent = won(p.price);
    $("#pdpPoints").innerHTML = p.points.map(function (t) { return "<li>" + t + "</li>"; }).join("");

    var thumbs = $("#pdpThumbs");
    thumbs.innerHTML = p.colors.map(function (c, i) {
      return '<button type="button" class="pdp-thumb" data-color="' + i + '" aria-pressed="' + (i === ci) + '" aria-label="' + c.name + ' 컬러 보기"><img src="' + c.img + '" alt="' + p.name + " " + c.name + '" width="84" height="84"></button>';
    }).join("");

    var colorsBox = $("#pdpColors");
    colorsBox.innerHTML = p.colors.map(function (c, i) {
      return '<button type="button" class="sw" style="--sw:' + c.hex + '" data-color="' + i + '" aria-pressed="' + (i === ci) + '" aria-label="' + c.name + ' 컬러" title="' + c.name + '"></button>';
    }).join("");

    var sizesBox = $("#pdpSizes");
    sizesBox.innerHTML = p.sizes.map(function (s) {
      return '<button type="button" class="sizebtn" data-size="' + s + '" aria-pressed="false">' + s + "</button>";
    }).join("");

    var qVal = $("#qVal"), totalEl = $("#pdpTotal"), sizeErr = $("#sizeErr");
    var barAdd = $("#barAdd"), barPrice = $("#barPrice");

    function paintColor() {
      var c = p.colors[state.color];
      media.setAttribute("data-active", String(state.color));
      cl.textContent = c.en;
      $("#pdpColorName").textContent = c.name;
      $$(".sw", colorsBox).forEach(function (b) { b.setAttribute("aria-pressed", String(+b.getAttribute("data-color") === state.color)); });
      $$(".pdp-thumb", thumbs).forEach(function (b) { b.setAttribute("aria-pressed", String(+b.getAttribute("data-color") === state.color)); });
    }
    function paintQty() {
      qVal.textContent = String(state.qty);
      var tot = p.price * state.qty;
      totalEl.textContent = won(tot) + "원";
      if (barPrice) barPrice.textContent = "장바구니 담기 · " + won(tot) + "원";
      var addTop = $("#pdpAdd"); if (addTop) addTop.textContent = "장바구니 담기 · " + won(tot) + "원";
    }
    paintColor(); paintQty();

    function onPickColor(e) {
      var b = e.target.closest("[data-color]");
      if (!b) return;
      var idx = +b.getAttribute("data-color");
      if (idx >= 0 && idx < p.colors.length) { state.color = idx; paintColor(); }
    }
    colorsBox.addEventListener("click", onPickColor);
    thumbs.addEventListener("click", onPickColor);
    sizesBox.addEventListener("click", function (e) {
      var b = e.target.closest(".sizebtn");
      if (!b) return;
      state.size = b.getAttribute("data-size");
      $$(".sizebtn", sizesBox).forEach(function (s) { s.setAttribute("aria-pressed", String(s === b)); });
      sizeErr.hidden = true;
    });
    $("#qMinus").addEventListener("click", function () { state.qty = Math.max(1, state.qty - 1); paintQty(); });
    $("#qPlus").addEventListener("click", function () { state.qty = Math.min(20, state.qty + 1); paintQty(); });

    function tryAdd() {
      if (!state.size) {
        sizeErr.hidden = false;
        var first = $(".sizebtn", sizesBox);
        if (first) first.focus();
        sizesBox.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
        return;
      }
      addToCart(p.id, state.color, state.size, state.qty);
      openCart();
      toast("장바구니에 담았습니다 · " + p.colors[state.color].name + " / " + state.size);
    }
    $("#pdpAdd").addEventListener("click", tryAdd);
    if (barAdd) barAdd.addEventListener("click", tryAdd);
    var barCartBtn = $("#barCart");
    if (barCartBtn) barCartBtn.addEventListener("click", openCart);

    // info grid
    $("#pdpInfo").innerHTML = p.info.map(function (row) { return "<div><dt>" + row[0] + "</dt><dd>" + row[1] + "</dd></div>"; }).join("");
    $("#pdpCare").innerHTML = D.care[p.careKey].map(function (t) { return "<li>" + t + "</li>"; }).join("");

    // size table
    var st = D.sizeTables[p.sizeTable];
    $("#sizeTitle").textContent = st.title;
    $("#sizeTable").innerHTML = "<thead><tr>" + st.cols.map(function (c) { return "<th scope=\"col\">" + c + "</th>"; }).join("") + "</tr></thead><tbody>"
      + st.rows.map(function (r) { return "<tr>" + r.map(function (cell) { return "<td>" + cell + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody>";

    // related
    var same = D.products.filter(function (x) { return x.category === p.category && x.id !== p.id; });
    var rest = D.products.filter(function (x) { return x.category !== p.category && x.id !== p.id; }).sort(function (a, b) { return a.order - b.order; });
    var rel = same.concat(rest).slice(0, 4);
    $("#relatedGrid").innerHTML = rel.map(cardHTML).join("");

    setNavCurrent('.gnb-cat a[data-cat="' + p.category + '"]');
  }

  /* ------------------------------------------------------------------
     COMMUNITY
     ------------------------------------------------------------------ */
  function initCommunity() {
    var C = D.community;
    var tabs = $$(".tabs-line .tab");
    var panels = { community: $("#panel-community"), notice: $("#panel-notice"), qna: $("#panel-qna") };
    function activate(name, push) {
      if (!panels[name]) name = "community";
      tabs.forEach(function (t) {
        var on = t.getAttribute("data-tab") === name;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
      });
      Object.keys(panels).forEach(function (k) { panels[k].hidden = k !== name; });
      var url = "community.html" + (name === "community" ? "" : "?tab=" + name);
      if (push) history.replaceState(null, "", url);
      setNavCurrent('.gnb-com a[data-tab="' + name + '"]');
      onScroll();
    }
    tabs.forEach(function (t) { t.addEventListener("click", function () { activate(t.getAttribute("data-tab"), true); }); });

    function esc(s) { return String(s).replace(/[&<>"]/g, function (m) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[m]; }); }

    function rowHTML(o, kind, idx) {
      var lead = "";
      if (kind === "post") lead = '<span class="cat">' + esc(o.cat) + "</span>";
      if (kind === "notice" && o.pin) lead = '<span class="pin">중요</span>';
      var cm = kind === "post" && o.comments ? '<span class="cm">댓글 ' + o.comments + "</span>" : "";
      var body = "";
      if (kind === "post") {
        body = '<div class="bpost-meta"><span>' + esc(o.who) + "</span><span>" + esc(o.date) + "</span><span>조회 " + esc(o.hit) + "</span></div>"
          + (o.img ? '<img src="' + o.img + '" alt="" style="width:min(100%,340px);aspect-ratio:4/3;object-fit:cover;border:1px solid var(--line);border-radius:2px;margin-bottom:14px" loading="lazy">' : "")
          + '<div class="bpost-body">' + esc(o.body) + "</div>"
          + (o.tags && o.tags.length ? '<div class="bpost-tags">' + o.tags.map(function (t) { return "<span>#" + esc(t) + "</span>"; }).join("") + "</div>" : "")
          + (o.cmts && o.cmts.length ? '<ul class="cmts">' + o.cmts.map(function (c) { return "<li><b>" + esc(c.who) + "</b><span>" + esc(c.txt) + "</span></li>"; }).join("") + "</ul>" : "");
      } else if (kind === "notice") {
        body = '<div class="bpost-meta"><span>' + esc(o.who || "아레땀") + "</span><span>" + esc(o.date) + "</span><span>조회 " + esc(o.hit || "-") + "</span></div>"
          + '<div class="bpost-body">' + esc(o.body) + "</div>";
      }
      return '<div class="brow-wrap">'
        + '<button type="button" class="brow" aria-expanded="false">'
        + '<span class="no">' + esc(o.no) + "</span>"
        + '<span class="ttl">' + lead + '<span class="txt">' + esc(o.title) + "</span>" + cm + "</span>"
        + '<span class="who">' + esc(o.who || "아레땀") + '</span><span class="date">' + esc(o.date) + '</span><span class="hit">' + esc(o.hit || "-") + "</span>"
        + "</button>"
        + '<div class="bpost"><div><div class="bpost-in">' + body + "</div></div></div>"
        + "</div>";
    }

    function wireRows(container) {
      container.addEventListener("click", function (e) {
        var b = e.target.closest(".brow");
        if (!b) return;
        var wrap = b.closest(".brow-wrap");
        var wasOpen = wrap.classList.contains("open");
        $$(".brow-wrap.open", container).forEach(function (w) { w.classList.remove("open"); $(".brow", w).setAttribute("aria-expanded", "false"); });
        if (!wasOpen) { wrap.classList.add("open"); b.setAttribute("aria-expanded", "true"); }
      });
    }

    // posts
    var postList = $("#postList");
    if (postList) { postList.innerHTML = C.posts.map(function (o, i) { return rowHTML(o, "post", i); }).join(""); wireRows(postList); }
    var fp = $("#featPost");
    if (fp) {
      var top = C.posts[0];
      fp.innerHTML = '<a href="community.html?tab=community#post-0" class="fp-pic" aria-label="' + esc(top.title) + '"><img src="' + top.img + '" alt="' + esc(top.title) + '" width="640" height="800" loading="lazy"></a>'
        + '<div class="fp-body"><span class="fp-kick">FEATURED · ' + esc(top.cat) + "</span><h3>" + esc(top.title) + '</h3><p>' + esc(top.body.split("\n")[0]) + "</p>"
        + '<div class="bpost-meta"><span>' + esc(top.who) + "</span><span>" + esc(top.date) + "</span><span>조회 " + esc(top.hit) + "</span></div></div>";
      fp.addEventListener("click", function (e) { e.preventDefault(); var first = $(".brow", postList); if (first) { $(".brow-wrap", postList).classList.add("open"); first.setAttribute("aria-expanded", "true"); postList.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" }); } });
    }

    // notices
    var noticeList = $("#noticeList");
    if (noticeList) { noticeList.innerHTML = C.notices.map(function (o, i) { return rowHTML(o, "notice", i); }).join(""); wireRows(noticeList); }

    // qna
    var qna = C.qna.slice();
    var qnaList = $("#qaList");
    function qHTML(o) {
      var done = o.status === "답변완료";
      return '<div class="qa-wrap">'
        + '<button type="button" class="qa-q" aria-expanded="false"><span class="qic" aria-hidden="true">Q</span><span class="qtxt">' + esc(o.q) + '</span><span class="qst' + (done ? " done" : "") + '">' + esc(o.status) + '</span><span class="caret" aria-hidden="true"></span></button>'
        + '<div class="qa-a"><div><div class="qa-a-in"><span class="aic" aria-hidden="true">A</span><div class="atxt">' + (done ? esc(o.a) + '<span class="ameta">' + esc(o.by) + "</span>" : "문의가 접수되었습니다. 영업일 기준 1일 이내에 답변드립니다.<span class=\"ameta\">" + esc(o.who) + " · " + esc(o.date) + "</span>") + "</div></div></div></div>"
        + "</div>";
    }
    function renderQna() { qnaList.innerHTML = qna.map(qHTML).join(""); }
    if (qnaList) {
      renderQna();
      qnaList.addEventListener("click", function (e) {
        var b = e.target.closest(".qa-q");
        if (!b) return;
        var wrap = b.closest(".qa-wrap");
        var was = wrap.classList.contains("open");
        $$(".qa-wrap.open", qnaList).forEach(function (w) { w.classList.remove("open"); $(".qa-q", w).setAttribute("aria-expanded", "false"); });
        if (!was) { wrap.classList.add("open"); b.setAttribute("aria-expanded", "true"); }
      });
    }
    var openForm = $("#qaOpenForm"), form = $("#qform");
    if (openForm && form) {
      openForm.addEventListener("click", function () {
        form.hidden = !form.hidden;
        openForm.setAttribute("aria-expanded", String(!form.hidden));
        if (!form.hidden) { form.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" }); var n = $("#qname"); if (n) n.focus(); }
      });
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var name = $("#qname").value.trim(), title = $("#qtitle").value.trim(), content = $("#qcontent").value.trim(), secret = $("#qsecret").checked;
        var err = $("#qerr");
        if (!name || !title || !content) { err.hidden = false; err.textContent = "이름·제목·문의 내용을 모두 입력해 주세요."; return; }
        err.hidden = true;
        var now = new Date();
        var date = now.getFullYear() + "." + pad2(now.getMonth() + 1) + "." + pad2(now.getDate());
        var nextNo = Math.max.apply(null, qna.map(function (x) { return x.no; })) + 1;
        qna.unshift({ no: nextNo, q: (secret ? "[비밀글] " : "") + title, status: "답변 대기", who: name, date: date, a: "", by: "" });
        renderQna();
        form.reset();
        form.hidden = true;
        openForm.setAttribute("aria-expanded", "false");
        toast("문의가 접수되었습니다. (시안)");
        var first = $(".qa-wrap", qnaList);
        if (first) { first.classList.add("open"); $(".qa-q", first).setAttribute("aria-expanded", "true"); first.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" }); }
      });
      var cancel = $("#qcancel");
      if (cancel) cancel.addEventListener("click", function () { form.hidden = true; openForm.setAttribute("aria-expanded", "false"); });
    }

    var tabParam = (new URLSearchParams(location.search).get("tab") || "community").toLowerCase();
    activate(tabParam, false);
  }

  /* ------------------------------------------------------------------
     boot
     ------------------------------------------------------------------ */
  if (page === "home") initHome();
  if (page === "shop") initShop();
  if (page === "product") initProduct();
  if (page === "community") initCommunity();

  if (page === "home") {
    // gnav 없음 (메인) — 아무 카테고리도 강조하지 않음
  }
})();
