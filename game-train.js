/* عالم حمزة — «رتّب القطر»: عربيات بأرقام مبعثرة، والطفل بيركّبها على القطر من الصغير للكبير.
   الأرقام من اللي دروسه غطّتها بس (Unlock.numberMax). */
(function () {
  if (!window.App || !window.Game) return;
  var TOTAL = 5;

  function el(t, c, h) { return App.el(t, c, h); }
  function ar(n) { return App.arNum ? App.arNum(n) : String(n); }
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function maxNum() { return (window.Unlock && Unlock.numberMax) ? Unlock.numberMax() : 9; }

  function start(host, onDone) {
    var st = { i: 0, ok: 0 };

    function round() {
      host.innerHTML = '';
      if (st.i >= TOTAL) return Game.result(host, 'train', st.ok, onDone);
      Game.head(host, 'train', st.i + 1, st.ok);

      var max = Math.max(4, maxNum());
      var count = max >= 6 ? 4 : 3;
      var picks = [];
      var guard = 0;
      while (picks.length < count && guard++ < 80) {
        var n = ri(1, max);
        if (picks.indexOf(n) < 0) picks.push(n);
      }
      picks.sort(function (a, b) { return a - b; });   /* الترتيب الصح */
      var want = picks.slice();
      var shown = shuffle(picks);

      var train = el('div', 'train-line');
      var engine = el('div', 'train-engine', '🚂');
      train.appendChild(engine);
      var slots = el('div', 'train-slots');
      train.appendChild(slots);
      host.appendChild(train);
      host.appendChild(el('div', 'train-q', 'ركّب العربيات من الصغير للكبير'));

      var grid = el('div', 'train-wagons');
      shown.forEach(function (n) {
        var w = el('button', 'train-wagon', ar(n));
        w.type = 'button';
        w.dataset.n = n;
        w.onclick = function () {
          if (st.locked || w.disabled) return;
          var expected = want[0];
          if (n === expected) {
            want.shift();
            w.disabled = true;
            w.classList.add('used');
            var slot = el('div', 'train-wagon on-train', ar(n));
            slots.appendChild(slot);
            if (window.Sound) Sound.sfx.tap && Sound.sfx.tap();
            if (!want.length) {
              /* خلص الترتيب صح */
              st.locked = true;
              st.ok++;
              engine.classList.add('go');
              if (window.Sound) Sound.sfx.good && Sound.sfx.good();
              if (window.Praise && st.i + 1 < TOTAL) { try { Praise.show(); } catch (e) {} }
              setTimeout(function () { st.locked = false; st.i++; round(); }, 1750);
            }
          } else {
            /* غلط: نوريه الترتيب الصح */
            st.locked = true;
            w.classList.add('wrong');
            want.forEach(function (x) {
              Array.prototype.forEach.call(grid.children, function (c) {
                if (+c.dataset.n === x) c.classList.add('hint');
              });
            });
            if (window.Sound) Sound.sfx.bad && Sound.sfx.bad();
            setTimeout(function () { st.locked = false; st.i++; round(); }, 2200);
          }
        };
        grid.appendChild(w);
      });
      host.appendChild(grid);
    }
    round();
  }

  window.startTrainGame = start;
})();
