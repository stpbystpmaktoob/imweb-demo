/* BALAD KOREA — site interactions (vanilla, no dependencies) */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- header state ---------- */
  var hdr = doc.querySelector(".hdr");
  function onScrollHdr() {
    if (!hdr) return;
    hdr.classList.toggle("scrolled", window.scrollY > 8);
  }
  onScrollHdr();
  window.addEventListener("scroll", onScrollHdr, { passive: true });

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

  /* ---------- hero ready (entrance) ---------- */
  var hero = doc.querySelector(".hero");
  if (hero) {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { hero.classList.add("is-ready"); });
    });
  }

  /* ---------- scroll reveal ---------- */
  var revealEls = doc.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !reduce && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }
  var figures = doc.querySelectorAll(".why-media");
  if (figures.length) {
    if ("IntersectionObserver" in window) {
      var io2 = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("in"); io2.unobserve(en.target); }
        });
      }, { threshold: 0.2 });
      figures.forEach(function (el) { io2.observe(el); });
    } else {
      figures.forEach(function (el) { el.classList.add("in"); });
    }
  }

  /* ---------- parallax (hero swatch board + [data-parallax]) ---------- */
  var pEls = doc.querySelectorAll(".swatch img, [data-parallax]");
  if (pEls.length && !reduce) {
    var ticking = false;
    var update = function () {
      ticking = false;
      var vh = window.innerHeight;
      pEls.forEach(function (el) {
        var host = el.closest(".swatch .col") || el;
        var r = host.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var speed = parseFloat(el.getAttribute("data-parallax") || el.getAttribute("data-speed") || "0.06");
        var center = r.top + r.height / 2 - vh / 2;
        var y = -center * speed;
        if (el.closest(".swatch")) {
          y = Math.max(-22, Math.min(22, y * 0.5));
          el.style.setProperty("--py", y.toFixed(1) + "px");
        } else {
          el.style.transform = "translate3d(0," + y.toFixed(1) + "px,0)";
        }
      });
    };
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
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
    // data-driven product swap for ?id=CODE (default markup = SL-30)
    var pdId = new URLSearchParams(window.location.search).get("id");
    var DB = window.BALAD_PRODUCTS || {};
    if (pdId && DB[pdId] && pdId !== "SL-30") {
      var pp = DB[pdId];
      var all = Object.keys(DB).map(function (k) { return DB[k]; });
      var set = function (sel, val) { var el = doc.querySelector(sel); if (el) el.innerHTML = val; };
      var fireTxt = pp.fireflag ? (pp.fire + " — " + (pp.cat === "exterior" ? "준불연 기준 적합" : "KS F 2271 기준 적합") + " (시험성적서 제공)") : (pp.fire + " — 방염 성적서 미제공");
      set("#pdCat", pp.catLabel + " · " + pp.code);
      set("#pdName", pp.name + ' <span style="font-weight:600;color:var(--muted);letter-spacing:-.02em">' + pp.code + "</span>");
      set("#pdLead", pp.lead);
      set("#pdThick", pp.thick);
      set("#pdSize", pp.size);
      set("#pdMat", pp.mat);
      set("#pdFire", fireTxt);
      set("#pdUse", pp.use);
      set("#pdCrumbCat", pp.catLabel);
      set("#pdCrumbName", pp.name + " " + pp.code);
      pdMain.src = "img/" + pp.img;
      pdMain.alt = pp.name + " 질감 예시";
      var fThumb = doc.querySelector(".pd-thumb");
      if (fThumb) {
        fThumb.setAttribute("data-src", "img/" + pp.img);
        fThumb.setAttribute("data-alt", pp.name + " 질감 예시");
        var tImg = fThumb.querySelector("img");
        if (tImg) { tImg.src = "img/" + pp.img; tImg.alt = pp.name + " 질감 예시"; }
      }
      ["#pdCta", "#pdCtaM"].forEach(function (s) { var e = doc.querySelector(s); if (e) e.href = "contact.html?product=" + pp.code; });
      ["#pdSpecBtn", "#pdSpecBtnM"].forEach(function (s) { var e = doc.querySelector(s); if (e) e.href = "assets/docs/spec-" + pp.code + ".pdf"; });
      var tb = doc.querySelector("#pdSpecTable");
      if (tb) {
        var rows = [
          ["제품 코드", pp.code], ["분류", pp.catLabel + " · " + pp.name.replace(" " + pp.code, "")],
          ["두께", pp.thick], ["규격", pp.size], ["소재", pp.mat], ["표면 마감", pp.finish],
          ["방염", fireTxt], ["용도", pp.use], ["최소 수량", pp.minqty], ["납기", pp.leadtime], ["원산지", pp.origin + " (시안 예시)"]
        ];
        tb.innerHTML = rows.map(function (r) { return "<tr><th>" + r[0] + "</th><td>" + r[1] + "</td></tr>"; }).join("");
      }
      doc.title = pp.name + " " + pp.code + " — 제품 상세 | 발라드코리아";
      var rel = all.filter(function (x) { return x.cat === pp.cat && x.code !== pp.code; });
      all.forEach(function (x) { if (rel.length < 3 && x.code !== pp.code && rel.indexOf(x) < 0) rel.push(x); });
      var relWrap = doc.querySelector("#pdRelated");
      if (relWrap) {
        relWrap.innerHTML = rel.slice(0, 3).map(function (x) {
          return '<a class="cat" href="product-detail.html?id=' + x.code + '"><div class="cat-media"><img src="img/' + x.img + '" alt="' + x.name + '" loading="lazy"><span class="tag">' + x.catLabel + ' · ' + x.code + '</span></div><div class="cat-body"><h3 style="font-size:19px;margin:0 0 6px">' + x.name + '</h3><p style="font-size:13.5px">' + x.short + '</p><span class="more" style="margin-top:16px">상세 보기 →</span></div></a>';
        }).join("");
      }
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
    if (pre && productSel) {
      for (var i = 0; i < productSel.options.length; i++) {
        if (productSel.options[i].value === pre) { productSel.selectedIndex = i; break; }
      }
      var r0 = form.querySelector("input[name=inqType][value=quote]");
      if (r0) r0.checked = true;
      var preNote = doc.querySelector("#prefillNote");
      if (preNote) {
        preNote.textContent = "선택하신 자재(" + productSel.options[productSel.selectedIndex].text + ")로 문의 유형이 자동 선택되었습니다.";
        preNote.style.display = "block";
      }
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
      { id: "fCompany", test: function (v) { return v.trim().length > 0; }, msg: "회사명을 입력해 주세요." },
      { id: "fName", test: function (v) { return v.trim().length > 0; }, msg: "담당자명을 입력해 주세요." },
      { id: "fPhone", test: function (v) { return (v.replace(/[^0-9]/g, "").length >= 9); }, msg: "연락처를 정확히 입력해 주세요." },
      { id: "fEmail", test: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }, msg: "이메일 형식을 확인해 주세요." },
      { id: "fMsg", test: function (v) { return v.trim().length >= 5; }, msg: "문의 내용을 5자 이상 적어 주세요." }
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
          if (m && !ok) m.textContent = f.msg;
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
      var typeTxt = typeEl ? (form.querySelector("label[for='" + typeEl.id + "']") || {}).textContent : "문의";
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
        setTxt("#okType", typeTxt || "문의");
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
