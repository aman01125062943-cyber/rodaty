/* عالم حمزة — «اقطف بسرعة»: حرف مطلوب فوق، والطفل يقطفه من بين الفواكه قبل ما الوقت يخلص.
   الحروف من اللي دروسه غطّتها بس (Unlock.letterPool). */
(function () {
  if (!window.App || !window.Game) return;
  var TOTAL = 5;
  var SECONDS = 6;

  function el(t, c, h) { return App.el(t, c, h); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pool() {
    var p = (window.Unlock && Unlock.letterPool) ? Unlock.letterPool() : { correct: AR_LETTERS, all: AR_LETTERS };
    return (p.correct && p.correct.length) ? p : { correct: AR_LETTERS, all: AR_LETTERS };
  }

  function start(host, onDone) {
    var st = { i: 0, ok: 0, timer: null, left: SECONDS };

    function stopTimer() { if (st.timer) { clearInterval(st.timer); st.timer = null; } }

    function finishRound(right) {
      stopTimer();
      if (right) {
        st.ok++;
        if (window.Sound) Sound.sfx.good && Sound.sfx.good();
        if (window.Praise && st.i + 1 < TOTAL) { try { Praise.show(); } catch (e) {} }
      } else if (window.Sound) { Sound.sfx.bad && Sound.sfx.bad(); }
      setTimeout(function () { st.i++; round(); }, 1750);
    }

    function round() {
      stopTimer();
      host.innerHTML = '';
      if (st.i >= TOTAL) return Game.result(host, 'catch', st.ok, onDone);
      Game.head(host, 'catch', st.i + 1, st.ok);

      var P = pool();
      var target = pick(P.correct);
      var others = (window.Unlock && Unlock.pickDistractors)
        ? Unlock.pickDistractors(target.ch, P.all, 3)
        : shuffle(P.all.filter(function (x) { return x.ch !== target.ch; })).slice(0, 3);

      var ask = el('div', 'catch-ask');
      ask.innerHTML = '<span class="ca-e">🧺</span><span class="ca-t">اقطف الحرف</span>' +
        '<span class="ca-chip">' + target.ch + '</span>';
      host.appendChild(ask);

      var bar = el('div', 'catch-bar');
      var fill = el('i');
      bar.appendChild(fill);
      host.appendChild(bar);

      var row = el('div', 'catch-row');
      var done = false;
      shuffle([target].concat(others)).forEach(function (x) {
        var b = el('button', 'catch-fruit', '<span class="cf-e">🍎</span><span class="cf-l">' + x.ch + '</span>');
        b.type = 'button';
        b.onclick = function () {
          if (done) return;
          done = true;
          var right = x.ch === target.ch;
          b.classList.add(right ? 'right' : 'wrong');
          if (!right) {
            Array.prototype.forEach.call(row.children, function (c) {
              if (c.querySelector('.cf-l').textContent === target.ch) c.classList.add('right');
            });
          }
          finishRound(right);
        };
        row.appendChild(b);
      });
      host.appendChild(row);

      st.left = SECONDS;
      fill.style.width = '100%';
      st.timer = setInterval(function () {
        st.left -= 0.1;
        fill.style.width = Math.max(0, (st.left / SECONDS) * 100) + '%';
        if (st.left <= 0 && !done) {
          done = true;
          Array.prototype.forEach.call(row.children, function (c) {
            if (c.querySelector('.cf-l').textContent === target.ch) c.classList.add('right');
          });
          finishRound(false);
        }
      }, 100);
    }
    round();
  }

  window.startCatchGame = start;
})();
