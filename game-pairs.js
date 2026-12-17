/* عالم حمزة — «لاقي الزوج»: اقلب كرتين — حرف وصورة الكلمة اللي بتبدأ بيه.
   الحروف والصور من الدروس اللي الطفل غطّاها بس (Unlock.letterPool). */
(function () {
  if (!window.App || !window.Game) return;
  var TOTAL = 5;

  function el(t, c, h) { return App.el(t, c, h); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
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
      if (st.i >= TOTAL) return Game.result(host, 'pairs', st.ok, onDone);
      Game.head(host, 'pairs', st.i + 1, st.ok);

      var P = pool();
      /* حرفين، كل واحد معاه صورة كلمة بتبدأ بيه */
      function candsFrom(list) {
        return shuffle(list).filter(function (L) {
          return (L.words || []).some(function (w) { return picOf(w); });
        }).slice(0, 2);
      }
      var cands = candsFrom(P.correct);
      /* لسه مافيش دروس مفتوحة كفاية؟ نوسّع لكل الحروف بدل ما نطلّع شاشة النتيجة فورًا */
      if (cands.length < 2 && P.all && P.all !== P.correct) cands = candsFrom(P.all);
      if (cands.length < 2) return Game.result(host, 'pairs', st.ok, onDone);

      var cards = [];
      cands.forEach(function (L) {
        var w = (L.words || []).filter(function (x) { return picOf(x); })[0];
        cards.push({ kind: 'letter', key: L.ch, face: L.ch });
        cards.push({ kind: 'pic', key: L.ch, face: picOf(w) });
      });
      cards = shuffle(cards);

      host.appendChild(el('div', 'pairs-q', 'اقلب كرتين: الحرف وصورة تبدأ بيه'));

      var grid = el('div', 'pairs-grid');
      var open = [], done = 0, busy = false;

      cards.forEach(function (c) {
        var b = el('button', 'pair-card', '<span class="pc-back">❓</span>');
        b.type = 'button';
        b.dataset.key = c.key;
        b.dataset.kind = c.kind;
        b.onclick = function () {
          if (busy || b.classList.contains('flipped') || b.classList.contains('matched')) return;
          b.classList.add('flipped');
          b.innerHTML = '<span class="pc-face">' + c.face + '</span>';
          open.push({ el: b, card: c });
          if (window.Sound) Sound.sfx.tap && Sound.sfx.tap();
          if (open.length < 2) return;

          busy = true;
          var a = open[0], d = open[1];
          var match = a.card.key === d.card.key && a.card.kind !== d.card.kind;
          setTimeout(function () {
            if (match) {
              a.el.classList.add('matched');
              d.el.classList.add('matched');
              done++;
              if (done === 2) {
                st.ok++;
                if (window.Sound) Sound.sfx.good && Sound.sfx.good();
                if (window.Praise && st.i + 1 < TOTAL) { try { Praise.show(); } catch (e) {} }
                setTimeout(function () { st.i++; round(); }, 1700);
              }
            } else {
              a.el.classList.remove('flipped');
              d.el.classList.remove('flipped');
              a.el.innerHTML = '<span class="pc-back">❓</span>';
              d.el.innerHTML = '<span class="pc-back">❓</span>';
              if (window.Sound) Sound.sfx.bad && Sound.sfx.bad();
            }
            open = [];
            busy = false;
          }, match ? 520 : 850);
        };
        grid.appendChild(b);
      });
      host.appendChild(grid);
    }
    round();
  }

  window.startPairsGame = start;
})();
