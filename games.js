/* عالم حمزة — الألعاب الثمانية */

function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function pickN(arr, n) { return shuffle(arr).slice(0, n); }
function randInt(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function optCount() { var l = (window.App && App.settings().level) || 2; return l === 1 ? 2 : (l === 2 ? 3 : 4); }

var PRAISE_AR = ['أَحْسَنْت!', 'بِرَافُو!', 'شَاطِر!', 'مُمْتَاز!', 'جَمِيل جِدًّا!'];
var PRAISE_EN = ['Great!', 'Well done!', 'Very good!', 'Awesome!'];
function praise(lang) {
  var list = lang === 'en' ? PRAISE_EN : PRAISE_AR;
  return list[Math.floor(Math.random() * list.length)];
}

var Game = (function () {
  var TOTAL = 5;

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function head(host, key, round, ok) {
    var g = GAME_LIST.filter(function (x) { return x.key === key; })[0] || { name: '', emoji: '' };
    var top = el('div', 'play-top');
    var left = el('div', 'round', g.emoji + ' ' + g.name + ' · ' + App.arNum(round) + '/' + App.arNum(TOTAL));
    var dots = el('div', 'dots');
    for (var i = 0; i < TOTAL; i++) { var d = el('i'); if (i < ok) d.className = 'on'; dots.appendChild(d); }
    top.appendChild(left); top.appendChild(dots);
    host.appendChild(top);
  }

  function result(host, key, ok, onDone) {
    host.innerHTML = '';
    var box = el('div', 'result');
    var win = ok >= 3;
    box.appendChild(el('div', 'big', win ? '🏆' : '🌱'));
    box.appendChild(el('h2', null, win ? 'شاطر! خلصت اللعبة' : 'محاولة حلوة!'));
    box.appendChild(el('p', null, 'جبت ' + App.arNum(ok) + ' من ' + App.arNum(TOTAL) + ' صح'));
    /* النجوم بتتملى بعدد اللي جاوبه صح — ٥ نجوم للدرجة الكاملة */
    var stars = el('div', 'stars result-stars');
    for (var si = 0; si < TOTAL; si++) {
      var sp = el('span', 'rstar' + (si < ok ? ' on' : ''), si < ok ? '\u2605' : '\u2606');
      stars.appendChild(sp);
    }
    box.appendChild(stars);
    var row = el('div');
    row.style.display = 'flex'; row.style.gap = '10px'; row.style.justifyContent = 'center'; row.style.flexWrap = 'wrap';
    var again = el('button', 'btn teal', '🔁 العب تاني');
    again.type = 'button';
    again.onclick = function () { Sound.sfx.tap(); if (onDone) onDone('again'); };
    var back = el('button', 'btn ghost', '🎮 كل الألعاب');
    back.type = 'button';
    back.onclick = function () { Sound.sfx.tap(); if (onDone) onDone('back'); };
    row.appendChild(again); row.appendChild(back);
    box.appendChild(row);
    host.appendChild(box);
    if (window.App) {
      App.addStars(ok);
      App.state.plays = (App.state.plays || 0) + 1;
      /* اللعبة اللي اتلعبت بتفضل مفتوحة للطفل ده مهما حصل */
      App.state.games = App.state.games || {};
      App.state.games[key] = (App.state.games[key] || 0) + 1;
      App.save();
    }
    if (win) { Sound.sfx.win(); if (window.App) App.confetti(28); } else { Sound.sfx.pop(); }
  }

  function mark(btn, ok) {
    btn.classList.add(ok ? 'correct' : 'wrong');
    if (ok) { Sound.sfx.good(); if (window.Praise) Praise.show(); } else { Sound.sfx.bad(); }
  }

  /* ---------- 1) اسمع واختار ---------- */
  function gameFind(host, onDone) {
    var st = { i: 0, ok: 0 };
    /* الحروف اللي دروسه غطّتها بس — والباقي بيكبر مع الدروس */
    var covered = (window.Unlock && Unlock.letterPool) ? Unlock.letterPool().all.map(function (x) { return x.ch; }) : null;
    var pool = (covered && covered.length ? covered : AR_ALPHABET).map(function (ch) { return { ch: ch }; });
    function round() {
      host.innerHTML = '';
      if (st.i >= TOTAL) return result(host, 'find', st.ok, onDone);
      head(host, 'find', st.i + 1, st.ok);
      var LG = window.__lessonGame;
      var useLG = (LG && LG.kind === 'find' && st.i === 0 && LG.data && LG.data.answer);
      /* درس أرقام (إنجليزي): بنك أرقام لكل الجولات، مش جولة واحدة */
      var LGnum = (LG && LG.kind === 'find' && LG.data && LG.data.numPool && LG.data.numPool.length) ? LG.data.numPool : null;
      var target = useLG ? { ch: LG.data.answer } : (LGnum ? { ch: LGnum[randInt(0, LGnum.length - 1)] } : pool[randInt(0, pool.length - 1)]);
      /* الصوت بيتحمّل قبل ما الاختيارات تظهر — عشان يبدأ مع ظهورها مش بعده */
      var lk = (window.Voice && Voice.letterKey) ? Voice.letterKey(target.ch) : null;
      var built = false;
      function build() {
      if (built) return; built = true;
      var n = optCount();
      var others, opts;
      if (useLG) {
        others = (LG.data.choices || []).filter(function (c) { return c !== target.ch; }).slice(0, Math.max(1, n - 1)).map(function (c) { return { ch: c }; });
        opts = shuffle(others.concat([target]));
      } else if (LGnum) {
        others = pickN(LGnum.filter(function (c) { return c !== target.ch; }).map(function (c) { return { ch: c }; }), Math.min(3, LGnum.length - 1));
        opts = shuffle(others.concat([target]));
      } else {
        others = pickN(pool.filter(function (x) { return x.ch !== target.ch; }), n - 1);
        opts = shuffle(others.concat([target]));
      }
      var p = el('div', 'prompt');
      var isNum = !!LGnum || /^\d+$/.test(String((LG && LG.data && LG.data.answer) || ''));
      p.appendChild(el('div', 'q', isNum ? 'اسمع الرقم واضغط عليه' : 'اسمع الحرف واضغط عليه'));
      var W = (window.LETTER_WORDS || {})[target.ch];
      if (W) {
        var pic = el('div', 'prompt-pic');
        if (W.svg) { pic.innerHTML = W.svg; } else { pic.textContent = W.e || ''; }
        p.appendChild(pic);
      }
      var spk = el('button', 'btn sun', '🔊 اسمع تاني');
      spk.type = 'button';
      spk.onclick = function () {
        if (useLG && LG.data.say_key && window.Voice) { Voice.play(LG.data.say_key); return; }
        if (LGnum && window.Voice && Voice.play) { try { Voice.play('num-' + target.ch); return; } catch (e) {} }
        if (window.Voice && Voice.letterKey(target.ch)) { Voice.play(Voice.letterKey(target.ch)); }
      };
      if (useLG && LG.data.say_key && window.Voice) { setTimeout(function () { Voice.play(LG.data.say_key); }, 260); }
      p.appendChild(spk);
      host.appendChild(p);
      var grid = el('div', 'opts ' + (opts.length === 2 ? 'two' : opts.length === 3 ? 'three' : 'four'));
      opts.forEach(function (L) {
        var b = el('button', 'opt', L.ch);
        b.type = 'button';
        b.onclick = function () {
          if (b.disabled) return;
          var ok = L.ch === target.ch;
          mark(b, ok);
          if (ok) { st.ok++; Sound.sfx.good(); if (window.Voice) Voice.play(Voice.letterKey(target.ch)); }
          else { Sound.sfx.softWrong(); }
          Array.prototype.forEach.call(grid.children, function (c) { c.disabled = true; });
          st.i++;
          setTimeout(round, ok ? 900 : 1500);
        };
        grid.appendChild(b);
      });
      host.appendChild(grid);
      /* نفس لحظة ظهور الاختيارات: بعد الـpaint بمجرد ما المتصفح يرسمها */
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        if (window.Voice && Voice.letterKey(target.ch)) Voice.play(Voice.letterKey(target.ch));
      }); });
      }
      if (lk && window.Voice && Voice.warm) { Voice.warm(lk).then(build); setTimeout(build, 1200); }
      else build();
    }
    round();
  }

  /* ---------- 2) أول حرف ---------- */
  function gameFirst(host, onDone) {
    var st = { i: 0, ok: 0 };
    function round() {
      host.innerHTML = '';
      if (st.i >= TOTAL) return result(host, 'first', st.ok, onDone);
      head(host, 'first', st.i + 1, st.ok);
      var LP = (window.Unlock && Unlock.letterPool) ? Unlock.letterPool() : { correct: AR_LETTERS, all: AR_LETTERS };
      var L = LP.correct[randInt(0, LP.correct.length - 1)];
      var W = L.words[randInt(0, L.words.length - 1)];
      var n = optCount();
      var others = pickN(LP.all.filter(function (x) { return x.ch !== L.ch; }), n - 1);
      var opts = shuffle(others.concat([L]));
      var p = el('div', 'prompt');
      p.appendChild(el('div', 'big-emoji', W.e));
      p.appendChild(el('div', 'q', 'إيه أول حرف في «' + W.w + '»؟'));
      var spk = el('button', 'btn sun sm', '🔊 اسمع الكلمة');
      spk.type = 'button';
      if (window.Voice) Voice.bind(spk, Voice.wordKey(W.w));
      else spk.style.display = 'none';
      p.appendChild(spk);
      host.appendChild(p);
      var grid = el('div', 'opts ' + (opts.length === 2 ? 'two' : opts.length === 3 ? 'three' : 'four'));
      opts.forEach(function (X) {
        var b = el('button', 'opt', X.ch);
        b.type = 'button';
        b.onclick = function () {
          if (b.disabled) return;
          var ok = X.ch === L.ch;
          mark(b, ok);
          if (ok) { st.ok++; Sound.say([{ t: praise('ar'), lang: 'ar' }, { t: W.w, lang: 'ar' }]); }
          else { Sound.say([{ t: W.w, lang: 'ar' }, { t: 'أَوِّل حَرْف ' + L.sound, lang: 'ar' }]); }
          Array.prototype.forEach.call(grid.children, function (c) { c.disabled = true; });
          st.i++;
          setTimeout(round, ok ? 900 : 1600);
        };
        grid.appendChild(b);
      });
      host.appendChild(grid);

    }
    round();
  }

  /* ---------- 3) عدّ واختار ---------- */
  var COUNT_EMOJI = ['🍎', '🐟', '⭐', '🌸', '🚗', '🐤', '🍌', '🎈', '🦋', '🍓'];
  function gameCount(host, onDone) {
    var st = { i: 0, ok: 0 };
    function round() {
      host.innerHTML = '';
      if (st.i >= TOTAL) return result(host, 'count', st.ok, onDone);
      head(host, 'count', st.i + 1, st.ok);
      var n = randInt(1, (window.App && App.settings().level) === 1 ? 5 : 9);
      var em = COUNT_EMOJI[randInt(0, COUNT_EMOJI.length - 1)];
      var p = el('div', 'prompt');
      p.appendChild(el('div', 'q', 'عُدّ واضغط الرقم الصح'));
      var direction = el('button', 'btn sun sm', '🔊 اسمع السؤال');
      direction.type = 'button';
      if (window.Voice) Voice.bind(direction, 'game-count');
      else direction.style.display = 'none';
      p.appendChild(direction);
      var box = el('div');
      box.style.fontSize = '30px'; box.style.lineHeight = '1.5'; box.style.letterSpacing = '4px';
      box.style.direction = 'rtl'; box.style.wordBreak = 'break-all';
      box.textContent = new Array(n + 1).join(em);
      p.appendChild(box);
      host.appendChild(p);
      var count = optCount();
      var cands = [n];
      while (cands.length < count) { var v = randInt(1, 10); if (cands.indexOf(v) < 0) cands.push(v); }
      var opts = shuffle(cands);
      var grid = el('div', 'opts ' + (count === 2 ? 'two' : count === 3 ? 'three' : 'four'));
      opts.forEach(function (v) {
        var b = el('button', 'opt', App.arNum(v));
        b.type = 'button';
        b.onclick = function () {
          if (b.disabled) return;
          var ok = v === n;
          mark(b, ok);
          if (ok) { st.ok++; Say([n]); }
          else { Say(['g-aldad', n]); }
          Array.prototype.forEach.call(grid.children, function (c) { c.disabled = true; });
          st.i++;
          setTimeout(round, ok ? 900 : 1500);
        };
        grid.appendChild(b);
      });
      host.appendChild(grid);
    }
    round();
  }

  /* ---------- 4) اجمع ---------- */
  function gameAdd(host, onDone) {
    var st = { i: 0, ok: 0 };
    function round() {
      host.innerHTML = '';
      if (st.i >= TOTAL) return result(host, 'add', st.ok, onDone);
      head(host, 'add', st.i + 1, st.ok);
      var max = (window.App && App.settings().level) === 1 ? 3 : 5;
      var a = randInt(1, max), b = randInt(1, max);
      var sum = a + b;
      var em = COUNT_EMOJI[randInt(0, COUNT_EMOJI.length - 1)];
      var p = el('div', 'prompt');
      p.appendChild(el('div', 'q', 'كام واحد مع بعض؟'));
      var direction = el('button', 'btn sun sm', '🔊 اسمع السؤال');
      direction.type = 'button';
      if (window.Voice) Voice.bind(direction, 'game-add');
      else direction.style.display = 'none';
      p.appendChild(direction);
      var eq = el('div');
      eq.style.fontSize = '28px'; eq.style.display = 'flex'; eq.style.alignItems = 'center';
      eq.style.justifyContent = 'center'; eq.style.gap = '10px'; eq.style.flexWrap = 'wrap';
      eq.style.direction = 'rtl';
      eq.innerHTML = '<span style="letter-spacing:2px">' + new Array(a + 1).join(em) + '</span>' +
        '<b style="font-size:30px">+</b>' +
        '<span style="letter-spacing:2px">' + new Array(b + 1).join(em) + '</span>' +
        '<b style="font-size:30px">= ؟</b>';
      p.appendChild(eq);
      host.appendChild(p);
      var count = optCount();
      var cands = [sum];
      while (cands.length < count) { var v = randInt(1, 10); if (cands.indexOf(v) < 0) cands.push(v); }
      var opts = shuffle(cands);
      var grid = el('div', 'opts ' + (count === 2 ? 'two' : count === 3 ? 'three' : 'four'));
      opts.forEach(function (v) {
        var btn = el('button', 'opt', App.arNum(v));
        btn.type = 'button';
        btn.onclick = function () {
          if (btn.disabled) return;
          var ok = v === sum;
          mark(btn, ok);
          if (ok) { st.ok++; Say([sum]); }
          else { Say(['g-egaba', sum]); }
          Array.prototype.forEach.call(grid.children, function (c) { c.disabled = true; });
          st.i++;
          setTimeout(round, ok ? 900 : 1500);
        };
        grid.appendChild(btn);
      });
      host.appendChild(grid);
    }
    round();
  }

  return {
    TOTAL: TOTAL, el: el, result: result, head: head, mark: mark,
    find: gameFind, first: gameFirst, count: gameCount, add: gameAdd
  };
})();
