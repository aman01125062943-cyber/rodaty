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
  var GUIDE = '#B79C74';   /* دليل التتبع: أغمق عشان يبان على الأبيض */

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
    var later = el('button', 'btn ghost tp-sm', 'بعدين ←');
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
    var colorIdx = 0, marks = 0;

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
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        size = Math.min(W, H) * 0.74;
        ctx.font = '900 ' + size + 'px "Tajawal","Cairo","Noto Naskh Arabic","Segoe UI",sans-serif';
        ctx.fillText(g, W / 2, H / 2 + H * 0.03);
      }
      ctx.restore();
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
      ctx.strokeStyle = COLORS[colorIdx % COLORS.length];
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(lastX, lastY);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      lastX = p.x; lastY = p.y;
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

    clear.onclick = function (e) { e.preventDefault(); redraw(); marks = 0; };
    colorBtn.onclick = function (e) { e.preventDefault(); colorIdx++; colorBtn.textContent = '🎨 لون'; };
    done.onclick = function (e) {
      e.preventDefault();
      if (marks < 3) { head.textContent = 'جرّب تكتب أكتر شوية ✍️'; return; }
      if (window.Sound) Sound.sfx.pop();
      if (window.App && App.addStars) App.addStars(1);
      if (window.Praise) Praise.show();
      head.textContent = '✅ برافو! كتبتها بإيدك';
      if (opts.onDone) setTimeout(function () { opts.onDone(); }, 900);
    };

    setTimeout(setup, 30);
    window.addEventListener('resize', function () { setTimeout(setup, 60); });
    return wrap;
  }

  window.TracePad = TracePad;
})();
