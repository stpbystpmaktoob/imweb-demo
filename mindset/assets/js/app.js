/* Mindset — site behaviour: header, menu, reveals, filters, residence detail */
(function () {
  "use strict";
  var D = window.MINDSET || { listings: [], contact: {} };

  /* ---------- page ready (hero line rise) ---------- */
  function ready() {
    document.documentElement.classList.add("is-ready");
  }
  if (document.readyState === "complete") { requestAnimationFrame(ready); }
  else { window.addEventListener("load", function () { requestAnimationFrame(ready); }); }
  setTimeout(ready, 700);

  /* ---------- header state ---------- */
  var head = document.querySelector(".site-head");
  function onScroll() {
    if (!head) return;
    head.classList.toggle("is-solid", window.scrollY > 24);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- current nav ---------- */
  var here = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  document.querySelectorAll("[data-nav]").forEach(function (a) {
    var k = a.getAttribute("data-nav");
    if ((k === "listings" && (here === "listings.html" || here === "listing-detail.html")) ||
        (k === "about" && here === "about.html") ||
        (k === "contact" && here === "contact.html")) {
      a.classList.add("is-active");
      a.setAttribute("aria-current", "page");
    }
  });

  /* ---------- mobile menu ---------- */
  var menuBtn = document.querySelector(".menu-btn");
  var menu = document.getElementById("mobile-menu");
  function closeMenu() {
    if (!menu) return;
    menu.hidden = true;
    menu.classList.remove("is-open");
    document.body.style.overflow = "";
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
  }
  function openMenu() {
    if (!menu) return;
    menu.hidden = false;
    requestAnimationFrame(function () { menu.classList.add("is-open"); });
    document.body.style.overflow = "hidden";
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "true");
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () {
      if (menu.hidden) openMenu(); else closeMenu();
    });
    menu.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", closeMenu); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
    window.addEventListener("resize", function () { if (window.innerWidth > 960) closeMenu(); });
  }

  /* ---------- scroll reveals ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
  if (revealEls.length) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            io.unobserve(en.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
      revealEls.forEach(function (el) { io.observe(el); });
      setTimeout(function () {
        revealEls.forEach(function (el) {
          var r = el.getBoundingClientRect();
          if (r.top < window.innerHeight * 0.95) el.classList.add("in");
        });
      }, 900);
    } else {
      revealEls.forEach(function (el) { el.classList.add("in"); });
    }
  }

  /* ---------- Seoul clock ---------- */
  var clocks = Array.prototype.slice.call(document.querySelectorAll("[data-clock]"));
  if (clocks.length) {
    var fmt;
    try {
      fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Seoul" });
    } catch (e) { fmt = null; }
    function tick() {
      var now = new Date();
      var label = "";
      if (fmt) {
        try { label = fmt.format(now); } catch (e) { fmt = null; }
      }
      if (!label) {
        var kst = new Date(now.getTime() + (now.getTimezoneOffset() * 60000) + (9 * 3600000));
        label = ("0" + kst.getHours()).slice(-2) + ":" + ("0" + kst.getMinutes()).slice(-2);
      }
      var txt = label + " in Seoul";
      clocks.forEach(function (el) { el.textContent = txt; });
    }
    tick();
    setInterval(tick, 30000);
  }

  /* ---------- year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = "2027"; });

  /* ---------- filters ---------- */
  var grid = document.getElementById("listings-grid");
  if (grid && D.listings && D.listings.length) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll(".res"));
    var state = { area: "all", type: "all" };
    var countEl = document.querySelector("[data-count]");

    function applyFilters() {
      var shown = 0;
      cards.forEach(function (card) {
        var okArea = state.area === "all" || card.getAttribute("data-area") === state.area;
        var okType = state.type === "all" || card.getAttribute("data-type") === state.type;
        var show = okArea && okType;
        if (show) {
          card.classList.remove("is-hidden");
          card.classList.remove("enter");
          void card.offsetWidth;
          card.classList.add("enter");
          shown++;
        } else {
          card.classList.add("is-hidden");
          card.classList.remove("enter");
        }
      });
      if (countEl) {
        countEl.textContent = shown + (shown === 1 ? " residence" : " residences");
      }
    }

    document.querySelectorAll(".fbtn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var group = btn.getAttribute("data-group");
        var val = btn.getAttribute("data-value");
        if (!group) return;
        document.querySelectorAll('.fbtn[data-group="' + group + '"]').forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("is-on", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
        });
        state[group] = val;
        applyFilters();
      });
    });
    applyFilters();

    /* deep link: listings.html#apartment / #villa / #loft / #short-stay / #hannam … */
    var hash = (location.hash || "").replace("#", "").toLowerCase();
    var hashMap = { apartment: "type", villa: "type", loft: "type", "short-stay": "type", hannam: "area", itaewon: "area", seongsu: "area", mapo: "area" };
    if (hash && hashMap[hash]) {
      var grp = hashMap[hash];
      var target = document.querySelector('.fbtn[data-group="' + grp + '"][data-value="' + hash + '"]');
      if (target) {
        document.querySelectorAll('.fbtn[data-group="' + grp + '"]').forEach(function (b) {
          var on = b === target;
          b.classList.toggle("is-on", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
        });
        state[grp] = hash;
        applyFilters();
      }
    }
  }

  /* ---------- residence detail ---------- */
  var detail = document.getElementById("detail-root");
  if (detail && D.listings && D.listings.length) {
    var params = new URLSearchParams(location.search);
    var id = params.get("id");
    var item = D.listings.filter(function (l) { return l.id === id; })[0] || D.listings[0];
    if (id && item.id !== id) { id = item.id; }

    function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
    var wa = D.contact.whatsappUrl + "?text=" + encodeURIComponent("Hello Mindset, I would like to ask about " + item.name + " (" + item.area + ").");
    var mail = "mailto:" + D.contact.email + "?subject=" + encodeURIComponent("Enquiry — " + item.name) + "&body=" + encodeURIComponent("Hello Mindset,\n\nI am interested in " + item.name + " in " + item.area + ".\n\nMy move-in timing:\nHousehold size:\nQuestions:\n");

    document.title = item.name + " · " + item.area + " — Mindset";
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", item.name + ", " + item.area + ", " + item.district + " — " + item.beds + ", " + item.size + ", " + item.price + " per month. Sample listing on the Mindset demonstration site.");

    var specs = [
      ["Monthly rent", item.price + " " + item.priceNote],
      ["Deposit", item.deposit],
      ["Maintenance", item.maintenance],
      ["Size", item.size + " · " + item.pyeong],
      ["Rooms", item.beds],
      ["Bathrooms", item.baths],
      ["Floor", item.floor],
      ["Parking", item.parking],
      ["Furnishing", item.furnished],
      ["Available", item.available],
      ["Transit", item.transit]
    ];

    var html = '' +
      '<div class="breadcrumb wrap"><a href="index.html">Home</a><span>/</span><a href="listings.html">Residences</a><span>/</span>' + esc(item.name) + '</div>' +
      '<div class="wrap detail-layout">' +
        '<div class="detail-main">' +
          '<p class="label" style="margin-bottom:14px">Sample listing · ' + esc(item.type) + '</p>' +
          '<h1 class="detail-h1">' + esc(item.name) + '</h1>' +
          '<p class="detail-loc">' + esc(item.area) + ', ' + esc(item.district) + ', Seoul</p>' +
          '<div class="detail-price"><span class="amt">' + esc(item.price) + '</span><span class="per">' + esc(item.priceNote) + ' · deposit ' + esc(item.deposit) + '</span></div>' +
          '<div class="detail-quick"><a href="' + wa + '" target="_blank" rel="noopener">WhatsApp us</a><a href="' + mail + '">Email an enquiry</a></div>' +
          '<div class="detail-hero"><img id="detail-main-img" src="assets/img/' + item.img + '" alt="' + esc(item.name) + ' — ' + esc(item.area) + '" width="1600" height="1000"></div>' +
          '<div class="thumbs">' +
            item.gallery.map(function (g, i) {
              return '<img src="assets/img/' + g + '" alt="' + esc(item.name) + ' interior ' + (i + 2) + '" data-swap="assets/img/' + g + '" loading="lazy" width="1200" height="750">';
            }).join("") +
          '</div>' +
          '<p class="thumb-note">Photography is illustrative on this demonstration site — each sample residence uses reference interior photography.</p>' +
          '<div class="detail-prose prose">' +
            '<p class="lede" style="margin-bottom:24px">' + esc(item.summary) + '</p>' +
            item.body.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") +
            '<div class="specs"><dl>' +
              specs.map(function (s) { return '<div class="spec"><dt>' + s[0] + '</dt><dd>' + esc(s[1]) + '</dd></div>'; }).join("") +
            '</dl></div>' +
            '<div class="noticed"><h3>What we noticed on the visit</h3><ul>' +
              item.noticed.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") +
            '</ul></div>' +
          '</div>' +
        '</div>' +
        '<aside class="detail-side">' +
          '<div class="enquire">' +
            '<h3>Enquire about this residence</h3>' +
            '<p class="small">Direct contact, answered in English. Viewings are arranged within two working days.</p>' +
            '<div class="ch-stack">' +
              '<a class="ch-row" href="' + wa + '" target="_blank" rel="noopener"><span class="v">WhatsApp</span><span class="k">Fastest</span></a>' +
              '<a class="ch-row" href="' + D.contact.kakaoUrl + '" target="_blank" rel="noopener"><span class="v">KakaoTalk</span><span class="k">' + esc(D.contact.kakaoDisplay) + '</span></a>' +
              '<a class="ch-row" href="' + mail + '"><span class="v">Email</span><span class="k">Direct</span></a>' +
            '</div>' +
            '<a class="btn" href="' + wa + '" target="_blank" rel="noopener" style="width:100%;justify-content:center;margin-top:22px">Message on WhatsApp <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg></a>' +
            '<p class="fine">Reference ' + esc(item.id) + ' · Sample contact channels for this demonstration site.</p>' +
          '</div>' +
        '</aside>' +
      '</div>';

    detail.innerHTML = html;

    var mainImg = document.getElementById("detail-main-img");
    detail.querySelectorAll("[data-swap]").forEach(function (t) {
      t.addEventListener("click", function () {
        if (!mainImg) return;
        var prev = mainImg.getAttribute("src");
        mainImg.setAttribute("src", t.getAttribute("data-swap"));
        t.setAttribute("data-swap", prev);
        t.setAttribute("src", prev);
      });
    });
  }

  /* ---------- demo form ---------- */
  var form = document.getElementById("enquiry-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var note = document.getElementById("form-note");
      if (note) note.hidden = false;
    });
  }
})();
