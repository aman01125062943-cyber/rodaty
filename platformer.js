/* روضتي — «اجري واقفز» (لعبة المنصّات)
   دوسة واحدة في أي مكان = قفزة. مفيش خسارة: الخبط بيبطّأ بس.
   البطل هو الطفل نفسه (اسمه + لونه من البروفايل). */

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
    { kind: 'stars', goal: 5, speed: 165, len: 2300, title: 'اجمع النجوم' },
    { kind: 'rocks', goal: 3, speed: 180, len: 2600, title: 'عدّي الحجارة' },
    { kind: 'letters', word: 'أَسَد', goal: 3, speed: 175, len: 2700, title: 'اجمع حروف «أَسَد»' },
    { kind: 'numbers', seq: ['١', '٢', '٣', '٤', '٥'], goal: 5, speed: 185, len: 2900, title: 'الأرقام بالترتيب' },
    { kind: 'mixed', goal: 4, speed: 195, len: 3200, title: 'الخلطة الكبيرة' }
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
  var W = 320, H = 420, dpr = Math.min(window.devicePixelRatio || 1, 2);

  function fit() {
    var w = stage.clientWidth || host.clientWidth || 360;
    var h = Math.round(Math.min(Math.max(w * 0.95, 300), (window.innerHeight || 700) * 0.56));
    W = Math.round(w);
    H = Math.round(h);
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    cv.style.width = W + 'px';
    cv.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  fit();

  var st = { lvl: 0, got: 0, x: 60, y: 0, vy: 0, onGround: true, speed: 165, slow: 0, t: 0, run: true, over: false };
  var world = { items: [], rocks: [], len: 2300, sun: null };
  var groundY = function () { return H - 64; };

  function buildLevel(i) {
    var L = LEVELS[i];
    st.lvl = i;
    st.got = 0;
    st.x = 60;
    st.vy = 0;
    st.y = 0;
    st.onGround = true;
    st.slow = 0;
    st.speed = L.speed;
    world.len = L.len;
    world.items = [];
    world.rocks = [];
    world.sun = { x: L.len - 150, y: groundY() - 120 };
    title.textContent = L.title;
    counter.textContent = '٠ من ' + ar(L.goal);
    bar.firstChild.style.width = '0%';

    var startX = 380, step = (L.len - 620) / Math.max(1, L.goal - 1);
    for (var k = 0; k < L.goal; k++) {
      var label = '';
      if (L.kind === 'letters') label = L.word.replace(/[\u064B-\u0652]/g, '').charAt(k);
      if (L.kind === 'numbers') label = L.seq[k];
      world.items.push({
        x: startX + step * k,
        y: groundY() - (72 + (k % 3) * 40),
        label: label,
        got: false,
        pop: 0
      });
    }
    if (L.kind === 'rocks' || L.kind === 'mixed') {
      var n = L.kind === 'rocks' ? 4 : 3;
      for (var r = 0; r < n; r++) {
        world.rocks.push({ x: 520 + r * ((L.len - 900) / n), w: 42, h: 34, hit: 0 });
      }
    }
    hint.textContent = L.title;
    hint.classList.add('is-on');
    setTimeout(function () { hint.classList.remove('is-on'); }, 1800);
  }

  function jump() {
    if (st.over || !st.run) return;
    if (st.onGround) {
      st.vy = -950;
      st.onGround = false;
      if (sfx.tap) sfx.tap();
    }
  }

  function collect(it) {
    it.got = true;
    it.pop = 1;
    st.got++;
    counter.textContent = ar(st.got) + ' من ' + ar(LEVELS[st.lvl].goal);
    bar.firstChild.style.width = Math.round((st.got / LEVELS[st.lvl].goal) * 100) + '%';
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
  function drawSky() {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#FFF2CC');
    g.addColorStop(0.55, '#FFE3C7');
    g.addColorStop(1, '#E8F6EE');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    /* شمس */
    var sx = W - 54, sy = 54;
    ctx.beginPath();
    ctx.arc(sx, sy, 26, 0, Math.PI * 2);
    ctx.fillStyle = '#FFC83D';
    ctx.fill();
    /* سحاب */
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    var off = (st.t * 14) % (W + 160);
    for (var i = 0; i < 3; i++) {
      var cx = ((i * 190 - off) % (W + 200) + W + 200) % (W + 200) - 100;
      var cy = 60 + i * 34;
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.arc(cx + 24, cy + 6, 16, 0, Math.PI * 2);
      ctx.arc(cx - 24, cy + 8, 14, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawGround(cam) {
    var gy = groundY();
    ctx.fillStyle = '#8FD3A8';
    ctx.fillRect(0, gy, W, H - gy);
    ctx.fillStyle = '#6DBF8C';
    for (var x = -((cam * 0.6) % 40); x < W; x += 40) {
      ctx.beginPath();
      ctx.arc(x + 20, gy, 8, Math.PI, 0);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(0,0,0,.06)';
    ctx.fillRect(0, gy, W, 3);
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
    ctx.strokeStyle = 'rgba(0,0,0,.12)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function drawPlayer(cam) {
    var px = st.x - cam;
    var py = groundY() - 46 + st.y;
    var bob = st.onGround ? Math.sin(st.t * 14) * 2 : 0;
    /* ظل */
    ctx.beginPath();
    ctx.ellipse(px + 20, groundY() + 2, 18, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,.12)';
    ctx.fill();
    /* الجسم */
    var col = (window.App && App.state && App.state.color) || '#F4796B';
    ctx.beginPath();
    ctx.arc(px + 20, py + 20 + bob, 22, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(0,0,0,.10)';
    ctx.stroke();
    /* وش */
    ctx.fillStyle = '#3B2A20';
    ctx.beginPath(); ctx.arc(px + 14, py + 16 + bob, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(px + 26, py + 16 + bob, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.arc(px + 20, py + 22 + bob, 7, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#3B2A20';
    ctx.stroke();
  }

  function drawItem(it, cam) {
    if (it.got) return;
    var x = it.x - cam, y = it.y;
    if (x < -60 || x > W + 60) return;
    var pulse = 1 + Math.sin(st.t * 4 + it.x) * 0.06;
    if (it.label) {
      ctx.beginPath();
      ctx.arc(x, y, 26 * pulse, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFDF6';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#F0A93B';
      ctx.stroke();
      ctx.fillStyle = '#B36A00';
      ctx.font = '900 34px "Tajawal", "Cairo", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(it.label, x, y + 1);
    } else {
      drawStar(x, y, 18 * pulse, '#FFC83D');
    }
  }

  function drawRock(r, cam) {
    var x = r.x - cam;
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

  var last = 0;
  function loop(ts) {
    if (!st.run || st.over) return;
    if (!last) last = ts;
    var dt = Math.min(0.05, (ts - last) / 1000);
    last = ts;
    st.t += dt;

    var cam = Math.max(0, st.x - W * 0.32);
    var sp = st.speed * (st.slow > 0 ? 0.45 : 1);
    if (st.slow > 0) st.slow -= dt;
    st.x += sp * dt;

    /* فيزياء */
    st.vy += 2400 * dt;
    st.y += st.vy * dt;
    if (st.y >= 0) { st.y = 0; st.vy = 0; st.onGround = true; }

    /* جمع */
    var py = groundY() - 46 + st.y;
    for (var i = 0; i < world.items.length; i++) {
      var it = world.items[i];
      if (it.got) continue;
      var dx = Math.abs((it.x) - (st.x + 20));
      var dy = Math.abs(it.y - (py + 20));
      if (dx < 34 && dy < 40) collect(it);
    }
    /* عوائق */
    for (var r = 0; r < world.rocks.length; r++) {
      var rk = world.rocks[r];
      if (rk.hit > 0) { rk.hit -= dt; continue; }
      if (Math.abs(rk.x - (st.x + 20)) < (rk.w / 2 + 16) && st.y > -26) {
        rk.hit = 0.8;
        st.slow = 0.7;
        st.x -= 26;
        if (sfx.softWrong) sfx.softWrong();
        if (window.Praise) {
          hint.textContent = 'براحتك… كمّل!';
          hint.classList.add('is-on');
          clearTimeout(hint._t);
          hint._t = setTimeout(function () { hint.classList.remove('is-on'); }, 1200);
        }
      }
    }
    if (st.x >= world.len) st.x = world.len;

    /* رسم */
    drawSky();
    drawGround(cam);
    for (var q = 0; q < world.rocks.length; q++) drawRock(world.rocks[q], cam);
    for (var w = 0; w < world.items.length; w++) drawItem(world.items[w], cam);
    drawPlayer(cam);
    /* خط النهاية */
    var gx = world.sun.x - cam;
    if (gx > -80 && gx < W + 80) {
      ctx.beginPath();
      ctx.arc(gx, world.sun.y, 30, 0, Math.PI * 2);
      ctx.fillStyle = '#FFD34D';
      ctx.fill();
      ctx.fillStyle = '#3B2A20';
      ctx.font = '900 20px Tajawal, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('★', gx, world.sun.y + 1);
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
