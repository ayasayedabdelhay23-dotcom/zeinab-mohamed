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
    iso: "2027-01-18T19:00:00+02:00",   /* the real instant — drives the countdown */
    hour24: 19,                          /* 19 = 7 PM · 20 = 8 PM */
    meridiem: "PM",                      /* "AM" | "PM" */
    dateDot: "18.01.2027",
    dateAr: "الاثنين ١٨ يناير ٢٠٢٧",
    dateEn: "Monday, 18 January 2027",
    timeAr: "٧:٠٠ مساءً",
    timeEn: "7:00 PM"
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
  crystal: { text: "Z & M", duration: 4200 },
  rings: { duration: 5200 },
  maxLoaderMs: 9000,
  maxRingsMs: 9000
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

  /* ---------- share ---------- */
  var shareBtn = $("#shareBtn");
  if (shareBtn) shareBtn.addEventListener("click", function () {
    var url = location.href;
    if (navigator.share) { navigator.share({ title: "Z & M", text: "خطوبة زينب ومحمد", url: url }).catch(function () {}); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () { shareBtn.querySelector("span").textContent = "تم النسخ"; },
        function () {});
    }
  });

  /* ---------- gallery: swipe, arrows, dots, lightbox ---------- */
  function gallery() {
    var track = $("#gallery"), items = $$("#gallery .ph"), dots = $("#galDots");
    var lb = $("#lightbox"), lbImg = $("#lbImg");
    if (!track || !items.length) return;
    var idx = 0;

    items.forEach(function (b, i) {
      var d = document.createElement("i");
      if (i === 0) d.className = "on";
      dots.appendChild(d);
    });
    function syncDots() {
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
      setTimeout(runRings, 800);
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
        var once = function () { tryPlay(); window.removeEventListener("pointerdown", once); window.removeEventListener("keydown", once); };
        window.addEventListener("pointerdown", once);
        window.addEventListener("keydown", once);
      }, 520);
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
    document.addEventListener("visibilitychange", function () { if (document.hidden) bgm.pause(); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  window.ZM_CONFIG = CONFIG;
})();

