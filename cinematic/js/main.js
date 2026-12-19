/* ============================================================
   Z & M · cinematic engagement invitation
   ALL event information is configurable here.
   ============================================================ */
var CONFIG = {
  /* palette: 'emerald' (her choice) | 'noir' */
  theme: "emerald",
  themes: {
    emerald: {
      bg: "#03130f", bg2: "#062019", bg3: "#0a2a22", bg4: "#0e3a2e",
      ink: "#f4fbf7", muted: "#a9c4b9", gold: "#d4af37", goldL: "#f7e6ae"
    },
    noir: {
      bg: "#050506", bg2: "#0d0d10", bg3: "#16161a", bg4: "#1d1d22",
      ink: "#f5f2ea", muted: "#b0b0b8", gold: "#d4af37", goldL: "#f7e6ae"
    }
  },

  event: {
    iso: "2027-01-18T17:00:00+02:00",   /* the real instant — drives the countdown */
    hour24: 17,                          /* 17 = 5 PM · 19 = 7 PM */
    meridiem: "PM",                      /* "AM" | "PM" */
    dateDot: "18.01.2027",
    dateAr: "الاثنين ١٨ يناير ٢٠٢٧",
    dateEn: "Monday, 18 January 2027",
    timeAr: "٥:٠٠ مساءً",
    timeEn: "5:00 PM"
  },

  couple: { brideAr: "زينب", groomAr: "محمد", brideEn: "Zainab", groomEn: "Mohamed", logo: "Z & M" },

  venue: {
    nameAr: "قاعة سيفين ستارز",
    nameEn: "Seven Star Hall",
    addrAr: "العباسية – القاهرة – مصر",
    addrEn: "Abbasseya – Cairo – Egypt",
    // Verified pin: "قاعة سفن ستار - seven stars", Google Maps place inside
    // حديقة اللواء عادل محمد أبو الحديد, ~180 m from مسجد النور, Abbassia.
    mapUrl: "https://www.google.com/maps/place/%D9%82%D8%A7%D8%B9%D8%A9+%D8%B3%D9%81%D9%86+%D8%B3%D8%AA%D8%A7%D8%B1+-+seven+stars/@30.0742835,31.2840195,17z/data=!4m2!3m1!1s0x14583f0052400529:0xdf9680ff7c0e1753"
  },

  music: { src: "audio/piano.mp3", volume: 0.55 },
  crystal: { text: "Z & M", duration: 900 },
  rings: { duration: 1500 },
  maxLoaderMs: 4000,
  maxRingsMs: 2000
};

