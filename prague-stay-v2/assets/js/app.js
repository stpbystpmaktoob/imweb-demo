/* PRAGUE STAY — 공통 스크립트 + 페이지별 로직 (Design Study 2027 · theme a|b|c) */
(function () {
  "use strict";
  var PS = window.PS || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var DAYS = ["일", "월", "화", "수", "목", "금", "토"];
  var THEMES = ["a", "b", "c"];

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function toISO(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function fromISO(s) { var p = s.split("-").map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function fmtDate(s) { if (!s) return "—"; var d = fromISO(s); return d.getFullYear() + ". " + (d.getMonth() + 1) + ". " + d.getDate() + "."; }
  function fmtDateW(s) { if (!s) return "—"; var d = fromISO(s); return (d.getMonth() + 1) + "월 " + d.getDate() + "일 (" + DAYS[d.getDay()] + ")"; }
  function nightsBetween(a, b) { if (!a || !b) return 0; var n = Math.round((fromISO(b) - fromISO(a)) / 86400000); return n > 0 ? n : 0; }
  function roomById(id) { for (var i = 0; i < PS.rooms.length; i++) if (PS.rooms[i].id === id) return PS.rooms[i]; return null; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- Theme (?theme=a|b|c) ---------- */
  function getTheme() {
    var q = new URLSearchParams(location.search).get("theme");
    q = (q || "").toLowerCase();
    if (THEMES.indexOf(q) >= 0) return q;
    try { var s = sessionStorage.getItem("ps-theme"); if (THEMES.indexOf(s) >= 0) return s; } catch (e) {}
    return (document.documentElement.getAttribute("data-theme") || "a");
  }
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    try { sessionStorage.setItem("ps-theme", t); } catch (e) {}
    $$("[data-theme-link]").forEach(function (a) {
      var on = a.getAttribute("data-theme-link") === t;
      a.classList.toggle("on", on);
      if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      /* keep other query params (e.g. ?id=double) on theme switch */
      try {
        var p = new URLSearchParams(location.search);
        p.set("theme", a.getAttribute("data-theme-link"));
        a.setAttribute("href", location.pathname.split("/").pop() + "?" + p.toString());
      } catch (e) {}
    });
    /* carry theme across internal page links */
    $$("a[href]").forEach(function (a) {
      if (a.hasAttribute("data-theme-link")) return;
      var h = a.getAttribute("href");
      if (!h || /^(https?:|mailto:|tel:|#|javascript:)/i.test(h)) return;
      try {
        var u = new URL(h, location.href);
        if (u.origin !== location.origin) return;
        u.searchParams.set("theme", t);
        a.setAttribute("href", u.pathname.split("/").pop() + u.search + u.hash);
      } catch (e) {}
    });
  }
  var currentTheme = getTheme();
  applyTheme(currentTheme);
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-theme-link]");
    if (a) { try { sessionStorage.setItem("ps-theme", a.getAttribute("data-theme-link")); } catch (err) {} }
  });

  /* ---------- Header on scroll ---------- */
  var head = $(".site-head");
  var chatBtnEl = $("#chat-btn");
  var pageKind = document.body.getAttribute("data-page") || "";
  if (head) {
    var onScroll = function () {
      var y = window.scrollY || window.pageYOffset || 0;
      head.classList.toggle("scrolled", y > 30);
      if (chatBtnEl) {
        var hide = (pageKind === "home" && y < window.innerHeight * 0.72) || (pageKind === "detail" && y < 360);
        chatBtnEl.classList.toggle("tuck", hide);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();
  }

  /* ---------- Mobile drawer ---------- */
  var menuBtn = $("[data-menu]");
  var drawer = $("#drawer");
  if (menuBtn && drawer) {
    var setDrawer = function (open) {
      drawer.classList.toggle("open", open);
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.classList.toggle("no-scroll", open);
    };
    menuBtn.addEventListener("click", function () { setDrawer(!drawer.classList.contains("open")); });
    $$("a", drawer).forEach(function (a) { a.addEventListener("click", function () { setDrawer(false); }); });
    window.addEventListener("keydown", function (e) { if (e.key === "Escape" && drawer.classList.contains("open")) setDrawer(false); });
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = $$("[data-reveal]");
  if (reveals.length) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -5% 0px" });
      reveals.forEach(function (el) { io.observe(el); });
    } else {
      reveals.forEach(function (el) { el.classList.add("in"); });
    }
  }

  /* ---------- Hero search defaults ---------- */
  function initHeroSearch() {
    var f = $("#hero-search");
    if (!f) return;
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var i = $("#hs-in"), o = $("#hs-out");
    if (!i || !o) return;
    i.min = toISO(addDays(today, 1)); o.min = toISO(addDays(today, 2));
    i.value = toISO(addDays(today, 14)); o.value = toISO(addDays(today, 17));
    i.addEventListener("change", function () {
      o.min = i.value ? toISO(addDays(fromISO(i.value), 1)) : toISO(addDays(today, 2));
      if (nightsBetween(i.value, o.value) <= 0) o.value = toISO(addDays(fromISO(i.value), 1));
    });
  }

  /* ---------- Modal ---------- */
  var modal = $("#modal");
  var lastFocus = null;
  function openModal(title, html, opts) {
    if (!modal) return;
    opts = opts || {};
    $("#modal-kicker").textContent = opts.kicker || "시안 데모";
    $("#modal-title").textContent = title;
    $("#modal-body").innerHTML = html;
    var act = $(".modal-actions", modal);
    act.innerHTML = "";
    (opts.actions || [{ label: "확인", close: true }]).forEach(function (a) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "btn " + (a.cls || "btn-solid");
      b.textContent = a.label;
      if (a.close !== false) b.setAttribute("data-close", "");
      if (a.onClick) b.addEventListener("click", a.onClick);
      act.appendChild(b);
    });
    lastFocus = document.activeElement;
    modal.hidden = false;
    requestAnimationFrame(function () { modal.classList.add("open"); });
    var f = $(".modal-card button, .modal-card .btn", modal);
    if (f) f.focus();
  }
  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.classList.remove("open");
    setTimeout(function () { modal.hidden = true; }, 220);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target.closest("[data-close]")) closeModal();
    });
    window.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });
  }

  /* ---------- Chat widget ---------- */
  var chatBtn = $("#chat-btn"), chatPanel = $("#chat-panel");
  if (chatBtn && chatPanel) {
    var setChat = function (open) {
      chatPanel.classList.toggle("open", open);
      chatBtn.setAttribute("aria-expanded", open ? "true" : "false");
      chatPanel.setAttribute("aria-hidden", open ? "false" : "true");
    };
    chatBtn.addEventListener("click", function (e) { e.stopPropagation(); setChat(!chatPanel.classList.contains("open")); });
    var cc = $("#chat-close");
    if (cc) cc.addEventListener("click", function () { setChat(false); });
    document.addEventListener("click", function (e) {
      if (chatPanel.classList.contains("open") && !e.target.closest("#chat-panel") && !e.target.closest("#chat-btn")) setChat(false);
    });
    $$("[data-kakao]", chatPanel).forEach(function (b) {
      b.addEventListener("click", function () {
        setChat(false);
        openModal("카카오톡 채널 상담", "<p>실제 오픈 시에는 <b>카카오톡 채널 " + esc(PS.config.kakao) + "</b>로 바로 연결되는 상담 창이 열립니다.</p><p class=\"cap\">지금은 시안 데모라 실제 채널로 연결되지 않습니다.</p>");
      });
    });
  }

  /* ---------- Generic gallery lightbox (home mosaic etc.) ---------- */
  function initGenericLightbox() {
    var triggers = $$("[data-lightbox]");
    if (!triggers.length) return;
    var group = triggers[0].getAttribute("data-lb-group") || "gallery";
    var items = triggers.filter(function (t) { return (t.getAttribute("data-lb-group") || "gallery") === group; });
    var lb = $("#lb"), lbImg = $("#lb-img"), lbCap = $("#lb-cap"), lbCount = $("#lb-count");
    if (!lb || !lbImg) return;
    var idx = 0, open = false;
    function show(i) {
      idx = (i + items.length) % items.length;
      var el = items[idx];
      lbImg.src = el.getAttribute("data-src");
      lbImg.alt = el.getAttribute("data-cap") || "";
      if (lbCap) lbCap.textContent = el.getAttribute("data-cap") || "";
      if (lbCount) lbCount.textContent = (idx + 1) + " / " + items.length;
    }
    function setOpen(v) {
      open = v; lb.classList.toggle("open", v); lb.setAttribute("aria-hidden", v ? "false" : "true");
      document.body.classList.toggle("no-scroll", v);
    }
    items.forEach(function (el, i) {
      el.addEventListener("click", function () { show(i); setOpen(true); });
    });
    var lx = $("#lb-x"), lp = $("#lb-prev"), ln = $("#lb-next");
    if (lx) lx.addEventListener("click", function () { setOpen(false); });
    if (lp) lp.addEventListener("click", function (e) { e.stopPropagation(); show(idx - 1); });
    if (ln) ln.addEventListener("click", function (e) { e.stopPropagation(); show(idx + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) setOpen(false); });
    window.addEventListener("keydown", function (e) {
      if (!open) return;
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowLeft") show(idx - 1);
      if (e.key === "ArrowRight") show(idx + 1);
    });
  }

  /* ---------- Room detail page ---------- */
  function initDetail() {
    var root = $("#detail-root");
    if (!root) return;
    var qs = new URLSearchParams(location.search);
    var room = roomById(qs.get("id")) || PS.rooms[0];

    document.title = room.name + " — PRAGUE STAY 프라하 한인민박";
    $$("[data-crumb-room]").forEach(function (el) { el.textContent = room.name; });

    var txt = {
      "[data-rd=en]": room.en, "[data-rd=name]": room.name, "[data-rd=lead]": room.short,
      "[data-rd=desc]": room.desc, "[data-rd=guests]": room.guests + "인", "[data-rd=size]": room.size + "㎡",
      "[data-rd=beds]": room.beds, "[data-rd=bath]": room.bath, "[data-rd=view]": room.view,
      "[data-rd=low]": "€" + room.low, "[data-rd=high]": "€" + room.high
    };
    Object.keys(txt).forEach(function (s) { var el = $(s, root); if (el) el.textContent = txt[s]; });

    var mainImg = $("#g-main-img"), count = $("#g-count"), thumbs = $("#g-thumbs");
    var idx = 0;
    function show(i) {
      idx = (i + room.images.length) % room.images.length;
      var im = room.images[idx];
      mainImg.src = "assets/img/" + im.src; mainImg.alt = room.name + " – " + im.cap;
      count.textContent = (idx + 1) + " / " + room.images.length;
      $$(".g-thumb", thumbs).forEach(function (b, n) { b.classList.toggle("on", n === idx); });
      var capEl = $("#lb-cap"); if (capEl) capEl.textContent = im.cap;
      var lbCount = $("#lb-count"); if (lbCount) lbCount.textContent = (idx + 1) + " / " + room.images.length;
      var lbImg = $("#lb-img"); if (lbImg) { lbImg.src = "assets/img/" + im.src; lbImg.alt = im.cap; }
    }
    room.images.forEach(function (im, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "g-thumb" + (i === 0 ? " on" : "");
      b.setAttribute("aria-label", im.cap + " 사진 보기");
      b.innerHTML = '<img src="assets/img/' + im.src + '" alt="' + esc(im.cap) + '" loading="lazy">';
      b.addEventListener("click", function () { show(i); });
      thumbs.appendChild(b);
    });
    show(0);

    /* lightbox */
    var lb = $("#lb"), lbOpen = false;
    function setLb(open) {
      lbOpen = open; lb.classList.toggle("open", open);
      lb.setAttribute("aria-hidden", open ? "false" : "true");
      document.body.classList.toggle("no-scroll", open);
    }
    var gOpen = $("#g-open"), gMain = $("#g-main");
    if (gOpen) gOpen.addEventListener("click", function () { setLb(true); });
    if (gMain) {
      gMain.addEventListener("click", function () { setLb(true); });
      gMain.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setLb(true); } });
    }
    var lbx = $("#lb-x"), lbp = $("#lb-prev"), lbn = $("#lb-next");
    if (lbx) lbx.addEventListener("click", function () { setLb(false); });
    if (lbp) lbp.addEventListener("click", function (e) { e.stopPropagation(); show(idx - 1); });
    if (lbn) lbn.addEventListener("click", function (e) { e.stopPropagation(); show(idx + 1); });
    if (lb) lb.addEventListener("click", function (e) { if (e.target === lb) setLb(false); });
    window.addEventListener("keydown", function (e) {
      if (!lbOpen) return;
      if (e.key === "Escape") setLb(false);
      if (e.key === "ArrowLeft") show(idx - 1);
      if (e.key === "ArrowRight") show(idx + 1);
    });

    /* amenities */
    var am = $("#d-amen");
    if (am) room.amenities.forEach(function (a) { var li = document.createElement("li"); li.textContent = a; am.appendChild(li); });

    /* booking links */
    $$("[data-book-room]").forEach(function (a) { a.href = "booking.html?room=" + room.id; });
    $$("[data-kakao]").forEach(function (b) {
      if (b.closest("#chat-panel")) return;
      b.addEventListener("click", function () {
        openModal("카카오톡 채널 상담", "<p><b>" + esc(room.name) + "</b>의 빈 객실과 요금을 카카오톡 채널 " + esc(PS.config.kakao) + "에서 바로 확인하실 수 있습니다.</p><p class=\"cap\">지금은 시안 데모라 실제 채널로 연결되지 않습니다.</p>");
      });
    });

    /* other rooms */
    var other = $("#other-rooms");
    if (other) {
      var others = PS.rooms.filter(function (r) { return r.id !== room.id; }).slice(0, 3);
      others.forEach(function (r) {
        var a = document.createElement("a");
        a.href = "room-detail.html?id=" + r.id;
        a.innerHTML = '<figure><img src="assets/img/' + r.images[0].src + '" alt="' + esc(r.name) + '" loading="lazy"></figure>' +
          '<h4>' + esc(r.name) + '<span>' + esc(r.en) + '</span></h4>' +
          '<p>' + r.guests + '인 · ' + r.size + '㎡ · ' + esc(r.beds) + ' — 비수기 €' + r.low + ' / 성수기 €' + r.high + '</p>';
        other.appendChild(a);
      });
    }
  }

  /* ---------- Rooms filter ---------- */
  function initRooms() {
    var tabs = $$(".filter");
    if (!tabs.length) return;
    tabs.forEach(function (t) {
      t.addEventListener("click", function () {
        tabs.forEach(function (x) { x.classList.toggle("on", x === t); x.setAttribute("aria-pressed", x === t ? "true" : "false"); });
        var f = t.getAttribute("data-filter");
        $$(".room-row").forEach(function (row) { row.classList.toggle("hide", f !== "all" && row.getAttribute("data-guests") !== f); });
      });
    });
  }

  /* ---------- Booking ---------- */
  function initBooking() {
    var form = $("#bk-form");
    if (!form) return;
    var selRoom = $("#bk-room"), selGuests = $("#bk-guests"), inEl = $("#bk-in"), outEl = $("#bk-out");
    var qs = new URLSearchParams(location.search);

    var today = new Date(); today.setHours(0, 0, 0, 0);
    var dIn = addDays(today, 14), dOut = addDays(today, 17);
    inEl.min = toISO(addDays(today, 1)); outEl.min = toISO(addDays(today, 2));
    inEl.value = qs.get("in") && nightsBetween(qs.get("in"), "2099-01-01") > 0 ? qs.get("in") : toISO(dIn);
    outEl.value = qs.get("out") && nightsBetween(inEl.value, qs.get("out")) > 0 ? qs.get("out") : toISO(dOut);
    var presetRoom = qs.get("room") && roomById(qs.get("room")) ? qs.get("room") : null;
    if (!presetRoom && qs.get("guests")) {
      var want = Number(qs.get("guests")) || 1, best = null;
      PS.rooms.forEach(function (r) { if (r.guests >= want && (!best || r.guests < best.guests)) best = r; });
      if (want > 2 && best) presetRoom = best.id;
    }

    function fillGuests(room, keep) {
      var cur = keep ? Number(selGuests.value) : Math.min(2, room.guests);
      selGuests.innerHTML = "";
      for (var i = 1; i <= room.guests; i++) {
        var o = document.createElement("option"); o.value = i; o.textContent = i + "명"; selGuests.appendChild(o);
      }
      selGuests.value = String(Math.min(Math.max(cur || 1, 1), room.guests));
    }
    fillGuests(roomById(presetRoom) || PS.rooms[0], false);
    if (presetRoom) selRoom.value = presetRoom;
    if (qs.get("guests")) { selGuests.value = String(Math.min(Number(qs.get("guests")) || 1, roomById(selRoom.value).guests)); }

    var bs = {
      thumb: $("#bs-thumb"), name: $("#bs-name"), en: $("#bs-en"),
      cin: $("#bs-in"), cout: $("#bs-out"), nights: $("#bs-nights"), guests: $("#bs-guests"),
      break: $("#bs-break"), total: $("#bs-total")
    };

    function compute() {
      var room = roomById(selRoom.value) || PS.rooms[0];
      var a = inEl.value, b = outEl.value;
      var n = nightsBetween(a, b);
      var peak = 0, low = 0, sum = 0;
      if (n > 0) {
        var d = fromISO(a);
        for (var i = 0; i < n; i++) {
          var iso = toISO(addDays(d, i));
          if (PS.isPeak(iso)) { peak++; sum += room.high; } else { low++; sum += room.low; }
        }
      }
      return { room: room, a: a, b: b, n: n, peak: peak, low: low, sum: sum };
    }

    function render() {
      var c = compute();
      bs.thumb.src = "assets/img/" + c.room.images[0].src;
      bs.thumb.alt = c.room.name;
      bs.name.textContent = c.room.name;
      bs.en.textContent = c.room.en + " · " + c.room.guests + "인 · " + c.room.size + "㎡";
      bs.cin.textContent = c.a ? fmtDate(c.a) : "—";
      bs.cout.textContent = c.b ? fmtDate(c.b) : "—";
      bs.nights.textContent = c.n > 0 ? c.n + "박" : "—";
      bs.guests.textContent = selGuests.value + "명";

      var parts = [];
      if (c.n > 0) {
        if (c.peak > 0) parts.push("성수기 " + c.peak + "박 × €" + c.room.high);
        if (c.low > 0) parts.push("비수기 " + c.low + "박 × €" + c.room.low);
        bs.break.textContent = parts.join("  +  ");
        bs.total.innerHTML = "€" + c.sum + "<small>" + (c.n > 0 ? " / " + c.n + "박" : "") + "</small>";
      } else {
        bs.break.textContent = "체크아웃 날짜는 체크인 다음 날 이후로 선택해 주세요.";
        bs.total.innerHTML = "€0<small></small>";
      }

      outEl.min = c.a ? toISO(addDays(fromISO(c.a), 1)) : "";
      var bad = c.a && c.b && c.n <= 0;
      fieldErr(outEl, bad ? "체크아웃은 체크인 다음 날 이후여야 합니다." : "");
    }

    function fieldErr(el, msg) {
      var f = el.closest(".field"); if (!f) return;
      f.classList.toggle("err", !!msg);
      var m = $(".msg", f); if (m) m.textContent = msg || "";
    }

    selRoom.addEventListener("change", function () { fillGuests(roomById(selRoom.value), true); render(); });
    selGuests.addEventListener("change", render);
    inEl.addEventListener("change", function () { if (nightsBetween(inEl.value, outEl.value) <= 0) outEl.value = toISO(addDays(fromISO(inEl.value), 1)); render(); });
    outEl.addEventListener("change", render);
    inEl.addEventListener("input", render);
    outEl.addEventListener("input", render);

    $$("input, select, textarea", form).forEach(function (el) {
      var clear = function () {
        var f = el.closest(".field"); if (f) f.classList.remove("err");
        if (el.type === "checkbox") el.closest(".check").classList.remove("err");
      };
      el.addEventListener("input", clear); el.addEventListener("change", clear);
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var c = compute();
      var ok = true, firstBad = null;
      function bad(el, msg) { fieldErr(el, msg); ok = false; if (!firstBad) firstBad = el; }
      function good(el) { fieldErr(el, ""); }

      if (!c.a) bad(inEl, "체크인 날짜를 선택해 주세요."); else good(inEl);
      if (!c.b) bad(outEl, "체크아웃 날짜를 선택해 주세요."); else if (c.n <= 0) bad(outEl, "체크아웃은 체크인 다음 날 이후여야 합니다."); else good(outEl);
      var name = $("#bk-name"), phone = $("#bk-phone"), email = $("#bk-email"), agree = $("#bk-agree");
      if (!name.value.trim()) bad(name, "성함을 입력해 주세요."); else good(name);
      if (!phone.value.trim()) bad(phone, "연락처(전화번호 또는 카카오톡 ID)를 입력해 주세요."); else good(phone);
      if (email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) bad(email, "이메일 형식을 확인해 주세요."); else good(email);
      var agWrap = agree.closest(".check");
      agWrap.classList.toggle("err", !agree.checked);
      if (!agree.checked) { ok = false; if (!firstBad) firstBad = agree; }

      if (!ok) { if (firstBad) { firstBad.scrollIntoView({ behavior: "smooth", block: "center" }); if (firstBad.focus) firstBad.focus({ preventScroll: true }); } return; }

      var room = c.room;
      var req = $("#bk-req").value.trim();
      var parts = [];
      if (c.peak > 0) parts.push("성수기 " + c.peak + "박 × €" + room.high);
      if (c.low > 0) parts.push("비수기 " + c.low + "박 × €" + room.low);
      var summary =
        '<div class="sum">' +
        '<div><span>객실</span><b>' + esc(room.name) + ' (' + esc(room.en) + ')</b></div>' +
        '<div><span>체크인</span><b>' + fmtDateW(c.a) + ' 15:00~22:00</b></div>' +
        '<div><span>체크아웃</span><b>' + fmtDateW(c.b) + ' 11:00</b></div>' +
        '<div><span>인원 / 숙박</span><b>' + selGuests.value + '명 · ' + c.n + '박</b></div>' +
        '<div><span>요금 계산</span><b>' + esc(parts.join(" + ")) + '</b></div>' +
        '<div class="tt"><span>예상 합계 (조식·VAT 포함)</span><b>€' + c.sum + '</b></div>' +
        '</div>' +
        '<p>신청하신 내용을 관리자가 확인한 뒤 <b>24시간 안에</b> 빈 객실과 최종 금액을 카카오톡 또는 이메일로 안내해 드립니다.</p>' +
        '<p class="cap">이 화면은 시안 데모입니다. 실제 예약이나 결제는 전송되지 않았습니다.</p>';
      openModal("예약 신청 내용을 확인해 주세요", summary, {
        kicker: "예약 신청 · 시안 데모",
        actions: [
          { label: "요약 복사", cls: "btn-line", close: false, onClick: function () {
              var text = "[PRAGUE STAY 예약 신청(데모)]\n객실: " + room.name + "\n체크인: " + c.a + "\n체크아웃: " + c.b + "\n인원: " + selGuests.value + "명 (" + c.n + "박)\n예상 합계: €" + c.sum + "\n성함: " + name.value.trim() + "\n연락처: " + phone.value.trim() + (req ? "\n요청: " + req : "");
              var done = function () { var b = $$(".modal-actions .btn")[0]; if (b) b.textContent = "복사됨 ✓"; };
              if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () {});
            } },
          { label: "확인", cls: "btn-solid", close: true }
        ]
      });
    });

    render();
  }

  /* ---------- FAQ + notices + contact ---------- */
  function initFaq() {
    var nList = $("#notice-list");
    if (nList && PS.notices) {
      PS.notices.forEach(function (n) {
        var d = document.createElement("article");
        d.className = "notice-item";
        d.innerHTML = '<button class="notice-head" type="button" aria-expanded="false">' +
          '<span class="nd">' + n.date.replace(/-/g, ".") + '</span>' +
          '<span class="nc">' + esc(n.cat) + '</span>' +
          '<span class="nt">' + esc(n.title) + '</span>' +
          '<span class="ni" aria-hidden="true">펼치기 +</span></button>' +
          '<div class="notice-body"><div class="notice-body-in">' + n.body.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join("") + '</div></div>';
        nList.appendChild(d);
      });
    }
    var fList = $("#faq-list");
    if (fList && PS.faqs) {
      PS.faqs.forEach(function (f) {
        var d = document.createElement("div");
        d.className = "acc"; d.setAttribute("data-cat", f.cat);
        d.innerHTML = '<button class="acc-btn" type="button" aria-expanded="false"><span class="q" aria-hidden="true">Q</span><span class="qt">' + esc(f.q) + '</span><span class="ic" aria-hidden="true"></span></button>' +
          '<div class="acc-body"><div class="acc-body-in"><p>' + f.a + '</p></div></div>';
        fList.appendChild(d);
      });
    }
    var tabsBox = $("#faq-tabs");
    if (tabsBox && PS.faqCats) {
      PS.faqCats.forEach(function (c, i) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "faq-tab" + (i === 0 ? " on" : "");
        b.setAttribute("role", "tab"); b.setAttribute("data-cat", c);
        b.setAttribute("aria-selected", i === 0 ? "true" : "false");
        b.textContent = c;
        tabsBox.appendChild(b);
      });
    }

    var tabs = $$(".faq-tab");
    tabs.forEach(function (t) {
      t.addEventListener("click", function () {
        tabs.forEach(function (x) { x.classList.toggle("on", x === t); x.setAttribute("aria-selected", x === t ? "true" : "false"); });
        var c = t.getAttribute("data-cat");
        $$(".acc").forEach(function (a) { a.classList.toggle("hide", c !== "전체" && a.getAttribute("data-cat") !== c); });
      });
    });

    $$(".acc-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        var item = b.closest(".acc");
        var open = item.classList.toggle("open");
        b.setAttribute("aria-expanded", open ? "true" : "false");
      });
    });
    $$(".notice-head").forEach(function (b) {
      b.addEventListener("click", function () {
        var item = b.closest(".notice-item");
        var open = item.classList.toggle("open");
        b.setAttribute("aria-expanded", open ? "true" : "false");
      });
    });

    var cf = $("#ct-form");
    if (cf) {
      $$("input, textarea, select", cf).forEach(function (el) {
        el.addEventListener("input", function () {
          var f = el.closest(".field"); if (f) f.classList.remove("err");
          if (el.type === "checkbox") el.closest(".check").classList.remove("err");
        });
      });
      cf.addEventListener("submit", function (e) {
        e.preventDefault();
        var ok = true, firstBad = null;
        function bad(el, msg) { var f = el.closest(".field"); f.classList.add("err"); var m = $(".msg", f); if (m) m.textContent = msg; ok = false; if (!firstBad) firstBad = el; }
        function good(el) { var f = el.closest(".field"); f.classList.remove("err"); }
        var n = $("#ct-name"), c = $("#ct-contact"), m = $("#ct-msg"), ag = $("#ct-agree");
        if (!n.value.trim()) bad(n, "성함을 입력해 주세요."); else good(n);
        if (!c.value.trim()) bad(c, "연락처를 입력해 주세요."); else good(c);
        if (!m.value.trim()) bad(m, "문의 내용을 입력해 주세요."); else good(m);
        ag.closest(".check").classList.toggle("err", !ag.checked);
        if (!ag.checked) ok = false;
        if (!ok) { if (firstBad) { firstBad.focus(); } return; }
        openModal("문의가 접수되었습니다", "<p>남겨 주신 연락처로 <b>영업시간(체코 현지 09:00~21:00)</b> 안에 답변드립니다.</p><p class=\"cap\">이 화면은 시안 데모입니다. 문의 내용은 실제로 전송되지 않았습니다.</p>", { kicker: "1:1 문의 · 시안 데모" });
        cf.reset();
      });
    }

    var pb = $("#privacy-btn");
    if (pb) {
      pb.addEventListener("click", function (e) {
        e.preventDefault(); e.stopPropagation();
        openModal("개인정보 수집·이용 안내", "<p>예약 확인을 위해 아래 항목을 수집합니다.</p><p><b>수집 항목</b> 성함, 연락처(전화번호 또는 카카오톡 ID), 이메일(선택), 요청 사항</p><p><b>이용 목적</b> 빈 객실 확인, 요금 안내, 예약 확정 및 체크인 안내</p><p><b>보유 기간</b> 숙박 완료 후 6개월</p><p class=\"cap\">이 화면은 시안 데모입니다. 입력하신 내용은 전송·저장되지 않습니다.</p>", { kicker: "시안 데모", actions: [{ label: "확인", close: true }] });
      });
    }
  }

  /* ---------- Forms keep theme (?theme=) on GET submit ---------- */
  function initFormTheme() {
    $$("form[action]").forEach(function (f) {
      var act = f.getAttribute("action") || "";
      if (/^(https?:|mailto:|tel:)/i.test(act)) return;
      var h = document.createElement("input");
      h.type = "hidden"; h.name = "theme"; h.value = currentTheme;
      f.appendChild(h);
    });
  }

  /* ---------- Kakao buttons outside chat panel / detail ---------- */
  function initKakaoButtons() {
    $$("[data-kakao]").forEach(function (b) {
      if (b.closest("#chat-panel") || b.closest("#detail-root")) return;
      b.addEventListener("click", function () {
        openModal("카카오톡 채널 상담", "<p>실제 오픈 시에는 <b>카카오톡 채널 " + esc(PS.config.kakao) + "</b>로 바로 연결되는 상담 창이 열립니다.</p><p class=\"cap\">지금은 시안 데모라 실제 채널로 연결되지 않습니다.</p>");
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    applyTheme(currentTheme);
    initFormTheme();
    initKakaoButtons();
    initHeroSearch();
    initGenericLightbox();
    initDetail();
    initRooms();
    initBooking();
    initFaq();
  });
})();
