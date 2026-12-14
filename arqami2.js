/* عالم حمزة — «أرقامي ٢»: الجمع الناقص، العشرات والآحاد، الأكبر/الأصغر من */

/* ---------- لعبة ٥: كم ناقص؟ (الجمع الناقص + وردة البتلات) ---------- */
function arqAddend(host, onDone) {
  var TOTAL = 5, st = { i: 0, ok: 0 };
  function round() {
    host.innerHTML = '';
    if (st.i >= TOTAL) return Game.result(host, 'arq-addend', st.ok, onDone);
    Game.head(host, 'arq-addend', st.i + 1, st.ok);
    var lvl = App.settings().level || 2;
    var maxSum = (window.Unlock && Unlock.numCap) ? Unlock.numCap(lvl === 1 ? 6 : (lvl === 2 ? 10 : 20)) : (lvl === 1 ? 6 : (lvl === 2 ? 10 : 20));
    var useFlower = st.i % 2 === 1;

    if (useFlower) {
      // وردة: القلب = المجموع، بتلة ناقصة
      var parts = [];
      var sum = randInt(4, maxSum);
      var k = 3;
      var remain = sum;
      for (var i = 0; i < k - 1; i++) {
        var v = randInt(1, Math.max(1, remain - (k - 1 - i)));
        parts.push(v); remain -= v;
      }
      parts.push(remain);
      var hideIdx = randInt(0, parts.length - 1);
      var answer = parts[hideIdx];
      var shown = parts.slice(); shown[hideIdx] = null;

      var p = Game.el('div', 'prompt');
      p.appendChild(Game.el('div', 'q', 'كام في البتلة الفاضية؟'));
      var fw = Game.el('div');
      fw.style.display = 'flex'; fw.style.justifyContent = 'center';
      fw.appendChild(flowerSVG(sum, shown));
      p.appendChild(fw);
      host.appendChild(p);

      var count = optCount();
      var cands = [answer];
      while (cands.length < count) { var c = randInt(1, sum); if (cands.indexOf(c) < 0) cands.push(c); }
      var grid = Game.el('div', 'opts ' + (count === 2 ? 'two' : count === 3 ? 'three' : 'four'));
      shuffle(cands).forEach(function (v) {
        var b = Game.el('button', 'opt', App.arNum(v));
        b.type = 'button';
        b.onclick = function () {
          if (b.disabled) return;
          var ok = v === answer;
          Game.mark(b, ok);
          Array.prototype.forEach.call(grid.children, function (x) { x.disabled = true; });
          if (ok) { st.ok++; Sound.say([{ t: praise('ar'), lang: 'ar' }, { t: arWords(v), lang: 'ar' }]); }
          else { Say(['g-egaba', answer]); }
          st.i++; setTimeout(round, ok ? 900 : 1600);
        };
        grid.appendChild(b);
      });
      host.appendChild(grid);
      setTimeout(function () { Say(['g-magmoo', sum, 'g-petal']); }, 320);
      return;
    }

    // ٣ + ؟ = ٨
    var a = randInt(1, Math.max(2, maxSum - 1));
    var ans = randInt(1, Math.max(1, maxSum - a));
    var total = a + ans;

    var p2 = Game.el('div', 'prompt');
    p2.appendChild(Game.el('div', 'q', 'كمّل: كام ناقص؟'));
    var eq = Game.el('div');
    eq.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:10px;font-size:40px;font-weight:900;direction:rtl;flex-wrap:wrap';
    eq.innerHTML = '<span>' + App.arNum(a) + '</span><span style="color:#8A7461">+</span>' +
      '<span style="display:inline-block;min-width:52px;border-bottom:4px dashed #EEDCC3;color:#C9BDAE">؟</span>' +
      '<span style="color:#8A7461">=</span><span style="color:#2FB3A6">' + App.arNum(total) + '</span>';
    p2.appendChild(eq);
    host.appendChild(p2);

    var count2 = optCount();
    var cands2 = [ans];
    while (cands2.length < count2) { var c2 = randInt(1, total); if (cands2.indexOf(c2) < 0) cands2.push(c2); }
    var grid2 = Game.el('div', 'opts ' + (count2 === 2 ? 'two' : count2 === 3 ? 'three' : 'four'));
    shuffle(cands2).forEach(function (v) {
      var b = Game.el('button', 'opt', App.arNum(v));
      b.type = 'button';
      b.onclick = function () {
        if (b.disabled) return;
        var ok = v === ans;
        Game.mark(b, ok);
        Array.prototype.forEach.call(grid2.children, function (x) { x.disabled = true; });
        if (ok) { st.ok++; Sound.say([{ t: praise('ar'), lang: 'ar' }, { t: arWords(a) + ' وَ' + arWords(ans) + ' يُسَاوِي ' + arWords(total), lang: 'ar' }]); }
        else { Sound.say([{ t: arWords(a) + ' وَ' + arWords(ans) + ' يُسَاوِي ' + arWords(total), lang: 'ar' }]); }
        st.i++; setTimeout(round, ok ? 900 : 1700);
      };
      grid2.appendChild(b);
    });
    host.appendChild(grid2);
    setTimeout(function () { Sound.say([{ t: arWords(a) + ' وَكَام يُسَاوِي ' + arWords(total) + '؟', lang: 'ar' }]); }, 320);
  }
  round();
}

