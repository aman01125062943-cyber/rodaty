/* عالم حمزة — لوحة كتابة ورسم بإصبع الطفل
   دليل باهت (حرف أو شكل) + رسم حر فوقه، بلمس سلس على الموبايل (touch-action:none).
   من غير أي TTS: التشجيع صوت مسجّل عن طريق Praise. */
(function () {
  var el = function (tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };

  var COLORS = ['#F2704F', '#2AA198', '#7C5CD6', '#F2B233'];
  var GUIDE = '#8A6B3F';   /* دليل التتبع: أغمق عشان يبان على الأبيض */
  var ONPATH = '#16A34A';  /* اللمسة اللي على المسار بتتلوّن أخضر فورًا */

  function TracePad(opts) {
    opts = opts || {};
    var wrap = el('div', 'tp-card');
    var head = el('div', 'tp-head', opts.title || '✍️ اكتب بإيدك');
    wrap.appendChild(head);
    if (opts.note) wrap.appendChild(el('div', 'tp-note', opts.note));

    var box = el('div', 'tp-box');
    var cv = document.createElement('canvas');
    cv.className = 'tp-canvas';
    cv.setAttribute('aria-label', 'لوحة الكتابة');
    box.appendChild(cv);
    wrap.appendChild(box);

    var bar = el('div', 'tp-bar');
    var clear = el('button', 'btn ghost tp-sm', '🧽 امسح');
    clear.type = 'button';
    var colorBtn = el('button', 'btn ghost tp-sm', '🎨 لون');
    colorBtn.type = 'button';
    var done = el('button', 'btn teal tp-sm', '✅ خلصت');
    done.type = 'button';
    /* «بعدين»: مخرج للطفل اللي مش عارف يكتب — بيكمّل من غير نجمة، مش بيتحبس */
    var later = el('button', 'tp-later', 'بعدين ←');
    later.type = 'button';
    later.onclick = function (e) {
      e.preventDefault();
      head.textContent = 'ماشي، نكمّل';
      if (opts.onDone) setTimeout(function () { opts.onDone(); }, 300);
    };
    bar.appendChild(clear); bar.appendChild(colorBtn); bar.appendChild(done); bar.appendChild(later);
    wrap.appendChild(bar);

    var ctx = cv.getContext('2d');
    var drawing = false, lastX = 0, lastY = 0, dpr = 1, W = 0, H = 0;
    var colorIdx = 0, marks = 0, pts = [];

    function guide(g) {
      var size;
      ctx.save();
      ctx.strokeStyle = GUIDE;
      ctx.fillStyle = GUIDE;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (g === 'line-v' || g === 'line-h' || g === 'line-d' || g === 'circle' || g === 'free') {
        /* خطوط مساعدة خفيفة */
        ctx.strokeStyle = '#F1E4D0';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 10]);
        if (g === 'line-v' || g === 'free') { ctx.beginPath(); ctx.moveTo(W / 2, 12); ctx.lineTo(W / 2, H - 12); ctx.stroke(); }
        if (g === 'line-h') { ctx.beginPath(); ctx.moveTo(12, H / 2); ctx.lineTo(W - 12, H / 2); ctx.stroke(); }
        ctx.setLineDash([]);
        ctx.strokeStyle = GUIDE;
        ctx.lineWidth = Math.max(14, Math.min(W, H) * 0.1);
        ctx.globalAlpha = 0.55;
        if (g === 'line-v') { ctx.beginPath(); ctx.moveTo(W / 2, H * 0.16); ctx.lineTo(W / 2, H * 0.84); ctx.stroke(); }
        if (g === 'line-h') { ctx.beginPath(); ctx.moveTo(W * 0.14, H / 2); ctx.lineTo(W * 0.86, H / 2); ctx.stroke(); }
        if (g === 'line-d') { ctx.beginPath(); ctx.moveTo(W * 0.2, H * 0.84); ctx.lineTo(W * 0.8, H * 0.16); ctx.stroke(); }
        if (g === 'circle') { ctx.beginPath(); ctx.arc(W / 2, H / 2, Math.min(W, H) * 0.32, 0, Math.PI * 2); ctx.stroke(); }
      } else if (g) {
        /* مسار متقطّع: الطفل بيمشي عليه — مش حرف باهت في النص */
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        var fit = glyphFit(g, W, H);
        size = fit.size;
        ctx.font = '900 ' + size + 'px "Tajawal","Cairo","Noto Naskh Arabic","Segoe UI",sans-serif';
        ctx.globalAlpha = 0.26;
        ctx.fillStyle = '#C9AE84';
        ctx.fillText(g, W / 2, fit.y);
        ctx.globalAlpha = 1;
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.setLineDash([0.1, 12]);      /* نقط مدوّرة كبيرة على مسار الحرف */
        ctx.strokeStyle = GUIDE;
        ctx.strokeText(g, W / 2, fit.y);
        ctx.setLineDash([]);
        startArrow(g, size);
      }
      ctx.restore();
    }

    /* قياس الحرف: بنقيس الصندوق الحقيقي للحرف (مش تقدير) عشان ما يتقصّش من فوق،
       وبنوسّطه رأسيًا على نص المربع — نفس مكان الخط المتقطّع. */
    function glyphFit(g, W, H) {
      var base = Math.min(W, H) * 0.74;
      ctx.save();
      ctx.font = '900 ' + base + 'px "Tajawal","Cairo","Noto Naskh Arabic","Segoe UI",sans-serif';
      var m = ctx.measureText(g);
      var asc = (m.actualBoundingBoxAscent != null) ? m.actualBoundingBoxAscent : base * 0.72;
      var desc = (m.actualBoundingBoxDescent != null) ? m.actualBoundingBoxDescent : base * 0.2;
      ctx.restore();
      var total = asc + desc;
      var boxH = H * 0.78;                       /* هامش ١١٪ فوق وتحت */
      var scale = total > 0 ? Math.min(1, boxH / total) : 1;
      var size = base * scale;
      var a2 = asc * scale, d2 = desc * scale;
      /* خط الأساس = alphabetic، فبنحط الحرف بحيث منتصف حبره هو منتصف المربع بالظبط:
         الحبر من (y - a2) لـ (y + d2)، فمنتصفه y + (d2 - a2)/2 = H/2 */
      var y = H / 2 + (a2 - d2) / 2;
      return { size: size, y: y, asc: a2, desc: d2, top: y - a2, bottom: y + d2 };
    }

    /* نقطة/سهم البداية: أعلى نقطة في الحرف، وناحية اليمين للعربي */
    function startArrow(g, size) {
      var px = null, py = null;
      try {
        var w = cv.width, h = cv.height;
        var d = ctx.getImageData(0, 0, w, h).data;
        outer:
        for (var y = 0; y < h; y += 2) {
          for (var x = w - 1; x >= 0; x -= 2) {
            if (d[(y * w + x) * 4 + 3] > 40) { px = x / dpr; py = y / dpr; break outer; }
          }
        }
      } catch (e) {}
      if (px == null) { px = W / 2; py = H * 0.22; }
      ctx.save();
      ctx.fillStyle = '#16A34A';
      ctx.beginPath();
      ctx.arc(px, py, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(px - 7, py + 16); ctx.lineTo(px + 7, py + 16); ctx.lineTo(px, py + 6);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    /* قناع الحرف: بنحكم على مسار الطفل إنه مشي على الحرف فعلاً */
    var gcv = document.createElement('canvas'), gctx = gcv.getContext('2d'), ink = null;
    function buildInk() {
      ink = null;
      var g = opts.guide;
      if (!g || String(g).length > 2) return;
      gcv.width = cv.width; gcv.height = cv.height;
      gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      gctx.clearRect(0, 0, W, H);
      var fit2 = glyphFit(g, W, H);
      gctx.font = '900 ' + fit2.size + 'px "Tajawal","Cairo","Noto Naskh Arabic","Segoe UI",sans-serif';
      gctx.textAlign = 'center'; gctx.textBaseline = 'alphabetic';
      gctx.fillStyle = '#000';
      gctx.fillText(g, W / 2, fit2.y);
      try { ink = gctx.getImageData(0, 0, gcv.width, gcv.height); } catch (e) { ink = null; }
    }
    function nearInk(x, y, r) {
      if (!ink) return true;
      var w = ink.width, d = ink.data;
      var cx = Math.round(x * dpr), cy = Math.round(y * dpr);
      for (var dy = -r; dy <= r; dy += 3) {
        var yy = cy + dy; if (yy < 0 || yy >= ink.height) continue;
        for (var dx = -r; dx <= r; dx += 3) {
          var xx = cx + dx; if (xx < 0 || xx >= w) continue;
          if (d[(yy * w + xx) * 4 + 3] > 40) return true;
        }
      }
      return false;
    }
    function coverage() {
      if (!ink || !pts.length) return 1;
      var r = Math.max(16, Math.round(Math.min(W, H) * 0.10)), hit = 0;
      for (var i = 0; i < pts.length; i++) if (nearInk(pts[i].x, pts[i].y, r)) hit++;
      return hit / pts.length;
    }

    function redraw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      guide(opts.guide);
    }

    function setup() {
      var rect = cv.getBoundingClientRect();
      dpr = window.devicePixelRatio || 1;
      W = Math.round(rect.width); H = Math.round(rect.height);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      redraw();
      buildInk();
    }

    function pos(e) {
      var r = cv.getBoundingClientRect();
      var t = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]) || e;
      return { x: t.clientX - r.left, y: t.clientY - r.top };
    }

    function begin(e) {
      e.preventDefault();
      drawing = true;
      var p = pos(e);
      lastX = p.x; lastY = p.y;
      pts.push({ x: p.x, y: p.y });
      ctx.strokeStyle = COLORS[colorIdx % COLORS.length];
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + 0.1, p.y + 0.1);
      ctx.stroke();
      marks++;
    }

    function move(e) {
      if (!drawing) return;
      e.preventDefault();
      var p = pos(e);
      /* تغذية راجعة لحظية: اللمسة اللي على المسار بتتلوّن أخضر في نفس اللحظة */
      var onPath = nearInk(p.x, p.y, Math.max(16, Math.round(Math.min(W, H) * 0.10)));
      ctx.strokeStyle = onPath ? ONPATH : COLORS[colorIdx % COLORS.length];
      ctx.lineWidth = onPath ? 16 : 12;
      ctx.beginPath();
      ctx.moveTo(lastX, lastY);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      lastX = p.x; lastY = p.y;
      pts.push({ x: p.x, y: p.y });
      marks++;
    }

    function end(e) {
      if (!drawing) return;
      drawing = false;
      if (e && e.preventDefault) e.preventDefault();
    }

    cv.addEventListener('touchstart', begin, { passive: false });
    cv.addEventListener('touchmove', move, { passive: false });
    cv.addEventListener('touchend', end, { passive: false });
    cv.addEventListener('touchcancel', end, { passive: false });
    cv.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') begin(e); });
    cv.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') move(e); });
    cv.addEventListener('pointerup', function (e) { if (e.pointerType === 'mouse') end(e); });

    clear.onclick = function (e) { e.preventDefault(); redraw(); marks = 0; pts = []; };
    colorBtn.onclick = function (e) { e.preventDefault(); colorIdx++; colorBtn.textContent = '🎨 لون'; };
    done.onclick = function (e) {
      e.preventDefault();
      if (marks < 8) { head.textContent = 'امشي بإيدك على الحرف المتقطّع'; return; }
      var cov = coverage();
      if (cov < 0.55) { head.textContent = 'قرّب إيدك من المسار المتقطّع ومشي عليه (' + Math.round(cov * 100) + '٪ على المسار)'; return; }
      if (window.Sound) Sound.sfx.pop();
      if (window.App && App.addStars) App.addStars(1);
      if (window.Praise) Praise.show();
      head.textContent = '✅ برافو! كتبتها بإيدك';
      if (opts.onDone) setTimeout(function () { opts.onDone(); }, 900);
    };

    setTimeout(function () {
      setup();
      /* الكارت كان بيفتح مقصوص من فوق لو الصفحة متسكرولنها */
      try { wrap.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { try { wrap.scrollIntoView(); } catch (e2) {} }
    }, 30);
    window.addEventListener('resize', function () { setTimeout(setup, 60); });
    return wrap;
  }

  window.TracePad = TracePad;
})();
