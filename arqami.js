/* عالم حمزة — «أرقامي ٢»: ألعاب المنهج الرقمي (السابق والتالي، الترتيب، الناقص، المقارنة...) */

function arqCap(v) { return (window.Unlock && Unlock.numCap) ? Unlock.numCap(v) : v; }
/* ---------- نطق الأرقام بالعربي ---------- */
var AR_ONES = ['صِفْر', 'وَاحِد', 'اِتْنَيْن', 'تَلَاتَة', 'أَرْبَعَة', 'خَمْسَة', 'سِتَّة', 'سَبْعَة', 'تَمَانْيَة', 'تِسْعَة'];
var AR_TEENS = ['عَشَرَة', 'أَحَدَ عَشَر', 'اِتْنَا عَشَر', 'تَلَاتَة عَشَر', 'أَرْبَعَة عَشَر', 'خَمْسَة عَشَر', 'سِتَّة عَشَر', 'سَبْعَة عَشَر', 'تَمَانْيَة عَشَر', 'تِسْعَة عَشَر'];
var AR_TENS = { 20: 'عِشْرُون', 30: 'تَلَاتُون', 40: 'أَرْبَعُون', 50: 'خَمْسُون', 60: 'سِتُّون', 70: 'سَبْعُون', 80: 'ثَمَانُون', 90: 'تِسْعُون' };

function arWords(n) {
  n = +n;
  if (n < 10) return AR_ONES[n];
  if (n < 20) return AR_TEENS[n - 10];
  if (n === 100) return 'مِئَة';
  var t = Math.floor(n / 10) * 10, o = n % 10;
  if (o === 0) return AR_TENS[t];
  return AR_ONES[o] + ' وَ' + AR_TENS[t];
}

/* ---------- مساعدات رسم ---------- */
var SVGNS = 'http://www.w3.org/2000/svg';

/* خط أعداد بيضاوي زي الكتاب (رسمتنا) */
function numberLineSVG(values, highlight, size) {
  size = size || 1;
  var n = values.length;
  var W = 340, H = 96;
  var svg = document.createElementNS(SVGNS, 'svg');
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
  svg.setAttribute('width', '100%');
  svg.style.maxWidth = '340px';
  var ell = document.createElementNS(SVGNS, 'ellipse');
  ell.setAttribute('cx', W / 2); ell.setAttribute('cy', H / 2);
  ell.setAttribute('rx', W / 2 - 4); ell.setAttribute('ry', H / 2 - 6);
  ell.setAttribute('fill', '#F3F7FF');
  ell.setAttribute('stroke', '#8E7CC3'); ell.setAttribute('stroke-width', '4');
  svg.appendChild(ell);
  var step = (W - 60) / Math.max(1, n - 1);
  for (var i = 0; i < n; i++) {
    var x = W - 30 - step * i;
    var t = document.createElementNS(SVGNS, 'text');
    t.setAttribute('x', x); t.setAttribute('y', H / 2 + 11);
    t.setAttribute('text-anchor', 'middle');
    t.setAttribute('font-size', '26');
    t.setAttribute('font-weight', '900');
    t.setAttribute('font-family', 'Tajawal, Cairo, sans-serif');
    t.setAttribute('fill', values[i] == null ? '#C9BDAE' : (i === highlight ? '#D2502F' : '#4A3427'));
    t.textContent = values[i] == null ? '؟' : App.arNum(values[i]);
    svg.appendChild(t);
  }
  return svg;
}

