/* Intro scene: the photoreal ring pair flies in, interlocks, turns on a turntable,
   then hands over to the site. Falls back to CSS rings when WebGL is unavailable. */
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

      if (!window.THREE || !ZM.rings3d || !hasWebGL()) {
        if (fallbackEl) fallbackEl.classList.add("on");
        return new Promise(function (res) { setTimeout(res, Math.min(dur, 3200)); });
      }

      var THREE = window.THREE;
      var W = container.clientWidth || window.innerWidth;
      var H = container.clientHeight || window.innerHeight;
      var portrait = H >= W;
      var renderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: W < 600 ? false : true, alpha: true, powerPreference: "high-performance" });
      } catch (e) {
        if (fallbackEl) fallbackEl.classList.add("on");
        return new Promise(function (res) { setTimeout(res, 3000); });
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1) * 0.72);  // brief scene: soft is fine, fast matters
      renderer.setSize(W, H);
      container.appendChild(renderer.domElement);

      var scene = new THREE.Scene();
      var camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 100);
      camera.position.set(0, 0, portrait ? 5.0 : 6.2);

      scene.add(new THREE.AmbientLight(0xffffff, 0.28));
      var key = new THREE.DirectionalLight(0xfff0c8, 1.25); key.position.set(3, 4, 5); scene.add(key);
      var rim = new THREE.DirectionalLight(0xffcf7a, 0.9); rim.position.set(-4, -2, -3); scene.add(rim);

      var rings = ZM.rings3d.build(THREE, renderer, {
        tube: 0.085, stonesPerRing: 18, stoneR: 0.032,
        tilt: -0.26, sparkScale: portrait ? 0.6 : 0.8, shadow: 0.45
      });
      var grp = rings.root;
      grp.scale.setScalar(portrait ? 0.44 : 0.78);
      scene.add(grp);

      var A = rings.A, B = rings.B;
      var A_END = A.position.clone(), B_END = B.position.clone();
      var A_START = A_END.clone().add(new THREE.Vector3(-0.66, -0.54, 0));
      var B_START = B_END.clone().add(new THREE.Vector3(0.66, 0.54, 0));

      // glass crystal for the hand-off flash
      var glass = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.42, 0),
        new THREE.MeshStandardMaterial({
          color: 0xffffff, metalness: 0.1, roughness: 0.03,
          envMap: rings.materials.gold.envMap, envMapIntensity: 2.2,
          transparent: true, opacity: 0.72
        })
      );
      glass.position.set(0, 0, 0.55);
      glass.scale.setScalar(0.001);
      grp.add(glass);

      var start = performance.now();
      var raf, done = false, resolveFn;
      var p = new Promise(function (res) { resolveFn = res; });

      function frame(now) {
        var t = now - start, k = Math.min(1, t / dur);
        var e = 1 - Math.pow(1 - k, 2.2);
        var overlap = Math.max(0, Math.min(1, (k - 0.22) / 0.55));

        A.position.lerpVectors(A_START, A_END, overlap);
        B.position.lerpVectors(B_START, B_END, overlap);

        rings.spin(t, 0.00055);
        rings.life(t);

        camera.position.z = (portrait ? 5.0 : 6.2) - e * (portrait ? 1.5 : 2.0);
        camera.lookAt(0, 0, 0);

        if (k > 0.72) {
          var g = Math.min(1, (k - 0.72) / 0.22);
          glass.scale.setScalar(0.001 + g * 0.72);
          glass.rotation.y += 0.02;
          glass.rotation.x += 0.012;
        }
        try { renderer.render(scene, camera); } catch (err) { console.warn("rings render", err); }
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
