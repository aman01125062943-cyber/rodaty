/* عالم حمزة — «صوّب على الصورة»: صورة قدام الطفل، وهو بيصوّب الحرف اللي الكلمة بتبدأ بيه.
   الحروف والكلمات من الدروس اللي الطفل غطّاها بس (Unlock.letterPool). */
(function () {
  if (!window.App || !window.Game) return;
  var TOTAL = 5;

  function el(t, c, h) { return App.el(t, c, h); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function optCount() { return (App.settings && App.settings().level === 1) ? 2 : 3; }
  function picOf(W) {
    if (!W || !W.e) return null;
    var e = String(W.e).trim();
    if (!e || e.charAt(0) === '<') return null;
    return e;
  }
  function pool() {
    var p = (window.Unlock && Unlock.letterPool) ? Unlock.letterPool() : { correct: AR_LETTERS, all: AR_LETTERS };
    return (p.correct && p.correct.length) ? p : { correct: AR_LETTERS, all: AR_LETTERS };
  }

  function start(host, onDone) {
    var st = { i: 0, ok: 0 };

    function round() {
      host.innerHTML = '';
      if (st.i >= TOTAL) return Game.result(host, 'sling', st.ok, onDone);
      Game.head(host, 'sling', st.i + 1, st.ok);

      var P = pool();
      /* كلمة ليها صورة، وحرفها من الحروف المغطّاة */
      var L = null, W = null, guard = 0;
      while ((!L || !W) && guard++ < 60) {
        var cand = pick(P.correct);
        var ws = (cand.words || []).filter(function (w) { return picOf(w); });
        if (ws.length) { L = cand; W = pick(ws); }
      }
      if (!L || !W) return Game.result(host, 'sling', st.ok, onDone);

      var others = shuffle(P.all.filter(function (x) { return x.ch !== L.ch; })).slice(0, optCount() - 1);

      var stage = el('div', 'sling-stage');
      var target = el('div', 'sling-target');
      target.innerHTML = '<span class="st-pic">' + picOf(W) + '</span>';
      stage.appendChild(target);
      host.appendChild(stage);
      host.appendChild(el('div', 'sling-q', 'إيه أول حرف في «' + W.w + '»؟'));

      var launcher = el('div', 'sling-band');
      host.appendChild(launcher);

      var grid = el('div', 'sling-stones');
      shuffle([L].concat(others)).forEach(function (x) {
        var stone = el('button', 'sling-stone', x.ch);
        stone.type = 'button';
        stone.onclick = function () {
          if (st.locked) return;
          st.locked = true;
          Array.prototype.forEach.call(grid.children, function (c) { c.disabled = true; });
          var right = x.ch === L.ch;
          if (right) {
            st.ok++;
            stone.classList.add('right');
            launcher.classList.add('fly');
            target.classList.add('hit');
            if (window.Sound) Sound.sfx.good && Sound.sfx.good();
            if (window.Praise) { try { Praise.show(); } catch (e) {} }
          } else {
            stone.classList.add('wrong');
            Array.prototype.forEach.call(grid.children, function (c) {
              if (c.textContent === L.ch) c.classList.add('right');
            });
            if (window.Sound) Sound.sfx.bad && Sound.sfx.bad();
          }
          setTimeout(function () {
            st.locked = false;
            st.i++;
            round();
          }, right ? 950 : 1350);
        };
        grid.appendChild(stone);
      });
      host.appendChild(grid);
    }
    round();
  }

  window.startSlingGame = start;
})();