/* وردة البتلات: القلب = المجموع، البتلات = الأجزاء (رسمتنا) */
function flowerSVG(center, petals) {
  var W = 300, H = 300, cx = W / 2, cy = H / 2;
  var svg = document.createElementNS(SVGNS, 'svg');
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
  svg.setAttribute('width', '100%');
  svg.style.maxWidth = '300px';
  var colors = ['#FFC53D', '#F2704F', '#2FB3A6', '#8E7CC3', '#FF9FB2', '#6FBF73'];
  var k = petals.length;
  for (var i = 0; i < k; i++) {
    var a = (Math.PI * 2 / k) * i - Math.PI / 2;
    var px = cx + Math.cos(a) * 92, py = cy + Math.sin(a) * 92;
    var g = document.createElementNS(SVGNS, 'g');
    var c = document.createElementNS(SVGNS, 'circle');
    c.setAttribute('cx', px); c.setAttribute('cy', py); c.setAttribute('r', '42');
    c.setAttribute('fill', colors[i % colors.length]); c.setAttribute('opacity', '0.92');
    g.appendChild(c);
    var t = document.createElementNS(SVGNS, 'text');
    t.setAttribute('x', px); t.setAttribute('y', py + 11);
    t.setAttribute('text-anchor', 'middle'); t.setAttribute('font-size', '30');
    t.setAttribute('font-weight', '900'); t.setAttribute('font-family', 'Tajawal, Cairo, sans-serif');
    t.setAttribute('fill', '#fff');
    t.textContent = petals[i] == null ? '؟' : App.arNum(petals[i]);
    g.appendChild(t);
    svg.appendChild(g);
  }
  var cc = document.createElementNS(SVGNS, 'circle');
  cc.setAttribute('cx', cx); cc.setAttribute('cy', cy); cc.setAttribute('r', '52');
  cc.setAttribute('fill', '#FFF3D6'); cc.setAttribute('stroke', '#E0A200'); cc.setAttribute('stroke-width', '4');
  svg.appendChild(cc);
  var ct = document.createElementNS(SVGNS, 'text');
  ct.setAttribute('x', cx); ct.setAttribute('y', cy + 13);
  ct.setAttribute('text-anchor', 'middle'); ct.setAttribute('font-size', '38');
  ct.setAttribute('font-weight', '900'); ct.setAttribute('font-family', 'Tajawal, Cairo, sans-serif');
  ct.setAttribute('fill', '#B36A00');
  ct.textContent = App.arNum(center);
  svg.appendChild(ct);
  return svg;
}

/* عصا العشرات + حبات الآحاد */
function tensUnitsSVG(tens, units) {
  var svg = document.createElementNS(SVGNS, 'svg');
  var W = 320, H = 130;
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
  svg.setAttribute('width', '100%');
  svg.style.maxWidth = '320px';
  var i, r;
  for (i = 0; i < tens; i++) {
    r = document.createElementNS(SVGNS, 'rect');
    r.setAttribute('x', 12 + i * 26); r.setAttribute('y', 14);
    r.setAttribute('width', '16'); r.setAttribute('height', '96');
    r.setAttribute('rx', '6'); r.setAttribute('fill', '#2FB3A6');
    svg.appendChild(r);
  }
  for (i = 0; i < units; i++) {
    r = document.createElementNS(SVGNS, 'circle');
    r.setAttribute('cx', 22 + i * 26); r.setAttribute('cy', 116);
    r.setAttribute('r', '9'); r.setAttribute('fill', '#F2704F');
    svg.appendChild(r);
  }
  return svg;
}

/* ---------- لعبة ١: رتّب من الصغير للكبير ---------- */
function arqOrder(host, onDone) {
  var TOTAL = 5, st = { i: 0, ok: 0 };
  function round() {
    host.innerHTML = '';
    if (st.i >= TOTAL) return Game.result(host, 'arq-order', st.ok, onDone);
    Game.head(host, 'arq-order', st.i + 1, st.ok);
    var lvl = App.settings().level || 2;
    var len = lvl === 1 ? 3 : 4;
    var max = arqCap(lvl === 1 ? 9 : (lvl === 2 ? 20 : 99));
    var asc = Math.random() < 0.5;
    var start = randInt(lvl === 3 ? 10 : 0, Math.max(1, max - len));
    var seq = [];
    for (var k = 0; k < len; k++) seq.push(start + k);
    if (!asc) seq.reverse();
    var shown = shuffle(seq);
    var p = Game.el('div', 'prompt');
    p.appendChild(Game.el('div', 'q', asc ? 'رتّب من الأصغر للأكبر ' : 'رتّب من الأكبر للأصغر '));
    p.appendChild(Game.el('div', 'sub', 'دوس على الأرقام بالترتيب'));
    host.appendChild(p);
    var grid = Game.el('div', 'opts four');
    var nextIdx = 0;
    shown.forEach(function (v) {
      var b = Game.el('button', 'opt', App.arNum(v));
      b.type = 'button';
      b.onclick = function () {
        if (b.disabled) return;
        if (v === seq[nextIdx]) {
          b.classList.add('correct'); b.disabled = true; nextIdx++;
          Sound.sfx.pop(); Sound.say([{ t: arWords(v), lang: 'ar' }]);
          if (nextIdx === seq.length) {
            st.ok++; Sound.sfx.good(); App.confetti(8);
            st.i++; setTimeout(round, 800);
          }
        } else {
          b.classList.add('wrong'); Sound.sfx.bad();
          setTimeout(function () {
 b.classList.remove('wrong'); }, 600);
        }
      };
      grid.appendChild(b);
    });
    host.appendChild(grid);
    setTimeout(function () { Sound.say([{ t: asc ? 'رَتِّب مِنَ الْأَصْغَر لِلْأَكْبَر' : 'رَتِّب مِنَ الْأَكْبَر لِلْأَصْغَر', lang: 'ar' }]); }, 300);
  }
  round();
}

