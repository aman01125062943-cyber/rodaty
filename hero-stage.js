/* عالم حمزة — مسرح الشخصيات 3D (حمزة · تسنيم · سجدة)
   الموديل: hamza-character-3d.js (window.buildHamza / buildTasneem) — نفس الموديل في الألعاب
   المشهد: البيت — أرضية + سجادة + كنبة على الجنب + شباك بستاير + مكتبة خشب
   الحركة من الموديل نفسه (تنفّس/رمشة/idle) + تلويح من المسرح */
(function () {
  if (!window.THREE || !window.buildHamza) return;

  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var GOLD = 0xB8893A, GREEN = 0x0F4D34, CREAM = 0xEFE6D0;

  function mat(hex, rough) {
    return new THREE.MeshStandardMaterial({ color: hex, roughness: rough == null ? 0.92 : rough, metalness: 0 });
  }

  /* توب مخطط وردي/أبيض لسجدة */
  function stripeTex() {
    var c = document.createElement('canvas'); c.width = c.height = 64;
    var x = c.getContext('2d');
    x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, 64, 64);
    x.fillStyle = '#E88AA6';
    for (var i = 0; i < 64; i += 16) x.fillRect(0, i, 64, 8);
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.2, 2.2);
    return t;
  }

  function build(kind) {
    var T = window.THREE;
    var g = buildHamza(T, { who: kind === 'girl' ? 'girl' : 'hamza' });
    if (g.setExpression) g.setExpression('smile');
    return g;
  }

  /* ===== المشهد ===== */
  function buildRoom(scene, T) {
    var floor = new T.Mesh(new T.PlaneGeometry(16, 11), mat(0xE3D6BA, 0.95));
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 1.5); floor.receiveShadow = true;
    scene.add(floor);

    var wall = new T.Mesh(new T.PlaneGeometry(60, 30), mat(0x86A8C8, 0.98));
    wall.position.set(0, 3.2, -2.6); scene.add(wall);
    var skirting = new T.Mesh(new T.BoxGeometry(16, 0.18, 0.10), mat(0xDCCFAE));
    skirting.position.set(0, 0.09, -2.55); scene.add(skirting);

    /* سجادة بسماكة + إطار ذهبي + دايرة داخلية */
    var rug = new T.Mesh(new T.CylinderGeometry(2.0, 2.0, 0.07, 48), mat(0x9CBE9F, 0.98));
    rug.position.set(0, 0.035, 0.55); rug.scale.set(1, 1, 0.66);
    rug.receiveShadow = true; rug.castShadow = true; scene.add(rug);
    var border = new T.Mesh(new T.TorusGeometry(1.93, 0.065, 10, 52), mat(GOLD, 0.62));
    border.rotation.x = -Math.PI / 2; border.position.set(0, 0.075, 0.55); border.scale.set(1, 0.66, 1);
    scene.add(border);
    var inner = new T.Mesh(new T.CylinderGeometry(1.10, 1.10, 0.012, 40), mat(0xE2C275, 0.9));
    inner.position.set(0, 0.076, 0.55); inner.scale.set(1, 1, 0.66); scene.add(inner);

    var innerRing = new T.Mesh(new T.TorusGeometry(1.30, 0.035, 8, 44), mat(GOLD, 0.62));
    innerRing.rotation.x = -Math.PI / 2; innerRing.position.set(0, 0.082, 0.55); innerRing.scale.set(1, 0.66, 1);
    scene.add(innerRing);

    /* لوحة على الحيطة */
    var art = new T.Group();
    var canvas = new T.Mesh(new T.BoxGeometry(0.95, 0.70, 0.04), mat(0xFAF5E6, 0.9));
    art.add(canvas);
    var fr = new T.Mesh(new T.BoxGeometry(1.05, 0.80, 0.05), mat(GOLD, 0.55));
    fr.position.z = -0.02; art.add(fr);
    var hill = new T.Mesh(new T.CircleGeometry(0.26, 24), mat(0x1A6446, 0.9));
    hill.position.set(-0.12, -0.10, 0.03); art.add(hill);
    var sun = new T.Mesh(new T.CircleGeometry(0.10, 20), mat(0xE9D7AE, 0.9));
    sun.position.set(0.24, 0.14, 0.03); art.add(sun);
    art.position.set(0.15, 2.75, -2.52); scene.add(art);

    /* شباك + ستاير (شمال) */
    var win = new T.Group();
    win.add(new T.Mesh(new T.BoxGeometry(1.5, 1.7, 0.06), mat(0x8FC0EE, 0.25)));
    var frame = new T.Mesh(new T.BoxGeometry(1.68, 1.88, 0.08), mat(0x6B4423, 0.85));
    frame.position.z = -0.05; win.add(frame);
    win.add(new T.Mesh(new T.BoxGeometry(0.08, 1.70, 0.09), mat(0x6B4423, 0.85)));
    var mullH = new T.Mesh(new T.BoxGeometry(1.50, 0.08, 0.09), mat(0x6B4423, 0.85));
    mullH.position.set(0, 0.22, 0.02); win.add(mullH);
    [-1, 1].forEach(function (s) {
      var cur = new T.Mesh(new T.BoxGeometry(0.34, 2.25, 0.12), mat(0xEFE0BE, 0.95));
      cur.position.set(0.90 * s, -0.1, 0.06); win.add(cur);
    });
    var rod = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 2.4, 10), mat(GOLD, 0.6));
    rod.rotation.z = Math.PI / 2; rod.position.set(0, 0.98, 0.07); win.add(rod);
    win.position.set(-1.85, 2.45, -2.5); scene.add(win);

    /* مكتبة خشب (يمين) */
    var shelf = new T.Group();
    shelf.add(new T.Mesh(new T.BoxGeometry(1.25, 2.0, 0.12), mat(0x5A3A1E, 0.9)));
    for (var i = 0; i < 4; i++) {
      var board = new T.Mesh(new T.BoxGeometry(1.25, 0.08, 0.38), mat(0x462B13, 0.9));
      board.position.set(0, -0.9 + i * 0.6, 0.16); shelf.add(board);
      for (var j = 0; j < 4; j++) {
        var cols = [GOLD, GREEN, 0xB85C7E, 0x5A8FC0];
        var book = new T.Mesh(new T.BoxGeometry(0.11 + (j % 2) * 0.03, 0.36, 0.24), mat(cols[(i + j) % 4], 0.9));
        book.position.set(-0.42 + j * 0.23, -0.70 + i * 0.6, 0.20); shelf.add(book);
      }
    }
    shelf.position.set(1.95, 2.15, -2.45); scene.add(shelf);

    /* كنبة على الجنب + وسايد صفرا */
    var sofa = new T.Group();
    sofa.add(new T.Mesh(new T.BoxGeometry(1.85, 0.34, 0.72), mat(0x7E8C84, 0.95))).position.y = 0.62;
    var backRest = new T.Mesh(new T.BoxGeometry(1.85, 0.78, 0.22), mat(0x6F7D75, 0.95));
    backRest.position.set(0, 1.05, -0.34); sofa.add(backRest);
    [-1, 1].forEach(function (s) {
      var arm = new T.Mesh(new T.BoxGeometry(0.22, 0.52, 0.72), mat(0x67756D, 0.95));
      arm.position.set(0.92 * s, 0.80, 0); sofa.add(arm);
      var cush = new T.Mesh(new T.BoxGeometry(0.40, 0.40, 0.14), mat(0xE9D7AE, 0.9));
      cush.position.set(0.48 * s, 1.02, -0.20); cush.rotation.z = 0.14 * s; sofa.add(cush);
    });
    sofa.position.set(-2.55, 0, 0.05);
    sofa.rotation.y = 1.05;
    scene.add(sofa);

    /* طربيزة صغيرة جنب الكنبة */
    var table = new T.Mesh(new T.CylinderGeometry(0.42, 0.38, 0.10, 20), mat(0x7A5133, 0.85));
    table.position.set(-1.55, 0.62, -0.95); scene.add(table);
    var leg = new T.Mesh(new T.CylinderGeometry(0.08, 0.10, 0.62, 12), mat(0x5A3A1E, 0.85));
    leg.position.set(-1.55, 0.31, -0.95); scene.add(leg);
  }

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
    if (T.ACESFilmicToneMapping) { renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; }
    renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
    host.appendChild(renderer.domElement);

    var scene = new T.Scene();
    scene.background = new T.Color(0x86A8C8);
    var cam = new T.PerspectiveCamera(30, W / H, 0.1, 60);
    cam.position.set(0, 2.35, 9.6);
    cam.lookAt(0, 1.35, 0);

    scene.add(new T.HemisphereLight(0xFFFFFF, 0xC9DDEE, 0.55));
    var key = new T.DirectionalLight(0xFFFFFF, 0.85);
    key.position.set(2.6, 6.2, 5.0);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -5; key.shadow.camera.right = 5;
    key.shadow.camera.top = 6; key.shadow.camera.bottom = -1;
    key.shadow.camera.near = 1; key.shadow.camera.far = 22;
    key.shadow.bias = -0.0012;
    scene.add(key);
    var fill = new T.DirectionalLight(0xEAF4FD, 0.30); fill.position.set(-3, 2.4, 3); scene.add(fill);
    var warm = new T.PointLight(0xFFE9C9, 1.8, 9, 2); warm.position.set(-2.4, 2.4, 2.0); scene.add(warm);

    buildRoom(scene, T);

    /* ===== العرايس 2D مكان الموديل 3D ===== */
    var names = opt.chars || ['hamza', 'girl'];
    /* مسافات متساوية: نفس z ونفس التباعد حوالين النص */
    var xs = names.length > 2 ? [-1.55, 0, 1.55] : [-0.85, 1.0];
    var zs = names.length > 2 ? [0.55, 0.55, 0.55] : [0.55, 0.45];
    var pups = [];
    function proj(w, h, x, y, z) {
      var v = new T.Vector3(x, y, z).project(cam);
      return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h };
    }
    if (window.Puppet) {
      names.forEach(function (n, i) {
        var pup = window.Puppet.create(n);
        var wrap = document.createElement('div');
        wrap.className = 'hs-pup';
        var sh = document.createElement('div');
        sh.className = 'hs-pup-shadow';
        wrap.appendChild(sh);
        wrap.appendChild(pup.el);
        host.appendChild(wrap);
        pups.push({ pup: pup, wrap: wrap, sh: sh, x: xs[i], z: zs[i] });
      });
    }
    function layout(w, h) {
      /* خط أرض واحد للكل + ٢٤ بكسل هامش فوق وتحت، ومن غير قص */
      /* اللوجو: حجمه من ارتفاع المسرح، و٨px من فوق و٨px من تحت على الأقل */
      var logoEl = host.querySelector('.hs-logo');
      if (logoEl) {
        var lh = Math.max(40, Math.min(Math.round(h - 16), Math.round(h * 0.46)));
        logoEl.style.height = lh + 'px';
        logoEl.style.top = '8px';
      }
      var MARGIN = 24;
      /* مكان كارت الاسم تحت الأقدام: ٢px فراغ + ١٩px كارت + ٨px من حافة المسرح */
      var TAGSPACE = 29;
      var groundY = Math.round(h - TAGSPACE);
      var Hpx = Math.max(90, Math.min(320, Math.round(h - MARGIN - TAGSPACE)));
      pups.forEach(function (o) {
        var feet = proj(w, h, o.x, 0.075, o.z);
        /* سجدة أصغر منهم فعلاً: ٥٦٠/٩٩١ = ٥٦.٦٪ من طول تسنيم — من غير مساواة */
        var HpxO = (o.pup.name === 'sagda') ? Math.round(Hpx * 0.706) : Hpx;
        o.pup.size(HpxO);
        var pw = parseFloat(o.pup.el.style.width) || Math.round(HpxO * 0.36);
        o.wrap.style.width = pw + 'px';
        o.wrap.style.height = HpxO + 'px';
        o.wrap.style.left = Math.round(feet.x - pw / 2) + 'px';
        o.wrap.style.top = Math.round(groundY - HpxO) + 'px';
        /* ظل واحد لكل شخصية بنفس الحجم */
        o.sh.style.width = '44px';
        o.sh.style.height = '10px';
        /* كارت المرحلة تحت كل شخصية */
        var TAG = { hamza: 'كيجي ٢', tasneem: 'كيجي ١', sagda: 'تمهيدي' };
        var tag = o.wrap.querySelector('.hs-tag');
        if (!tag) { tag = document.createElement('span'); tag.className = 'hs-tag'; o.wrap.appendChild(tag); }
        tag.textContent = TAG[o.pup.name] || '';
        o._left = Math.round(feet.x - pw / 2); o._pw = pw;
      });
      /* الفاصل بين العروستين ٢١ بكسل — بنثبّته بعد ما العرض اتغيّر مع الشيت الجديد */
      if (pups.length === 2 && pups[0]._pw && pups[1]._pw) {
        var L = pups[0]._left <= pups[1]._left ? pups : [pups[1], pups[0]];
        var gap = L[1]._left - (L[0]._left + L[0]._pw);
        if (Math.abs(gap - 21) <= 14) {
          L[1]._left = Math.round(L[0]._left + L[0]._pw + 21);
          L[1].wrap.style.left = L[1]._left + 'px';
        }
      }
    }
    function relayout() {
      var w = host.clientWidth || W, h = host.clientHeight || H;
      if (w !== W || h !== H) {
        W = w; H = h;
        cam.aspect = w / h; cam.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
      layout(w, h);
      renderer.render(scene, cam);
    }
    layout(W, H);
    requestAnimationFrame(relayout);
    if (window.ResizeObserver) { try { new ResizeObserver(relayout).observe(host); } catch (e) {} }

    /* لوجو «دار أقور» في خلفية المشهد ورا العرايس (بدل يافطة «اقرأ») */
    try {
      var logo = document.createElement('img');
      logo.className = 'hs-logo';
      logo.src = 'assets/puppet/school/dar-aqur-lockup.png';
      logo.alt = '';
      logo.setAttribute('aria-hidden', 'true');
      host.appendChild(logo);
    } catch (e) {}

    (opt.balloons || []).forEach(function (b, i) {
      var d = document.createElement('div');
      d.className = 'hs-balloon hs-' + (b.side || (i ? 'r' : 'l'));
      d.textContent = b.text;
      d.style.animationDelay = (0.15 + i * 0.55) + 's';
      host.appendChild(d);
    });

    var last = performance.now(), waveT = 0;
    function tick(now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      waveT += dt;
      if (waveT > 7.5 && pups.length) {
        waveT = 0;
        pups.forEach(function (o, i) {
          setTimeout(function () { window.Puppet.react(o.pup.el, 'good'); }, i * 900);
        });
      }
      renderer.render(scene, cam);
      requestAnimationFrame(tick);
    }
    if (REDUCED) { renderer.render(scene, cam); } else requestAnimationFrame(tick);

    window.addEventListener('resize', function () {
      var w = host.clientWidth || W, h = opt.height || Math.round(w * 0.86);
      host.style.height = h + 'px';
      cam.aspect = w / h; cam.updateProjectionMatrix(); renderer.setSize(w, h);
      layout(w, h);
      renderer.render(scene, cam);
    });

    return { scene: scene, renderer: renderer, pups: pups, react: function (k) { pups.forEach(function (o) { window.Puppet.react(o.pup.el, k); }); } };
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
  window.HeroStage = { mount: mount, autoMount: autoMount, build: build };

  if (document.readyState !== 'loading') autoMount();
  else document.addEventListener('DOMContentLoaded', autoMount);
  var app = document.getElementById('app');
  if (app && window.MutationObserver) new MutationObserver(autoMount).observe(app, { childList: true, subtree: true });
})();
