/* «كام ناقص؟» — نسخة محرّكة: وردة بتتفتح، بتلات بتطير، ماسكوت بيتفاعل، نجوم بتتجمع */

function startAddendGame(host, onDone) {
  var TOTAL = 5;
  var st = { round: 0, ok: 0, stars: 0 };
  var root = document.createElement('div');
  root.className = 'play game-addend';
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

  function setProgress() {
    var bar = progress.querySelector('.bar i');
    bar.style.width = Math.round((st.round / TOTAL) * 100) + '%';
    progress.querySelector('.lbl').textContent = App.arNum(Math.min(st.round + 1, TOTAL)) + ' من ' + App.arNum(TOTAL);
    progress.querySelector('.stars').textContent = '⭐ ' + App.arNum(st.stars);
  }

  function num(v) { return App.arNum(v); }

  /* ---- رسم الوردة ---- */
  function buildFlower(sum, parts, hiddenIdx) {
    var wrap = document.createElement('div');
    wrap.className = 'flower-wrap';
    var W = 300, H = 300, cx = W / 2, cy = H / 2;
    var svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.setAttribute('class', 'flower-svg');
    svg.setAttribute('width', '100%');
    var colors = ['#FF4A2E', '#00B39B', '#7A4DFF', '#FF4D8D', '#1FB84C'];
    var k = parts.length;
    for (var i = 0; i < k; i++) {
      var a = (Math.PI * 2 / k) * i - Math.PI / 2;
      var px = cx + Math.cos(a) * 96, py = cy + Math.sin(a) * 96;
      var g = document.createElementNS(SVGNS, 'g');
      g.setAttribute('class', 'petal' + (i === hiddenIdx ? ' petal-hidden' : ''));
      g.style.animationDelay = (0.08 * i + 0.1) + 's';
      g.dataset.idx = i;
      var c = document.createElementNS(SVGNS, 'circle');
      c.setAttribute('cx', px); c.setAttribute('cy', py); c.setAttribute('r', '44');
      c.setAttribute('fill', colors[i % colors.length]);
      g.appendChild(c);
      var t = document.createElementNS(SVGNS, 'text');
      t.setAttribute('x', px); t.setAttribute('y', py + 11);
      t.setAttribute('text-anchor', 'middle');
      t.setAttribute('font-size', '34');
      t.setAttribute('font-weight', '900');
      t.setAttribute('font-family', 'Tajawal, Cairo, sans-serif');
      t.setAttribute('fill', '#fff');
      t.textContent = parts[i] == null ? '؟' : num(parts[i]);
      if (parts[i] == null) t.setAttribute('class', 'petal-q');
      g.appendChild(t);
      svg.appendChild(g);
    }
    var cc = document.createElementNS(SVGNS, 'circle');
    cc.setAttribute('cx', cx); cc.setAttribute('cy', cy); cc.setAttribute('r', '54');
    cc.setAttribute('fill', '#FFF3D6');
    cc.setAttribute('stroke', '#E0A200');
    cc.setAttribute('stroke-width', '4');
    cc.setAttribute('class', 'flower-center');
    svg.appendChild(cc);
    var ct = document.createElementNS(SVGNS, 'text');
    ct.setAttribute('x', cx); ct.setAttribute('y', cy + 14);
    ct.setAttribute('text-anchor', 'middle');
    ct.setAttribute('font-size', '46');
    ct.setAttribute('font-weight', '900');
    ct.setAttribute('font-family', 'Tajawal, Cairo, sans-serif');
    ct.setAttribute('fill', '#B36A00');
    ct.textContent = num(sum);
    svg.appendChild(ct);
    var cl = document.createElementNS(SVGNS, 'text');
    cl.setAttribute('x', cx); cl.setAttribute('y', cy + 34);
    cl.setAttribute('text-anchor', 'middle');
    cl.setAttribute('font-size', '13');
    cl.setAttribute('font-weight', '800');
    cl.setAttribute('font-family', 'Tajawal, Cairo, sans-serif');
    cl.setAttribute('fill', '#B36A00');
    cl.textContent = 'المجموع';
    svg.appendChild(cl);
    wrap.appendChild(svg);
    return wrap;
  }

  /* ---- جولة ---- */
  function round() {
    stage.innerHTML = '';
    setProgress();
    if (st.round >= TOTAL) return celebrate();

    var lvl = App.settings().level || 2;
    var maxSum = lvl === 1 ? 6 : (lvl === 2 ? 10 : 20);
    var useFlower = st.round % 2 === 0;

    if (useFlower) {
      var sum = randInt(4, maxSum);
      var k = 3, parts = [], remain = sum;
      var tries = 0;
      do {
        parts = []; remain = sum;
        for (var i = 0; i < k - 1; i++) {
          var v = randInt(1, Math.max(1, remain - (k - 1 - i)));
          parts.push(v); remain -= v;
        }
        parts.push(remain);
        tries++;
      } while (tries < 40 && new Set(parts).size !== parts.length);

      var hideIdx = randInt(0, parts.length - 1);
      var answer = parts[hideIdx];
      var shown = parts.slice(); shown[hideIdx] = null;

      var q = document.createElement('div');
      q.className = 'game-q';
      q.textContent = 'كام في البتلة الفاضية؟';
      stage.appendChild(q);

      var fw = buildFlower(sum, shown, hideIdx);
      stage.appendChild(fw);
      /* سطر الحساب تحت الوردة — نفس أرقام البتلات */
      var cap = document.createElement('div');
      cap.className = 'flower-eq';
      cap.setAttribute('dir', 'rtl');
      shown.forEach(function (x, idx) {
        if (idx) cap.appendChild(el2('+'));
        cap.appendChild(el2(x == null ? '؟' : num(x), x == null ? 'q' : ''));
      });
      cap.appendChild(el2('='));
      cap.appendChild(el2(num(sum), 'tot'));
      stage.appendChild(cap);
      function el2(txt, cls) {
        var s2 = document.createElement('span');
        if (cls) s2.className = 'fe-' + cls;
        s2.textContent = txt;
        return s2;
      }
      Mascot.react('think', 'المجموع ' + arWords(sum) + '… كام ناقص؟');
      Sound.say([{ t: 'الْمَجْمُوع ' + arWords(sum) + '، كَام فِي الْبَتْلَة الْفَاضْيَة؟', lang: 'ar' }]);
      // صوت تفتح البتلات
      parts.forEach(function (_, idx) {
        setTimeout(function () { Sound.sfx.pop(); }, 120 + idx * 80);
      });

      options(answer, sum, shown.filter(function (x) { return x != null; }), function (btn) {
        // نجاح: البتلة تتلون
        var petals = fw.querySelectorAll('.petal');
        var target = petals[hideIdx];
        var txt = target.querySelector('text');
        txt.textContent = num(answer);
        txt.classList.remove('petal-q');
        var capQ = document.querySelector('.flower-eq .fe-q');
        if (capQ) { capQ.textContent = num(answer); capQ.className = ''; }
        target.classList.add('pop');
        setTimeout(function () {
          Array.prototype.forEach.call(petals, function (p, idx) {
            setTimeout(function () { p.classList.add('gone'); }, idx * 60);
          });
        }, 420);
      });
      return;
    }

    /* صيغة ٣ + ؟ = ٨ */
    var a = randInt(1, Math.max(2, maxSum - 1));
    var ans = randInt(1, Math.max(1, maxSum - a));
    var total = a + ans;

    var q2 = document.createElement('div');
    q2.className = 'game-q';
    q2.textContent = 'كمّل: كام ناقص؟';
    stage.appendChild(q2);

    var eq = document.createElement('div');
    eq.className = 'eq-row';
    eq.innerHTML =
      '<span class="eq-num pop-in">' + num(a) + '</span>' +
      '<span class="eq-op">+</span>' +
      '<span class="eq-slot">؟</span>' +
      '<span class="eq-op">=</span>' +
      '<span class="eq-num eq-total">' + num(total) + '</span>';
    stage.appendChild(eq);
    var slot = eq.querySelector('.eq-slot');
    Mascot.react('think', arWords(a) + ' وكام يساوي ' + arWords(total) + '؟');
    Sound.say([{ t: arWords(a) + ' وَكَام يُسَاوِي ' + arWords(total) + '؟', lang: 'ar' }]);

    options(ans, total, [a, total], function () {
      slot.textContent = num(ans);
      slot.classList.add('filled', 'pop');
    });
    return;
  }

  /* ---- أزرار الإجابة ---- */
  function options(correct, total, forbidden, onCorrectFx) {
    var count = optCount();
    var ban = (forbidden || []).concat([correct, total]);
    var cands = [correct];
    var guard = 0;
    while (cands.length < count && guard++ < 300) {
      var c = randInt(1, Math.max(3, total + 2));
      if (cands.indexOf(c) < 0 && ban.indexOf(c) < 0) cands.push(c);
    }
    var fill = 1;
    while (cands.length < count) { if (ban.indexOf(fill) < 0 && cands.indexOf(fill) < 0) cands.push(fill); fill++; }
    var grid = document.createElement('div');
    grid.className = 'opts ' + (count === 2 ? 'two' : count === 3 ? 'three' : 'four') + ' stagger';
    shuffle(cands).forEach(function (v) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt opt-num';
      b.textContent = num(v);
      b.onclick = function () {
        if (b.disabled) return;
        if (v === correct) {
          b.classList.add('correct');
          Array.prototype.forEach.call(grid.children, function (x) { x.disabled = true; });
          Sound.sfx.correct();
          Mascot.react('correct', praise('ar'));
          Sound.say([{ t: praise('ar'), lang: 'ar' }]);
          if (onCorrectFx) onCorrectFx(b);
          flyStars(b, 1);
          st.ok++; st.stars++;
          setProgress();
          st.round++;
          setTimeout(round, 1150);
        } else {
          b.classList.add('soft-shake', 'wrong');
          Sound.sfx.softWrong();
          Mascot.react('wrong', 'قربت! جرّب تاني');
          Sound.say([{ t: 'قَرَّبْت، جَرِّب تَانِي', lang: 'ar' }]);
          setTimeout(function () { b.classList.remove('soft-shake', 'wrong'); }, 950);
        }
      };
      grid.appendChild(b);
    });
    stage.appendChild(grid);
  }

  /* ---- نجوم تتطاير ناحية العداد ---- */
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

  /* ---- احتفال ---- */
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
    stars.className = 'celeb-stars';
    stars.innerHTML = new Array(Math.max(1, st.ok) + 1).join('<span>⭐</span>');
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
