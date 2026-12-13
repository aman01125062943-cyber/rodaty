/* عالم حمزة — امتحان بين طفلين على نفس الجهاز، دور ورا دور، بنتيجة لايف.
   الأسئلة من الحروف والأرقام اللي دروس الأطفال غطّتها بس (Unlock). */
(function () {
  if (!window.App || !App.Screens) return;

  var TOTAL_EACH = 5;                       /* ٥ أسئلة لكل طفل */
  var ST = { phase: 'setup', a: null, b: null, turn: 'a', i: 0,
             scores: { a: { ok: 0, bad: 0 }, b: { ok: 0, bad: 0 } } };

  function el(t, c, h) { return App.el(t, c, h); }
  function ar(n) { return App.arNum ? App.arNum(n) : String(n); }
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function profiles() { return (App.profiles ? App.profiles() : []); }
  function byId(id) { var l = profiles(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function player(k) { return byId(k === 'a' ? ST.a : ST.b); }

  function reset() {
    var l = profiles();
    ST = { phase: 'setup', a: l[0] ? l[0].id : null, b: l[1] ? l[1].id : null,
           turn: 'a', i: 0, scores: { a: { ok: 0, bad: 0 }, b: { ok: 0, bad: 0 } } };
  }

  /* ---------- الأسئلة ---------- */
  function letterPool() {
    var p = (window.Unlock && Unlock.letterPool) ? Unlock.letterPool() : { correct: AR_LETTERS, all: AR_LETTERS };
    return p.correct.length ? p : { correct: AR_LETTERS, all: AR_LETTERS };
  }
  function numMax() { return (window.Unlock && Unlock.numberMax) ? Unlock.numberMax() : 9; }

  function qLetterFirst() {
    var pool = letterPool();
    var L = pick(pool.correct);
    var W = pick(L.words || []);
    if (!W) return null;
    var others = shuffle(pool.all.filter(function (x) { return x.ch !== L.ch; })).slice(0, 2);
    return { kind: 'letter',
      prompt: 'إيه أول حرف في «' + W.w + '»؟', emoji: W.e,
      options: shuffle([L.ch].concat(others.map(function (x) { return x.ch; }))), answer: L.ch };
  }
  /* صور بس — من غير كلمات، وبنستبعد أي صورة فاضية أو SVG */
  function picOf(W) {
    if (!W || !W.e) return null;
    var e = String(W.e).trim();
    if (!e || e.charAt(0) === '<') return null;
    return e;
  }
  function qLetterWord() {
    var pool = letterPool();
    var L = pick(pool.correct);
    if (!L.words || !L.words.length) return null;
    var right = null, k;
    for (k = 0; k < L.words.length && !right; k++) right = picOf(L.words[k]);
    if (!right) return null;
    var others = [];
    var guard = 0;
    while (others.length < 2 && guard++ < 60) {
      var o = pick(pool.all);
      if (o.ch === L.ch) continue;
      var pic = o.words && o.words.length ? picOf(pick(o.words)) : null;
      if (pic && pic !== right && others.indexOf(pic) < 0) others.push(pic);
    }
    if (others.length < 2) return null;
    return { kind: 'letter',
      prompt: 'إيه الكلمة اللي تبدأ بحرف «' + L.ch + '»؟', emoji: '🔤',
      options: shuffle([right].concat(others)), answer: right };
  }
  function qCount() {
    var max = numMax();
    var n = ri(1, Math.max(1, Math.min(max, 9)));
    var opts = [n];
    while (opts.length < 3) { var d = ri(1, Math.max(3, max)); if (opts.indexOf(d) < 0) opts.push(d); }
    return { kind: 'num', prompt: 'كام ⭐ في الصورة؟', emoji: new Array(n + 1).join('⭐'),
      options: shuffle(opts).map(ar), answer: ar(n) };
  }
  function qAfter() {
    var max = numMax();
    var n = ri(1, Math.max(1, max - 1));
    var ans = n + 1;
    var opts = [ans];
    while (opts.length < 3) { var d = ri(1, Math.max(3, max + 1)); if (opts.indexOf(d) < 0) opts.push(d); }
    return { kind: 'num', prompt: 'إيه الرقم اللي بعد ' + ar(n) + '؟', emoji: '🔢',
      options: shuffle(opts).map(ar), answer: ar(ans) };
  }
  function qBigger() {
    var max = Math.max(3, numMax());
    var x = ri(1, max), y = ri(1, max);
    var guard = 0;
    while (y === x && guard++ < 20) y = ri(1, max);
    if (y === x) return null;
    return { kind: 'num', prompt: 'مين أكبر: ' + ar(x) + ' ولا ' + ar(y) + '؟', emoji: '⚖️',
      options: [ar(x), ar(y)], answer: ar(Math.max(x, y)) };
  }

  function nextQuestion() {
    var kinds = [qLetterFirst, qLetterWord, qCount, qAfter, qBigger];
    for (var i = 0; i < 12; i++) {
      var q = pick(kinds)();
      if (q && q.options && q.options.length >= 2 && q.options.indexOf(q.answer) >= 0) return q;
    }
    return qLetterFirst() || qCount();
  }

  /* ---------- الصوت ---------- */
  function say(line, clipKey) {
    if (clipKey && window.Voice && Voice.has && Voice.has(clipKey)) { Voice.play(clipKey); return; }
    if (window.Speak && Speak.arabic(line)) return;
    if (window.Sound && Sound.sfx && Sound.sfx.tap) Sound.sfx.tap();
  }

  /* ---------- الشاشة ---------- */
  function scoreboard() {
    var bar = el('div', 'quiz-score');
    ['a', 'b'].forEach(function (k) {
      var p = player(k);
      var sc = ST.scores[k];
      var card = el('div', 'qs-card' + (ST.turn === k ? ' on' : '') + (ST.turn === k ? ' ' + (p && p.color || 'coral') : ''));
      card.innerHTML = '<span class="qs-av">' + ((p && p.avatar) || '🙂') + '</span>' +
        '<span class="qs-name">' + ((p && p.name) || '') + '</span>' +
        '<span class="qs-nums"><span class="qs-ok">صح ' + ar(sc.ok) + '</span>' +
        '<span class="qs-bad">غلط ' + ar(sc.bad) + '</span></span>';
      bar.appendChild(card);
    });
    return bar;
  }

  function setupScreen(s) {
    var l = profiles();
    s.appendChild(el('h1', 'page-title', '🎯 امتحان بين طفلين'));
    if (l.length < 2) {
      s.appendChild(el('p', 'sub', 'الامتحان محتاج طفلين مسجّلين. اضغط على شريحة الاسم فوق وضيف الطفل التاني.'));
      var back = el('button', 'btn coral wide', 'رجوع للألعاب');
      back.type = 'button'; back.onclick = function () { App.go('#/games'); };
      s.appendChild(back);
      return s;
    }
    if (!ST.a || !ST.b) reset();

    var row = el('div', 'duel-two');
    ['a', 'b'].forEach(function (slot, idx) {
      var p = byId(slot === 'a' ? ST.a : ST.b);
      var w = el('div', 'duel-pick');
      w.appendChild(el('div', 'dp-av', p ? p.avatar : '🙂'));
      w.appendChild(el('div', 'dp-nm', p ? p.name : 'اختار'));
      var sel = document.createElement('select');
      sel.className = 'dp-sel';
      l.forEach(function (x) {
        var o = document.createElement('option');
        o.value = x.id; o.textContent = x.name + ' ⭐' + ar(x.stars || 0);
        if (p && x.id === p.id) o.selected = true;
        sel.appendChild(o);
      });
      sel.onchange = function () {
        if (slot === 'a') ST.a = sel.value; else ST.b = sel.value;
        App.render();
      };
      w.appendChild(sel);
      row.appendChild(w);
      if (idx === 0) row.appendChild(el('div', 'duel-vs', 'ضد'));
    });
    s.appendChild(row);
    s.appendChild(el('p', 'sub', 'كل طفل بيجاوب ٥ أسئلة بدوره — والنتيجة قدام الاتنين طول الوقت.'));

    var go = el('button', 'btn coral wide', 'يلا نبدأ 🎯');
    go.type = 'button';
    go.onclick = function () {
      if (ST.a === ST.b) { if (App.toast) App.toast('اختار طفلين مختلفين'); return; }
      ST.phase = 'play'; ST.turn = 'a'; ST.i = 0;
      ST.scores = { a: { ok: 0, bad: 0 }, b: { ok: 0, bad: 0 } };
      App.render();
      announce();
    };
    s.appendChild(go);
    return s;
  }

  function announce() {
    var p = player(ST.turn);
    if (!p) return;
    say('دور ' + p.name, 'game-your-turn');
  }

  function playScreen(s) {
    var p = player(ST.turn);
    s.appendChild(el('h1', 'page-title', '🎯 امتحان بين طفلين'));
    s.appendChild(scoreboard());

    var box = el('div', 'quiz-card');
    var who = el('div', 'qc-who' + ' ' + ((p && p.color) || 'coral'));
    who.innerHTML = '<span class="qc-av">' + ((p && p.avatar) || '🙂') + '</span>' +
      '<span class="qc-name">دور ' + ((p && p.name) || '') + '</span>' +
      '<span class="qc-n">سؤال ' + ar((ST.turn === 'a' ? ST.scores.a.ok + ST.scores.a.bad : ST.scores.b.ok + ST.scores.b.bad) + 1) +
      ' من ' + ar(TOTAL_EACH) + '</span>';
    box.appendChild(who);

    var q = ST.q || (ST.q = nextQuestion());
    box.appendChild(el('div', 'qc-emoji', q.emoji));
    box.appendChild(el('div', 'qc-q', q.prompt));

    var grid = el('div', 'qc-opts');
    q.options.forEach(function (v) {
      var b = el('button', 'opt qc-opt', v);
      b.type = 'button';
      b.onclick = function () { answer(v, q, grid); };
      grid.appendChild(b);
    });
    box.appendChild(grid);

    var fb = el('div', 'qc-fb');
    fb.id = 'quiz-fb';
    box.appendChild(fb);
    s.appendChild(box);
    return s;
  }

  function answer(v, q, grid) {
    if (ST.locked) return;
    ST.locked = true;
    var right = String(v) === String(q.answer);
    var p = player(ST.turn);
    if (right) ST.scores[ST.turn].ok++; else ST.scores[ST.turn].bad++;

    Array.prototype.forEach.call(grid.children, function (b) {
      b.disabled = true;
      if (b.textContent === String(q.answer)) b.classList.add('right');
      else if (b.textContent === String(v)) b.classList.add('wrong');
    });
    var fb = document.getElementById('quiz-fb');
    if (fb) {
      fb.className = 'qc-fb show ' + (right ? 'ok' : 'bad');
      fb.textContent = right ? ('✅ صح يا ' + ((p && p.name) || '') + '!') : ('❌ غلط — الصح: ' + q.answer);
    }
    if (window.Sound) {
      if (right) { Sound.sfx.good && Sound.sfx.good(); } else { Sound.sfx.bad && Sound.sfx.bad(); }
    }

    setTimeout(function () {
      ST.locked = false;
      ST.q = null;
      ST.i++;
      var aDone = ST.scores.a.ok + ST.scores.a.bad;
      var bDone = ST.scores.b.ok + ST.scores.b.bad;
      if (aDone >= TOTAL_EACH && bDone >= TOTAL_EACH) { ST.phase = 'result'; App.render(); announceResult(); return; }
      /* الدور بيروح للطفل اللي لسه مكملش */
      if (ST.turn === 'a' && bDone < TOTAL_EACH) ST.turn = 'b';
      else if (ST.turn === 'b' && aDone < TOTAL_EACH) ST.turn = 'a';
      App.render();
      announce();
    }, 1300);
  }

  function announceResult() {
    var A = player('a'), B = player('b');
    if (!A || !B) return;
    var sa = ST.scores.a.ok, sb = ST.scores.b.ok;
    var line;
    if (sa === sb) line = 'تعادل! برافو يا ' + A.name + ' وبرافو يا ' + B.name;
    else if (sa > sb) line = 'مبروك يا ' + A.name + '! وبرافو يا ' + B.name;
    else line = 'مبروك يا ' + B.name + '! وبرافو يا ' + A.name;
    say(line);
  }

  function resultScreen(s) {
    var A = player('a'), B = player('b');
    var sa = ST.scores.a.ok, sb = ST.scores.b.ok;
    var box = el('div', 'duel-result');
    box.appendChild(el('div', 'dr-trophy', sa === sb ? '🤝' : '🏆'));
    box.appendChild(el('div', 'dr-h', sa === sb ? 'تعادل!' : ('مبروك يا ' + (sa > sb ? A.name : B.name) + '!')));
    var rows = el('div', 'dr-rows');
    [['a', A], ['b', B]].forEach(function (pair) {
      var k = pair[0], p = pair[1];
      var sc = ST.scores[k];
      var win = (sa === sb) || (sa > sb ? k === 'a' : k === 'b');
      var r = el('div', 'dr-row' + (win ? ' win' : ''));
      r.innerHTML = '<span class="dr-av">' + ((p && p.avatar) || '🙂') + '</span>' +
        '<span class="dr-name">' + ((p && p.name) || '') + '</span>' +
        '<span class="dr-sc">صح ' + ar(sc.ok) + ' · غلط ' + ar(sc.bad) + '</span>';
      rows.appendChild(r);
    });
    box.appendChild(rows);
    box.appendChild(el('div', 'dr-note', 'برافو للاتنين — كل واحد خد نجومه في حسابه.'));

    var again = el('button', 'btn coral wide', 'امتحان تاني 🎯');
    again.type = 'button';
    again.onclick = function () {
      ST.phase = 'setup'; ST.q = null; ST.locked = false;
      ST.scores = { a: { ok: 0, bad: 0 }, b: { ok: 0, bad: 0 } };
      App.render();
    };
    box.appendChild(again);
    s.appendChild(el('h1', 'page-title', '🎯 نتيجة الامتحان'));
    s.appendChild(box);
    return s;
  }

  App.Screens.quiz = function () {
    var s = el('section', 'screen quiz');
    if (!ST.a || !ST.b) reset();
    if (ST.phase === 'setup') return setupScreen(s);
    if (ST.phase === 'play') return playScreen(s);
    return resultScreen(s);
  };

  window.Quiz = { state: function () { return ST; }, reset: reset };
})();
