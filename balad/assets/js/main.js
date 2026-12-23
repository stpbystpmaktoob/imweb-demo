/* BALAD KOREA — site interactions + MotionSites motion (vanilla, no dependencies) */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function T(key) {
    if (window.BALAD_T) return window.BALAD_T(key);
    var u = window.BALAD_UI && window.BALAD_UI[key];
    return u ? u.ko : key;
  }
  function isEn() { return window.BALAD_LANG === "en"; }

  /* ---------- header state + 2px scroll progress bar ---------- */
  var hdr = doc.querySelector(".hdr");
  var spBar = doc.querySelector(".scroll-progress");
  var sTicking = false;
  function onScroll() {
    sTicking = false;
    if (hdr) hdr.classList.toggle("scrolled", window.scrollY > 8);
    if (spBar) {
      var max = doc.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      spBar.style.setProperty("--sp", p.toFixed(4));
    }
  }
  function reqScroll() { if (!sTicking) { sTicking = true; requestAnimationFrame(onScroll); } }
  onScroll();
  window.addEventListener("scroll", reqScroll, { passive: true });
  window.addEventListener("resize", reqScroll);

  /* ---------- mobile menu ---------- */
  var btn = doc.querySelector(".menu-btn");
  var mmenu = doc.querySelector(".mmenu");
  function setMenu(open) {
    doc.body.classList.toggle("menu-open", open);
    if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
    if (mmenu) mmenu.setAttribute("aria-hidden", open ? "false" : "true");
    doc.body.style.overflow = open ? "hidden" : "";
  }
  if (btn && mmenu) {
    btn.addEventListener("click", function () {
      setMenu(!doc.body.classList.contains("menu-open"));
    });
    mmenu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { setMenu(false); });
    });
    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setMenu(false);
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 960) setMenu(false);
    });
  }

  /* ---------- hero ready (opening choreography) ---------- */
  var hero = doc.querySelector(".hero");
  if (hero) {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { hero.classList.add("is-ready"); });
    });
  }

  /* ---------- scroll reveal + clip-path curtain reveal ----------
     NOTE: rect based (not IntersectionObserver) because a clip-path hidden target
     reports zero intersection in Chromium and would never reveal itself. */
  var revealPending = Array.prototype.slice.call(doc.querySelectorAll("[data-reveal], [data-clip]"));
  function revealCheck() {
    if (!revealPending.length) return;
    var vh = window.innerHeight || doc.documentElement.clientHeight;
    var line = vh * 0.92;
    var rest = [];
    for (var i = 0; i < revealPending.length; i++) {
      var el = revealPending[i];
      var r = el.getBoundingClientRect();
      if (r.top < line && r.bottom > 0) el.classList.add("in");
      else rest.push(el);
    }
    revealPending = rest;
  }
  if (reduce) {
    revealPending.forEach(function (el) { el.classList.add("in"); });
    revealPending = [];
  } else {
    window.addEventListener("scroll", revealCheck, { passive: true });
    window.addEventListener("resize", revealCheck);
    window.addEventListener("load", revealCheck);
    revealCheck();
    setTimeout(revealCheck, 350);
  }

  /* ---------- scroll-linked parallax ----------
     .swatch img   : each column drifts at its own data-speed
     [data-plx]    : gentle translate driven by distance from viewport centre */
  var swatchImgs = doc.querySelectorAll(".swatch img");
  var plxEls = doc.querySelectorAll("[data-plx]");
  if ((swatchImgs.length || plxEls.length) && !reduce) {
    var pTicking = false;
    var updatePlx = function () {
      pTicking = false;
      var vh = window.innerHeight;
      swatchImgs.forEach(function (el) {
        var col = el.closest(".swatch .col") || el;
        var r = col.getBoundingClientRect();
        if (r.bottom < -80 || r.top > vh + 80) return;
        var speed = parseFloat(el.getAttribute("data-speed") || "0.06");
        var center = r.top + r.height / 2 - vh / 2;
        var y = Math.max(-36, Math.min(36, -center * speed));
        el.style.setProperty("--py", y.toFixed(1) + "px");
      });
      plxEls.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        var t = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);
        t = Math.max(-1, Math.min(1, t));
        var amp = parseFloat(el.getAttribute("data-plx") || "12");
        el.style.setProperty("--plx", (-t * amp).toFixed(1) + "px");
      });
    };
    var plxReq = function () { if (!pTicking) { pTicking = true; requestAnimationFrame(updatePlx); } };
    window.addEventListener("scroll", plxReq, { passive: true });
    window.addEventListener("resize", plxReq);
    updatePlx();
  }

  /* ---------- FAQ accordion ---------- */
  doc.querySelectorAll(".faq-item").forEach(function (item) {
    var q = item.querySelector(".faq-q");
    var a = item.querySelector(".faq-a");
    if (!q || !a) return;
    q.setAttribute("aria-expanded", item.classList.contains("open") ? "true" : "false");
    if (item.classList.contains("open")) a.style.maxHeight = a.scrollHeight + "px";
    q.addEventListener("click", function () {
      var open = item.classList.toggle("open");
      q.setAttribute("aria-expanded", open ? "true" : "false");
      a.style.maxHeight = open ? a.scrollHeight + "px" : "0px";
    });
  });

  /* ---------- product catalog filter + search ---------- */
  var grid = doc.querySelector("#prodGrid");
  if (grid) {
    var tabs = doc.querySelectorAll("[data-cat-tab]");
    var q = doc.querySelector("#prodSearch");
    var fire = doc.querySelector("#fireOnly");
    var count = doc.querySelector("#prodCount");
    var empty = doc.querySelector("#prodEmpty");
    var cat = "all";
    // add English keywords (from the product DB) so searching in either language works
    var DBk = window.BALAD_PRODUCTS || {};
    grid.querySelectorAll(".prod").forEach(function (card) {
      var a = card.querySelector('a[href*="id="]');
      if (!a) return;
      var m = /[?&]id=([^&]+)/.exec(a.getAttribute("href") || "");
      var pp = m && DBk[m[1]];
      if (pp && pp.en && pp.en.kw) card.setAttribute("data-keywords", (card.getAttribute("data-keywords") || "") + " " + pp.en.kw);
    });
    var applyProd = function () {
      var kw = (q && q.value || "").trim().toLowerCase();
      var onlyFire = fire && fire.checked;
      var shown = 0;
      grid.querySelectorAll(".prod").forEach(function (card) {
        var okCat = cat === "all" || card.getAttribute("data-cat") === cat;
        var okKw = !kw || (card.getAttribute("data-keywords") || "").toLowerCase().indexOf(kw) > -1;
        var okFire = !onlyFire || card.getAttribute("data-fire") === "1";
        var show = okCat && okKw && okFire;
        card.classList.toggle("hide", !show);
        if (show) shown++;
      });
      if (count) count.textContent = shown;
      if (empty) empty.classList.toggle("show", shown === 0);
    };
    tabs.forEach(function (t) {
      t.addEventListener("click", function () {
        tabs.forEach(function (x) { x.setAttribute("aria-selected", "false"); x.classList.remove("active"); });
        t.setAttribute("aria-selected", "true"); t.classList.add("active");
        cat = t.getAttribute("data-cat-tab");
        applyProd();
      });
    });
    if (q) q.addEventListener("input", applyProd);
    if (fire) fire.addEventListener("change", applyProd);
    var qsCat = new URLSearchParams(window.location.search).get("cat");
    if (qsCat) {
      var preTab = doc.querySelector('[data-cat-tab="' + qsCat + '"]');
      if (preTab) preTab.click();
    }
    applyProd();
  }

  /* ---------- projects filter ---------- */
  var pgrid = doc.querySelector("#projGrid");
  if (pgrid) {
    var ptabs = doc.querySelectorAll("[data-proj-tab]");
    var pcount = doc.querySelector("#projCount");
    ptabs.forEach(function (t) {
      t.addEventListener("click", function () {
        ptabs.forEach(function (x) { x.setAttribute("aria-selected", "false"); x.classList.remove("active"); });
        t.setAttribute("aria-selected", "true"); t.classList.add("active");
        var c = t.getAttribute("data-proj-tab");
        var n = 0;
        pgrid.querySelectorAll(".proj").forEach(function (card) {
          var show = c === "all" || card.getAttribute("data-type") === c;
          card.classList.toggle("hide", !show);
          if (show) n++;
        });
        if (pcount) pcount.textContent = n;
      });
    });
  }

  /* ---------- certifications filter ---------- */
  var dlist = doc.querySelector("#docList");
  if (dlist) {
    var dtabs = doc.querySelectorAll("[data-doc-tab]");
    dtabs.forEach(function (t) {
      t.addEventListener("click", function () {
        dtabs.forEach(function (x) { x.setAttribute("aria-selected", "false"); x.classList.remove("active"); });
        t.setAttribute("aria-selected", "true"); t.classList.add("active");
        var c = t.getAttribute("data-doc-tab");
        dlist.querySelectorAll(".doc-row:not(.head)").forEach(function (row) {
          row.classList.toggle("hide", !(c === "all" || row.getAttribute("data-type") === c));
        });
      });
    });
  }

  /* ---------- product detail gallery + subnav ---------- */
  var pdMain = doc.querySelector("#pdMain");
  if (pdMain) {
    // data-driven product swap for ?id=CODE (static markup = SL-30, translated by i18n)
    var pdId = new URLSearchParams(window.location.search).get("id");
    var DB = window.BALAD_PRODUCTS || {};

    var pdSwap = function (code) {
      var pp = DB[code];
      if (!pp) return;
      var en = isEn();
      var f = (en && pp.en) ? pp.en : pp;
      var setTxt = function (sel, val) { var el = doc.querySelector(sel); if (el) el.textContent = val; };
      var setHtml = function (sel, val) { var el = doc.querySelector(sel); if (el) el.innerHTML = val; };
      var fireTxt = pp.fireflag
        ? (f.fire + " — " + (pp.cat === "exterior" ? T("pd.fire.quasi") : T("pd.fire.ks")) + T("pd.fire.provided"))
        : (f.fire + " — " + T("pd.fire.none"));
      setTxt("#pdCat", (f.catLabel || "") + " · " + pp.code);
      setHtml("#pdName", f.name + ' <span style="font-weight:600;color:var(--muted);letter-spacing:-.02em">' + pp.code + "</span>");
      setTxt("#pdLead", f.lead);
      setTxt("#pdThick", pp.thick);
      setTxt("#pdSize", pp.size);
      setTxt("#pdMat", f.mat);
      setTxt("#pdFire", fireTxt);
      setTxt("#pdUse", f.use);
      setTxt("#pdCrumbCat", f.catLabel || "");
      setTxt("#pdCrumbName", f.name + " " + pp.code);
      pdMain.src = "img/" + pp.img;
      pdMain.alt = f.name + T("pd.texture");
      var fThumb = doc.querySelector(".pd-thumb");
      if (fThumb) {
        fThumb.setAttribute("data-src", "img/" + pp.img);
        fThumb.setAttribute("data-alt", f.name + T("pd.texture"));
        var tImg = fThumb.querySelector("img");
        if (tImg) { tImg.src = "img/" + pp.img; tImg.alt = f.name + T("pd.texture"); }
      }
      ["#pdCta", "#pdCtaM"].forEach(function (s) { var e = doc.querySelector(s); if (e) e.href = "contact.html?product=" + pp.code; });
      ["#pdSpecBtn", "#pdSpecBtnM"].forEach(function (s) { var e = doc.querySelector(s); if (e) e.href = "assets/docs/spec-" + pp.code + ".pdf"; });
      var tb = doc.querySelector("#pdSpecTable");
      if (tb) {
        var rows = [
          [T("pd.row.code"), pp.code],
          [T("pd.row.cat"), (f.catLabel || "") + " · " + f.name],
          [T("pd.row.thick"), pp.thick],
          [T("pd.row.size"), pp.size],
          [T("pd.row.mat"), f.mat],
          [T("pd.row.finish"), f.finish],
          [T("pd.row.fire"), fireTxt],
          [T("pd.row.use"), f.use],
          [T("pd.row.minqty"), f.minqty],
          [T("pd.row.lead"), f.leadtime],
          [T("pd.row.origin"), f.origin + T("pd.originNote")]
        ];
        tb.innerHTML = rows.map(function (r) { return "<tr><th>" + r[0] + "</th><td>" + r[1] + "</td></tr>"; }).join("");
      }
      doc.title = f.name + " " + pp.code + " — " + T("pd.titleSuffix");
      var all = Object.keys(DB).map(function (k) { return DB[k]; });
      var rel = all.filter(function (x) { return x.cat === pp.cat && x.code !== pp.code; });
      all.forEach(function (x) { if (rel.length < 3 && x.code !== pp.code && rel.indexOf(x) < 0) rel.push(x); });
      var relWrap = doc.querySelector("#pdRelated");
      if (relWrap) {
        relWrap.innerHTML = rel.slice(0, 3).map(function (x) {
          var fx = (en && x.en) ? x.en : x;
          return '<a class="cat" href="product-detail.html?id=' + x.code + '"><div class="cat-media"><img src="img/' + x.img + '" alt="' + fx.name + '" loading="lazy"><span class="tag">' + (fx.catLabel || "") + ' · ' + x.code + '</span></div><div class="cat-body"><h3 style="font-size:19px;margin:0 0 6px">' + fx.name + '</h3><p style="font-size:13.5px">' + fx.short + '</p><span class="more" style="margin-top:16px">' + T("pd.viewDetail") + ' →</span></div></a>';
        }).join("");
      }
    };

    if (pdId && DB[pdId] && pdId !== "SL-30") {
      pdSwap(pdId);
      doc.addEventListener("balad:lang", function () { pdSwap(pdId); });
    }

    doc.querySelectorAll(".pd-thumb").forEach(function (t) {
      t.addEventListener("click", function () {
        doc.querySelectorAll(".pd-thumb").forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
        t.setAttribute("aria-pressed", "true");
        pdMain.classList.add("swap");
        var src = t.getAttribute("data-src");
        var alt = t.getAttribute("data-alt") || pdMain.alt;
        setTimeout(function () {
          pdMain.src = src; pdMain.alt = alt; pdMain.classList.remove("swap");
        }, 180);
      });
    });
    var links = doc.querySelectorAll(".subnav a");
    var secs = [];
    links.forEach(function (a) {
      var id = a.getAttribute("href");
      if (id && id.charAt(0) === "#") {
        var s = doc.querySelector(id);
        if (s) secs.push({ a: a, s: s });
      }
    });
    if (secs.length && "IntersectionObserver" in window) {
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            links.forEach(function (l) { l.classList.remove("active"); });
            var hit = secs.filter(function (x) { return x.s === en.target; })[0];
            if (hit) hit.a.classList.add("active");
          }
        });
      }, { rootMargin: "-30% 0px -60% 0px" });
      secs.forEach(function (x) { spy.observe(x.s); });
    }
  }

  /* ---------- contact form ---------- */
  var form = doc.querySelector("#inqForm");
  if (form) {
    var productSel = doc.querySelector("#fProduct");
    var typeRadios = form.querySelectorAll("input[name=inqType]");
    // prefill from ?product=SL-30 or ?type=sample
    var qs = new URLSearchParams(window.location.search);
    var pre = qs.get("product");
    var preNote = doc.querySelector("#prefillNote");
    var showPrefill = function () {
      if (pre && productSel) {
        for (var i = 0; i < productSel.options.length; i++) {
          if (productSel.options[i].value === pre) { productSel.selectedIndex = i; break; }
        }
        if (preNote) {
          preNote.textContent = T("form.prefill").replace("{name}", productSel.options[productSel.selectedIndex].text);
          preNote.style.display = "block";
        }
      }
    };
    if (pre && productSel) {
      for (var i = 0; i < productSel.options.length; i++) {
        if (productSel.options[i].value === pre) { productSel.selectedIndex = i; break; }
      }
      var r0 = form.querySelector("input[name=inqType][value=quote]");
      if (r0) r0.checked = true;
      showPrefill();
      doc.addEventListener("balad:lang", showPrefill);
    }
    var preType = qs.get("type");
    if (preType) {
      var rt = form.querySelector("input[name=inqType][value=" + preType + "]");
      if (rt) rt.checked = true;
    }

    var fileInput = doc.querySelector("#fFiles");
    var fileList = doc.querySelector("#fileList");
    if (fileInput && fileList) {
      fileInput.addEventListener("change", function () {
        var names = [];
        for (var k = 0; k < fileInput.files.length; k++) names.push(fileInput.files[k].name);
        fileList.textContent = names.length ? names.join(" · ") : "";
      });
    }

    var fields = [
      { id: "fCompany", test: function (v) { return v.trim().length > 0; }, key: "form.err.company" },
      { id: "fName", test: function (v) { return v.trim().length > 0; }, key: "form.err.name" },
      { id: "fPhone", test: function (v) { return (v.replace(/[^0-9]/g, "").length >= 9); }, key: "form.err.phone" },
      { id: "fEmail", test: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }, key: "form.err.email" },
      { id: "fMsg", test: function (v) { return v.trim().length >= 5; }, key: "form.err.msg" }
    ];
    // phone formatting
    var phone = doc.querySelector("#fPhone");
    if (phone) {
      phone.addEventListener("input", function () {
        var d = phone.value.replace(/[^0-9]/g, "").slice(0, 11);
        if (d.length < 4) phone.value = d;
        else if (d.length < 8) phone.value = d.slice(0, 3) + "-" + d.slice(3);
        else if (d.length < 11) phone.value = d.slice(0, 3) + "-" + d.slice(3, 6) + "-" + d.slice(6);
        else phone.value = d.slice(0, 3) + "-" + d.slice(3, 7) + "-" + d.slice(7);
      });
    }
    var clearErr = function (el) {
      var f = el.closest(".field");
      if (f) f.classList.remove("error");
    };
    fields.forEach(function (f) {
      var el = doc.querySelector("#" + f.id);
      if (el) el.addEventListener("input", function () { clearErr(el); });
    });
    var consent = doc.querySelector("#fConsent");
    if (consent) consent.addEventListener("change", function () {
      var c = consent.closest(".consent"); if (c) c.classList.remove("error");
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var firstBad = null;
      fields.forEach(function (f) {
        var el = doc.querySelector("#" + f.id);
        if (!el) return;
        var ok = f.test(el.value);
        var wrap = el.closest(".field");
        if (wrap) {
          wrap.classList.toggle("error", !ok);
          var m = wrap.querySelector(".err-msg");
          if (m && !ok) m.textContent = T(f.key);
        }
        if (!ok && !firstBad) firstBad = el;
      });
      var consentOk = consent && consent.checked;
      if (consent && !consentOk) {
        var cc = consent.closest(".consent");
        if (cc) cc.classList.add("error");
        if (!firstBad) firstBad = consent;
      }
      if (firstBad) { firstBad.focus(); return; }

      // success state (mock submit — no data leaves the page)
      var typeEl = form.querySelector("input[name=inqType]:checked");
      var typeTxt = typeEl ? (form.querySelector("label[for='" + typeEl.id + "']") || {}).textContent : T("form.defaultType");
      var comp = (doc.querySelector("#fCompany") || {}).value || "";
      var name = (doc.querySelector("#fName") || {}).value || "";
      var prod = productSel ? productSel.options[productSel.selectedIndex].text : "-";
      var now = new Date();
      var pad = function (n) { return (n < 10 ? "0" : "") + n; };
      var ref = "BK-" + now.getFullYear() + pad(now.getMonth() + 1) + pad(now.getDate()) + "-" + String(Math.floor(1000 + Math.random() * 9000));
      var ok = doc.querySelector("#formOk");
      form.style.display = "none";
      if (ok) {
        ok.classList.add("show");
        var setTxt = function (id, v) { var el = doc.querySelector(id); if (el) el.textContent = v; };
        setTxt("#okType", typeTxt || T("form.defaultType"));
        setTxt("#okProd", prod || "-");
        setTxt("#okWho", comp + " · " + name);
        setTxt("#okRef", ref);
        ok.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      }
    });
    var again = doc.querySelector("#formAgain");
    if (again) again.addEventListener("click", function () {
      var ok = doc.querySelector("#formOk");
      if (ok) ok.classList.remove("show");
      form.reset();
      if (fileList) fileList.textContent = "";
      form.style.display = "";
      form.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    });
  }

  /* ---------- footer year ---------- */
  doc.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
