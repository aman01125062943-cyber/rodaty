/* عالم حمزة — «اضرب الكورة»: كورة بتنط وبتحمل حرف، والطفل بيضرب المكعّب اللي شكله زي الحرف.
   الحروف من الدروس اللي الطفل غطّاها بس (Unlock.letterPool). */
(function () {
  if (!window.App || !window.Game) return;
  var TOTAL = 5;

  function el(t, c, h) { return App.el(t, c, h); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function optCount() { return (App.settings && App.settings().level === 1) ? 2 : 3; }

  function pool() {
    var p = (window.Unlock && Unlock.letterPool) ? Unlock.letterPool() : { correct: AR_LETTERS, all: AR_LETTERS };
    return (p.correct && p.correct.length) ? p : { correct: AR_LETTERS, all: AR_LETTERS };
  }

  function start(host, onDone) {
    var st = { i: 0, ok: 0 };

    function round() {
      host.innerHTML = '';
      if (st.i >= TOTAL) return Game.result(host, 'ball', st.ok, onDone);
      Game.head(host, 'ball', st.i + 1, st.ok);

      var P = pool();
      var L = pick(P.correct);
      var others = (window.Unlock && Unlock.pickDistractors)
        ? Unlock.pickDistractors(L.ch, P.all, optCount() - 1)
        : shuffle(P.all.filter(function (x) { return x.ch !== L.ch; })).slice(0, optCount() - 1);

      var stage = el('div', 'ball-stage');
      var ball = el('button', 'ball');
      ball.type = 'button';
      ball.innerHTML = '<span class="ball-face">⚽</span><span class="ball-letter">' + L.ch + '</span>';
      stage.appendChild(ball);
      host.appendChild(stage);
      host.appendChild(el('div', 'ball-q', 'اضرب المكعّب اللي عليه نفس الحرف'));

      /* الصوت: كليب الحرف لو موجود، وإلا صوت الجهاز */
      function sayLetter() {
        var key = (window.Voice && Voice.letterKey) ? Voice.letterKey(L.ch) : null;
        if (key && window.Voice && Voice.has && Voice.has(key)) { Voice.play(key); return; }
        if (window.Say && typeof Say.arabic === 'function' && Say.arabic('حرف ' + L.ch)) return;
      }
      ball.onclick = function () {
        ball.classList.add('bounce');
        setTimeout(function () { ball.classList.remove('bounce'); }, 520);
        sayLetter();
      };
      setTimeout(sayLetter, 250);

      var grid = el('div', 'ball-cubes');
      shuffle([L].concat(others)).forEach(function (x) {
        var cube = el('button', 'ball-cube', x.ch);
        cube.type = 'button';
        cube.onclick = function () {
          if (st.locked) return;
          st.locked = true;
          Array.prototype.forEach.call(grid.children, function (c) { c.disabled = true; });
          if (x.ch === L.ch) {
            st.ok++;
            cube.classList.add('right');
            ball.classList.add('hit');
            if (window.Sound) Sound.sfx.good && Sound.sfx.good();
            if (window.Praise && st.i + 1 < TOTAL) { try { Praise.show(); } catch (e) {} }
          } else {
            cube.classList.add('wrong');
            Array.prototype.forEach.call(grid.children, function (c) {
              if (c.textContent === L.ch) c.classList.add('right');
            });
            if (window.Sound) Sound.sfx.bad && Sound.sfx.bad();
          }
          setTimeout(function () {
            st.locked = false;
            st.i++;
            round();
          }, 1700);
        };
        grid.appendChild(cube);
      });
      host.appendChild(grid);
    }
    round();
  }

  window.startBallGame = start;
})();
