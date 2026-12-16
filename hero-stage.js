/* عالم حمزة — مسرح الشخصيات 3D للصفحة الرئيسية وصفحة الأقسام
   حمزة وتسنيم مجسّمين بـ buildHamza نفسه اللي في الألعاب (نفس الشخصية في التطبيق كله)
   الحركة: تنفّس · رمشة · ميل بسيط · تلويح · بالون الكلام بيطلع بحركة */
(function () {
  if (!window.THREE || !window.buildHamza) return;

  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- أدوات ---------------- */
  function recolor(g, map) {
    g.traverse(function (o) {
      if (o.isMesh && o.material && o.material.color) {
        var h = o.material.color.getHex();
        if (map[h] !== undefined) o.material.color.setHex(map[h]);
      }
    });
  }
  function findEyes(g) {
    var out = [];
    var head = g.parts && g.parts.head;
    if (!head) return out;
    head.children.forEach(function (c) {
      if (c.type === 'Group' && c.children.length >= 4) out.push(c);
    });
    return out;
  }
  function hideHair(g) {
    var head = g.parts && g.parts.head;
    if (!head) return;
    head.children.slice().forEach(function (c) {
      if (!c.isMesh) return;
      var h = c.material && c.material.color ? c.material.color.getHex() : 0;
      if (h === 0x1D1610) c.visible = false;             /* خصلات الشعر */
    });
  }

  /* تسنيم: نفس الموديل بألوان هدومها + حجاب (من غير أي أصل خارجي) */
  function buildTasneem() {
    var g = buildHamza(window.THREE);
    var THREE = window.THREE;
    var DRESS = 0xB85C7E, DRESS_D = 0x9C4A68, TROUS = 0x2F4A5C;
    recolor(g, { 0xD89A3C: DRESS, 0xBE8228: DRESS_D, 0x2A2D3F: TROUS });
    hideHair(g);

    var head = g.parts.head;
    var HIJ = new THREE.MeshStandardMaterial({ color: 0x1A6446, roughness: 0.8 });
    /* قبة الحجاب: كورة مفتوحة من ناحية الوش */
    var hood = new THREE.Mesh(new THREE.SphereGeometry(0.50, 30, 22, Math.PI * 0.66, Math.PI * 1.68), HIJ);
    hood.position.set(0, 0.015, -0.035); hood.scale.set(1.05, 1.05, 1.05); hood.castShadow = true;
    head.add(hood);
    /* الطرحة على الكتفين */
    var drapePts = [];
    for (var i = 0; i <= 10; i++) {
      var t = i / 10;
      drapePts.push(new THREE.Vector2(0.26 + 0.20 * Math.sin(t * Math.PI * 0.5), -0.20 - t * 0.70));
    }
    var drape = new THREE.Mesh(new THREE.LatheGeometry(drapePts, 26), HIJ);
    drape.position.set(0, 2.52, -0.05); drape.scale.set(1, 1, 0.9); drape.castShadow = true;
    g.add(drape);
    g.parts.eyes = findEyes(g);
    return g;
  }

  function buildHamzaChar() {
    var g = buildHamza(window.THREE);
    g.parts.eyes = findEyes(g);
    return g;
  }

  /* ---------------- المسرح ---------------- */
  function mount(host, opt) {
    if (!host || host.getAttribute('data-hs') === '1') return null;
    opt = opt || {};
    host.setAttribute('data-hs', '1');
    var THREE = window.THREE;

    var W = host.clientWidth || 390, H = opt.height || Math.round(W * 0.86);
    host.style.position = 'relative';
    host.style.height = H + 'px';
    host.style.overflow = 'hidden';
    host.style.borderRadius = '34px';

    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(W, H);
    renderer.shadowMap.enabled = false;
    renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
    host.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    var cam = new THREE.PerspectiveCamera(30, W / H, 0.1, 60);
    cam.position.set(0, 1.62, 7.4);
    cam.lookAt(0, 1.45, 0);

    scene.add(new THREE.HemisphereLight(0xFFFFFF, 0xBFD9EE, 0.62));
    var key = new THREE.DirectionalLight(0xFFFFFF, 0.95); key.position.set(2.2, 5.2, 4.4); scene.add(key);
    var fill = new THREE.DirectionalLight(0xEAF4FD, 0.35); fill.position.set(-3, 2.4, 3); scene.add(fill);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    var chars = [];
    var isMobile = W < 520;
    var xs = isMobile ? [-0.98, 0.98] : [-1.35, 1.35];
    var scl = isMobile ? 0.92 : 1.05;

    var hamza = buildHamzaChar();
    hamza.position.set(xs[0], 0, 0);
    hamza.rotation.y = 0.22;
    hamza.scale.setScalar(scl);
    scene.add(hamza);
    chars.push({ g: hamza, ph: 0, waveAt: 1.2, side: -1 });

    var tasneem = buildTasneem();
    tasneem.position.set(xs[1], 0, 0.1);
    tasneem.rotation.y = -0.22;
    tasneem.scale.setScalar(scl);
    scene.add(tasneem);
    chars.push({ g: tasneem, ph: 2.1, waveAt: 2.9, side: 1 });

    /* بالونات الكلام (HTML فوق الكانفس) */
    var balloons = opt.balloons || [];
    balloons.forEach(function (b, i) {
      var d = document.createElement('div');
      d.className = 'hs-balloon hs-' + (b.side || (i ? 'r' : 'l'));
      d.textContent = b.text;
      d.style.animationDelay = (0.15 + i * 0.55) + 's';
      host.appendChild(d);
    });

    /* ---------------- الحركة ---------------- */
    var t0 = performance.now(), frames = 0, acc = 0, tier = 0;
    function tick(now) {
      var dt = Math.min(0.05, (now - t0) / 1000); t0 = now;
      var t = now / 1000;

      chars.forEach(function (c) {
        var g = c.g, p = c.ph;
        /* تنفّس */
        var br = Math.sin(t * 1.5 + p) * 0.012;
        if (g.parts.torso) g.parts.torso.scale.set(1 + br * 0.6, 1 + br, 1 + br * 0.6);
        g.position.y = Math.sin(t * 1.5 + p) * 0.022;
        /* ميل بسيط */
        g.rotation.z = Math.sin(t * 0.9 + p) * 0.028;
        g.rotation.y = (c.side < 0 ? 0.22 : -0.22) + Math.sin(t * 0.7 + p) * 0.05;
        /* رمشة: كل ~2.6s */
        var bl = (t + p) % 2.6;
        var closed = bl < 0.11 ? 1 - Math.abs(bl - 0.055) / 0.055 : 0;
        (g.parts.eyes || []).forEach(function (e) { e.scale.y = 1 - 0.9 * closed; });
        /* تلويح */
        var arms = g.parts.arms || [];
        if (arms.length) {
          var wt = (t - c.waveAt) % 7.5;
          var waving = wt > 0 && wt < 1.7;
          var s = c.side;
          var arm = arms[s < 0 ? 1 : 0];
          var elbow = (g.parts.elbows || [])[s < 0 ? 1 : 0];
          if (waving) {
            var k = Math.min(1, wt / 0.25) * Math.min(1, (1.7 - wt) / 0.25);
            arm.rotation.z = (0.13 * s) - s * (1.45 * k);
            arm.rotation.x = -0.05 * k;
            if (elbow) elbow.rotation.z = s * (0.35 + 0.5 * Math.sin(wt * 14)) * k;
          } else {
            arm.rotation.z = 0.13 * s + Math.sin(t * 1.5 + p) * 0.03;
            arm.rotation.x = 0;
            if (elbow) elbow.rotation.z = 0;
          }
        }
      });

      renderer.render(scene, cam);
      frames++;
      if (frames > 30) { /* تخفيف تلقائي لو الجهاز بطيء */
        acc += dt;
        if (frames % 30 === 0) {
          var avg = (acc / 30) * 1000; acc = 0;
          if (avg > 30 && tier < 2) { tier++; renderer.setPixelRatio(1); }
        }
      }
      requestAnimationFrame(tick);
    }

    if (REDUCED) { renderer.render(scene, cam); }
    else requestAnimationFrame(tick);

    var ro = function () {
      var w = host.clientWidth || W;
      var h = opt.height || Math.round(w * 0.86);
      host.style.height = h + 'px';
      cam.aspect = w / h; cam.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.render(scene, cam);
    };
    window.addEventListener('resize', ro);

    return { scene: scene, renderer: renderer, chars: chars };
  }

  /* تركيب تلقائي على الصفحة الرئيسية (SPA) وصفحة الأقسام */
  function autoMount() {
    var hosts = document.querySelectorAll('[data-hero3d]');
    for (var i = 0; i < hosts.length; i++) {
      var h = hosts[i];
      if (h.getAttribute('data-hs') === '1') continue;
      var b = [];
      try { b = JSON.parse(h.getAttribute('data-balloons') || '[]'); } catch (e) { b = []; }
      mount(h, { balloons: b, height: parseInt(h.getAttribute('data-h') || '0', 10) || 0 });
    }
  }
  window.HeroStage = { mount: mount, autoMount: autoMount };

  if (document.readyState !== 'loading') autoMount();
  else document.addEventListener('DOMContentLoaded', autoMount);
  var app = document.getElementById('app');
  if (app && window.MutationObserver) {
    new MutationObserver(function () { autoMount(); }).observe(app, { childList: true, subtree: true });
  }
})();
