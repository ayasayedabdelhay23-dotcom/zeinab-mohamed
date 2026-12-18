/* Crystal letter formation — vanilla canvas particles. No dependencies. */
(function () {
  var ZM = (window.ZM = window.ZM || {});

  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
  function easeInOutSine(t) { return -(Math.cos(Math.PI * t) - 1) / 2; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  function sampleTargets(text, w, h, max) {
    var off = document.createElement("canvas");
    off.width = w; off.height = h;
    var c = off.getContext("2d");
    c.fillStyle = "#fff";
    c.textAlign = "center";
    c.textBaseline = "middle";
    var size = Math.round(h * 0.34);
    c.font = "500 " + size + 'px "Cormorant Garamond", Georgia, serif';
    var m = c.measureText(text).width;
    if (m > w * 0.7) { size = Math.round(size * (w * 0.7) / m); c.font = "500 " + size + 'px "Cormorant Garamond", Georgia, serif'; }
    c.fillText(text, w / 2, h / 2);
    var data = c.getImageData(0, 0, w, h).data;
    var pts = [];
    var step = Math.max(2, Math.round(w / 190));
    for (var y = 0; y < h; y += step) {
      for (var x = 0; x < w; x += step) {
        if (data[(y * w + x) * 4 + 3] > 128) pts.push([x, y]);
      }
    }
    if (pts.length > max) {
      var out = [], stride = pts.length / max;
      for (var i = 0; i < max; i++) out.push(pts[Math.floor(i * stride)]);
      pts = out;
    }
    return pts;
  }

  ZM.crystal = {
    start: function (canvas, opts) {
      opts = opts || {};
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var W = canvas.clientWidth || window.innerWidth;
      var H = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      var ctx = canvas.getContext("2d", { alpha: true });
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      var maxP = reduce ? 900 : (W < 520 ? 1700 : 2800);
      var pts = sampleTargets(opts.text || "Z & M", W, H, maxP);
      if (!pts.length) return Promise.resolve();

      var formMs = reduce ? 1200 : (opts.duration || 4200);
      var stagger = formMs * 0.55;
      var start = performance.now();
      var parts = pts.map(function (p, i) {
        var ang = Math.random() * Math.PI * 2;
        var rad = Math.max(W, H) * (0.35 + Math.random() * 0.55);
        return {
          tx: p[0], ty: p[1],
          x: W / 2 + Math.cos(ang) * rad,
          y: H / 2 + Math.sin(ang) * rad,
          s: 0.7 + Math.random() * 1.5,
          d: (p[0] / W) * stagger + Math.random() * 260,
          ph: Math.random() * Math.PI * 2,
          gold: Math.random() < 0.22,
          spark: Math.random() < 0.06
        };
      });

      var raf, done = false, resolveFn;
      var p = new Promise(function (res) { resolveFn = res; });

      function frame(now) {
        var t = now - start;
        var formed = 0;
        ctx.clearRect(0, 0, W, H);
        var white = [], gold = [], grey = [];
        for (var i = 0; i < parts.length; i++) {
          var q = parts[i];
          var k = clamp01((t - q.d) / formMs);
          var e = easeOutCubic(k);
          if (k >= 1) formed++;
          var wob = (1 - e) * 16;
          var x = q.x + (q.tx - q.x) * e + Math.sin(t * 0.0016 + q.ph) * wob;
          var y = q.y + (q.ty - q.y) * e + Math.cos(t * 0.0014 + q.ph) * wob;
          var sz = q.s * (0.6 + 0.4 * e);
          if (e > 0.98) { sz = q.s * (0.92 + 0.14 * Math.sin(t * 0.004 + q.ph)); }
          (q.gold ? gold : (q.spark ? white : grey)).push(x, y, sz, q.ph);
        }
        function paint(arr, color, glow) {
          if (!arr.length) return;
          ctx.fillStyle = color;
          if (glow) { ctx.shadowColor = color; ctx.shadowBlur = 6; } else { ctx.shadowBlur = 0; }
          for (var i = 0; i < arr.length; i += 4) {
            var x = arr[i], y = arr[i + 1], s = arr[i + 2];
            ctx.fillRect(x - s / 2, y - s / 2, s, s);
          }
          ctx.shadowBlur = 0;
        }
        paint(grey, "rgba(206,212,226,.92)", false);
        paint(white, "rgba(255,255,255,.98)", true);
        paint(gold, "rgba(247,230,174,.95)", true);

        // a few four-point sparkles once formed
        if (formed > parts.length * 0.92) {
          ctx.strokeStyle = "rgba(255,246,218,.9)";
          ctx.lineWidth = 1;
          for (var s2 = 0; s2 < 7; s2++) {
            var a = parts[(s2 * 397) % parts.length];
            var r = 5 + Math.sin(t * 0.003 + s2) * 3;
            ctx.beginPath();
            ctx.moveTo(a.tx - r, a.ty); ctx.lineTo(a.tx + r, a.ty);
            ctx.moveTo(a.tx, a.ty - r); ctx.lineTo(a.tx, a.ty + r);
            ctx.stroke();
          }
        }

        if (opts.onProgress) opts.onProgress(Math.min(1, formed / parts.length));
        if (!done && t > formMs + stagger + 420) { done = true; resolveFn(); return; }
        if (!done) raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame);
      return p;
    }
  };
})();
