/* «عشرات وآحاد» — نسخة محرّكة: عصاين بتنزل واحدة واحدة، حبات بتظهر، ماسكوت بيتفاعل */

function startTensGame(host, onDone) {
  var TOTAL = 5;
  var st = { round: 0, ok: 0, stars: 0 };
  var root = document.createElement('div');
  root.className = 'play game-tens';
  host.appendChild(root);

  var progress = document.createElement('div');
  progress.className = 'game-progress';
  progress.innerHTML = '<span class="lbl">١ من ٥</span><div class="bar"><i></i></div><span class="lbl stars">⭐ ٠</span>';
  root.appendChild(progress);

  var band = document.createElement('div');
  band.className = 'mascot-band';
  root.appendChild(band);

  var stage = document.createElement('div');
  stage.className = 'stage';
  root.appendChild(stage);

  function num(v) { return App.arNum(v); }
  function setProgress() {
    progress.querySelector('.bar i').style.width = Math.round((st.round / TOTAL) * 100) + '%';
    progress.querySelector('.lbl').textContent = App.arNum(Math.min(st.round + 1, TOTAL)) + ' من ' + App.arNum(TOTAL);
    progress.querySelector('.stars').textContent = '⭐ ' + App.arNum(st.stars);
  }

  function round() {
    stage.innerHTML = '';
    setProgress();
    if (st.round >= TOTAL) return celebrate();

    var lvl = App.settings().level || 2;
    var max = lvl === 1 ? 29 : (lvl === 2 ? 59 : 99);
    var n = randInt(11, max);
    var tens = Math.floor(n / 10), units = n % 10;

    var head = document.createElement('div');
    head.className = 'tens-head';
    head.innerHTML = '<div class="tens-q">فكّك العدد</div><div class="tens-num pop-in">' + num(n) + '</div>';
    stage.appendChild(head);

    /* الورشة: عمود عشرات + عمود آحاد */
    var board = document.createElement('div');
    board.className = 'tens-board';
    board.innerHTML =
      '<div class="tens-col" data-col="tens"><div class="tens-col-title">عَشَرَات</div><div class="tens-col-body rods"></div><div class="tens-count">٠</div></div>' +
      '<div class="tens-col" data-col="units"><div class="tens-col-title">آحَاد</div><div class="tens-col-body dots"></div><div class="tens-count">٠</div></div>';
    stage.appendChild(board);
    var rodsBox = board.querySelector('.rods');
    var dotsBox = board.querySelector('.dots');
    // شبكة خفيفة تورّي الطفل مكان الحبات
    for (var gi = 0; gi < 9; gi++) {
      var gh = document.createElement('div');
      gh.className = 'unit-ghost';
      dotsBox.appendChild(gh);
    }
    for (var ri = 0; ri < 5; ri++) {
      var gr = document.createElement('div');
      gr.className = 'rod-ghost';
      rodsBox.appendChild(gr);
    }
    var tensCount = board.querySelector('[data-col="tens"] .tens-count');
    var unitsCount = board.querySelector('[data-col="units"] .tens-count');

    var gotTens = false, gotUnits = false, finished = false;

    Mascot.react('think', 'العدد ' + arWords(n) + '… كام عشرة وكام واحد؟');
    Say(['g-aldad', n]);

    /* أزرار الأرقام */
    var count = optCount();
    var cands = [tens, units];
    while (cands.length < count) {
      var v = randInt(0, 9);
      if (cands.indexOf(v) < 0) cands.push(v);
    }
    var grid = document.createElement('div');
    grid.className = 'opts ' + (count === 2 ? 'two' : count === 3 ? 'three' : 'four') + ' stagger';

    shuffle(cands).forEach(function (v) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt opt-num';
      b.textContent = num(v);
      b.onclick = function () {
        if (b.disabled || finished) return;
        if (v === tens && !gotTens) {
          gotTens = true; b.disabled = true; b.classList.add('correct');
          fillRods(tens);
          Sound.say([{ t: arWords(v) + ' عَشَرَات', lang: 'ar' }]);
          Mascot.react('correct', 'عشرات تمام!');
        } else if (v === units && !gotUnits) {
          gotUnits = true; b.disabled = true; b.classList.add('correct');
          fillDots(units);
          Sound.say([{ t: arWords(v) + ' آحَاد', lang: 'ar' }]);
          Mascot.react('correct', 'آحاد تمام!');
        } else if (v === tens || v === units) {
          // الرقم ده اتحسب خلاص
          b.classList.add('soft-shake', 'wrong');
          setTimeout(function () { b.classList.remove('soft-shake', 'wrong'); }, 950);
          return;
        } else {
          b.classList.add('soft-shake', 'wrong');
          Sound.sfx.softWrong();
          Mascot.react('wrong', 'شوف العدد كويس وجرّب تاني');
          setTimeout(function () { b.classList.remove('soft-shake', 'wrong'); }, 950);
          return;
        }
        if (gotTens && gotUnits && !finished) {
          finished = true;
          Array.prototype.forEach.call(grid.children, function (x) { x.disabled = true; });
          st.ok++; st.stars++;
          setProgress();
          flyStars(b, 1);
          setTimeout(function () {
            Sound.sfx.correct();
            Mascot.react('correct', num(n) + ' = ' + arWords(tens) + ' عشرات و' + arWords(units) + ' آحاد');
            Sound.say([{ t: num(n) + ' يُسَاوِي ' + arWords(tens) + ' عَشَرَات وَ' + arWords(units) + ' آحَاد', lang: 'ar' }]);
            App.confetti(14);
          }, 380);
          st.round++;
          setTimeout(round, 2100);
        }
      };
      grid.appendChild(b);
    });
    stage.appendChild(grid);
  }

  function fillRods(n) {
    var box = document.querySelector('.game-tens .rods');
    var cnt = document.querySelector('.game-tens [data-col="tens"] .tens-count');
    var ghosts = box.querySelectorAll('.rod-ghost');
    for (var gi = 0; gi < ghosts.length; gi++) {
      ghosts[gi].style.visibility = gi < n ? 'hidden' : 'visible';
    }
    for (var i = 0; i < n; i++) {
      (function (i) {
        var rod = document.createElement('div');
        rod.className = 'rod';
        rod.style.animationDelay = (i * 110) + 'ms';
        box.appendChild(rod);
        setTimeout(function () {
          Sound.sfx.tick();
          cnt.textContent = App.arNum(i + 1);
          cnt.classList.add('pop-in');
          setTimeout(function () { cnt.classList.remove('pop-in'); }, 300);
        }, i * 110);
      })(i);
    }
    if (n === 0) { cnt.textContent = '٠'; Sound.sfx.tick(); }
  }

  function fillDots(n) {
    var box = document.querySelector('.game-tens .dots');
    var cnt = document.querySelector('.game-tens [data-col="units"] .tens-count');
    var ghosts = box.querySelectorAll('.unit-ghost');
    for (var gi = 0; gi < ghosts.length; gi++) {
      if (gi >= n) { ghosts[gi].style.visibility = 'visible'; } else { ghosts[gi].style.visibility = 'hidden'; }
    }
    for (var i = 0; i < n; i++) {
      (function (i) {
        var d = document.createElement('div');
        d.className = 'unit-dot';
        d.style.animationDelay = (i * 90) + 'ms';
        box.appendChild(d);
        setTimeout(function () {
          Sound.sfx.tick();
          cnt.textContent = App.arNum(i + 1);
          cnt.classList.add('pop-in');
          setTimeout(function () { cnt.classList.remove('pop-in'); }, 300);
        }, i * 90);
      })(i);
    }
    if (n === 0) { cnt.textContent = '٠'; Sound.sfx.tick(); }
  }

  function flyStars(fromEl, n) {
    var r = fromEl.getBoundingClientRect();
    var target = document.getElementById('star-counter').getBoundingClientRect();
    for (var i = 0; i < n; i++) {
      (function (i) {
        var s = document.createElement('div');
        s.className = 'fly-star';
        s.textContent = '⭐';
        s.style.left = (r.left + r.width / 2 - 10) + 'px';
        s.style.top = (r.top + r.height / 2 - 10) + 'px';
        s.style.setProperty('--dx1', (Math.random() * 40 - 20) + 'px');
        s.style.setProperty('--dy1', '-40px');
        s.style.setProperty('--dx2', (target.left + target.width / 2 - r.left - r.width / 2) + 'px');
        s.style.setProperty('--dy2', (target.top + target.height / 2 - r.top - r.height / 2) + 'px');
        s.style.animationDelay = (i * 90) + 'ms';
        document.body.appendChild(s);
        setTimeout(function () { s.remove(); }, 1100);
      })(i);
    }
    setTimeout(function () { Sound.sfx.star(); }, 260);
  }

  function celebrate() {
    stage.innerHTML = '';
    var box = document.createElement('div');
    box.className = 'celebration';
    box.appendChild(Mascot.big(130, 'is-cheer'));
    var h = document.createElement('h2');
    h.textContent = st.ok >= 3 ? 'شاطر! خلصت اللعبة' : 'محاولة حلوة!';
    box.appendChild(h);
    var p = document.createElement('p');
    p.textContent = 'جبت ' + App.arNum(st.ok) + ' من ' + App.arNum(TOTAL) + ' صح';
    box.appendChild(p);
    var stars = document.createElement('div');
    stars.className = 'celeb-stars result-stars';
    var _html = '';
    for (var _si = 0; _si < TOTAL; _si++) {
      _html += '<span class="rstar' + (_si < st.ok ? ' on' : '') + '">' + (_si < st.ok ? '\u2605' : '\u2606') + '</span>';
    }
    stars.innerHTML = _html;
    box.appendChild(stars);
    var row = document.createElement('div');
    row.className = 'celeb-btns';
    var again = document.createElement('button');
    again.type = 'button'; again.className = 'btn teal'; again.textContent = '🔁 العب تاني';
    again.onclick = function () { Sound.sfx.tap(); st = { round: 0, ok: 0, stars: 0 }; round(); };
    var back = document.createElement('button');
    back.type = 'button'; back.className = 'btn ghost'; back.textContent = '🎮 كل الألعاب';
    back.onclick = function () { Sound.sfx.tap(); if (onDone) onDone('back'); };
    row.appendChild(again); row.appendChild(back);
    box.appendChild(row);
    stage.appendChild(box);
    Sound.sfx.win();
    App.confetti(40);
    Mascot.react('win', 'بطل! 🎉');
    if (window.App) { App.addStars(st.ok); App.state.plays = (App.state.plays || 0) + 1; App.save(); }
  }

  round();
}
