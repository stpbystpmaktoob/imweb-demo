/* 돌스냅 DOLSNAP v2 — shared interactions
   drawer · reveal/lines observer · lightbox · best-snap filmstrip · lineup preview
   gallery filter · inquiry form · FAQ accordion · scroll progress / parallax / words / rail */
(function () {
  "use strict";
  window.__dsReady = true;

  var docEl = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var hoverFine = !!(window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  var pad2 = function (n) { return n < 10 ? "0" + n : "" + n; };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- mobile drawer ---------- */
  var menuBtn = document.getElementById("menuBtn");
  var drawer = document.getElementById("drawer");
  var drawerClose = document.getElementById("drawerClose");

  function setDrawer(open) {
    if (!drawer || !menuBtn) return;
    drawer.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", open ? "false" : "true");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.style.overflow = open ? "hidden" : "";
    if (open) {
      var first = drawer.querySelector(".drawer-nav a");
      if (first) first.focus({ preventScroll: true });
    } else {
      menuBtn.focus({ preventScroll: true });
    }
  }
  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", function () { setDrawer(true); });
    if (drawerClose) drawerClose.addEventListener("click", function () { setDrawer(false); });
    drawer.addEventListener("click", function (e) { if (e.target.closest("a")) setDrawer(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) setDrawer(false);
    });
  }

  /* ---------- scroll reveal + masked line rise ---------- */
  var reveals = $$(".reveal, .lines");
  if (reveals.length) {
    if (reduce || !("IntersectionObserver" in window)) {
      reveals.forEach(function (el) { el.classList.add("is-in"); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });
      reveals.forEach(function (el) { io.observe(el); });
    }
  }

  /* ---------- lightbox (shared by index + gallery) ---------- */
  var lb = document.getElementById("lightbox");
  var lbImg = document.getElementById("lbImg");
  var lbTitle = document.getElementById("lbTitle");
  var lbMeta = document.getElementById("lbMeta");
  var lbCount = document.getElementById("lbCount");
  var lbPrev = document.getElementById("lbPrev");
  var lbNext = document.getElementById("lbNext");
  var lbClose = document.getElementById("lbClose");
  var lbFrame = lb ? lb.querySelector(".lb-frame") : null;
  var lbList = [];
  var lbIndex = 0;
  var lastFocus = null;
  var lbSwapTimer = null;

  function renderLb() {
    var item = lbList[lbIndex];
    if (!item) return;
    lbImg.classList.add("is-loading");
    lbImg.src = item.src;
    lbImg.alt = item.alt || "";
    if (lbImg.complete && lbImg.naturalWidth > 0) lbImg.classList.remove("is-loading");
    lbTitle.textContent = item.title || "";
    lbMeta.textContent = item.meta || "";
    lbCount.textContent = pad2(lbIndex + 1) + " / " + pad2(lbList.length);
  }
  if (lbImg) lbImg.addEventListener("load", function () { lbImg.classList.remove("is-loading"); });
  if (lbImg) lbImg.addEventListener("error", function () { lbImg.classList.remove("is-loading"); });

  function openLb(list, index) {
    if (!lb) return;
    lbList = list;
    lbIndex = index;
    lastFocus = document.activeElement;
    renderLb();
    lb.classList.add("is-open");
    lb.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (lbClose) lbClose.focus({ preventScroll: true });
  }
  function closeLb() {
    if (!lb) return;
    lb.classList.remove("is-open");
    lb.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  function stepLb(dir) {
    if (!lbList.length) return;
    lbIndex = (lbIndex + dir + lbList.length) % lbList.length;
    renderLb();
  }

  if (lb && lbImg) {
    lbClose.addEventListener("click", closeLb);
    lbPrev.addEventListener("click", function () { stepLb(-1); });
    lbNext.addEventListener("click", function () { stepLb(1); });
    lb.addEventListener("click", function (e) {
      if (e.target === lb || e.target.classList.contains("lb-inner")) closeLb();
    });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLb();
      else if (e.key === "ArrowLeft") stepLb(-1);
      else if (e.key === "ArrowRight") stepLb(1);
      else if (e.key === "Tab") {
        var f = [lbClose, lbPrev, lbNext].filter(Boolean);
        var i = f.indexOf(document.activeElement);
        e.preventDefault();
        if (i === -1) f[0].focus();
        else f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
      }
    });
    /* touch swipe */
    if (lbFrame) {
      var sx = 0, sy = 0, sTime = 0;
      lbFrame.addEventListener("pointerdown", function (e) { sx = e.clientX; sy = e.clientY; sTime = Date.now(); });
      lbFrame.addEventListener("pointerup", function (e) {
        var dx = e.clientX - sx, dy = e.clientY - sy;
        if (Date.now() - sTime < 700 && Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.3) stepLb(dx < 0 ? 1 : -1);
      });
    }
  }

  function collect(triggers) {
    return triggers.map(function (t) {
      var img = t.querySelector("img");
      return {
        src: t.getAttribute("data-full") || (img ? img.getAttribute("src") : ""),
        alt: img ? img.getAttribute("alt") : "",
        title: t.getAttribute("data-title") || "",
        meta: t.getAttribute("data-meta") || ""
      };
    });
  }

  /* ---------- best snaps filmstrip ---------- */
  var strip = document.getElementById("bestStrip");
  var bestItems = $$("[data-best]");
  if (bestItems.length && lb) {
    var bestList = collect(bestItems);
    bestItems.forEach(function (el, i) {
      el.addEventListener("click", function () {
        if (strip && strip.getAttribute("data-dragged") === "1") return;
        openLb(bestList, i);
      });
    });
  }

  if (strip) {
    var frames = $$(".frame", strip);
    var stripCur = document.getElementById("stripCur");
    var stripBar = document.getElementById("stripBar");
    var stripPrev = document.getElementById("stripPrev");
    var stripNext = document.getElementById("stripNext");
    var stripTick = false;

    /* progress thumb: a proportional thumb sliding inside the rail */
    function updateStripBar() {
      var max = strip.scrollWidth - strip.clientWidth;
      var p = max > 0 ? clamp(strip.scrollLeft / max, 0, 1) : 0;
      if (stripBar) {
        var ratio = clamp(strip.clientWidth / strip.scrollWidth, 0.08, 1);
        stripBar.style.width = (ratio * 100) + "%";
        stripBar.style.transform = "translateX(" + (p * (1 / ratio - 1) * 100).toFixed(2) + "%)";
      }
      if (stripCur && frames.length) {
        stripCur.textContent = pad2(Math.round(p * (frames.length - 1)) + 1);
      }
    }
    stripBar.style.transition = "transform 140ms linear";
    function onStripScroll() {
      if (stripTick) return;
      stripTick = true;
      requestAnimationFrame(function () { stripTick = false; updateStripBar(); });
    }
    strip.addEventListener("scroll", onStripScroll, { passive: true });

    function frameTargets() {
      var padLeft = parseFloat(window.getComputedStyle(strip).scrollPaddingLeft) || 0;
      var baseLeft = strip.getBoundingClientRect().left;
      var max = strip.scrollWidth - strip.clientWidth;
      return frames.map(function (f) {
        return clamp(strip.scrollLeft + (f.getBoundingClientRect().left - baseLeft) - padLeft, 0, max);
      });
    }
    function stepStrip(dir) {
      if (!frames.length) return;
      var targets = frameTargets();
      var cur = 0;
      targets.forEach(function (t, i) { if (t <= strip.scrollLeft + 3) cur = i; });
      var next = clamp(cur + dir, 0, targets.length - 1);
      strip.scrollTo({ left: targets[next], behavior: reduce ? "auto" : "smooth" });
    }
    if (stripPrev) stripPrev.addEventListener("click", function () { stepStrip(-1); });
    if (stripNext) stripNext.addEventListener("click", function () { stepStrip(1); });
    strip.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); stepStrip(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); stepStrip(-1); }
    });

    /* mouse wheel / trackpad → one frame per gesture, only while the strip can still travel */
    var wheelAcc = 0, wheelLock = 0, wheelIdle = null;
    strip.addEventListener("wheel", function (e) {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      var max = strip.scrollWidth - strip.clientWidth;
      if (max <= 0) return;
      var dir = e.deltaY > 0 ? 1 : -1;
      var atStart = strip.scrollLeft <= 0.5;
      var atEnd = strip.scrollLeft >= max - 0.5;
      if ((dir > 0 && atEnd) || (dir < 0 && atStart)) return;
      e.preventDefault();
      var now = Date.now();
      window.clearTimeout(wheelIdle);
      wheelIdle = window.setTimeout(function () { wheelAcc = 0; }, 180);
      if (now < wheelLock) return;
      wheelAcc += e.deltaY;
      if (Math.abs(wheelAcc) >= 24) {
        wheelAcc = 0;
        wheelLock = now + 380;
        stepStrip(dir);
      }
    }, { passive: false });

    /* drag to scroll (mouse / pen) — clicks are suppressed after a real drag */
    var dragging = false, dragMoved = false, dragStartX = 0, dragStartLeft = 0, dragId = null;
    strip.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "touch" || e.button !== 0) return;
      dragging = true; dragMoved = false; dragId = e.pointerId;
      dragStartX = e.clientX; dragStartLeft = strip.scrollLeft;
    });
    window.addEventListener("pointermove", function (e) {
      if (!dragging || e.pointerId !== dragId) return;
      var dx = e.clientX - dragStartX;
      if (!dragMoved && Math.abs(dx) > 5) { dragMoved = true; strip.classList.add("is-dragging"); }
      if (dragMoved) strip.scrollLeft = dragStartLeft - dx;
    });
    function endDrag(e) {
      if (!dragging) return;
      if (e && e.pointerId !== undefined && e.pointerId !== dragId) return;
      dragging = false;
      strip.classList.remove("is-dragging");
      if (dragMoved) {
        strip.setAttribute("data-dragged", "1");
        setTimeout(function () { strip.removeAttribute("data-dragged"); }, 90);
      }
    }
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);
    strip.addEventListener("click", function (e) {
      if (strip.getAttribute("data-dragged") === "1") { e.preventDefault(); e.stopPropagation(); }
    }, true);

    strip.addEventListener("input", updateStripBar);
    updateStripBar();
    window.addEventListener("resize", function () { requestAnimationFrame(updateStripBar); });
  }

  /* ---------- lineup interactive preview ---------- */
  var lineupRows = $$(".lrow[data-lineup]");
  if (lineupRows.length) {
    var slides = $$("[data-lineup-slide]");
    var infos = $$("[data-lineup-info]");
    var lvCur = document.getElementById("lvCur");
    var lvLink = document.getElementById("lvLink");
    var lvLinkText = document.getElementById("lvLinkText");
    var lineupMeta = {
      dol: { no: "01", name: "돌잔치" },
      outdoor: { no: "02", name: "야외촬영" },
      home: { no: "03", name: "홈스냅" }
    };
    var currentLineup = "dol";
    function setLineup(key) {
      if (!lineupMeta[key] || key === currentLineup) return;
      currentLineup = key;
      lineupRows.forEach(function (r) {
        var on = r.getAttribute("data-lineup") === key;
        r.classList.toggle("is-active", on);
        r.setAttribute("aria-pressed", on ? "true" : "false");
      });
      slides.forEach(function (s) { s.classList.toggle("is-active", s.getAttribute("data-lineup-slide") === key); });
      infos.forEach(function (s) { s.classList.toggle("is-active", s.getAttribute("data-lineup-info") === key); });
      if (lvCur) lvCur.textContent = lineupMeta[key].no;
      if (lvLink) lvLink.setAttribute("href", "gallery.html?cat=" + key);
      if (lvLinkText) lvLinkText.textContent = lineupMeta[key].name + " 작품 보기";
      setLineup.last = key;
    }
    setLineup.last = currentLineup;
    lineupRows.forEach(function (row) {
      var key = row.getAttribute("data-lineup");
      row.addEventListener("click", function () {
        var changed = key !== currentLineup;
        setLineup(key);
        if (changed && window.innerWidth <= 900 && !hoverFine) {
          var view = document.querySelector(".lineup-view");
          if (view) view.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        }
      });
      row.addEventListener("focus", function () {
        if (row.matches && row.matches(":focus-visible")) setLineup(key);
      });
      if (hoverFine) row.addEventListener("mouseenter", function () { setLineup(key); });
    });
  }

  /* ---------- gallery filter + lightbox ---------- */
  var galItems = $$(".gal-item");
  var filterBtns = $$("[data-filter]");
  var filterCount = document.getElementById("filterCount");
  var galEmpty = document.getElementById("galEmpty");
  var galGrid = document.getElementById("galGrid");
  var navCatLinks = $$("[data-nav-cat]");

  function visibleGal() { return galItems.filter(function (el) { return !el.hidden; }); }

  function applyFilter(cat, animate) {
    var valid = ["dol", "outdoor", "home"];
    cat = valid.indexOf(cat) !== -1 ? cat : "all";
    var shown = 0, toShow = [];
    galItems.forEach(function (el, i) {
      var on = cat === "all" || el.getAttribute("data-cat") === cat;
      el.hidden = !on;
      el.style.transitionDelay = "";
      el.classList.remove("is-entering");
      if (on) { shown++; toShow.push(el); }
    });
    if (animate && !reduce && galGrid) {
      void galGrid.offsetWidth;
      toShow.forEach(function (el, i) {
        el.classList.add("is-entering");
        el.style.transitionDelay = (i * 55) + "ms";
      });
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          toShow.forEach(function (el) { el.classList.remove("is-entering"); });
        });
      });
      window.setTimeout(function () {
        toShow.forEach(function (el) { el.style.transitionDelay = ""; });
      }, 1100 + toShow.length * 55);
    }
    filterBtns.forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-filter") === cat ? "true" : "false");
    });
    if (filterCount) filterCount.textContent = shown + "컷";
    if (galEmpty) galEmpty.hidden = shown !== 0;
    navCatLinks.forEach(function (a) {
      if (cat !== "all" && a.getAttribute("data-nav-cat") === cat) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  if (galItems.length) {
    galItems.forEach(function (el) {
      el.addEventListener("click", function () {
        var vis = visibleGal();
        openLb(collect(vis), vis.indexOf(el));
      });
    });
    filterBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        var cat = b.getAttribute("data-filter");
        applyFilter(cat, true);
        var url = new URL(window.location.href);
        if (cat === "all") url.searchParams.delete("cat");
        else url.searchParams.set("cat", cat);
        try { window.history.replaceState({}, "", url.toString()); } catch (e) {}
      });
    });
    var initial = new URLSearchParams(window.location.search).get("cat");
    applyFilter(initial || "all", false);
  }

  /* ---------- inquiry form (demo only — nothing is sent) ---------- */
  var form = document.getElementById("inquiryForm");
  if (form) {
    var success = document.getElementById("formSuccess");
    var successName = document.getElementById("successName");
    var phoneRe = /^[0-9]{9,11}$/;

    function mark(field, ok) {
      var wrap = field.closest(".field");
      if (wrap) wrap.classList.toggle("is-invalid", !ok);
      field.setAttribute("aria-invalid", ok ? "false" : "true");
    }
    form.addEventListener("input", function (e) {
      var t = e.target;
      if (t && t.closest) {
        var wrap = t.closest(".field");
        if (wrap && wrap.classList.contains("is-invalid")) {
          wrap.classList.remove("is-invalid");
          t.setAttribute("aria-invalid", "false");
        }
      }
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.elements["name"];
      var phone = form.elements["phone"];
      var type = form.elements["type"];
      var okName = name.value.trim().length >= 2;
      var okPhone = phoneRe.test(phone.value.replace(/[^0-9]/g, ""));
      var okType = type.value !== "";
      mark(name, okName);
      mark(phone, okPhone);
      mark(type, okType);
      if (!okName || !okPhone || !okType) {
        var firstBad = form.querySelector(".field.is-invalid input, .field.is-invalid select");
        if (firstBad) firstBad.focus();
        return;
      }
      if (successName) successName.textContent = name.value.trim() + "님, 문의가 접수되었습니다.";
      if (success) {
        success.classList.remove("is-visible");
        success.classList.add("is-visible");
        success.setAttribute("role", "status");
        success.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
      }
      form.reset();
      $$(".field.is-invalid", form).forEach(function (f) { f.classList.remove("is-invalid"); });
    });
  }

  /* ---------- FAQ accordion (smooth height) ---------- */
  var faqItems = $$(".faq details");
  function openFaq(d) {
    var a = d.querySelector(".a");
    d.open = true;
    if (!a || reduce || !a.animate) return;
    var h = a.scrollHeight;
    a.style.overflow = "hidden";
    var anim = a.animate([{ height: "0px" }, { height: h + "px" }], { duration: 340, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
    anim.onfinish = function () { a.style.overflow = ""; a.style.height = ""; };
  }
  function closeFaq(d) {
    var a = d.querySelector(".a");
    if (!a || reduce || !a.animate) { d.open = false; return; }
    var h = a.scrollHeight;
    a.style.overflow = "hidden";
    var anim = a.animate([{ height: h + "px" }, { height: "0px" }], { duration: 240, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
    anim.onfinish = function () { d.open = false; a.style.overflow = ""; a.style.height = ""; };
  }
  faqItems.forEach(function (d) {
    var sum = d.querySelector("summary");
    if (!sum) return;
    sum.addEventListener("click", function (e) {
      e.preventDefault();
      if (d.open || d.hasAttribute("data-closing")) return;
      faqItems.forEach(function (o) { if (o !== d && o.open) closeFaq(o); });
      openFaq(d);
    });
  });

  /* ---------- scroll-driven: progress hairline · parallax · words · rail ---------- */
  var progressBar = document.getElementById("progressBar");
  var parallaxEls = $$("[data-parallax]");
  var wordsEl = $("[data-words]");
  var wordSpans = [];
  if (wordsEl && !reduce) {
    var wt = wordsEl.textContent.trim().split(/\s+/);
    wordsEl.textContent = "";
    wt.forEach(function (w, i) {
      var s = document.createElement("span");
      s.className = "w";
      s.textContent = w;
      wordsEl.appendChild(s);
      if (i < wt.length - 1) wordsEl.appendChild(document.createTextNode(" "));
    });
    wordsEl.classList.add("is-words");
    wordSpans = $$(".w", wordsEl);
  }
  var procList = $(".proc-list");
  var procFill = document.getElementById("procFill");

  function onScroll() {
    var y = window.pageYOffset || docEl.scrollTop || 0;
    var max = docEl.scrollHeight - window.innerHeight;
    var p = max > 0 ? clamp(y / max, 0, 1) : 0;
    if (progressBar) progressBar.style.transform = "scaleX(" + p.toFixed(4) + ")";

    var vh = window.innerHeight;
    if (parallaxEls.length) {
      if (reduce || window.innerWidth <= 760) {
        parallaxEls.forEach(function (el) { var img = el.querySelector("img"); if (img) img.style.transform = ""; });
      } else {
        parallaxEls.forEach(function (el) {
          var img = el.querySelector("img");
          if (!img) return;
          var r = el.getBoundingClientRect();
          if (r.bottom < -120 || r.top > vh + 120) return;
          var delta = r.top + r.height / 2 - vh / 2;
          var speed = parseFloat(el.getAttribute("data-parallax")) || 0.06;
          var maxOff = r.height * 0.055;
          var off = clamp(-delta * speed, -maxOff, maxOff);
          img.style.transform = "translate3d(0," + off.toFixed(2) + "px,0)";
        });
      }
    }
    if (wordSpans.length) {
      var wr = wordsEl.getBoundingClientRect();
      var total = wr.height + vh * 0.42;
      var wp = clamp((vh * 0.82 - wr.top) / total, 0, 1);
      var n = wordSpans.length;
      var lit = wp * n;
      for (var i = 0; i < n; i++) {
        wordSpans[i].style.opacity = (0.16 + 0.84 * clamp(lit - i, 0, 1)).toFixed(3);
      }
    }
    if (procFill && procList) {
      var pr = procList.getBoundingClientRect();
      var pp = clamp((vh * 0.86 - pr.top) / (pr.height + vh * 0.3), 0, 1);
      procFill.style.transform = "scaleY(" + pp.toFixed(4) + ")";
    }
  }
  var ticking = false;
  function requestTick() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; onScroll(); });
  }
  window.addEventListener("scroll", requestTick, { passive: true });
  window.addEventListener("resize", requestTick);
  window.addEventListener("load", requestTick);
  onScroll();

  /* ---------- current year ---------- */
  $$("[data-year]").forEach(function (el) { el.textContent = String(new Date().getFullYear()); });
})();
