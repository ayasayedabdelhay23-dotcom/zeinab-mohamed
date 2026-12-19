/* Hero emblem: the same photoreal ring pair, turning slowly on its own.
   Renders only while it is on screen, and holds a single still frame when the
   visitor asked for reduced motion. Falls back to the drawn SVG if WebGL is out. */
(function () {
  var ZM = (window.ZM = window.ZM || {});
  var canvas = document.getElementById("heroRings");
  var emblem = canvas && canvas.closest(".emblem");
  if (!canvas || !emblem) return;

  function boot() {
    if (!window.THREE || !ZM.rings3d || !ZM.rings3d.hasWebGL()) return;
    var THREE = window.THREE;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch (e) { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
    camera.position.set(0, 0, 4.95);

    var rings = ZM.rings3d.build(THREE, renderer, { tube: 0.080, stonesPerRing: 26, stoneR: 0.034, tilt: -0.24, sparkScale: 0.52, shadow: 0.42 });
    rings.root.scale.setScalar(0.82);
    rings.root.position.y = -0.06;
    scene.add(rings.root);

    scene.add(new THREE.AmbientLight(0xffffff, 0.25));
    var key = new THREE.DirectionalLight(0xfff2cf, 1.1); key.position.set(2.4, 3, 4); scene.add(key);
    var rim = new THREE.DirectionalLight(0xffc978, 0.7); rim.position.set(-3, -1.5, -2.5); scene.add(rim);

    var w = 0, h = 0;
    function size() {
      var r = canvas.getBoundingClientRect();
      var nw = Math.max(1, Math.round(r.width)), nh = Math.max(1, Math.round(r.height));
      if (nw === w && nh === h) return;
      w = nw; h = nh;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    size();

    // start facing the way the emblem reads: both bands visible
    var t0 = 1200;
    var visible = true, raf = 0, last = 0;

    function draw(t) {
      rings.spin(t0 + t, 0.00040);
      rings.life(t0 + t);
      renderer.render(scene, camera);
    }

    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      if (now - last < 24) return;          // ~40fps cap, plenty for a slow turn
      last = now;
      size();
      draw(now);
    }

    if (reduce) {
      draw(0);
    } else {
      raf = requestAnimationFrame(loop);
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (es) {
          visible = es[0].isIntersecting;
        }, { threshold: 0.05 }).observe(canvas);
      }
      document.addEventListener("visibilitychange", function () {
        visible = !document.hidden;
      });
    }
    window.addEventListener("resize", function () { size(); if (reduce) draw(0); });

    emblem.classList.add("is3d");
  }

  if (window.THREE) boot();
  else window.addEventListener("load", boot, { once: true });
})();
