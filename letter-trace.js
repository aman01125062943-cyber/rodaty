/* عالم حمزة — السبورة: «اكتب الحرف».
   الحرف مرسوم بمسار (polyline) مش بخط جهاز، فشكله ثابت على أي موبايل.
   الطفل بيرسم بصباعه، والتطبيق بيقيس:
   - نسبة النقط اللي بره المسار (تسامح للأطفال)
   - نسبة المسار اللي اتغطّى
   نجاح = تغطية كفاية وخروج قليل → نجمة وتعدية. ٣ محاولات فاشلة → مسار متحرك يوريه.
   مفيش صوت مولّد: بيستخدم أصوات التطبيق الموجودة + صوت الجهاز لو متاح. */
(function () {
  'use strict';
  if (!window.App) return;
  var el = App.el, arNum = App.arNum;
  App.Screens = App.Screens || {};

  var BOX = 100;            /* إحداثيات ١٠٠×١٠٠ */
  var TOL = 11;             /* تسامح بالأطفال: ١١ وحدة */
  var NEED_COVER = 0.55;    /* لازم يغطي ٥٥٪ من المسار */
  var MAX_OUT = 0.22;       /* وأقل من ٢٢٪ من نقطة بره */

  /* ---------- بناء المسارات ---------- */
  function ln(x1, y1, x2, y2, n) {
    n = n || 12;
    var out = [];
    for (var i = 0; i <= n; i++) out.push([x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n]);
    return out;
  }
  function arc(cx, cy, r, a0, a1, n) {
    n = n || 20;
    var out = [];
    for (var i = 0; i <= n; i++) {
      var a = (a0 + (a1 - a0) * i / n) * Math.PI / 180;
      out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    return out;
  }
  function dot(x, y) { return [[x, y], [x, y]]; }

  var BOWL = function () { return arc(50, 50, 20, 0, 180, 22); };        /* قصعة ب */
  var D = Math.PI;

  var STROKES = {
    'ا': [ln(50, 24, 50, 76)],
    'أ': [ln(50, 30, 50, 76), dot(50, 20)],
    'ب': [BOWL(), dot(50, 80)],
    'ت': [BOWL(), dot(42, 40), dot(58, 40)],
    'ث': [BOWL(), dot(38, 40), dot(50, 34), dot(62, 40)],
    'ج': [arc(50, 48, 20, 350, 180, 20), ln(50, 48, 50, 68), ln(50, 68, 30, 68)],
    'ح': [arc(50, 48, 20, 350, 180, 20), ln(50, 48, 50, 68), ln(50, 68, 30, 68)],
    'خ': [arc(50, 52, 20, 350, 180, 20), ln(50, 52, 50, 70), ln(50, 70, 30, 70), dot(50, 30)],
    'د': [arc(46, 46, 18, 200, 340, 18), ln(64, 46, 64, 62), ln(64, 62, 78, 62)],
    'ذ': [arc(46, 50, 18, 200, 340, 18), ln(64, 50, 64, 66), ln(64, 66, 78, 66), dot(48, 28)],
    'ر': [arc(46, 44, 18, 200, 340, 18), ln(64, 44, 64, 64)],
    'ز': [arc(46, 48, 18, 200, 340, 18), ln(64, 48, 64, 66), dot(50, 28)],
    'س': [ln(24, 62, 32, 48), ln(32, 48, 40, 62), ln(40, 62, 48, 48), ln(48, 48, 56, 62), ln(56, 62, 64, 48), ln(64, 48, 72, 62), ln(72, 62, 82, 62)],
    'ش': [ln(24, 62, 32, 48), ln(32, 48, 40, 62), ln(40, 62, 48, 48), ln(48, 48, 56, 62), ln(56, 62, 64, 48), ln(64, 48, 72, 62), ln(72, 62, 82, 62), dot(36, 34), dot(50, 30), dot(64, 34)],
    'ص': [arc(42, 56, 14, 0, 360, 26), ln(56, 56, 72, 56), ln(72, 56, 80, 62)],
    'ض': [arc(42, 58, 14, 0, 360, 26), ln(56, 58, 72, 58), ln(72, 58, 80, 64), dot(42, 32)],
    'ط': [arc(40, 56, 14, 0, 360, 26), ln(62, 34, 62, 70)],
    'ظ': [arc(40, 58, 14, 0, 360, 26), ln(62, 38, 62, 72), dot(40, 32)],
    'ع': [arc(48, 50, 16, 300, 120, 20), ln(56, 38, 66, 60), ln(66, 60, 78, 60)],
    'غ': [arc(48, 54, 16, 300, 120, 20), ln(56, 42, 66, 64), ln(66, 64, 78, 64), dot(48, 28)],
    'ف': [arc(46, 58, 15, 0, 360, 26), ln(61, 58, 74, 58), dot(46, 34)],
    'ق': [arc(46, 60, 15, 0, 360, 26), ln(61, 60, 74, 60), dot(40, 32), dot(52, 32)],
    'ك': [ln(40, 28, 40, 62), ln(40, 62, 62, 62), ln(62, 62, 74, 66), ln(44, 46, 58, 46)],
    'ل': [ln(52, 26, 52, 62), ln(52, 62, 34, 62)],
    'م': [arc(46, 56, 12, 0, 360, 24), ln(58, 56, 72, 62)],
    'ن': [BOWL(), dot(50, 32)],
    'ه': [arc(50, 52, 16, 0, 360, 26)],
    'و': [arc(48, 46, 13, 0, 360, 24), ln(60, 52, 60, 68), ln(60, 68, 72, 68)],
    'ي': [BOWL(), dot(42, 84), dot(58, 84)],
    'ء': [arc(50, 50, 9, 40, 320, 16)]
  };

  /* تطبيع الحرف: أ إ آ ٱ → ا للبحث، والهمزة لوحدها */
  function keyOf(ch) {
    var c = String(ch || '').trim();
    if (!c) return '';
    c = c.charAt(0);
    if (STROKES[c]) return c;
    if ('أإآٱ'.indexOf(c) >= 0) return 'أ';
    return '';
  }

  function dist(px, py, ax, ay, bx, by) {
    var dx = bx - ax, dy = by - ay;
    var L = dx * dx + dy * dy;
    var t = L ? ((px - ax) * dx + (py - ay) * dy) / L : 0;
    t = Math.max(0, Math.min(1, t));
    var qx = ax + dx * t, qy = ay + dy * t;
    return Math.hypot(px - qx, py - qy);
  }

  /* ---------- الشاشة ---------- */
  /* توسيط الحرف: نحسب حدوده ونكبّره/نوسّطه على مربع واحد عشان كل حرف يملأ اللوحة */
  function fit(strokes, pad) {
    var minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
    strokes.forEach(function (st) {
      st.forEach(function (p) {
        if (p[0] < minX) minX = p[0];
        if (p[0] > maxX) maxX = p[0];
        if (p[1] < minY) minY = p[1];
        if (p[1] > maxY) maxY = p[1];
      });
    });
    var w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    var box = BOX - 2 * (pad == null ? 14 : pad);
    var k = Math.min(box / w, box / h);
    var cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    return strokes.map(function (st) {
      return st.map(function (p) {
        return [BOX / 2 + (p[0] - cx) * k, BOX / 2 + (p[1] - cy) * k];
      });
    });
  }

  App.Screens.write = function (letter) {
    var ch = keyOf(letter) || 'ب';
    var strokes = fit(STROKES[ch]);
    var s = el('section', 'screen write-screen');
    s.appendChild(App.crumbs ? App.crumbs([{ label: 'عالم حمزة', href: '#/home' }, { label: 'اكتب الحرف' }]) : el('div'));

    var head = el('div', 'write-head');
    head.appendChild(el('div', 'write-letter', ch));
    var info = el('div', 'write-info');
    info.appendChild(el('h1', 'write-t', 'اكتب حرف «' + ch + '»'));
    info.appendChild(el('p', 'write-s', 'امشي بصباعك على النقط من النقطة الخضرا.'));
    head.appendChild(info);
    s.appendChild(head);

    var stage = el('div', 'write-stage');
    var cv = document.createElement('canvas');
    cv.className = 'write-canvas';
    cv.setAttribute('aria-label', 'لوحة كتابة حرف ' + ch);
    stage.appendChild(cv);
    s.appendChild(stage);

    var fb = el('div', 'write-fb');
    s.appendChild(fb);
    var actions = el('div', 'write-actions');
    var again = el('button', 'btn ghost', 'امسح وأعيد');
    again.type = 'button';
    actions.appendChild(again);
    s.appendChild(actions);

    /* ---------- الرسم ---------- */
    var W = 0, H = 0, scale = 1, ox = 0, oy = 0;
    var ctx = cv.getContext('2d');
    var drawn = [];          /* نقاط الطفل */
    var drawing = false;
    var tries = 0, fails = 0, done = false;
    var anim = null;

    function toBox(ev) {
      var r = cv.getBoundingClientRect();
      var x = (ev.clientX - r.left - ox) / scale;
      var y = (ev.clientY - r.top - oy) / scale;
      return [x, y];
    }
    function size() {
      var w = stage.clientWidth || 320;
      var h = Math.min(Math.round(w * 1.05), Math.round((window.innerHeight || 700) * 0.46));
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      cv.style.width = w + 'px';
      cv.style.height = h + 'px';
      scale = Math.min(w, h) / BOX;
      ox = (w - BOX * scale) / 2;
      oy = (h - BOX * scale) / 2;
      W = w; H = h;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paint();
    }

    function paint(markerAt) {
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      ctx.translate(ox, oy);
      ctx.scale(scale, scale);
      /* المسار الإرشادي: خط باهت + نقط إرشاد */
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(15,143,126,.18)';
      ctx.lineWidth = 16;
      strokes.forEach(function (st) {
        ctx.beginPath();
        st.forEach(function (p, i) { i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); });
        ctx.stroke();
      });
      /* نقط الإرشاد */
      strokes.forEach(function (st) {
        for (var i = 0; i < st.length; i += 3) {
          ctx.beginPath();
          ctx.arc(st[i][0], st[i][1], 1.6, 0, 6.283);
          ctx.fillStyle = 'rgba(15,143,126,.45)';
          ctx.fill();
        }
      });
      /* نقطة البداية */
      var st0 = strokes[0][0];
      ctx.beginPath();
      ctx.arc(st0[0], st0[1], 5, 0, 6.283);
      ctx.fillStyle = '#1aa88f';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(st0[0], st0[1], 7.5, 0, 6.283);
      ctx.strokeStyle = 'rgba(26,168,143,.35)';
      ctx.lineWidth = 2;
      ctx.stroke();
      /* رسم الطفل */
      if (drawn.length > 1) {
        ctx.beginPath();
        drawn.forEach(function (p, i) { i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); });
        ctx.strokeStyle = '#f0a63c';
        ctx.lineWidth = 9;
        ctx.stroke();
      }
      /* النقطة المتحركة (بعد ٣ محاولات) */
      if (markerAt) {
        ctx.beginPath();
        ctx.arc(markerAt[0], markerAt[1], 4.5, 0, 6.283);
        ctx.fillStyle = '#e8563f';
        ctx.fill();
      }
      ctx.restore();
    }

    function measure() {
      var out = 0, hit = 0;
      drawn.forEach(function (p) {
        var best = 1e9;
        strokes.forEach(function (st) {
          for (var i = 1; i < st.length; i++) {
            var d = dist(p[0], p[1], st[i - 1][0], st[i - 1][1], st[i][0], st[i][1]);
            if (d < best) best = d;
          }
        });
        if (best <= TOL) hit++; else out++;
      });
      /* التغطية: نقسّم المسار لخانات ونشوف كل خانة اتقربت منها نقطة */
      var bins = [], total = 0;
      strokes.forEach(function (st) {
        for (var i = 1; i < st.length; i++) {
          var ax = st[i - 1][0], ay = st[i - 1][1], bx = st[i][0], by = st[i][1];
          var len = Math.hypot(bx - ax, by - ay);
          var n = Math.max(1, Math.round(len / 2));
          for (var k = 0; k < n; k++) {
            var t = k / n;
            bins.push([ax + (bx - ax) * t, ay + (by - ay) * t]);
            total++;
          }
        }
      });
      var covered = 0;
      bins.forEach(function (b) {
        for (var i = 0; i < drawn.length; i++) {
          if (Math.hypot(drawn[i][0] - b[0], drawn[i][1] - b[1]) <= TOL) { covered++; return; }
        }
      });
      return { out: out, hit: hit, cover: total ? covered / total : 0, total: drawn.length };
    }

    function say(text) {
      fb.textContent = text;
      fb.className = 'write-fb show';
      try { if (window.Speak && Speak.arabic) Speak.arabic(text); } catch (e) {}
    }

    function logResult(ok) {
      try {
        var k = 'rodaty.write.v1';
        var d = JSON.parse(localStorage.getItem(k) || '{}');
        var r = d[ch] || { tries: 0, ok: 0, last: null };
        r.tries++; if (ok) r.ok++; r.last = new Date().toISOString();
        d[ch] = r;
        localStorage.setItem(k, JSON.stringify(d));
      } catch (e) {}
      try { if (window.Analytics && Analytics.event) Analytics.event('write', ch, ok ? 'ok' : 'miss'); } catch (e) {}
    }

    function success() {
      done = true;
      if (window.Sound && Sound.sfx && Sound.sfx.win) { try { Sound.sfx.win(); } catch (e) {} }
      try { if (App.addStars) App.addStars(1); } catch (e) {}
      logResult(true);
      say('شاطر! كتبت «' + ch + '» 💚');
      fb.className = 'write-fb show ok';
      var go = el('button', 'btn teal wide', 'كمّل ▶');
      go.type = 'button';
      go.onclick = function () { location.hash = '#/home'; };
      actions.innerHTML = '';
      actions.appendChild(go);
      actions.appendChild(el('button', 'btn ghost', 'اكتب تاني'));
      actions.lastChild.type = 'button';
      actions.lastChild.onclick = reset;
    }

    function fail() {
      fails++;
      logResult(false);
      if (window.Sound && Sound.sfx && Sound.sfx.pop) { try { Sound.sfx.pop(); } catch (e) {} }
      if (fails >= 3) {
        say('بصّ على النقط… الحرف بيتكتب كده. جرّب معايا.');
        animate();
      } else {
        say('خرجت بره الخط — ابدأ من النقطة الخضرا وحاول تاني.');
      }
    }

    function check() {
      if (done || drawn.length < 6) return;
      var m = measure();
      var outRatio = m.total ? m.out / m.total : 1;
      if (outRatio > 0.5) { fail(); return; }
      if (m.cover >= NEED_COVER && outRatio <= MAX_OUT) { success(); return; }
      if (fails >= 2) { say('قرّب على النقط — كمّل الحرف للآخر.'); fails++; if (fails >= 4) animate(); return; }
      say('قرّب على النقط — كمّل الحرف للآخر.');
    }

    function animate() {
      if (anim) clearInterval(anim);
      var flat = [];
      strokes.forEach(function (st) { st.forEach(function (p) { flat.push(p); }); });
      var i = 0;
      anim = setInterval(function () {
        if (i >= flat.length) { clearInterval(anim); anim = null; paint(); return; }
        paint(flat[i]);
        i++;
      }, 45);
    }

    function reset() {
      if (anim) { clearInterval(anim); anim = null; }
      drawn = []; done = false; fails = 0;
      fb.textContent = '';
      fb.className = 'write-fb';
      actions.innerHTML = '';
      actions.appendChild(again);
      paint();
    }

    cv.addEventListener('pointerdown', function (ev) {
      if (done) return;
      drawing = true;
      drawn = [];
      try { cv.setPointerCapture(ev.pointerId); } catch (e) {}
      drawn.push(toBox(ev));
      paint();
      ev.preventDefault();
    });
    cv.addEventListener('pointermove', function (ev) {
      if (!drawing || done) return;
      var p = toBox(ev);
      var last = drawn[drawn.length - 1];
      if (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) > 0.8) drawn.push(p);
      paint();
      ev.preventDefault();
    });
    cv.addEventListener('pointerup', function () {
      if (!drawing) return;
      drawing = false;
      check();
    });
    cv.addEventListener('pointercancel', function () { drawing = false; check(); });
    again.onclick = reset;

    var ro = null;
    try {
      ro = new ResizeObserver(size);
      ro.observe(stage);
    } catch (e) {}
    setTimeout(size, 0);
    window.addEventListener('orientationchange', size);
    return s;
  };

  /* بيانات المسارات للاستخدام في الاختبارات/الشاشات التانية */
  window.LetterTrace = { strokes: STROKES, keyOf: keyOf, TOL: TOL, NEED_COVER: NEED_COVER, MAX_OUT: MAX_OUT };
})();