/* ---------- لعبة ٢: اللي قبله واللي بعده ---------- */
function arqBefore(host, onDone) {
  var TOTAL = 5, st = { i: 0, ok: 0 };
  function round() {
    host.innerHTML = '';
    if (st.i >= TOTAL) return Game.result(host, 'arq-before', st.ok, onDone);
    Game.head(host, 'arq-before', st.i + 1, st.ok);
    var lvl = App.settings().level || 2;
    var max = arqCap(lvl === 1 ? 9 : (lvl === 2 ? 20 : 99));
    var n = randInt(1, max);
    var before = n - 1, after = n + 1;

    var p = Game.el('div', 'prompt');
    p.appendChild(Game.el('div', 'q', 'إيه اللي قبله واللي بعده؟'));
    var line = numberLineSVG([before, n, after], 1);
    p.appendChild(line);
    var big = Game.el('div', 'big-emoji', App.arNum(n));
    big.style.color = '#D2502F';
    p.appendChild(big);
    host.appendChild(p);

    var slotsRow = Game.el('div', 'slots');
    slotsRow.style.gap = '14px';
    var sBefore = Game.el('div', 'slot', '؟');
    var sAfter = Game.el('div', 'slot', '؟');
    sBefore.style.width = '74px'; sBefore.style.height = '74px';
    sAfter.style.width = '74px'; sAfter.style.height = '74px';
    var labB = Game.el('div', null, 'قَبْلُه');
    var labA = Game.el('div', null, 'بَعْدُه');
    labB.style.cssText = 'font-size:13px;color:#8A7461;text-align:center;font-weight:800';
    labA.style.cssText = labB.style.cssText;
    var colB = Game.el('div'), colA = Game.el('div');
    colB.appendChild(sBefore); colB.appendChild(labB);
    colA.appendChild(sAfter); colA.appendChild(labA);
    slotsRow.appendChild(colB); slotsRow.appendChild(colA);
    host.appendChild(slotsRow);

    var filledB = false, filledA = false, finished = false;
    var count = optCount();
    var cands = [before, after];
    while (cands.length < count) { var v = randInt(Math.max(0, n - 3), n + 3); if (cands.indexOf(v) < 0 && v !== n) cands.push(v); }
    var opts = shuffle(cands);
    var grid = Game.el('div', 'opts ' + (count === 2 ? 'two' : count === 3 ? 'three' : 'four'));
    opts.forEach(function (v) {
      var b = Game.el('button', 'opt', App.arNum(v));
      b.type = 'button';
      b.onclick = function () {
        if (b.disabled) return;
        if (v === before && !filledB) {
          sBefore.textContent = App.arNum(v); sBefore.classList.add('filled'); filledB = true; b.disabled = true;
          b.classList.add('correct'); Sound.sfx.good(); Sound.say([{ t: arWords(v), lang: 'ar' }]);
        } else if (v === after && !filledA) {
          sAfter.textContent = App.arNum(v); sAfter.classList.add('filled'); filledA = true; b.disabled = true;
          b.classList.add('correct'); Sound.sfx.good(); Sound.say([{ t: arWords(v), lang: 'ar' }]);
        } else {
          Game.mark(b, false); b.disabled = true;
          Say(['g-try-again']);
        }
        if (filledB && filledA && !finished) {
          finished = true;
          st.ok++; App.confetti(8);
          st.i++; setTimeout(round, 900);
        }
      };
      grid.appendChild(b);
    });
    host.appendChild(grid);
    setTimeout(function () { Sound.say([{ t: 'الْعَدَد ' + arWords(n) + '، إِيه اللي قَبْلُه وَاللي بَعْدُه؟', lang: 'ar' }]); }, 320);
  }
  round();
}

