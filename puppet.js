/* عالم حمزة — عرايس 2D من شيت أمين (RGBA 1536×1024 · الولد 0–768 · البنت 768–1536)
   كل عروسة صورة واحدة متحركة على canvas: تنفّس خفيف، ولمسة = تلويح بالإيد.
   الـalpha الأصلي زي ما هو، مفيش أي إعادة معالجة. */
(function () {
  var CELL_W = 768, CELL_H = 1024, PAD = 16;

  /* مكان كل عروسة جوه الشيت (نفس إحداثيات الحزمة) + حدود الرسم الفعلية */
  var SPR = {
    hamza:   { src: 'assets/puppet/school/hamza-512.webp',   arm: { x0: 482, x1: 640, y0: 196, y1: 394 },
               bbox: { x: 147, y: 17, w: 476, h: 999 }, label: 'حمزة' },
    tasneem: { src: 'assets/puppet/school/tasneem-512.webp', arm: { x0: 126, x1: 233, y0: 318, y1: 468 },
               bbox: { x: 135, y: 21, w: 437, h: 991 }, label: 'تسنيم' },
    /* سجدة قعدة: إيدها مستندة على رجلها — التنفّس والرمشة بس، ومفيش تلويح */
    sagda:   { src: 'assets/puppet/school/sajda-512.webp', arm: { x0: 247, x1: 318, y0: 789, y1: 922 },
               bbox: { x: 222, y: 454, w: 323, h: 560 }, pivot: { x: 283, y: 789 }, label: 'سجدة', nowave: true }
  };
  SPR.girl = SPR.tasneem;

  var REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var imgs = {}, list = [], loop = null;

  function load(key) {
    var sp = SPR[key];
    if (imgs[key]) return imgs[key];
    var img = new Image();
    img.decoding = 'async';
    img.onload = function () { paintAll(); };
    img.src = sp.src;
    imgs[key] = img;
    return img;
  }

  function envelope(now, st) {
    var age = (now - st.started) / 1000;
    return (!REDUCED && age >= 0 && age < 1.45) ? Math.sin(Math.PI * age / 1.45) : 0;
  }

  function paint(st, now) {
    var g = st.ctx, img = imgs[st.key], cv = st.cv;
    if (!g || !cv.width) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, cv.width, cv.height);
    if (!img || !img.complete || !img.naturalWidth) return;

    var bb = st.bb, s = st.s, k = st.k;
    var env = envelope(now, st);
    var age = (now - st.started) / 1000;
    var waving = env * Math.sin(age * 13) * 13;
    var sadAge = (now - st.sad) / 1000;
    var sadE = (!REDUCED && sadAge >= 0 && sadAge < 0.9) ? Math.sin(Math.PI * sadAge / 0.9) : 0;

    var sway = REDUCED ? 0 : Math.sin(now / 470) * 0.005;
    var bob = REDUCED ? 0 : Math.sin(now / 560) * (0.003 * bb.h);
    /* قفزة اللمس: ٠.٥ ث، ارتفاع ١٢٪ من طول الشخصية — باينة من غير ما تحرّك الصفحة */
    var hopAge = (now - st.hop) / 1000;
    if (!REDUCED && hopAge >= 0 && hopAge < 0.5) bob -= Math.sin(Math.PI * hopAge / 0.5) * (0.12 * bb.h);

    g.setTransform(k, 0, 0, k, -st.bx * k, (-st.by + (st.hopRoom || 0) / s) * k);
    var pcx = bb.x + bb.w / 2, pcy = bb.y + bb.h;
    g.translate(pcx, pcy + bob + sadE * 0.02 * bb.h);
    g.rotate(sway - sadE * 0.02);
    g.scale(0.974, 0.974);
    g.translate(-pcx, -pcy);

    var arm = st.arm;
    /* الصورة بقت WebP بنص المقاس — إحداثيات المصدر بتتحوّل، وإحداثيات الرسم زي ما هي */
    var sf = img.naturalWidth / CELL_W;
    function draw(x, y, w, h, dx) {
      if (w > 0 && h > 0) g.drawImage(img, x * sf, y * sf, w * sf, h * sf, x + (dx || 0), y, w, h);
    }
    if (!env || st.nowave) {
      draw(0, 0, CELL_W, CELL_H);
    } else {
      draw(0, 0, CELL_W, arm.y0);
      draw(0, arm.y1, CELL_W, CELL_H - arm.y1);
      draw(0, arm.y0, arm.x0, arm.y1 - arm.y0);
      draw(arm.x1, arm.y0, CELL_W - arm.x1, arm.y1 - arm.y0);
      for (var y = arm.y0; y < arm.y1; y += 4) {
        var kk = (y - arm.y0) / (arm.y1 - arm.y0);
        var dx = waving * Math.sin(Math.PI * kk) * Math.pow(1 - kk, 0.7);
        draw(arm.x0, y, arm.x1 - arm.x0, Math.min(4, arm.y1 - y), dx);
      }
    }
  }

  function paintAll() { var now = performance.now(); for (var i = 0; i < list.length; i++) paint(list[i], now); }

  function tick(now) {
    if (!document.hidden) for (var i = 0; i < list.length; i++) paint(list[i], now);
    loop = requestAnimationFrame(tick);
  }

  function wave(st) { st.started = performance.now(); }

  function create(name) {
    var key = SPR[name] ? name : 'hamza';
    var sp = SPR[key], bb = sp.bbox;
    load(key);

    var el = document.createElement('div');
    el.className = 'pp pp-' + key;
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', sp.label + '، دوس عشان يسلّم عليك');
    var cv = document.createElement('canvas');
    cv.className = 'pp-cv';
    cv.setAttribute('aria-hidden', 'true');
    el.appendChild(cv);

    var st = {
      key: key, el: el, cv: cv, ctx: cv.getContext('2d'), arm: sp.arm, bb: bb, nowave: !!sp.nowave,
      bx: bb.x - PAD, by: bb.y - PAD, H: 300, s: 1, k: 1, started: -1e9, sad: -1e9
    };
    list.push(st);
    if (!loop && !REDUCED) loop = requestAnimationFrame(tick);

    el.addEventListener('pointerdown', function (e) {
      e.stopPropagation();
      st.hop = performance.now();
      wave(st);
      try { document.dispatchEvent(new CustomEvent('puppettap', { detail: { name: key, el: el } })); } catch (err) {}
    });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); st.hop = performance.now(); wave(st); try { document.dispatchEvent(new CustomEvent('puppettap', { detail: { name: key, el: el } })); } catch (err) {} }
    });

    function size(H) {
      H = Math.max(60, Math.round(H));
      var s = H / bb.h, dpr = Math.min(2.5, window.devicePixelRatio || 1);
      var wpx = Math.round((bb.w + PAD * 2) * s);
      st.H = H; st.s = s; st.k = s * dpr;
      /* مساحة فوق الراس للقفزة — من غيرها القفزة بتتقص عند حد الكانفس */
      st.hopRoom = Math.round(H * 0.16);
      cv.style.width = wpx + 'px'; cv.style.height = (H + st.hopRoom) + 'px';
      cv.style.top = (-st.hopRoom) + 'px';
      cv.width = Math.round(wpx * dpr); cv.height = Math.round((H + st.hopRoom) * dpr);
      el.style.width = wpx + 'px'; el.style.height = H + 'px';
      paint(st, performance.now());
    }
    size(300);

    return { el: el, size: size, name: key, wave: function () { wave(st); }, hop: function () { st.hop = performance.now(); } };
  }

  var byEl = new WeakMap();
  function react(el, kind) {
    if (!el) return;
    var st = byEl.get(el) || findSt(el);
    if (!st) return;
    byEl.set(el, st);
    if (kind === 'bad') st.sad = performance.now(); else wave(st);
  }
  function findSt(el) {
    for (var i = 0; i < list.length; i++) if (list[i].el === el) return list[i];
    return null;
  }

  window.Puppet = { create: create, react: react, SPR: SPR, reduced: REDUCED };
})();