(function () {
  "use strict";
  var ZM = window.ZM || {};
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  /* ---------- theme ---------- */
  (function theme() {
    var t = CONFIG.themes[CONFIG.theme] || CONFIG.themes.emerald;
    var r = document.documentElement.style;
    r.setProperty("--bg", t.bg); r.setProperty("--bg2", t.bg2);
    r.setProperty("--bg3", t.bg3); r.setProperty("--bg4", t.bg4);
    r.setProperty("--ink", t.ink); r.setProperty("--muted", t.muted);
    r.setProperty("--gold", t.gold); r.setProperty("--gold-l", t.goldL);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t.bg);
  })();

  /* ---------- copy from CONFIG ---------- */
  function fill() {
    var e = CONFIG.event, v = CONFIG.venue;
    var set = function (sel, txt) { var el = $(sel); if (el) el.textContent = txt; };
    set("#fact-date", e.dateDot);
    set("#fact-venue", v.nameEn);
    set("#fact-time", e.timeEn);
    set("#fact-addr", v.addrEn);
    set("#venue-name", v.nameEn);
    set("#venue-addr", v.addrEn);
    var dir = $("#directions"); if (dir) dir.href = v.mapUrl;
  }

  /* ---------- reveal ---------- */
  function reveals() {
    var els = $$(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach(function (el) { el.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- music ---------- */
  var bgm = $("#bgm"), musicBtn = $("#musicBtn"), wantMusic = true, faded = null;
  function fadeTo(target, ms) {
    if (faded) clearInterval(faded);
    var from = bgm.volume, t0 = Date.now();
    faded = setInterval(function () {
      var k = Math.min(1, (Date.now() - t0) / ms);
      bgm.volume = Math.max(0, Math.min(1, from + (target - from) * k));
      if (k >= 1) clearInterval(faded);
    }, 50);
  }
  function tryPlay() {
    if (!wantMusic) return;
    bgm.volume = 0;
    var p = bgm.play();
    if (p && p.then) {
      p.then(function () {
        musicBtn.classList.add("playing");
        musicBtn.setAttribute("aria-pressed", "true");
        fadeTo(CONFIG.music.volume, 2000);
      }).catch(function () {
        musicBtn.classList.remove("playing");
        musicBtn.setAttribute("aria-pressed", "false");
      });
    }
    return p;
  }
  if (musicBtn) musicBtn.addEventListener("click", function () {
    if (bgm.paused) { wantMusic = true; tryPlay(); }
    else {
      wantMusic = false;
      fadeTo(0, 400);
      setTimeout(function () { if (!wantMusic) bgm.pause(); }, 420);
      musicBtn.classList.remove("playing");
      musicBtn.setAttribute("aria-pressed", "false");
    }
  });

  /* ---------- music starts by itself ----------
     Try on load. Phone browsers block sound until the guest touches the page,
     so the very first touch, tap, scroll or key press also starts the track.
     The button stays in sync and still mutes. */
  var autoplayArmed = false, lastTry = 0, AUTOPLAY_EVENTS = ["pointerdown", "touchstart", "touchend", "keydown", "wheel", "click"];
  function disarmAutoplay() {
    autoplayArmed = false;
    AUTOPLAY_EVENTS.forEach(function (ev) { window.removeEventListener(ev, onFirstGesture, true); });
  }
  function onFirstGesture() {
    if (!wantMusic || !bgm.paused) { disarmAutoplay(); return; }
    var now = Date.now();
    if (now - lastTry < 800) return;   /* one attempt at a time, never a loop */
    lastTry = now;
    var p = tryPlay();
    if (p && p.then) p.then(disarmAutoplay, function () {});
    else disarmAutoplay();
  }
  function armAutoplay() {
    if (autoplayArmed) return;
    autoplayArmed = true;
    AUTOPLAY_EVENTS.forEach(function (ev) { window.addEventListener(ev, onFirstGesture, { capture: true, passive: true }); });
  }
  function startMusic() { if (wantMusic && bgm.paused) { var p = tryPlay(); if (p && p.catch) p.catch(function () {}); } armAutoplay(); }

  /* ---------- share text: built from CONFIG, never typed twice ---------- */
  function inviteText() {
    var e = CONFIG.event, v = CONFIG.venue, c = CONFIG.couple;
    return "دعوة حفل خطوبة " + c.brideAr + " و" + c.groomAr + " 💍\n"
      + e.dateAr + " · " + e.timeAr + "\n"
      + v.nameAr + "، " + v.addrAr + "\n"
      + e.dateEn + " · " + e.timeEn + "\n"
      + v.nameEn + " – " + v.addrEn;
  }
  window.ZM_INVITE_TEXT = inviteText;

  /* ---------- share ---------- */
  var shareBtn = $("#shareBtn");
  if (shareBtn) shareBtn.addEventListener("click", function () {
    var url = location.href.split("#")[0];
    var text = inviteText() + "\n" + url;
    if (navigator.share) { navigator.share({ title: "زينب ومحمد", text: inviteText(), url: url }).catch(function () {}); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { shareBtn.querySelector("span").textContent = "تم النسخ"; },
        function () {});
      return;
    }
    window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank");
  });

  /* ---------- gallery: swipe, arrows, dots, lightbox ---------- */
  function gallery() {
    var track = $("#gallery"), items = $$("#gallery .ph"), dots = $("#galDots");
    var lb = $("#lightbox"), lbImg = $("#lbImg");
    if (!track || !items.length) return;
    var idx = 0;

    var multi = items.length > 1 && !!dots;
    if (multi) {
      items.forEach(function (b, i) {
        var d = document.createElement("i");
        if (i === 0) d.className = "on";
        dots.appendChild(d);
      });
    }
    function syncDots() {
      if (!multi) return;
      Array.prototype.forEach.call(dots.children, function (d, i) { d.className = i === idx ? "on" : ""; });
    }
    function goTo(i) {
      idx = Math.max(0, Math.min(items.length - 1, i));
      var el = items[idx];
      track.scrollTo({ left: el.offsetLeft - (track.clientWidth - el.clientWidth) / 2, behavior: "smooth" });
      syncDots();
    }
    track.addEventListener("scroll", function () {
      var mid = track.scrollLeft + track.clientWidth / 2, best = 0, bd = 1e9;
      items.forEach(function (el, i) {
        var c = el.offsetLeft + el.clientWidth / 2, d = Math.abs(c - mid);
        if (d < bd) { bd = d; best = i; }
      });
      if (best !== idx) { idx = best; syncDots(); }
    }, { passive: true });

    var prev = $("#galPrev"), next = $("#galNext");
    if (prev) prev.addEventListener("click", function () { goTo(idx - 1); });
    if (next) next.addEventListener("click", function () { goTo(idx + 1); });

    /* lightbox */
    function open(i) {
      idx = i;
      lbImg.src = items[idx].dataset.src;
      lbImg.alt = items[idx].querySelector("img").alt;
      lb.hidden = false;
      document.body.style.overflow = "hidden";
      $("#lbClose").focus();
    }
    function close() { lb.hidden = true; document.body.style.overflow = ""; }
    items.forEach(function (b, i) { b.addEventListener("click", function () { open(i); }); });
    $("#lbClose").addEventListener("click", close);
    if (items.length < 2) {
      var lp = $("#lbPrev"), ln = $("#lbNext");
      if (lp) lp.style.display = "none";
      if (ln) ln.style.display = "none";
    }
    $("#lbPrev").addEventListener("click", function () { open((idx - 1 + items.length) % items.length); });
    $("#lbNext").addEventListener("click", function () { open((idx + 1) % items.length); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") open((idx - 1 + items.length) % items.length);
      if (e.key === "ArrowLeft") open((idx + 1) % items.length);
    });
  }

  /* ---------- cinematic sequence ---------- */
  function boot() {
    fill(); reveals(); gallery();
    startMusic();

    var loader = $("#loader"), bar = $("#loader-bar"), brand = $("#brand");
    var ringsScene = $("#rings-scene"), ringsBox = $("#rings-canvas"), ringsFallback = $("#rings-fallback");
    var flash = $("#flash"), site = $("#site"), topbar = $("#topbar");
    var moved = false, ringsStarted = false;

    function toRings() {
      if (moved) return; moved = true;
      if (brand) brand.classList.add("show");
      loader.classList.add("done");
      ringsScene.classList.add("show");
      ringsScene.setAttribute("aria-hidden", "false");
      if (bar) bar.style.width = "100%";
      setTimeout(runRings, 200);
    }
    function runRings() {
      if (ringsStarted) return; ringsStarted = true;
      var guard = setTimeout(finish, CONFIG.maxRingsMs);
      (ZM.rings ? ZM.rings.start(ringsBox, ringsFallback, CONFIG.rings) : Promise.resolve())
        .then(function () { clearTimeout(guard); finish(); });
    }
    function finish() {
      if (finish.done) return; finish.done = true;
      if (flash) flash.classList.add("on");
      setTimeout(function () {
        ringsScene.classList.remove("show");
        ringsScene.setAttribute("aria-hidden", "true");
        loader.classList.add("done");
        document.body.classList.remove("is-loading");
        site.classList.add("show");
        site.setAttribute("aria-hidden", "false");
        if (topbar) topbar.hidden = false;
        window.scrollTo(0, 0);
        startMusic();
      }, 300);
    }

    setTimeout(function () { if (!moved) toRings(); }, CONFIG.maxLoaderMs);

    var skip = $("#skipLoader");
    if (skip) skip.addEventListener("click", function () { tryPlay(); toRings(); });

    var crystalP = (ZM.crystal && $("#crystal-canvas"))
      ? ZM.crystal.start($("#crystal-canvas"), {
          text: CONFIG.crystal.text,
          duration: CONFIG.crystal.duration,
          onProgress: function (p) { if (bar) bar.style.width = Math.round(p * 100) + "%"; }
        })
      : Promise.resolve();
    crystalP.then(function () { toRings(); });

    if (ZM.countdown) {
      ZM.countdown.start({ d: $("#cd-d"), h: $("#cd-h"), m: $("#cd-m"), s: $("#cd-s") }, CONFIG.event.iso);
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) bgm.pause();
      else if (wantMusic && bgm.paused) startMusic();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  window.ZM_CONFIG = CONFIG;
})();

/* ---------- gentle auto-scroll: drifts on its own, yields to the finger ---------- */
(function () {
  if (!window.matchMedia || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var SPEED = 42;        /* px per second — quick enough to carry her down the page */
  var RESUME_MS = 900;   /* pause after she stops before drifting again */

  var paused = true, started = false, last = 0, pos = null;
  var resumeTimer = null, lastTouch = 0, expectedY = -1;

  function maxY() { return Math.max(0, document.documentElement.scrollHeight - window.innerHeight); }

  function hold() {
    paused = true;
    if (resumeTimer) { clearTimeout(resumeTimer); resumeTimer = null; }
  }
  function release() {
    if (resumeTimer) clearTimeout(resumeTimer);
    lastTouch = Date.now();
    resumeTimer = setTimeout(function () {
      resumeTimer = null;
      if (Date.now() - lastTouch < 600) { release(); return; }
      pos = window.scrollY;
      if (pos >= maxY() - 2) return;
      last = 0;
      paused = false;
    }, RESUME_MS);
  }

  function frame(ts) {
    if (!last) last = ts;
    var dt = (ts - last) / 1000;
    last = ts;
    if (dt > 0.25) dt = 0.25;
    var sheetEl = document.getElementById("saveSheet");
    var sheetOpen = sheetEl && sheetEl.classList.contains("on");
    if (!paused && started && !document.hidden && !sheetOpen) {
      if (pos === null) pos = window.scrollY;
      var limit = maxY();
      if (pos < limit - 0.5) {
        pos += SPEED * dt;
        if (pos > limit) pos = limit;
        expectedY = pos;
        try { window.scrollTo({ top: pos, left: window.scrollX, behavior: "instant" }); }
        catch (e) { window.scrollTo(window.scrollX, pos); }
      } else {
        pos = limit;
        hold();
      }
    }
    requestAnimationFrame(frame);
  }

  ["touchstart", "pointerdown", "keydown"].forEach(function (e) {
    window.addEventListener(e, hold, { passive: true });
  });
  ["touchend", "touchcancel", "pointerup", "pointercancel"].forEach(function (e) {
    window.addEventListener(e, release, { passive: true });
  });
  window.addEventListener("wheel", function () { hold(); release(); }, { passive: true });
  window.addEventListener("scroll", function () {
    if (expectedY >= 0 && Math.abs(window.scrollY - expectedY) <= 2) return;  /* our own drift */
    pos = window.scrollY;
    hold(); release();                                                       /* she took over */
  }, { passive: true });
  window.addEventListener("resize", function () { pos = window.scrollY; }, { passive: true });

  var tries = 0;
  (function waitForSite() {
    var site = document.getElementById("site");
    if (site && site.classList.contains("show")) { started = true; last = 0; pos = window.scrollY; release(); return; }
    if (++tries > 900) return;
    setTimeout(waitForSite, 150);
  })();
  requestAnimationFrame(frame);
})();

/* ---------- share the invitation + save it as a picture ---------- */
(function () {
  var PAGE_URL = location.href.split("#")[0];
  function msg() { return window.ZM_INVITE_TEXT ? window.ZM_INVITE_TEXT() : ""; }
  var isPhone = /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent);
  var cache = null;

  function shareInvite() {
    var text = msg() + "\n" + PAGE_URL;
    if (isPhone) {
      window.open("whatsapp://send?text=" + encodeURIComponent(text), "_blank");
      setTimeout(function () {
        if (document.hidden) return;                 /* WhatsApp took over */
        if (navigator.share) navigator.share({ title: "زينب ومحمد", text: msg(), url: PAGE_URL }).catch(function () {});
        else window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank");
      }, 1200);
      return;
    }
    if (navigator.share) { navigator.share({ title: "زينب ومحمد", text: msg(), url: PAGE_URL }).catch(function () {}); return; }
    window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank");
  }

  function sheet() {
    var el = document.getElementById("saveSheet");
    if (el) return el;
    el = document.createElement("div");
    el.id = "saveSheet";
    el.innerHTML = '<div class="sheet"><img alt="دعوة زينب ومحمد" />' +
      '<p class="hint">اضغط مطولاً على الصورة لحفظها في هاتفك، أو استخدم زر الحفظ.</p>' +
      '<div class="acts"><a class="btn-gold" download="zeinab-mohamed-invite.png"><span>حفظ الصورة</span></a>' +
      '<button class="btn-gold" type="button" data-close><span>إغلاق</span></button></div></div>';
    document.body.appendChild(el);
    el.addEventListener("click", function (e) {
      var t = e.target;
      if (t === el || (t.closest && t.closest("[data-close]"))) el.classList.remove("on");
    });
    return el;
  }

  function saveInvite(btn) {
    var label = btn.querySelector("span"), old = label.textContent;
    label.textContent = "جاري التحضير…";
    var el = sheet();
    var img = el.querySelector("img");
    img.onload = function () { label.textContent = old; };
    img.onerror = function () { label.textContent = old; };
    img.src = "images/invite-1080.jpg";
    el.querySelector("a").href = "images/invite-1080.jpg";
    el.classList.add("on");
    setTimeout(function () { label.textContent = old; }, 1500);
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("[data-act]") : null;
    if (!b) return;
    if (b.getAttribute("data-act") === "share") shareInvite();
    else saveInvite(b);
  });
})();

/* ---------- falling crystal: same motion as the Fatima invite, crystal instead of petals ---------- */
(function () {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var wrap = document.createElement("div");
  wrap.className = "crystal-rain";
  wrap.setAttribute("aria-hidden", "true");
  var frag = document.createDocumentFragment();
  for (var n = 0; n < 16; n++) {
    var el = document.createElement("i");
    var spark = n % 3 === 0;
    var size = 7 + (n * 7) % 8;
    el.className = spark ? "bead" : "shard";
    el.style.left = ((n * 37 + (n % 4) * 11) % 100) + "%";
    el.style.width = size + "px";
    el.style.height = (spark ? size : Math.round(size * 1.3)) + "px";
    el.style.animationDuration = (11 + (n * 5) % 9) + "s";
    el.style.animationDelay = (-(n * 3.7 % 16)).toFixed(1) + "s";
    el.style.setProperty("--dx", ((n % 5 - 2) * 26) + "px");
    frag.appendChild(el);
  }
  wrap.appendChild(frag);
  document.body.appendChild(wrap);
})();