/* ---------- لعبة ٦: عشرات وآحاد ---------- */
function arqTens(host, onDone) {
  var TOTAL = 5, st = { i: 0, ok: 0 };
  function round() {
    host.innerHTML = '';
    if (st.i >= TOTAL) return Game.result(host, 'arq-tens', st.ok, onDone);
    Game.head(host, 'arq-tens', st.i + 1, st.ok);
    var lvl = App.settings().level || 2;
    var max = lvl === 1 ? 29 : (lvl === 2 ? 59 : 99);
    var n = randInt(11, max);
    var t = Math.floor(n / 10), u = n % 10;

    var p = Game.el('div', 'prompt');
    p.appendChild(Game.el('div', 'q', 'فكّك العدد: عشرات وآحاد'));
    var big = Game.el('div', null, App.arNum(n));
    big.style.cssText = 'font-size:56px;font-weight:900;color:#D2502F';
    p.appendChild(big);
    var vis = Game.el('div');
    vis.style.display = 'flex'; vis.style.justifyContent = 'center';
    vis.appendChild(tensUnitsSVG(t, u));
    p.appendChild(vis);
    host.appendChild(p);

    var boxes = Game.el('div', 'slots');
    boxes.style.gap = '18px';
    var bT = Game.el('div', 'slot', '؟'), bU = Game.el('div', 'slot', '؟');
    [bT, bU].forEach(function (b) { b.style.width = '72px'; b.style.height = '72px'; });
    var lT = Game.el('div', null, 'عَشَرَات'), lU = Game.el('div', null, 'آحَاد');
    lT.style.cssText = lU.style.cssText = 'font-size:13px;color:#8A7461;text-align:center;font-weight:800';
    var cT = Game.el('div'), cU = Game.el('div');
    cT.appendChild(bT); cT.appendChild(lT);
    cU.appendChild(bU); cU.appendChild(lU);
    boxes.appendChild(cT); boxes.appendChild(cU);
    host.appendChild(boxes);

    var gotT = false, gotU = false, finished = false;
    var opts = [t, u];
    while (opts.length < 4) { var v = randInt(0, 9); if (opts.indexOf(v) < 0) opts.push(v); }
    var grid = Game.el('div', 'opts four');
    shuffle(opts).forEach(function (v) {
      var b = Game.el('button', 'opt', App.arNum(v));
      b.type = 'button';
      b.onclick = function () {
        if (b.disabled) return;
        if (v === t && !gotT) {
          bT.textContent = App.arNum(v); bT.classList.add('filled'); gotT = true;
          b.disabled = true; b.classList.add('correct'); Sound.sfx.good(); Sound.say([{ t: arWords(v) + ' عَشَرَات', lang: 'ar' }]);
        } else if (v === u && !gotU) {
          bU.textContent = App.arNum(v); bU.classList.add('filled'); gotU = true;
          b.disabled = true; b.classList.add('correct'); Sound.sfx.good(); Sound.say([{ t: arWords(v) + ' آحَاد', lang: 'ar' }]);
        } else {
          Game.mark(b, false); b.disabled = true;
        }
        if (gotT && gotU && !finished) {
          finished = true;
          st.ok++; App.confetti(8);
          Sound.say([{ t: App.arNum(n) + ' يُسَاوِي ' + arWords(t) + ' عَشَرَات وَ' + arWords(u) + ' آحَاد', lang: 'ar' }]);
          st.i++; setTimeout(round, 1200);
        }
      };
      grid.appendChild(b);
    });
    host.appendChild(grid);
    setTimeout(function () { Sound.say([{ t: 'الْعَدَد ' + arWords(n) + '، كَام عَشَرَات وَكَام آحَاد؟', lang: 'ar' }]); }, 320);
  }
  round();
}

