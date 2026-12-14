/* عالم حمزة — «اجري واقفز» (لعبة المنصّات)
   دوسة واحدة في أي مكان = قفزة. مفيش خسارة: الخبط بيبطّأ بس.
   البطل هو أفاتار الطفل نفسه (نفس الإيموجي اللي في البروفايل) بلون التطبيق. */

function startPlatform(host, onDone) {
  var el = function (tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  var ar = function (n) { return (window.App && App.arNum) ? App.arNum(n) : String(n); };
  var sfx = (window.Sound && Sound.sfx) || {};

  var LEVELS = [
    { kind: 'stars', goal: 8, speed: 150, len: 1800, title: 'اجمع النجوم' },
    { kind: 'rocks', goal: 6, speed: 160, len: 1400, title: 'عدّي الحجارة' },
    { kind: 'letters', word: 'أَسَد', goal: 3, speed: 155, len: 700, title: 'اجمع حروف «أَسَد»' },
    { kind: 'numbers', seq: ['١', '٢', '٣', '٤', '٥'], goal: 5, speed: 165, len: 1200, title: 'الأرقام بالترتيب' },
    { kind: 'mixed', goal: 8, speed: 172, len: 1800, title: 'الخلطة الكبيرة' }
  ];

  host.innerHTML = '';
  var wrap = el('div', 'plat-wrap');

  var hud = el('div', 'plat-hud');
  var title = el('div', 'plat-title', LEVELS[0].title);
  var counter = el('div', 'plat-count', '٠ من ' + ar(LEVELS[0].goal));
  var bar = el('div', 'plat-bar', '<i></i>');
  var pauseBtn = el('button', 'plat-pause', '⏸');
  pauseBtn.type = 'button';
  hud.appendChild(title);
  hud.appendChild(counter);
  hud.appendChild(bar);
  hud.appendChild(pauseBtn);
  wrap.appendChild(hud);

  var stage = el('div', 'plat-stage');
  var cv = document.createElement('canvas');
  cv.className = 'plat-canvas';
  stage.appendChild(cv);
  var hint = el('div', 'plat-hint', 'دوس في أي مكان تقفز');
  stage.appendChild(hint);
  wrap.appendChild(stage);

  var jumpBtn = el('button', 'plat-jump', 'اقفز');
  jumpBtn.type = 'button';
  wrap.appendChild(jumpBtn);

  var over = el('div', 'plat-over hidden');
  wrap.appendChild(over);

  host.appendChild(wrap);

  var ctx = cv.getContext('2d');
  var W = 320, H = 480, dpr = Math.min(window.devicePixelRatio || 1, 2);

  function fit() {
    var w = stage.clientWidth || host.clientWidth || 360;
    var vh = window.innerHeight || 700;
    var h = Math.round(Math.min(Math.max(w * 1.34, 380), vh * 0.68));
    W = Math.round(w);
    H = Math.round(h);
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    cv.style.width = W + 'px';
    cv.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  fit();

  var st = {
    lvl: 0, got: 0, x: 60, y: 0, vy: 0, onGround: true,
    speed: 150, slow: 0, t: 0, run: true, over: false, squash: 0, tilt: 0
  };
  var world = { items: [], rocks: [], len: 2350, goal: 8, parts: [], flies: [], bushes: [] };
  var groundY = function () { return H - 62; };

  function makeBushes(L) {
    world.bushes = [];
    for (var b = 120; b < L; b += 210 + (b % 130)) {
      world.bushes.push({ x: b, r: 20 + (b % 3) * 7, tone: (b % 2) ? '#7FCF9B' : '#69C48C' });
    }
    world.flies = [];
    for (var f = 0; f < 5; f++) {
      world.flies.push({ x: 200 + f * ((L - 300) / 5), y: 90 + (f % 3) * 34, ph: f * 1.7, sp: 0.7 + f * 0.12 });
    }
  }

  function buildLevel(i) {
    var L = LEVELS[i];
    st.lvl = i;
    st.got = 0;
    st.x = 60;
    st.vy = 0;
    st.y = 0;
    st.onGround = true;
    st.slow = 0;
    st.squash = 0;
    st.speed = L.speed;
    world.len = 200 + 168 * (L.goal - 1) + 220;
    world.goal = L.goal;
    world.items = [];
    world.rocks = [];
    world.parts = [];
    title.textContent = L.title;
    counter.textContent = '٠ من ' + ar(L.goal);
    bar.firstChild.style.width = '0%';

    /* العناصر موزّعة من أول الشاشة وبمسافات قريبة: الطفل بيشوف ٢–٣ قدامه على طول */
    var startX = 200;
    var step = 168;
    var letters = L.kind === 'letters' ? L.word.replace(/[\u064B-\u0652]/g, '').split('') : null;
    var mixed = ['star', 'letter', 'star', 'num', 'star', 'letter', 'num', 'star'];
    for (var k = 0; k < L.goal; k++) {
      var label = '';
      var shape = 'star';
      if (L.kind === 'letters') { label = letters[k] || ''; shape = 'token'; }
      else if (L.kind === 'numbers') { label = L.seq[k]; shape = 'token'; }
      else if (L.kind === 'mixed') {
        var m = mixed[k % mixed.length];
        if (m === 'letter') { label = ['أ', 'س', 'د', 'أ'][k % 4]; shape = 'token'; }
        else if (m === 'num') { label = L.seq ? L.seq[k % 5] : ['١', '٢', '٣', '٤', '٥'][k % 5]; shape = 'token'; }
      }
      world.items.push({
        x: startX + step * k,
        y: groundY() - (74 + (k % 3) * 34),
        label: label,
        shape: shape,
        got: false,
        pop: 0
      });
    }
    if (L.kind === 'rocks' || L.kind === 'mixed') {
      var n = L.kind === 'rocks' ? 4 : 3;
      for (var r = 0; r < n; r++) {
        world.rocks.push({ x: 430 + r * ((world.len - 700) / n), w: 42, h: 32, hit: 0 });
      }
    }
    makeBushes(L.len);
    hint.textContent = L.title;
    hint.classList.add('is-on');
    clearTimeout(hint._t);
    hint._t = setTimeout(function () { hint.classList.remove('is-on'); }, 1700);
  }

  function jump() {
    if (st.over || !st.run) return;
    if (st.onGround) {
      st.vy = -950;
      st.onGround = false;
      st.squash = -1;
      if (sfx.tap) sfx.tap();
    }
  }

  function sparkle(x, y) {
    for (var i = 0; i < 9; i++) {
      var a = (Math.PI * 2 / 9) * i + Math.random() * 0.4;
      var sp = 70 + Math.random() * 90;
      world.parts.push({
        x: x, y: y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
        life: 0.62, max: 0.62, r: 3 + Math.random() * 3
      });
    }
  }

  function collect(it) {
    it.got = true;
    it.pop = 1;
    st.got++;
    st.speed = LEVELS[st.lvl].speed + st.got * 7;
    counter.textContent = ar(st.got) + ' من ' + ar(LEVELS[st.lvl].goal);
    bar.firstChild.style.width = Math.round((st.got / LEVELS[st.lvl].goal) * 100) + '%';
    sparkle(it.x - camX() + 20, it.y);
    if (sfx.good) sfx.good();
    if (window.Praise) Praise.show();
    if (st.got >= LEVELS[st.lvl].goal) finishLevel();
  }

  function finishLevel() {
    st.run = false;
    if (sfx.win) sfx.win();
    hint.textContent = 'خلصت المستوى!';
    hint.classList.add('is-on');
    setTimeout(function () {
      if (st.lvl + 1 >= LEVELS.length) return allDone();
      buildLevel(st.lvl + 1);
      st.run = true;
      hint.classList.remove('is-on');
    }, 1400);
  }

  function allDone() {
    st.over = true;
    wrap.classList.add('is-done');
    var box = el('div', 'plat-done');
    box.appendChild(el('div', 'big', '🏆'));
    box.appendChild(el('h2', null, 'خلصت كل المستويات!'));
    box.appendChild(el('p', null, 'جمعت ' + ar(LEVELS.length) + ' مستويات كاملة يا بطل.'));
    var row = el('div', 'plat-done-row');
    var again = el('button', 'btn teal', 'العب تاني');
    again.type = 'button';
    again.onclick = function () {
      st.over = false;
      wrap.classList.remove('is-done');
      if (box.parentNode) box.parentNode.removeChild(box);
      buildLevel(0);
      st.run = true;
      last = 0;
      requestAnimationFrame(loop);
    };
    var back = el('button', 'btn ghost', 'كل الألعاب');
    back.type = 'button';
    back.onclick = function () { if (onDone) onDone('back'); };
    row.appendChild(again);
    row.appendChild(back);
    box.appendChild(row);
    wrap.appendChild(box);
    if (onDone) onDone('done');
  }

  function togglePause() {
    if (st.over) return;
    st.run = !st.run;
    pauseBtn.textContent = st.run ? '⏸' : '▶';
    hint.textContent = st.run ? '' : 'وقفة';
    hint.classList.toggle('is-on', !st.run);
    if (st.run) { last = 0; requestAnimationFrame(loop); }
  }
  pauseBtn.onclick = togglePause;

  /* ---------------- الرسم ---------------- */
  var camX = function () { return Math.max(0, st.x - W * 0.3); };

  function drawSky() {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#BEE9F7');
    g.addColorStop(0.42, '#FFEFC9');
    g.addColorStop(1, '#FFE2C4');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    /* شمس بحلقات نور */
    var sx = W - 62, sy = 66;
    var gl = ctx.createRadialGradient(sx, sy, 8, sx, sy, 78);
    gl.addColorStop(0, 'rgba(255,206,84,.55)');
    gl.addColorStop(1, 'rgba(255,206,84,0)');
    ctx.fillStyle = gl;
    ctx.beginPath(); ctx.arc(sx, sy, 78, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(sx, sy, 26, 0, Math.PI * 2);
    ctx.fillStyle = '#FFC83D'; ctx.fill();

    /* سحاب بطبقات */
    var cam = camX();
    for (var i = 0; i < 4; i++) {
      var base = (i * 240 - (cam * 0.18 + st.t * 10)) % (W + 300);
      if (base < 0) base += W + 300;
      var cx = base - 130;
      var cy = 52 + (i % 3) * 44;
      var s = 0.8 + (i % 3) * 0.22;
      ctx.fillStyle = 'rgba(255,255,255,' + (0.62 + (i % 2) * 0.16) + ')';
      ctx.beginPath();
      ctx.arc(cx, cy, 20 * s, 0, Math.PI * 2);
      ctx.arc(cx + 22 * s, cy + 6 * s, 15 * s, 0, Math.PI * 2);
      ctx.arc(cx - 22 * s, cy + 8 * s, 13 * s, 0, Math.PI * 2);
      ctx.arc(cx + 4 * s, cy - 12 * s, 15 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawBirds() {
    var cam = camX();
    var tones = ['#4E7A9B', '#C97A4E', '#5E8E63'];
    for (var i = 0; i < 3; i++) {
      var bx = ((i * 150 + 60) - cam * 0.12 + st.t * 6) % (W + 200) - 60;
      var by = 118 + i * 30 + Math.sin(st.t * 0.8 + i) * 6;
      var w = 12 + (i % 2) * 4;
      var f = Math.sin(st.t * 5 + i * 1.3) * 5;
      var tone = tones[i % 3];
      /* الجناحين في شكل V ممتلئ */
      ctx.fillStyle = tone;
      ctx.beginPath();
      ctx.moveTo(bx, by + 3);
      ctx.quadraticCurveTo(bx - w * 0.45, by - 9 - f, bx - w, by - 1 - f * 0.3);
      ctx.quadraticCurveTo(bx - w * 0.45, by + 2, bx, by + 3);
      ctx.quadraticCurveTo(bx + w * 0.45, by + 2, bx + w, by - 1 - f * 0.3);
      ctx.quadraticCurveTo(bx + w * 0.45, by - 9 - f, bx, by + 3);
      ctx.fill();
      /* الجسم + المنقار */
      ctx.beginPath();
      ctx.ellipse(bx, by + 2.5, 4.4, 3.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(bx + 4, by + 1.6);
      ctx.lineTo(bx + 8, by + 2.8);
      ctx.lineTo(bx + 4, by + 4.2);
      ctx.closePath();
      ctx.fillStyle = '#F2A03D';
      ctx.fill();
    }
  }

  function hillLayer(par, base, color, amp, freq) {
    var cam = camX() * par;
    ctx.beginPath();
    ctx.moveTo(-20, H);
    for (var x = -20; x <= W + 20; x += 12) {
      var wx = x + cam;
      var y = base - Math.sin(wx * freq) * amp - Math.sin(wx * freq * 2.3 + 1.2) * amp * 0.35;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W + 20, H);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function drawHills() {
    var gy = groundY();
    hillLayer(0.22, gy - 108, '#BCE7D0', 30, 0.006);
    hillLayer(0.38, gy - 64, '#98D9B4', 24, 0.009);
    hillLayer(0.55, gy - 28, '#79C99B', 16, 0.013);
  }

  function drawBushes() {
    var cam = camX();
    for (var i = 0; i < world.bushes.length; i++) {
      var b = world.bushes[i];
      var x = b.x - cam * 0.72;
      if (x < -60 || x > W + 60) continue;
      var gy = groundY();
      ctx.fillStyle = b.tone;
      ctx.beginPath();
      ctx.arc(x, gy + 2, b.r, Math.PI, 0);
      ctx.arc(x - b.r * 0.7, gy + 2, b.r * 0.66, Math.PI, 0);
      ctx.arc(x + b.r * 0.7, gy + 2, b.r * 0.7, Math.PI, 0);
      ctx.fill();
    }
  }

  function drawGround() {
    var gy = groundY();
    var g = ctx.createLinearGradient(0, gy, 0, H);
    g.addColorStop(0, '#8FDDAF');
    g.addColorStop(1, '#5FBE87');
    ctx.fillStyle = g;
    ctx.fillRect(0, gy, W, H - gy);
    /* حد العشب العلوي: ظل رفيع بدل الخط */
    ctx.fillStyle = 'rgba(63,150,102,.35)';
    ctx.fillRect(0, gy, W, 2);
    /* شفرات عشب حقيقية بأطوال متغيرة */
    var cam = camX();
    var shades = ['#4FAF77', '#63C48C', '#3F9A68'];
    for (var x = -((cam * 0.9) % 9); x < W + 12; x += 9) {
      var hh = 6 + (Math.sin(x * 0.53) * 0.5 + 0.5) * 9 + (Math.sin(x * 1.7) * 0.5 + 0.5) * 4;
      var lean = Math.sin(x * 0.31) * 3;
      ctx.fillStyle = shades[Math.abs(Math.round(x / 9)) % 3];
      ctx.beginPath();
      ctx.moveTo(x - 2.6, gy + 3);
      ctx.quadraticCurveTo(x - 1.6 + lean * 0.4, gy - hh * 0.6, x + lean, gy - hh);
      ctx.quadraticCurveTo(x + 1.6 + lean * 0.4, gy - hh * 0.5, x + 2.6, gy + 3);
      ctx.closePath();
      ctx.fill();
    }
    /* نقاط الأرض للسرعة */
    ctx.fillStyle = 'rgba(255,255,255,.18)';
    for (var x2 = -((cam * 1.2) % 64); x2 < W; x2 += 64) {
      ctx.beginPath();
      ctx.ellipse(x2 + 20, gy + 26, 9, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawFlies() {
    var cam = camX();
    for (var i = 0; i < world.flies.length; i++) {
      var f = world.flies[i];
      var x = f.x - cam * 0.85 + Math.sin(st.t * f.sp + f.ph) * 22;
      var y = f.y + Math.sin(st.t * f.sp * 1.6 + f.ph) * 12;
      if (x < -40 || x > W + 40) continue;
      var flap = Math.abs(Math.sin(st.t * 9 + f.ph));
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      ctx.beginPath();
      ctx.ellipse(x - 5, y, 5 * (0.4 + flap), 7, -0.4, 0, Math.PI * 2);
      ctx.ellipse(x + 5, y, 5 * (0.4 + flap), 7, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = i % 2 ? '#FF9E6B' : '#FFC83D';
      ctx.beginPath();
      ctx.ellipse(x, y + 1, 2.6, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawStar(cx, cy, r, color) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var rad = (i % 2 === 0) ? r : r * 0.45;
      var a = -Math.PI / 2 + (Math.PI / 5) * i;
      var px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = 'rgba(180,110,0,.25)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function drawItem(it) {
    if (it.got) return;
    var cam = camX();
    var x = it.x - cam, y = it.y + Math.sin(st.t * 3 + it.x * 0.02) * 4;
    if (x < -60 || x > W + 60) return;
    var pulse = 1 + Math.sin(st.t * 4 + it.x) * 0.06;
    if (it.shape === 'token') {
      ctx.beginPath();
      ctx.arc(x, y, 27 * pulse, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFDF6';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#F0A93B';
      ctx.stroke();
      ctx.fillStyle = '#B36A00';
      ctx.font = '900 34px "Tajawal", "Cairo", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(it.label, x, y + 1);
    } else {
      drawStar(x, y, 19 * pulse, '#FFC83D');
    }
  }

  function drawRock(r) {
    var x = r.x - camX();
    if (x < -80 || x > W + 80) return;
    var gy = groundY();
    ctx.beginPath();
    ctx.moveTo(x - r.w / 2, gy);
    ctx.quadraticCurveTo(x - r.w / 4, gy - r.h, x + 2, gy - r.h);
    ctx.quadraticCurveTo(x + r.w / 3, gy - r.h, x + r.w / 2, gy);
    ctx.closePath();
    ctx.fillStyle = r.hit > 0 ? '#C9B8A6' : '#A9968A';
    ctx.fill();
  }

  function drawParts() {
    for (var i = 0; i < world.parts.length; i++) {
      var p = world.parts[i];
      var k = Math.max(0, p.life / p.max);
      ctx.globalAlpha = k;
      drawStar(p.x, p.y, p.r * (0.6 + k), '#FFD34D');
      ctx.globalAlpha = 1;
    }
  }

  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawPlayer() {
    var px = st.x - camX() + 20;
    var feet = groundY() + st.y;
    /* ظل */
    ctx.beginPath();
    ctx.ellipse(px, groundY() + 3, 16 - st.y * 0.02, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(60,40,20,.16)';
    ctx.fill();

    var sq = st.squash;
    var sx = 1 - sq * 0.16;
    var sy = 1 + sq * 0.16;
    var air = !st.onGround;
    var tilt = air ? Math.max(-0.14, Math.min(0.14, st.vy / 5600)) : Math.sin(st.t * 13) * 0.04;
    var shirt = (window.App && App.state && App.state.color && App.state.color !== 'coral')
      ? ({ teal: '#2FB3A6', sun: '#F5B31C', purple: '#9B6BD6', blue: '#3E8FE0', green: '#3FAE5E' }[App.state.color] || '#FF4A2E')
      : '#FF4A2E';
    var skin = '#F7C9A3', hair = '#3B2A20', ink = '#3B2A20';

    ctx.save();
    ctx.translate(px, feet);
    ctx.rotate(tilt);
    ctx.scale(sx * 1.3, sy * 1.3);

    /* رجلين */
    var swing = air ? 0.5 : Math.sin(st.t * 15) * 0.7;
    ctx.strokeStyle = '#5C4B8A';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-5, -18); ctx.lineTo(-5 + Math.sin(swing) * 8, -2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(5, -18); ctx.lineTo(5 - Math.sin(swing) * 8, -2); ctx.stroke();
    /* حزام / تيشيرت */
    rr(-13, -40, 26, 24, 9);
    ctx.fillStyle = shirt; ctx.fill();
    /* دراعين */
    ctx.strokeStyle = skin; ctx.lineWidth = 5.5;
    var arm = air ? -0.9 : Math.sin(st.t * 15 + Math.PI) * 0.5;
    ctx.beginPath(); ctx.moveTo(-12, -36); ctx.lineTo(-12 - 8 * Math.cos(arm), -30 + 10 * Math.sin(arm)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12, -36); ctx.lineTo(12 + 8 * Math.cos(arm), -30 - 10 * Math.sin(arm)); ctx.stroke();
    /* رقبة + وش */
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(0, -52, 15, 0, Math.PI * 2); ctx.fill();
    /* شعر */
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.arc(0, -54, 15.5, Math.PI * 1.02, Math.PI * 1.98);
    ctx.quadraticCurveTo(0, -60, -15, -54);
    ctx.fill();
    /* عينين */
    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.arc(-5.4, -51, 2.1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(5.4, -51, 2.1, 0, Math.PI * 2); ctx.fill();
    /* خدود */
    ctx.fillStyle = 'rgba(255,120,100,.35)';
    ctx.beginPath(); ctx.arc(-9.5, -46, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(9.5, -46, 3, 0, Math.PI * 2); ctx.fill();
    /* ابتسامة */
    ctx.strokeStyle = ink; ctx.lineWidth = 1.9;
    ctx.beginPath(); ctx.arc(0, -46.5, 6, 0.18 * Math.PI, 0.82 * Math.PI); ctx.stroke();
    ctx.restore();
  }

  var last = 0;
  function loop(ts) {
    if (!st.run || st.over) return;
    if (!last) last = ts;
    var dt = Math.min(0.05, (ts - last) / 1000);
    last = ts;
    st.t += dt;

    var sp = st.speed * (st.slow > 0 ? 0.45 : 1);
    if (st.slow > 0) st.slow -= dt;
    st.x += sp * dt;

    /* فيزياء */
    st.vy += 2400 * dt;
    st.y += st.vy * dt;
    if (st.y >= 0) {
      if (!st.onGround) st.squash = 0.9;
      st.y = 0;
      st.vy = 0;
      st.onGround = true;
    }
    st.squash += (0 - st.squash) * Math.min(1, dt * 9);

    /* جزيئات */
    for (var p = world.parts.length - 1; p >= 0; p--) {
      var pt = world.parts[p];
      pt.life -= dt;
      if (pt.life <= 0) { world.parts.splice(p, 1); continue; }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 260 * dt;
    }

    /* جمع */
    var py = groundY() - 46 + st.y;
    for (var i = 0; i < world.items.length; i++) {
      var it = world.items[i];
      if (it.got) continue;
      var dx = Math.abs(it.x - (st.x + 20));
      var dy = Math.abs(it.y - (py + 22));
      if (dx < 36 && dy < 42) collect(it);
    }
    /* عوائق */
    for (var r = 0; r < world.rocks.length; r++) {
      var rk = world.rocks[r];
      if (rk.hit > 0) { rk.hit -= dt; continue; }
      if (Math.abs(rk.x - (st.x + 20)) < (rk.w / 2 + 14) && st.y > -26) {
        rk.hit = 0.8;
        st.slow = 0.7;
        st.x -= 26;
        if (sfx.softWrong) sfx.softWrong();
        hint.textContent = 'براحتك… كمّل!';
        hint.classList.add('is-on');
        clearTimeout(hint._t);
        hint._t = setTimeout(function () { hint.classList.remove('is-on'); }, 1200);
      }
    }
    if (st.x >= world.len) st.x = world.len;

    /* رسم */
    drawSky();
    drawBirds();
    drawHills();
    drawBushes();
    drawGround();
    drawFlies();
    for (var q = 0; q < world.rocks.length; q++) drawRock(world.rocks[q]);
    for (var w = 0; w < world.items.length; w++) drawItem(world.items[w]);
    drawPlayer();
    drawParts();
    /* خط النهاية */
    var gx = world.len - 90 - camX();
    if (gx > -80 && gx < W + 80) {
      ctx.beginPath();
      ctx.arc(gx, groundY() - 92, 26, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,211,77,.35)';
      ctx.fill();
      drawStar(gx, groundY() - 92, 18, '#FFC83D');
    }

    requestAnimationFrame(loop);
  }

  function onTap(e) {
    if (e && e.cancelable) e.preventDefault();
    jump();
  }
  cv.addEventListener('pointerdown', onTap);
  jumpBtn.addEventListener('pointerdown', onTap);

  wrap.__setLevel = function (i) { buildLevel(i); st.run = true; last = 0; requestAnimationFrame(loop); };
  buildLevel(0);
  requestAnimationFrame(loop);
  return wrap;
}

window.startPlatform = startPlatform;
