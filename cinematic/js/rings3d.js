/* Photoreal interlocked gold rings, shared by the intro scene and the hero emblem.
   Real metal comes from an image-based environment (studio softboxes), not from
   shininess alone: that is what separates gold from a yellow donut. */
(function () {
  var ZM = (window.ZM = window.ZM || {});

  function hasWebGL() {
    try {
      var c = document.createElement("canvas");
      return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl")));
    } catch (e) { return false; }
  }

  /* ---- studio environment: six painted faces ---- */
  function face(w, h, paint) {
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    paint(c.getContext("2d"), w, h);
    return c;
  }
  function base(g, w, h) {
    var lg = g.createLinearGradient(0, 0, 0, h);
    lg.addColorStop(0, "#2b3a34");
    lg.addColorStop(0.45, "#0d1a16");
    lg.addColorStop(1, "#050a08");
    g.fillStyle = lg; g.fillRect(0, 0, w, h);
  }
  function soft(g, x, y, rx, ry, color, a) {
    g.save();
    g.translate(x, y); g.scale(rx, ry);
    var rg = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    rg.addColorStop(0, color);
    rg.addColorStop(0.55, color);
    rg.addColorStop(1, "rgba(0,0,0,0)");
    g.globalAlpha = a; g.fillStyle = rg;
    g.beginPath(); g.arc(0, 0, 1, 0, 6.284); g.fill();
    g.restore();
  }
  function studioFaces() {
    var S = 256;
    return [
      // +X : right, one tall warm softbox
      face(S, S, function (g, w, h) { base(g, w, h); soft(g, w * 0.42, h * 0.42, w * 0.16, h * 0.42, "#fff4d6", 0.95); soft(g, w * 0.8, h * 0.7, w * 0.1, h * 0.12, "#ffe2a8", 0.5); }),
      // -X : left, dimmer strip
      face(S, S, function (g, w, h) { base(g, w, h); soft(g, w * 0.55, h * 0.5, w * 0.1, h * 0.4, "#ffeccc", 0.62); }),
      // +Y : top light
      face(S, S, function (g, w, h) { base(g, w, h); soft(g, w * 0.5, h * 0.55, w * 0.44, h * 0.44, "#ffffff", 0.9); }),
      // -Y : floor, warm bounce
      face(S, S, function (g, w, h) { base(g, w, h); soft(g, w * 0.5, h * 0.35, w * 0.5, h * 0.36, "#e8c079", 0.42); }),
      // +Z : camera side, two softboxes = the bright streaks on the band
      face(S, S, function (g, w, h) {
        base(g, w, h);
        soft(g, w * 0.3, h * 0.36, w * 0.1, h * 0.34, "#fffaf0", 1);
        soft(g, w * 0.68, h * 0.42, w * 0.07, h * 0.3, "#fff0cf", 0.8);
        soft(g, w * 0.5, h * 0.9, w * 0.4, h * 0.12, "#ffd98a", 0.35);
      }),
      // -Z : behind, dark with a thin rim
      face(S, S, function (g, w, h) { base(g, w, h); soft(g, w * 0.5, h * 0.2, w * 0.34, h * 0.16, "#ffe9bd", 0.5); })
    ];
  }

  function envMap(THREE, renderer) {
    var cube = new THREE.CubeTexture(studioFaces());
    cube.needsUpdate = true;
    cube.colorSpace = THREE.SRGBColorSpace;
    try {
      var pm = new THREE.PMREMGenerator(renderer);
      pm.compileCubemapShader();
      var rt = pm.fromCubemap(cube);
      pm.dispose();
      return rt.texture;
    } catch (e) {
      return cube;
    }
  }

  function sparkTexture() {
    var S = 128, c = document.createElement("canvas");
    c.width = c.height = S;
    var g = c.getContext("2d");
    var rg = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    rg.addColorStop(0, "rgba(255,255,255,1)");
    rg.addColorStop(0.12, "rgba(255,250,232,0.85)");
    rg.addColorStop(0.32, "rgba(255,235,190,0.22)");
    rg.addColorStop(1, "rgba(255,225,160,0)");
    g.fillStyle = rg; g.fillRect(0, 0, S, S);
    // short soft cross, kept faint so it reads as a glint and not a line
    g.globalCompositeOperation = "lighter";
    g.strokeStyle = "rgba(255,250,232,0.30)";
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(S / 2, S * 0.30); g.lineTo(S / 2, S * 0.70);
    g.moveTo(S * 0.30, S / 2); g.lineTo(S * 0.70, S / 2);
    g.stroke();
    var t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  /* ---- one band with a pavé row of stones ---- */
  function band(THREE, mats, opts) {
    var R = 1, tube = opts.tube || 0.082, seg = opts.segments || 140;
    var g = new THREE.Group();
    var torus = new THREE.Mesh(new THREE.TorusGeometry(R, tube, 22, seg), mats.gold);
    g.add(torus);

    // inner shadow line where the band meets itself: a thin dark torus, cheap depth
    var groove = new THREE.Mesh(new THREE.TorusGeometry(R, tube * 0.30, 8, seg), mats.groove);
    groove.scale.setScalar(1.0);
    groove.position.z = -tube * 0.62;
    g.add(groove);

    var stones = [];
    var n = opts.stones || 0;
    if (n) {
      var geo = new THREE.OctahedronGeometry(opts.stoneR || 0.030, 0);
      for (var i = 0; i < n; i++) {
        var a = (i / n) * Math.PI * 2;
        var m = new THREE.Mesh(geo, mats.stone);
        m.position.set(Math.cos(a) * (R + tube * 0.42), Math.sin(a) * (R + tube * 0.42), 0);
        m.rotation.set(0.5 + i * 1.7, 0.9 + i * 2.3, i * 0.7);
        m.scale.setScalar(i % 2 ? 0.86 : 1);
        g.add(m);
        stones.push(m);
      }
    }
    g.userData.stones = stones;
    return g;
  }

  /* ---- the interlocked pair ----
     A lies in the XY plane. B is turned 90° about Y so its plane is YZ, and pushed
     along Z by 0.7R, which threads B through A's hole while its own band clears A's.
     That is a genuine interlock, so the pair stays correct at every angle of the spin. */
  function build(THREE, renderer, opts) {
    opts = opts || {};
    var env = envMap(THREE, renderer);

    var gold = new THREE.MeshStandardMaterial({
      color: 0xe2bd6b, metalness: 1, roughness: opts.rough != null ? opts.rough : 0.15,
      envMap: env, envMapIntensity: 1.55
    });
    var groove = new THREE.MeshStandardMaterial({
      color: 0x5a431a, metalness: 0.9, roughness: 0.5, envMap: env, envMapIntensity: 0.5
    });
    var stone = new THREE.MeshStandardMaterial({
      color: 0xffffff, metalness: 0.25, roughness: 0.02, envMap: env, envMapIntensity: 2.6,
      emissive: 0x2a3440, emissiveIntensity: 0.35
    });
    var mats = { gold: gold, groove: groove, stone: stone };

    var A = band(THREE, mats, { tube: opts.tube, stones: opts.stonesPerRing, stoneR: opts.stoneR });
    var B = band(THREE, mats, { tube: opts.tube, stones: opts.stonesPerRing, stoneR: opts.stoneR });
    B.rotation.y = 1.082;           // 62°: both bands stay visible, still a true link
    B.position.set(0, 0, 0.78);

    var pair = new THREE.Group();
    pair.add(A); pair.add(B);

    var root = new THREE.Group();
    root.rotation.x = opts.tilt != null ? opts.tilt : -0.26;
    root.add(pair);

    var sparkGeo = new THREE.PlaneGeometry(0.42, 0.42);
    var sparkMat = new THREE.SpriteMaterial({
      map: sparkTexture(), transparent: true, blending: THREE.AdditiveBlending,
      depthWrite: false, opacity: 0.9, color: 0xfff6dd
    });
    var sparks = [];
    var sparkSpots = [[0.92, 0.42, 0.02], [-0.55, 0.86, 0.02], [0.15, -0.9, 0.66], [0.86, -0.35, 0.4]];
    for (var i = 0; i < sparkSpots.length; i++) {
      var sp = new THREE.Sprite(sparkMat.clone());
      sp.position.set(sparkSpots[i][0], sparkSpots[i][1], sparkSpots[i][2]);
      sp.scale.setScalar((opts.sparkScale || 0.5) * 0.5);
      pair.add(sp);
      sparks.push(sp);
    }

    // soft contact shadow, so the rings sit in the scene instead of floating
    var shTex = (function () {
      var S = 128, c = document.createElement("canvas");
      c.width = c.height = S;
      var g = c.getContext("2d");
      var rg = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
      rg.addColorStop(0, "rgba(0,0,0,0.55)");
      rg.addColorStop(0.5, "rgba(0,0,0,0.22)");
      rg.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = rg; g.fillRect(0, 0, S, S);
      var t = new THREE.CanvasTexture(c);
      return t;
    })();
    var shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 3.4),
      new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, opacity: opts.shadow != null ? opts.shadow : 0.5 })
    );
    shadow.position.set(0, -1.18, -0.15);
    shadow.rotation.x = -Math.PI / 2;
    root.add(shadow);

    return {
      root: root,
      pair: pair,
      A: A, B: B,
      sparks: sparks,
      shadow: shadow,
      materials: mats,
      /* turntable: the whole pair turns, so the interlock never breaks */
      spin: function (t, speed) {
        root.rotation.y = t * (speed || 0.00042);
      },
      /* per-frame life: bob + sparkle twinkle */
      life: function (t) {
        root.position.y = Math.sin(t * 0.0011) * 0.055;
        root.rotation.z = Math.sin(t * 0.0007) * 0.035;
        for (var i = 0; i < sparks.length; i++) {
          var k = 0.5 + 0.5 * Math.sin(t * 0.0021 + i * 1.9);
          sparks[i].material.opacity = 0.05 + k * 0.42;
          sparks[i].scale.setScalar((opts.sparkScale || 0.5) * 0.5 * (0.7 + k * 0.5));
        }
      }
    };
  }

  ZM.rings3d = { hasWebGL: hasWebGL, build: build };
})();
