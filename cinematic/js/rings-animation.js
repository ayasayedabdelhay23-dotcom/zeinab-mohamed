/* Two golden rings, Three.js if available, CSS fallback otherwise. */
(function () {
  var ZM = (window.ZM = window.ZM || {});

  function hasWebGL() {
    try {
      var c = document.createElement("canvas");
      return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl")));
    } catch (e) { return false; }
  }

  ZM.rings = {
    start: function (container, fallbackEl, opts) {
      opts = opts || {};
      var dur = opts.duration || 5200;
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) dur = 2200;

      if (!window.THREE || !hasWebGL()) {
        if (fallbackEl) fallbackEl.classList.add("on");
        return new Promise(function (res) { setTimeout(res, Math.min(dur, 3200)); });
      }

      var THREE = window.THREE;
      var W = container.clientWidth || window.innerWidth;
      var H = container.clientHeight || window.innerHeight;
      var portrait = H >= W;
      var renderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: W < 600 ? false : true, alpha: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
      } catch (e) {
        if (fallbackEl) fallbackEl.classList.add("on");
        return new Promise(function (res) { setTimeout(res, 3000); });
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(W, H);
      container.appendChild(renderer.domElement);

      var scene = new THREE.Scene();
      var camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 100);
      camera.position.set(0, 0, portrait ? 5.2 : 6.2);

      scene.add(new THREE.AmbientLight(0xffffff, 0.32));
      var key = new THREE.DirectionalLight(0xfff0c8, 1.15); key.position.set(3, 4, 5); scene.add(key);
      var rim = new THREE.DirectionalLight(0xffcf7a, 0.85); rim.position.set(-4, -2, -3); scene.add(rim);
      var fill = new THREE.PointLight(0xfff6e0, 0.55, 30); fill.position.set(0, 0, 4); scene.add(fill);

      function goldMat() {
        return new THREE.MeshPhongMaterial({ color: 0xc39b2e, specular: 0xfff4d0, shininess: 90, reflectivity: 1 });
      }
      function crystalMat() {
        return new THREE.MeshPhongMaterial({ color: 0xffffff, specular: 0xffffff, shininess: 300, transparent: true, opacity: 0.9 });
      }

      function makeRing(sign) {
        var g = new THREE.Group();
        var torus = new THREE.Mesh(new THREE.TorusGeometry(1, 0.105, 18, 90), goldMat());
        g.add(torus);
        // small crystals set on the face of the ring
        for (var i = 0; i < 3; i++) {
          var sz = 0.075 + (i === 1 ? 0.045 : 0);
          var cr = new THREE.Mesh(new THREE.OctahedronGeometry(sz, 0), crystalMat());
          var a = -0.3 + i * 0.3;
          cr.position.set(Math.sin(a) * 0.99, Math.cos(a) * 0.99, 0.1);
          cr.rotation.set(0.5, 0.8, 0.3);
          g.add(cr);
        }
        if (portrait) g.position.set(sign * 0.12, sign * 1.34, 0);
        else g.position.set(sign * 2.1, sign * 0.3, 0);
        g.rotation.set(-0.32, sign * 0.32, sign * 0.2);
        return g;
      }
      var A = makeRing(-1), B = makeRing(1);
      var grp = new THREE.Group();
      grp.scale.setScalar(portrait ? 0.56 : 1);
      grp.add(A); grp.add(B);
      scene.add(grp);

      // central crystal for the transition
      var big = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), crystalMat());
      big.position.set(0, 0, 0.6); big.scale.setScalar(0.001); grp.add(big);

      var start = performance.now();
      var raf, done = false, resolveFn;
      var p = new Promise(function (res) { resolveFn = res; });

      function frame(now) {
        var t = now - start, k = Math.min(1, t / dur);
        var e = 1 - Math.pow(1 - k, 2.2);
        var overlap = Math.max(0, Math.min(1, (k - 0.25) / 0.6));

        if (portrait) {
          A.position.set(-0.12, -1.34 + overlap * 0.86, 0);
          B.position.set(0.12, 1.34 - overlap * 0.86, 0);
        } else {
          A.position.set(-2.1 + overlap * 1.62, -0.3 + overlap * 0.16, 0);
          B.position.set(2.1 - overlap * 1.62, 0.3 - overlap * 0.16, 0);
        }
        A.rotation.y = -0.35 + t * 0.00045;
        B.rotation.y = 0.35 - t * 0.00045;
        A.rotation.z = 0.22 + Math.sin(t * 0.0006) * 0.05;
        B.rotation.z = -0.22 - Math.sin(t * 0.0006) * 0.05;

        camera.position.z = (portrait ? 5.2 : 6.2) - e * (portrait ? 1.9 : 2.4);
        camera.lookAt(0, 0, 0);

        if (k > 0.72) {
          var g = Math.min(1, (k - 0.72) / 0.22);
          big.scale.setScalar(0.001 + g * 1.15);
          big.rotation.y += 0.02;
          big.rotation.x += 0.012;
        }
        try { renderer.render(scene, camera); } catch (e) { console.warn("rings render", e); }
        if (!done && k >= 1) { done = true; resolveFn(); return; }
        if (!done) raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame);

      return p.then(function () {
        cancelAnimationFrame(raf);
        try { renderer.dispose(); } catch (e) {}
        return true;
      });
    }
  };
})();