/* ---------- لعبة ٧: الأكبر من / الأصغر من ---------- */
function arqBigger(host, onDone) {
  var TOTAL = 5, st = { i: 0, ok: 0 };
  function round() {
    host.innerHTML = '';
    if (st.i >= TOTAL) return Game.result(host, 'arq-bigger', st.ok, onDone);
    Game.head(host, 'arq-bigger', st.i + 1, st.ok);
    var lvl = App.settings().level || 2;
    var max = lvl === 1 ? 20 : (lvl === 2 ? 50 : 100);
    var threshold = lvl === 1 ? randInt(5, 12) : (lvl === 2 ? randInt(20, 40) : randInt(30, 70));
    var wantGreater = Math.random() < 0.6;

    var nums = [];
    var guard = 0;
    while (nums.length < 9 && guard++ < 500) {
      var v = randInt(1, max);
      if (nums.indexOf(v) < 0) nums.push(v);
    }
    var targets = nums.filter(function (v) { return wantGreater ? v > threshold : v < threshold; });
    if (!targets.length) { nums[0] = wantGreater ? threshold + 1 : Math.max(1, threshold - 1); targets = [nums[0]]; }

    var p = Game.el('div', 'prompt');
    var q = Game.el('div', 'q', (wantGreater ? 'دوس على كل الأرقام الأكبر من ' : 'دوس على كل الأرقام الأصغر من ') + App.arNum(threshold));
    p.appendChild(q);
    p.appendChild(Game.el('div', 'sub', 'لاقي كلهم — مش واحد بس'));
    host.appendChild(p);

    var grid = Game.el('div', 'opts three');
    var found = 0, finished = false;
    nums.forEach(function (v) {
      var b = Game.el('button', 'opt', App.arNum(v));
      b.type = 'button';
      b.style.fontSize = '28px';
      b.onclick = function () {
        if (b.disabled) return;
        var isTarget = wantGreater ? v > threshold : v < threshold;
        if (isTarget) {
          b.classList.add('correct'); b.disabled = true; found++;
          Sound.sfx.pop();
          if (found === targets.length && !finished) {
            finished = true;
            st.ok++; Sound.sfx.good(); App.confetti(10);
            st.i++; setTimeout(round, 900);
          }
        } else {
          b.classList.add('wrong'); Sound.sfx.bad();
          setTimeout(function () { b.classList.remove('wrong'); }, 600);
        }
      };
      grid.appendChild(b);
    });
    host.appendChild(grid);
    setTimeout(function () { Sound.say([{ t: (wantGreater ? 'دُوس عَلَى كُلّ الْأَرْقَام الْأَكْبَر مِن ' : 'دُوس عَلَى كُلّ الْأَرْقَام الْأَصْغَر مِن ') + arWords(threshold), lang: 'ar' }]); }, 320);
  }
  round();
}

/* ---------- ربط الألعاب بالمشغّل ---------- */
(function () {
  var base = window.startGame;
  window.startGame = function (key, host, onDone) {
    switch (key) {
      case 'ball': return (window.startBallGame ? startBallGame(host, onDone) : null);
      case 'train': return (window.startTrainGame ? startTrainGame(host, onDone) : null);
      case 'sling': return (window.startSlingGame ? startSlingGame(host, onDone) : null);
      case 'catch': return (window.startCatchGame ? startCatchGame(host, onDone) : null);
      case 'pairs': return (window.startPairsGame ? startPairsGame(host, onDone) : null);
      case 'arq-order': return arqOrder(host, onDone);
      case 'arq-before': return arqBefore(host, onDone);
      case 'arq-missing': return arqMissing(host, onDone);
      case 'arq-compare': return arqCompare(host, onDone);
      case 'arq-addend': return (window.startAddendGame ? startAddendGame(host, onDone) : arqAddend(host, onDone));
      case 'arq-tens': return (window.startTensGame ? startTensGame(host, onDone) : arqTens(host, onDone));
      case 'arq-bigger': return arqBigger(host, onDone);
      default: return base(key, host, onDone);
    }
  };
})();
