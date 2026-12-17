/* عالم حمزة — مسرح الشخصيات 3D (حمزة · تسنيم · سجدة)
   مشهد البيت: أرضية + سجادة + كنبة ووسايد + شباك بستاير + مكتبة خشب
   الشخصيات من buildHamza نفسه، واقفة على الأرض بظل، وشنطة مدرسية على الضهر
   الحركة: تنفّس · رمشة · ميل · تلويح · بالون كلام */
(function () {
  if (!window.THREE || !window.buildHamza) return;

  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var GOLD = 0xB8893A, GREEN = 0x0F4D34, CREAM = 0xFAF5E6, SKY = 0xEAF4FD;

  function mat(hex, rough) {
    return new THREE.MeshStandardMaterial({ color: hex, roughness: rough == null ? 0.92 : rough, metalness: 0 });
  }
  function recolor(g, map) {
    g.traverse(function (o) {
      if (o.isMesh && o.material && o.material.color) {
        var h = o.material.color.getHex();
        if (map[h] !== undefined) o.material.color.setHex(map[h]);
      }
    });
  }
  function findEyes(g) {
    var out = [], head = g.parts && g.parts.head;
    if (!head) return out;
    head.children.forEach(function (c) { if (c.type === 'Group' && c.children.length >= 4) out.push(c); });
    return out;
  }
  function hideHair(g) {
    var head = g.parts && g.parts.head;
    if (!head) return;
    head.children.slice().forEach(function (c) {
      if (c.isMesh && c.material && c.material.color && c.material.color.getHex() === 0x1D1610) c.visible = false;
    });
  }

  /* ===== كتف متصل: كورة دالية أكبر بتتحرك مع الدراع فتسدّ المفصل وقت التلويح ===== */
  function fixShoulders(g) {
    var T = window.THREE;
    (g.parts.arms || []).forEach(function (arm) {
      var ref = arm.children[0];
      if (!ref) return;
      var delt = new T.Mesh(new T.SphereGeometry(0.192, 18, 14), ref.material);
      delt.position.set(0, 0.005, 0);
      delt.scale.set(1.0, 0.94, 0.96);
      delt.castShadow = true;
      arm.add(delt);
    });
  }

  /* ===== شنطة مدرسية على الضهر (بتتحرك مع الجسم) ===== */
  function addBackpack(g, bodyHex, strapHex) {
    var T = window.THREE;
    var B = mat(bodyHex, 0.85), S = mat(strapHex, 0.7);
    var bag = new T.Group();
    var body = new T.Mesh(new T.BoxGeometry(0.50, 0.56, 0.22), B);
    body.castShadow = true; bag.add(body);
    var flap = new T.Mesh(new T.BoxGeometry(0.50, 0.20, 0.24), B);
    flap.position.set(0, 0.24, 0.005); bag.add(flap);
    var buckle = new T.Mesh(new T.BoxGeometry(0.10, 0.06, 0.03), S);
    buckle.position.set(0, 0.14, 0.125); bag.add(buckle);
    [-1, 1].forEach(function (s) {
      var strap = new T.Mesh(new T.BoxGeometry(0.07, 0.62, 0.05), S);
      strap.position.set(0.16 * s, 0.02, 0.135); strap.rotation.z = 0.06 * s; bag.add(strap);
    });
    bag.position.set(0, 1.52, -0.33);
    bag.rotation.x = 0.06;
    g.add(bag);
    g.parts.bag = bag;
    return bag;
  }

  /* ===== طرحة (مش هود): مفتوحة من قدام، الشعر باين عند الجبهة، وملفوفة على الرقبة ===== */
  function addTarha(g, color) {
    var T = window.THREE;
    var HIJ = mat(color, 0.82);
    var head = g.parts.head;

    /* غطاء علوي مايل لورا شوية عشان الجبهة والشعر يبانوا */
    var top = new T.Mesh(new T.SphereGeometry(0.495, 30, 20, 0, Math.PI * 2, 0, Math.PI * 0.46), HIJ);
    top.position.set(0, 0.03, -0.02); top.rotation.x = -0.30; top.castShadow = true;
    head.add(top);

    /* خلف وأجناب: كورة مفتوحة من ناحية الوش (فتحة ١٢٦°) */
    var back = new T.Mesh(new T.SphereGeometry(0.505, 30, 22, Math.PI * 0.85, Math.PI * 1.30), HIJ);
    back.position.set(0, 0.0, -0.04); back.scale.set(1.04, 1.05, 1.04); back.castShadow = true;
    head.add(back);

    /* لفّة الرقبة */
    var neck = new T.Mesh(new T.TorusGeometry(0.235, 0.085, 10, 24), HIJ);
    neck.position.set(0, -0.46, -0.02); neck.rotation.x = Math.PI / 2; head.add(neck);

    /* طرحة على الكتفين من ورا */
    var pts = [];
    for (var i = 0; i <= 8; i++) {
      var t = i / 8;
      pts.push(new T.Vector2(0.30 + 0.16 * Math.sin(t * Math.PI * 0.6), -0.02 - t * 0.62));
    }
    var drape = new T.Mesh(new T.LatheGeometry(pts, 26), HIJ);
    drape.position.set(0, 2.42, -0.10); drape.scale.set(1, 1, 0.88); drape.castShadow = true;
    g.add(drape);
  }

  /* ===== الشخصيات ===== */
  function buildHamzaChar() {
    var g = buildHamza(window.THREE);
    g.parts.eyes = findEyes(g);
    addBackpack(g, GREEN, GOLD);
    return g;
  }
  function buildTasneemChar() {
    var g = buildHamza(window.THREE);
    recolor(g, { 0xD89A3C: 0xB85C7E, 0xBE8228: 0x9C4A68, 0x2A2D3F: 0x2F4A5C });
    hideHair(g);
    addTarha(g, 0x1A6446);
    g.parts.eyes = findEyes(g);
    addBackpack(g, 0x0F4D34, 0xB8893A);
    return g;
  }
  function buildSajdaChar() {
    var g = buildHamza(window.THREE);
    recolor(g, { 0xD89A3C: 0xE9D7AE, 0xBE8228: 0xD3BC8C, 0x2A2D3F: 0x2F4A5C });
    hideHair(g);
    addTarha(g, 0xB85C7E);
    g.parts.eyes = findEyes(g);
    addBackpack(g, 0x2F4A5C, 0xE9D7AE);
    return g;
  }
  var BUILDERS = { hamza: buildHamzaChar, tasneem: buildTasneemChar, sajda: buildSajdaChar };

  /* ===== المشهد ===== */
  function buildRoom(scene, T) {
    /* أرضية */
    var floor = new T.Mesh(new T.PlaneGeometry(14, 10), mat(CREAM, 0.95));
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 1.5); floor.receiveShadow = true;
    scene.add(floor);

    /* حيطة */
    var wall = new T.Mesh(new T.PlaneGeometry(16, 8), mat(0xDCEBF7, 0.98));
    wall.position.set(0, 3.0, -2.4); scene.add(wall);
    var skirting = new T.Mesh(new T.BoxGeometry(14, 0.16, 0.08), mat(0xE4DCC6));
    skirting.position.set(0, 0.08, -2.36); scene.add(skirting);

    /* سجادة مدوّرة */
    var rug = new T.Mesh(new T.CylinderGeometry(2.05, 2.05, 0.07, 48), mat(0xCFE3D6, 0.98));
    rug.position.set(0, 0.035, 0.55); rug.scale.set(1, 1, 0.66);
    rug.receiveShadow = true; rug.castShadow = true; scene.add(rug);
    var border = new T.Mesh(new T.TorusGeometry(1.97, 0.065, 10, 52), mat(GOLD, 0.62));
    border.rotation.x = -Math.PI / 2; border.position.set(0, 0.075, 0.55); border.scale.set(1, 0.66, 1);
    scene.add(border);
    var inner = new T.Mesh(new T.CylinderGeometry(1.15, 1.15, 0.012, 40), mat(0xE9D7AE, 0.9));
    inner.position.set(0, 0.075, 0.55); inner.scale.set(1, 1, 0.66); scene.add(inner);

    /* شباك + ستاير كريمي (شمال) */
    var win = new T.Group();
    var pane = new T.Mesh(new T.BoxGeometry(1.5, 1.7, 0.06), mat(0x9CCBF5, 0.25));
    win.add(pane);
    var frame = new T.Mesh(new T.BoxGeometry(1.68, 1.88, 0.07), mat(0x7A5133, 0.85));
    frame.position.z = -0.05; win.add(frame);
    var mullV = new T.Mesh(new T.BoxGeometry(0.08, 1.70, 0.09), mat(0x7A5133, 0.85));
    mullV.position.z = 0.02; win.add(mullV);
    var mullH = new T.Mesh(new T.BoxGeometry(1.50, 0.08, 0.09), mat(0x7A5133, 0.85));
    mullH.position.set(0, 0.22, 0.02); win.add(mullH);
    [-1, 1].forEach(function (s) {
      var cur = new T.Mesh(new T.BoxGeometry(0.34, 2.25, 0.12), mat(0xEFE0BE, 0.95));
      cur.position.set(0.90 * s, -0.1, 0.05); win.add(cur);
    });
    var rod = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 2.3, 10), mat(GOLD, 0.6));
    rod.rotation.z = Math.PI / 2; rod.position.set(0, 0.95, 0.06); win.add(rod);
    win.position.set(-1.55, 2.35, -2.3); scene.add(win);

    /* مكتبة خشب (يمين) */
    var shelf = new T.Group();
    var back = new T.Mesh(new T.BoxGeometry(1.25, 2.0, 0.12), mat(0x6B4423, 0.9));
    shelf.add(back);
    for (var i = 0; i < 4; i++) {
      var board = new T.Mesh(new T.BoxGeometry(1.25, 0.08, 0.38), mat(0x5A3A1E, 0.9));
      board.position.set(0, -0.9 + i * 0.6, 0.16); shelf.add(board);
      for (var j = 0; j < 4; j++) {
        var cols = [GOLD, GREEN, 0xB85C7E, 0x9CCBF5];
        var book = new T.Mesh(new T.BoxGeometry(0.10 + (j % 2) * 0.03, 0.34, 0.24), mat(cols[(i + j) % 4], 0.9));
        book.position.set(-0.40 + j * 0.22, -0.72 + i * 0.6, 0.20); shelf.add(book);
      }
    }
    shelf.position.set(1.62, 2.05, -2.25); scene.add(shelf);

    /* كنبة رمادي فاتح + وسايد صفرا (ورا الشخصيات) */
    var sofa = new T.Group();
    var seat = new T.Mesh(new T.BoxGeometry(2.3, 0.34, 0.72), mat(0xD8DED9, 0.95));
    seat.position.y = 0.62; sofa.add(seat);
    var backRest = new T.Mesh(new T.BoxGeometry(2.3, 0.78, 0.22), mat(0xCDD5CF, 0.95));
    backRest.position.set(0, 1.05, -0.34); sofa.add(backRest);
    [-1, 1].forEach(function (s) {
      var arm = new T.Mesh(new T.BoxGeometry(0.22, 0.52, 0.72), mat(0xC5CDC7, 0.95));
      arm.position.set(1.15 * s, 0.80, 0); sofa.add(arm);
      var cush = new T.Mesh(new T.BoxGeometry(0.42, 0.42, 0.14), mat(0xE9D7AE, 0.9));
      cush.position.set(0.62 * s, 1.02, -0.20); cush.rotation.z = 0.12 * s; sofa.add(cush);
    });
    sofa.position.set(0, 0, -1.35); scene.add(sofa);
  }

  /* ===== المسرح ===== */
  function mount(host, opt) {
    if (!host || host.getAttribute('data-hs') === '1') return null;
    opt = opt || {};
    host.setAttribute('data-hs', '1');
    var T = window.THREE;

    var W = host.clientWidth || 390, H = opt.height || Math.round(W * 0.86);
    host.style.position = 'relative';
    host.style.height = H + 'px';
    host.style.overflow = 'hidden';
    host.style.borderRadius = '34px';

    var renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(W, H);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
    host.appendChild(renderer.domElement);

    var scene = new T.Scene();
    scene.background = new T.Color(SKY);
    var cam = new T.PerspectiveCamera(30, W / H, 0.1, 60);
    cam.position.set(0, 2.25, 9.9);
    cam.lookAt(0, 1.35, 0);

    scene.add(new T.HemisphereLight(0xFFFFFF, 0xD8E4DA, 0.56));
    var key = new T.DirectionalLight(0xFFFFFF, 0.82);
    key.position.set(2.6, 6.2, 5.0);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -4; key.shadow.camera.right = 4;
    key.shadow.camera.top = 5; key.shadow.camera.bottom = -1;
    key.shadow.camera.near = 1; key.shadow.camera.far = 20;
    key.shadow.bias = -0.0012;
    scene.add(key);
    var fill = new T.DirectionalLight(0xEAF4FD, 0.34); fill.position.set(-3, 2.4, 3); scene.add(fill);

    buildRoom(scene, T);

    var names = opt.chars || ['hamza', 'tasneem'];
    var xs = names.length > 2 ? [-1.35, 0, 1.35] : [-0.95, 0.95];
    var scl = W < 520 ? 0.86 : 0.95;
    var chars = [];
    names.forEach(function (n, i) {
      var g = (BUILDERS[n] || buildHamzaChar)();
      g.position.set(xs[i], 0.07, i === 0 ? 0.55 : 0.45);
      g.rotation.y = (i === 0 ? 0.62 : -0.62);
      g.scale.setScalar(scl);
      g.traverse(function (o) { if (o.isMesh) { o.castShadow = true; } });
      scene.add(g);
      chars.push({ g: g, ph: i * 1.7, waveAt: 1.2 + i * 1.6, side: i === 0 ? -1 : 1 });
    });

    (opt.balloons || []).forEach(function (b, i) {
      var d = document.createElement('div');
      d.className = 'hs-balloon hs-' + (b.side || (i ? 'r' : 'l'));
      d.textContent = b.text;
      d.style.animationDelay = (0.15 + i * 0.55) + 's';
      host.appendChild(d);
    });

    var t0 = performance.now(), frames = 0, acc = 0, tier = 0;
    function tick(now) {
      var dt = Math.min(0.05, (now - t0) / 1000); t0 = now;
      var t = now / 1000;
      chars.forEach(function (c) {
        var g = c.g, p = c.ph;
        var br = Math.sin(t * 1.5 + p) * 0.012;
        if (g.parts.torso) g.parts.torso.scale.set(1 + br * 0.6, 1 + br, 1 + br * 0.6);
        g.position.y = 0.07 + Math.sin(t * 1.5 + p) * 0.018;
        g.rotation.z = Math.sin(t * 0.9 + p) * 0.026;
        g.rotation.y = (c.side < 0 ? 0.62 : -0.62) + Math.sin(t * 0.7 + p) * 0.045;
        var bl = (t + p) % 2.6;
        var closed = bl < 0.11 ? 1 - Math.abs(bl - 0.055) / 0.055 : 0;
        (g.parts.eyes || []).forEach(function (e) { e.scale.y = 1 - 0.9 * closed; });
        var arms = g.parts.arms || [];
        if (arms.length) {
          var wt = (t - c.waveAt) % 7.5, s = c.side, idx = s < 0 ? 1 : 0;
          var arm = arms[idx], elbow = (g.parts.elbows || [])[idx];
          if (wt > 0 && wt < 1.7) {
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
      if (frames > 30 && frames % 30 === 0) {
        acc += dt * 30;
        var avg = (acc / 30) * 1000; acc = 0;
        if (avg > 30 && tier < 2) { tier++; renderer.setPixelRatio(1); renderer.shadowMap.enabled = tier < 2; }
      }
      requestAnimationFrame(tick);
    }
    if (REDUCED) renderer.render(scene, cam); else requestAnimationFrame(tick);

    window.addEventListener('resize', function () {
      var w = host.clientWidth || W, h = opt.height || Math.round(w * 0.86);
      host.style.height = h + 'px';
      cam.aspect = w / h; cam.updateProjectionMatrix(); renderer.setSize(w, h);
      renderer.render(scene, cam);
    });

    return { scene: scene, renderer: renderer, chars: chars };
  }

  function autoMount() {
    var hosts = document.querySelectorAll('[data-hero3d]');
    for (var i = 0; i < hosts.length; i++) {
      var h = hosts[i];
      if (h.getAttribute('data-hs') === '1') continue;
      var b = [], c = null;
      try { b = JSON.parse(h.getAttribute('data-balloons') || '[]'); } catch (e) { b = []; }
      try { c = JSON.parse(h.getAttribute('data-chars') || 'null'); } catch (e) { c = null; }
      mount(h, { balloons: b, chars: c || undefined, height: parseInt(h.getAttribute('data-h') || '0', 10) || 0 });
    }
  }
  window.HeroStage = { mount: mount, autoMount: autoMount };
  window.HeroChars = BUILDERS;

  if (document.readyState !== 'loading') autoMount();
  else document.addEventListener('DOMContentLoaded', autoMount);
  var app = document.getElementById('app');
  if (app && window.MutationObserver) new MutationObserver(autoMount).observe(app, { childList: true, subtree: true });
})();
