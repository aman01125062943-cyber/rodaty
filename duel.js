/* عالم حمزة — مسابقة بين طفلين على نفس الجهاز: كل واحد يلعب دوره بالاسم،
   والنجوم بتروح لصاحبها، وتقدّم الدروس مش بيتغيّر. */
(function () {
  if (!window.App || !App.el) return;

  var GAMES = [
    { k: 'find',  n: 'اسمع واختار', e: '👂' },
    { k: 'count', n: 'عُدّ واختار',  e: '🧮' },
    { k: 'first', n: 'أول حرف',      e: '🔤' },
    { k: 'order', n: 'رتّب الحروف',  e: '📶' }
  ];
  var ST = { phase: 'setup', a: null, b: null, game: 'find', turn: 'a', scores: { a: 0, b: 0 }, ready: false };

  function ar(n) { return (App.arNum ? App.arNum(n) : String(n)); }
  function profiles() { return (App.profiles ? App.profiles() : []); }
  function byId(id) { var l = profiles(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function player(k) { return byId(k === 'a' ? ST.a : ST.b); }
  function reset() {
    var l = profiles();
    ST = { phase: 'setup', a: l[0] ? l[0].id : null, b: l[1] ? l[1].id : null,
           game: 'find', turn: 'a', scores: { a: 0, b: 0 }, ready: false };
  }

  function el(t, c, h) { return App.el(t, c, h); }

  /* ---------- الشاشة ---------- */
  App.Screens.duel = function () {
    var s = el('section', 'screen duel');
    var l = profiles();
    s.appendChild(el('h1', 'page-title', '⚔️ مسابقة بين طفلين'));
    if (l.length < 2) {
      s.appendChild(el('p', 'sub', 'المسابقة محتاجة طفلين مسجّلين. اضغط على شريحة الاسم فوق وضيف الطفل التاني.'));
      var back = el('button', 'btn coral wide', 'رجوع للألعاب');
      back.type = 'button'; back.onclick = function () { App.go('#/games'); };
      s.appendChild(back);
      return s;
    }
    if (!ST.a || !ST.b) reset();

    if (ST.phase === 'setup') return setupScreen(s, l);
    if (ST.phase === 'turn') return turnScreen(s);
    return resultScreen(s);
  };

  function setupScreen(s, l) {
    var A = byId(ST.a), B = byId(ST.b);
    var row = el('div', 'duel-two');
    row.appendChild(pickCard('a', A, l));
    row.appendChild(el('div', 'duel-vs', 'ضد'));
    row.appendChild(pickCard('b', B, l));
    s.appendChild(row);

    s.appendChild(el('h2', 'section-title', 'اختار اللعبة'));
    var grid = el('div', 'duel-games');
    GAMES.forEach(function (g) {
      var b = el('button', 'duel-game' + (ST.game === g.k ? ' on' : ''),
        '<span class="dg-e">' + g.e + '</span><span class="dg-n">' + g.n + '</span>');
      b.type = 'button';
      b.onclick = function () { ST.game = g.k; App.render(); };
      grid.appendChild(b);
    });
    s.appendChild(grid);

    var go = el('button', 'btn coral wide', 'يلا نبدأ 🎈');
    go.type = 'button';
    go.onclick = function () {
      if (ST.a === ST.b) { if (App.toast) App.toast('اختار طفلين مختلفين'); return; }
      ST.phase = 'turn'; ST.turn = 'a'; ST.scores = { a: 0, b: 0 };
      App.render();
      announceTurn();
    };
    s.appendChild(go);
    return s;
  }

  function pickCard(slot, p, l) {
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
    return w;
  }

  function turnScreen(s) {
    var p = player(ST.turn);
    var box = el('div', 'duel-turn');
    box.appendChild(el('div', 'dt-av', p ? p.avatar : '🙂'));
    box.appendChild(el('div', 'dt-h', 'دور ' + (p ? p.name : '')));
    box.appendChild(el('div', 'dt-sub', 'الجهاز يروح لـ' + (p ? p.name : '') + ' — واللي بعده ' + (player(ST.turn === 'a' ? 'b' : 'a') || {}).name));
    var b = el('button', 'btn teal wide', 'ابدأ يا ' + (p ? p.name : '') + ' ▶️');
    b.type = 'button';
    b.onclick = function () { startRound(); };
    box.appendChild(b);
    s.appendChild(box);
    var host = el('div', 'duel-play');
    host.id = 'duel-play';
    s.appendChild(host);
    return s;
  }

  function announceTurn() {
    var p = player(ST.turn);
    if (!p) return;
    var line = 'دور ' + p.name;
    if (window.Speak && Speak.arabic(line)) return;
  }

  function startRound() {
    var p = player(ST.turn);
    if (!p) return;
    App.switchProfile(p.id);                 /* النجوم بتتحسب لصاحب الدور */
    ST.ready = true;
    App.render();
    var host = document.getElementById('duel-play');
    if (!host || !window.startGame) return;
    var got = 0;
    var orig = App.addStars;
    App.addStars = function (n) { got += (+n || 0); return orig.apply(App, arguments); };
    var finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      App.addStars = orig;
      ST.scores[ST.turn] = got;
      if (ST.turn === 'a') {
        ST.turn = 'b';
        ST.phase = 'turn';
        App.render();
        announceTurn();
      } else {
        ST.phase = 'result';
        App.render();
        announceResult();
      }
    }
    window.startGame(ST.game, host, finish);
    /* اللعبة بتعرض شاشة نتيجة في الآخر — أول ما تظهر بنسلّم الدور */
    try {
      var obs = new MutationObserver(function () {
        if (host.querySelector('.result')) { obs.disconnect(); finish(); }
      });
      obs.observe(host, { childList: true, subtree: true });
    } catch (e) {}
  }

  function announceResult() {
    var A = player('a'), B = player('b');
    if (!A || !B) return;
    var sa = ST.scores.a, sb = ST.scores.b;
    var line;
    if (sa === sb) line = 'تعادل! برافو يا ' + A.name + ' وبرافو يا ' + B.name;
    else if (sa > sb) line = 'مبروك يا ' + A.name + '! وبرافو يا ' + B.name;
    else line = 'مبروك يا ' + B.name + '! وبرافو يا ' + A.name;
    if (window.Speak && Speak.arabic(line)) return;
  }

  function resultScreen(s) {
    var A = player('a'), B = player('b');
    var sa = ST.scores.a, sb = ST.scores.b;
    var box = el('div', 'duel-result');
    box.appendChild(el('div', 'dr-trophy', sa === sb ? '🤝' : '🏆'));
    box.appendChild(el('div', 'dr-h', sa === sb ? 'تعادل!' : ('مبروك يا ' + (sa > sb ? A.name : B.name) + '!')));
    var rows = el('div', 'dr-rows');
    [['a', A, sa], ['b', B, sb]].forEach(function (r) {
      var row = el('div', 'dr-row' + ((sa === sb || (sa > sb ? r[0] === 'a' : r[0] === 'b')) ? ' win' : ''));
      row.appendChild(el('span', 'dr-av', r[1].avatar || '🙂'));
      row.appendChild(el('span', 'dr-nm', r[1].name));
      row.appendChild(el('span', 'dr-sc', ar(r[2]) + ' ⭐'));
      rows.appendChild(row);
    });
    box.appendChild(rows);
    box.appendChild(el('div', 'dr-note', 'برافو للاتنين — كل واحد خد نجومه في حسابه.'));
    var again = el('button', 'btn coral wide', 'مسابقة تانية 🔁');
    again.type = 'button';
    again.onclick = function () { ST.phase = 'setup'; ST.scores = { a: 0, b: 0 }; App.render(); };
    box.appendChild(again);
    var games = el('button', 'btn ghost wide', 'رجوع للألعاب');
    games.type = 'button';
    games.onclick = function () { App.go('#/games'); };
    box.appendChild(games);
    s.appendChild(box);
    return s;
  }

  window.Duel = { reset: reset, state: function () { return ST; } };
})();