/* ---------- لعبة ٣: كمّل الأعداد الناقصة ---------- */
function arqMissing(host, onDone) {
  var TOTAL = 5, st = { i: 0, ok: 0 };
  function round() {
    host.innerHTML = '';
    if (st.i >= TOTAL) return Game.result(host, 'arq-missing', st.ok, onDone);
    Game.head(host, 'arq-missing', st.i + 1, st.ok);
    var lvl = App.settings().level || 2;
    var len = 5;
    var max = arqCap(lvl === 1 ? 9 : (lvl === 2 ? 20 : 99));
    var start = randInt(0, Math.max(1, max - len));
    var seq = [];
    for (var k = 0; k < len; k++) seq.push(start + k);
    var gaps = lvl === 1 ? [2] : [1, 3];
    var values = seq.slice();
    gaps.forEach(function (g) { values[g] = null; });

    var p = Game.el('div', 'prompt');
    p.appendChild(Game.el('div', 'q', 'كمّل الأعداد الناقصة'));
    p.appendChild(numberLineSVG(values, -1));
    host.appendChild(p);

    var pool = Game.el('div', 'letter-pool');
    pool.style.marginTop = '6px';
    var answers = gaps.map(function (g) { return seq[g]; });
    var extras = [];
    while (extras.length < 1) { var v = randInt(Math.max(0, start - 2), start + len + 2); if (answers.indexOf(v) < 0) extras.push(v); }
    var opts = shuffle(answers.concat(extras));
    var filled = 0;
    var slotEls = [];
    var strip = Game.el('div', 'slots');
    values.forEach(function (v) {
      var s = Game.el('div', 'slot' + (v == null ? '' : ' filled'), v == null ? '؟' : App.arNum(v));
      strip.appendChild(s);
      if (v == null) slotEls.push(s);
    });
    host.appendChild(strip);

    opts.forEach(function (v) {
      var b = Game.el('button', 'pool-btn', App.arNum(v));
      b.type = 'button';
      b.style.width = '64px';
      b.onclick = function () {
        if (b.classList.contains('used')) return;
        var target = slotEls[filled];
        if (!target) return;
        if (answers.indexOf(v) >= 0) {
          target.textContent = App.arNum(v); target.classList.add('filled');
          b.classList.add('used'); filled++;
          Sound.sfx.pop(); Sound.say([{ t: arWords(v), lang: 'ar' }]);
          if (filled === slotEls.length) {
            st.ok++; Sound.sfx.good(); App.confetti(8);
            st.i++; setTimeout(round, 850);
          }
        } else {
          b.classList.add('wrong'); Sound.sfx.bad();
          setTimeout(function () { b.classList.remove('wrong'); }, 600);
        }
      };
      pool.appendChild(b);
    });
    host.appendChild(pool);
    setTimeout(function () { Say(['g-kammel']); }, 300);
  }
  round();
}

/* ---------- لعبة ٤: المقارنة ---------- */
function arqCompare(host, onDone) {
  var TOTAL = 5, st = { i: 0, ok: 0 };
  function round() {
    host.innerHTML = '';
    if (st.i >= TOTAL) return Game.result(host, 'arq-compare', st.ok, onDone);
    Game.head(host, 'arq-compare', st.i + 1, st.ok);
    var lvl = App.settings().level || 2;
    var max = arqCap(lvl === 1 ? 9 : (lvl === 2 ? 20 : 99));
    var a = randInt(0, max), b = randInt(0, max);
    if (Math.random() < 0.18) b = a;
    var sign = a > b ? '>' : (a < b ? '<' : '=');

    var p = Game.el('div', 'prompt');
    p.appendChild(Game.el('div', 'q', 'إيه الإشارة الصح؟'));
    var eq = Game.el('div');
    eq.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:14px;font-size:44px;font-weight:900;direction:rtl';
    eq.innerHTML = '<span>' + App.arNum(a) + '</span><span style="color:#B9AA95">؟</span><span>' + App.arNum(b) + '</span>';
    p.appendChild(eq);
    host.appendChild(p);

    var grid = Game.el('div', 'opts three');
    ['>', '<', '='].forEach(function (sg) {
      var btn = Game.el('button', 'opt', sg);
      btn.type = 'button';
      btn.style.fontSize = '40px';
      btn.onclick = function () {
        if (btn.disabled) return;
        var ok = sg === sign;
        Game.mark(btn, ok);
        Array.prototype.forEach.call(grid.children, function (c) { c.disabled = true; });
        if (ok) {
          st.ok++;
          Sound.say([{ t: 'صَحّ! ' + arWords(a) + (sign === '>' ? ' أَكْبَر مِن ' : sign === '<' ? ' أَصْغَر مِن ' : ' يُسَاوِي ') + arWords(b), lang: 'ar' }]);
        } else {
          Sound.say([{ t: arWords(a) + (sign === '>' ? ' أَكْبَر مِن ' : sign === '<' ? ' أَصْغَر مِن ' : ' يُسَاوِي ') + arWords(b), lang: 'ar' }]);
        }
        st.i++;
        setTimeout(round, ok ? 900 : 1700);
      };
      grid.appendChild(btn);
    });
    host.appendChild(grid);
    setTimeout(function () { Say(['g-akbar']); }, 300);
  }
  round();
}
