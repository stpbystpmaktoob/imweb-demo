/* 돌스냅 DOLSNAP — shared interactions (menu drawer · reveal · gallery filter · lightbox · inquiry form) */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
    drawer.addEventListener("click", function (e) {
      if (e.target.closest("a")) setDrawer(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) setDrawer(false);
    });
  }

  /* ---------- scroll reveal ---------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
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
  var lbList = [];
  var lbIndex = 0;
  var lastFocus = null;

  function renderLb() {
    var item = lbList[lbIndex];
    if (!item) return;
    lbImg.src = item.src;
    lbImg.alt = item.alt || "";
    lbTitle.textContent = item.title || "";
    lbMeta.textContent = item.meta || "";
    lbCount.textContent = (lbIndex + 1) + " / " + lbList.length;
  }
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
  }

  /* collect items from a set of trigger elements */
  function collect(triggers) {
    return triggers.map(function (t) {
      var img = t.querySelector("img");
      return {
        src: t.getAttribute("data-full") || (img ? img.getAttribute("src") : ""),
        alt: img ? img.getAttribute("alt") : "",
        title: t.getAttribute("data-title") || "",
        meta: t.getAttribute("data-meta") || "",
        el: t
      };
    });
  }

  /* best-snaps strip on index */
  var bestItems = Array.prototype.slice.call(document.querySelectorAll("[data-best]"));
  if (bestItems.length && lb) {
    var bestList = collect(bestItems);
    bestItems.forEach(function (el, i) {
      el.addEventListener("click", function () { openLb(bestList, i); });
    });
  }

  /* gallery page filter + lightbox */
  var galItems = Array.prototype.slice.call(document.querySelectorAll(".gal-item"));
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));
  var filterCount = document.getElementById("filterCount");
  var galEmpty = document.getElementById("galEmpty");
  var navCatLinks = Array.prototype.slice.call(document.querySelectorAll("[data-nav-cat]"));

  function visibleGal() {
    return galItems.filter(function (el) { return !el.hidden; });
  }
  function applyFilter(cat) {
    cat = cat || "all";
    var shown = 0;
    galItems.forEach(function (el) {
      var on = cat === "all" || el.getAttribute("data-cat") === cat;
      el.hidden = !on;
      if (on) shown++;
    });
    filterBtns.forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-filter") === cat ? "true" : "false");
    });
    if (filterCount) filterCount.textContent = shown + "컷";
    if (galEmpty) galEmpty.hidden = shown !== 0;
    // nav highlight for the three category menus
    navCatLinks.forEach(function (a) {
      if (cat !== "all" && a.getAttribute("data-nav-cat") === cat) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  if (galItems.length) {
    galItems.forEach(function (el) {
      el.addEventListener("click", function () {
        var vis = visibleGal();
        var list = collect(vis);
        openLb(list, vis.indexOf(el));
      });
    });
    filterBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        var cat = b.getAttribute("data-filter");
        applyFilter(cat);
        var url = new URL(window.location.href);
        if (cat === "all") url.searchParams.delete("cat");
        else url.searchParams.set("cat", cat);
        try { window.history.replaceState({}, "", url.toString()); } catch (e) {}
      });
    });
    var initial = new URLSearchParams(window.location.search).get("cat");
    var valid = ["dol", "outdoor", "home"];
    applyFilter(valid.indexOf(initial) !== -1 ? initial : "all");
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
        success.classList.add("is-visible");
        success.setAttribute("role", "status");
        success.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
      }
      form.reset();
      form.querySelectorAll(".field.is-invalid").forEach(function (f) { f.classList.remove("is-invalid"); });
    });
  }

  /* current year */
  var yearEls = document.querySelectorAll("[data-year]");
  yearEls.forEach(function (el) { el.textContent = String(new Date().getFullYear()); });
})();