/* ---------- gentle auto-scroll: drifts on its own, yields to the finger ---------- */
(function () {
  if (!window.matchMedia || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var SPEED = 15;        /* px per second — slow enough to read the card by */
  var RESUME_MS = 1200;  /* pause after she stops before drifting again */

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
  var MSG = "دعوة حفل خطوبة زينب ومحمد 💍\nالاثنين ١٨ يناير ٢٠٢٧ · ٧ مساءً\nقاعة سيفين ستارز، العباسية\n";
  var isPhone = /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent);
  var cache = null;

  function shareInvite() {
    var text = MSG + "\n" + PAGE_URL;
    if (isPhone) {
      window.open("whatsapp://send?text=" + encodeURIComponent(text), "_blank");
      setTimeout(function () {
        if (document.hidden) return;                 /* WhatsApp took over */
        if (navigator.share) navigator.share({ title: "زينب ومحمد", text: MSG, url: PAGE_URL }).catch(function () {});
        else window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank");
      }, 1200);
      return;
    }
    if (navigator.share) { navigator.share({ title: "زينب ومحمد", text: MSG, url: PAGE_URL }).catch(function () {}); return; }
    window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank");
  }

  function loadImg(src) {
    return new Promise(function (res) {
      var i = new Image();
      i.onload = function () { res(i); };
      i.onerror = function () { res(null); };
      i.src = src;
    });
  }

  function draw(tex, rose) {
    var W = 1080, H = 1620, cx = W / 2;
    var cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    var x = cv.getContext("2d");
    var GOLD = "#d4af37", GOLDL = "#f7e6ae", INK = "#f4fbf7", MUT = "#a9c4b9";

    var g = x.createLinearGradient(0, 0, W * 0.35, H);
    g.addColorStop(0, "#08291f"); g.addColorStop(0.45, "#04180f"); g.addColorStop(1, "#020c09");
    x.fillStyle = g; x.fillRect(0, 0, W, H);

    var rg = x.createRadialGradient(cx, H * 0.1, 30, cx, H * 0.1, H * 0.72);
    rg.addColorStop(0, "rgba(22,92,70,.55)"); rg.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = rg; x.fillRect(0, 0, W, H);

    if (tex) { x.globalAlpha = 0.16; x.globalCompositeOperation = "screen"; x.drawImage(tex, 0, 0, W, H); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; }

    /* double gold border + corner brackets */
    x.strokeStyle = "rgba(212,175,55,.6)"; x.lineWidth = 3; x.strokeRect(46, 46, W - 92, H - 92);
    x.strokeStyle = "rgba(212,175,55,.32)"; x.lineWidth = 1.6; x.strokeRect(70, 70, W - 140, H - 140);
    x.strokeStyle = "rgba(212,175,55,.5)"; x.lineWidth = 2.4;
    [[70, 70, 1, 1], [W - 70, 70, -1, 1], [70, H - 70, 1, -1], [W - 70, H - 70, -1, -1]].forEach(function (c) {
      x.beginPath(); x.moveTo(c[0], c[1] + c[3] * 130); x.quadraticCurveTo(c[0], c[1], c[0] + c[2] * 130, c[1]); x.stroke();
      x.beginPath(); x.moveTo(c[0], c[1] + c[3] * 92); x.quadraticCurveTo(c[0] + c[2] * 26, c[1] + c[3] * 26, c[0] + c[2] * 92, c[1]); x.stroke();
    });

    x.textAlign = "center"; x.textBaseline = "middle";

    if (rose) {
      var rw = 200, rh = rw * (rose.height / rose.width);
      x.globalAlpha = 0.95;
      x.drawImage(rose, cx - rw / 2, 108, rw, rh);
      x.globalAlpha = 1;
    }

    x.font = '500 30px "Cormorant Garamond", serif';
    if ("letterSpacing" in x) x.letterSpacing = "8px";
    x.fillStyle = "#cddfd6";
    x.fillText("WITH THE BLESSING OF OUR FAMILIES", cx, 404);
    if ("letterSpacing" in x) x.letterSpacing = "0px";

    var names = "Zainab & Mohamed";
    x.font = '500 italic 104px "Cormorant Garamond", serif';
    var nw = x.measureText(names).width;
    var tg = x.createLinearGradient(cx - nw / 2, 0, cx + nw / 2, 0);
    tg.addColorStop(0, "#8a6a1f"); tg.addColorStop(.26, "#f7e6ae"); tg.addColorStop(.52, "#fff8e0");
    tg.addColorStop(.78, "#d4af37"); tg.addColorStop(1, "#8a6a1f");
    x.fillStyle = tg;
    x.fillText(names, cx, 502);

    x.direction = "rtl";
    x.font = '400 66px Amiri, serif'; x.fillStyle = "#f2faf6";
    x.fillText("زينب ومحمد", cx, 600);
    x.direction = "ltr";

    /* divider */
    x.strokeStyle = "rgba(212,175,55,.55)"; x.lineWidth = 1.6;
    x.beginPath(); x.moveTo(cx - 250, 662); x.lineTo(cx - 46, 662); x.stroke();
    x.beginPath(); x.moveTo(cx + 46, 662); x.lineTo(cx + 250, 662); x.stroke();
    x.beginPath(); x.moveTo(cx, 650); x.lineTo(cx + 13, 662); x.lineTo(cx, 674); x.lineTo(cx - 13, 662); x.closePath();
    x.strokeStyle = GOLD; x.lineWidth = 2; x.stroke();
    x.fillStyle = "rgba(212,175,55,.35)"; x.fill();

    x.font = '500 italic 48px "Cormorant Garamond", serif'; x.fillStyle = GOLDL;
    x.fillText("We're Getting Engaged", cx, 742);

    /* arabic invitation, wrapped */
    var ar = "بكل الحب والسعادة، يتشرف زينب ومحمد بدعوتكم لمشاركتهم فرحة خطوبتهم.";
    x.direction = "rtl";
    x.font = "400 38px Amiri, serif"; x.fillStyle = "#e4f0ea";
    var words = ar.split(" "), line = "", lines = [], maxW = 800;
    words.forEach(function (w) {
      var t = line ? line + " " + w : w;
      if (x.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
    });
    if (line) lines.push(line);
    lines.forEach(function (l, i) { x.fillText(l, cx, 836 + i * 62); });

    /* meta */
    var metaY = 1120;
    x.strokeStyle = "rgba(212,175,55,.22)"; x.lineWidth = 1.2;
    x.beginPath(); x.moveTo(200, metaY - 62); x.lineTo(W - 200, metaY - 62); x.stroke();

    x.font = "400 44px Tajawal, sans-serif"; x.fillStyle = GOLDL;
    x.fillText("الاثنين ١٨ يناير ٢٠٢٧  ·  ٧:٠٠ مساءً", cx, metaY);
    x.font = "400 38px Tajawal, sans-serif"; x.fillStyle = INK;
    x.fillText("قاعة سيفين ستارز — العباسية، القاهرة", cx, metaY + 66);
    x.direction = "ltr";
    x.font = '500 28px "Cormorant Garamond", serif';
    if ("letterSpacing" in x) x.letterSpacing = "4px";
    x.fillStyle = MUT;
    x.fillText("SEVEN STAR HALL  ·  7:00 PM", cx, metaY + 124);
    if ("letterSpacing" in x) x.letterSpacing = "0px";

    /* small gold flourish to close the composition */
    x.strokeStyle = "rgba(212,175,55,.5)"; x.lineWidth = 1.4;
    x.beginPath(); x.moveTo(cx - 150, 1400); x.lineTo(cx - 30, 1400); x.stroke();
    x.beginPath(); x.moveTo(cx + 30, 1400); x.lineTo(cx + 150, 1400); x.stroke();
    x.beginPath(); x.moveTo(cx, 1388); x.lineTo(cx + 11, 1400); x.lineTo(cx, 1412); x.lineTo(cx - 11, 1400); x.closePath();
    x.strokeStyle = GOLD; x.lineWidth = 1.8; x.stroke();

    return cv;
  }

  function build() {
    if (cache) return Promise.resolve(cache);
    return Promise.all([
      (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve(),
      loadImg("images/bg-texture.webp"),
      loadImg("images/rose-gold.webp")
    ]).then(function (r) {
      cache = draw(r[1], r[2]);
      return cache;
    });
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
    build().then(function (cv) {
      cv.toBlob(function (blob) {
        label.textContent = old;
        if (!blob) return;
        var url = URL.createObjectURL(blob);
        var el = sheet();
        el.querySelector("img").src = url;
        el.querySelector("a").href = url;
        el.classList.add("on");
      }, "image/png");
    }).catch(function () { label.textContent = old; });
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
