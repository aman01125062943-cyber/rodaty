/* أقسام الألعاب التعليمية — عالم حمزة
   بنية مستوحاة من تقسيم المنصات التعليمية (وحدات → دروس → ألعاب الدرس)،
   وكل الأصول هنا من عندنا: رسم CSS، إيموجي، وحروف عربية. */
(function () {
  'use strict';

  var K_STARS = 'hamza.games.v1';

  /* ===== المحتوى: وحدات ودروس ===== */
  var UNITS = [
    { id: 'letters', icon: 'letters', emoji: '🔤', name: 'الحروف', sub: '٢٨ حرفًا', color: '#3FA9F5',
      lessons: [
        { id: 'l1', title: 'حروفي الأولى', letters: ['أَ','بَ','تَ','ثَ','جَ','حَ'] },
        { id: 'l2', title: 'حروف الحلق',   letters: ['خَ','عَ','غَ','حَ','هَ'] },
        { id: 'l3', title: 'الحروف المتشابهة', letters: ['بَ','تَ','ثَ','نَ','يَ'] },
        { id: 'l4', title: 'حروف بتنزل تحت السطر', letters: ['دَ','ذَ','رَ','زَ','وَ'] },
        { id: 'l5', title: 'الحروف المفخّمة', letters: ['صَ','ضَ','طَ','ظَ','قَ'] },
        { id: 'l6', title: 'آخر الحروف', letters: ['شَ','فَ','كَ','لَ','سَ','مَ'] }
      ] },
    { id: 'harakat', icon: 'harakat', emoji: '〰️', name: 'الحركات', sub: 'فتحة · كسرة · ضمة', color: '#FF6B4A',
      lessons: [
        { id: 'h1', title: 'الفتحة', letters: ['بَ','تَ','سَ','مَ','نَ'] },
        { id: 'h2', title: 'الكسرة', letters: ['بِ','تِ','سِ','مِ','نِ'] },
        { id: 'h3', title: 'الضمة',  letters: ['بُ','تُ','سُ','مُ','نُ'] }
      ] },
    { id: 'madd', icon: 'madd', emoji: '➰', name: 'المدود', sub: 'مد بالألف والواو', color: '#8B5CF6',
      lessons: [
        { id: 'm1', title: 'مد الألف', letters: ['بَا','تَا','سَا','مَا'] },
        { id: 'm2', title: 'مد الواو', letters: ['بُو','تُو','سُو','مُو'] }
      ] },
    { id: 'sukun', icon: 'sukun', emoji: '⭕', name: 'السكون', sub: 'حرف ساكن', color: '#2FBF9B',
      lessons: [
        { id: 's1', title: 'السكون', letters: ['بْ','تْ','سْ','مْ','نْ'] }
      ] },
    { id: 'tanween', icon: 'tanween', emoji: '✳️', name: 'التنوين', sub: 'تنوين بالفتح والضم', color: '#E0A82E',
      lessons: [
        { id: 't1', title: 'تنوين الفتح', letters: ['بًا','تًا','سًا'] },
        { id: 't2', title: 'تنوين الضم',  letters: ['بٌ','تٌ','سٌ'] }
      ] },
    { id: 'shadda', icon: 'shadda', emoji: '🔥', name: 'الشدة', sub: 'حرف مشدد', color: '#C0392B',
      lessons: [
        { id: 'sh1', title: 'الشدة', letters: ['بَّ','تَّ','نَّ','مَّ'] }
      ] },
    { id: 'wasl', icon: 'wasl', emoji: '🌊', name: 'الوصل والوقف', sub: 'أل التعريف', color: '#1F7A8C',
      lessons: [
        { id: 'w1', title: 'ال التعريف', letters: ['الْبَ','التْ','السْ'] }
      ] }
  ];

  /* ===== الحالة ===== */
  var store = load();
  var state = { unit: null, lesson: null };

  function load() {
    try { return JSON.parse(localStorage.getItem(K_STARS) || '{}'); } catch (e) { return {}; }
  }
  function save() {
    try { localStorage.setItem(K_STARS, JSON.stringify(store)); } catch (e) {}
  }
  function totalStars() {
    var n = 0;
    for (var k in store) if (store.hasOwnProperty(k)) n += store[k] || 0;
    return n;
  }
  function paintStars() {
    var el = document.getElementById('ghStarCount');
    if (el) el.textContent = arNum(totalStars());
  }
  function toast(msg) {
    var t = document.getElementById('ghToast');
    if (!t) return;
    t.textContent = msg; t.classList.add('on');
    clearTimeout(t._t); t._t = setTimeout(function () { t.classList.remove('on'); }, 1600);
  }
  /* أرقام عربية-هندية — مقيس: ٠ عندها ٦٤ بكسل حبر و٥ عندها ٥٧٥، صفر تطابق بينهم */
  var ARD = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
  function arNum(n) { return String(n).replace(/\d/g, function(d){ return ARD[+d]; }); }
  /* عدّاد بيعرف المفرد والمثنى والجمع: «درس واحد» · «درسان» · «٣ دروس» · «١١ درسًا» */
  function count(n, one, two, few, many){
    if(n === 1) return one;
    if(n === 2) return two;
    if(n >= 3 && n <= 10) return arNum(n) + ' ' + few;
    return arNum(n) + ' ' + many;
  }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function pickN(arr, n) { return shuffle(arr).slice(0, n); }

  var app = document.getElementById('ghApp');


  /* ===== طقم أيقونات واحد (SVG، خط 1.75، لون الهوية) ===== */
  var ICON = {
    letters: '<rect x="4" y="4.5" width="16" height="15" rx="3.5"/><circle cx="8.6" cy="12" r="1.15" fill="currentColor" stroke="none"/><path d="M13.2 8.6v6.8"/>',
    harakat: '<path d="M6.5 14.2q5.5-6.4 11 0"/><path d="M4.5 18.4h15"/>',
    madd: '<path d="M4 12h13"/><path d="M14.2 8.4 18 12l-3.8 3.6"/><circle cx="20" cy="12" r="1.1" fill="currentColor" stroke="none"/>',
    sukun: '<circle cx="12" cy="12.6" r="6.2"/><path d="M12 4.6v2.6"/>',
    tanween: '<path d="M8.2 8.4 10 12.4"/><path d="M14 8.4 15.8 12.4"/><path d="M4.5 17.6h15"/>',
    shadda: '<path d="M6 14.6q3-6.4 6 0q3-6.4 6 0"/><path d="M4.5 18.4h15"/>',
    wasl: '<path d="M8 4.6v14.8"/><path d="M16 4.6v14.8"/><circle cx="12" cy="12" r="1.9"/>'
  };
  function icon(name) {
    return '<svg class="gh-ico" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON[name] || '') + '</svg>';
  }

  /* ===== شاشة ١: الأقسام ===== */
  function screenUnits() {
    state.unit = null; state.lesson = null;
    app.innerHTML = '';
    var hero = el('div', 'gh-hero');
    hero.appendChild(el('p', null, 'اختار قسمًا، وبعدها درسًا، والعب ألعابه. كل لعبة تخلّصها بتجيب نجوم.'));
    app.appendChild(hero);

    var stage = el('div', 'gh-stage');
    stage.setAttribute('data-hero3d', '1');
    stage.setAttribute('data-h', '280');
    stage.setAttribute('data-chars', JSON.stringify(['girl','hamza']));
    stage.setAttribute('data-balloons', JSON.stringify([
      { side: 'l', text: 'نِلْعَب مَع بَعْض!' },
      { side: 'r', text: 'اختَار القِسْم!' }
    ]));
    app.appendChild(stage);
    if (window.HeroStage) setTimeout(function () { window.HeroStage.autoMount(); }, 0);

    var grid = el('div', 'gh-units');
    UNITS.forEach(function (u) {
      var done = u.lessons.filter(function (l) { return (store[u.id + '/' + l.id] || 0) > 0; }).length;
      var b = el('button', 'gh-unit');
      b.innerHTML = '<span class="u-badge">' + count(u.lessons.length, 'درس واحد', 'درسان', 'دروس', 'درسًا') + '</span>'
        + '<span class="u-emoji">' + icon(u.icon || 'letters') + '</span>'
        + '<span class="u-name">' + u.name + '</span>'
        + '<span class="u-sub">' + u.sub + '</span>'
        + '<span class="u-bar"><i style="width:' + Math.round(100 * done / u.lessons.length) + '%"></i></span>';
      b.onclick = function () { state.unit = u; screenLessons(); };
      grid.appendChild(b);
    });
    app.appendChild(grid);
  }

  /* ===== شاشة ٢: دروس القسم ===== */
  function screenLessons() {
    var u = state.unit;
    app.innerHTML = '';
    var hero = el('div', 'gh-hero');
    /* أيقونة SVG زي كارت القسم — الإيموجي بيتحول لمربع فاضي على أي جهاز مفيهوش خط إيموجي */
    hero.appendChild(el('h2', null, '<span class="h-ico">' + icon(u.icon || 'letters') + '</span>' + u.name));
    hero.appendChild(el('p', null, u.sub + ' · اختار درسًا'));
    app.appendChild(hero);

    var list = el('div', 'gh-lessons');
    u.lessons.forEach(function (l, i) {
      var stars = store[u.id + '/' + l.id] || 0;
      var b = el('button', 'gh-lesson');
      b.innerHTML = '<span class="l-num">' + arNum(i + 1) + '</span>'
        + '<span class="l-body"><span class="l-title">' + l.title + '</span>'
        + '<span class="l-meta">' + (stars ? '⭐ ' + arNum(stars) + ' نجمة' : 'لسه ما اتلعبتش') + '</span></span>'
        + '<span class="l-go">›</span>';
      b.onclick = function () { state.lesson = l; screenLessonGames(); };
      list.appendChild(b);
    });
    app.appendChild(list);

    var back = el('button', 'gh-lesson');
    back.innerHTML = '<span class="l-num">↩</span><span class="l-body"><span class="l-title">رجوع للأقسام</span></span>';
    back.onclick = screenUnits;
    app.appendChild(back);
  }

  /* ===== شاشة ٣: ألعاب الدرس ===== */
  function screenLessonGames() {
    var u = state.unit, l = state.lesson;
    app.innerHTML = '';
    var hero = el('div', 'gh-hero');
    hero.appendChild(el('h2', null, l.title));
    hero.appendChild(el('p', null, 'ألعاب الدرس — ' + u.name));
    app.appendChild(hero);

    var list = el('div', 'gh-games');

    var g1 = el('button', 'gh-game');
    g1.innerHTML = '<span class="g-ico">🎈</span><span class="g-t"><span class="g-name">البالونات</span>'
      + '<span class="g-desc">اضرب البالونة اللي عليها الحرف المطلوب</span></span>'
      + '<span class="g-stars">' + starsText(u.id, l.id, 'balloons') + '</span>';
    g1.onclick = function () {
      location.href = 'game-balloons.html?u=' + encodeURIComponent(u.id) + '&l=' + encodeURIComponent(l.id)
        + '&letters=' + encodeURIComponent(l.letters.join(','));
    };
    list.appendChild(g1);

    var g2 = el('button', 'gh-game');
    g2.innerHTML = '<span class="g-ico">🎣</span><span class="g-t"><span class="g-name">صيد الصوت</span>'
      + '<span class="g-desc">اسمع الحرف واصطد اللي يشبهه</span></span>'
      + '<span class="g-stars">' + starsText(u.id, l.id, 'sound') + '</span>';
    g2.onclick = function () {
      location.href = 'game-sound.html?u=' + encodeURIComponent(u.id) + '&l=' + encodeURIComponent(l.id)
        + '&letters=' + encodeURIComponent(l.letters.join(','));
    };
    list.appendChild(g2);

    var g3 = el('button', 'gh-game');

    g3.innerHTML = '<span class="g-ico">🗺️</span><span class="g-t"><span class="g-name">مغامرة الدرس</span>'
      + '<span class="g-desc">رحلة قصيرة تجمع اللي اتعلمته</span></span>'
      + '<span class="g-stars">' + starsText(u.id, l.id, 'adventure') + '</span>';
    g3.onclick = function () {
      location.href = 'game-adventure.html?u=' + encodeURIComponent(u.id) + '&l=' + encodeURIComponent(l.id)
        + '&letters=' + encodeURIComponent(l.letters.join(','));
    };
    list.appendChild(g3);

    app.appendChild(list);

    var back = el('button', 'gh-lesson');
    back.innerHTML = '<span class="l-num">↩</span><span class="l-body"><span class="l-title">رجوع للدروس</span></span>';
    back.onclick = screenLessons;
    app.appendChild(back);
  }

  function starsText(unitId, lessonId, game) {
    var s = store[unitId + '/' + lessonId] || 0;
    return s ? '⭐ ' + arNum(s) : 'لسه';
  }


  /* ===== أصوات التغذية الراجعة (صح / غلط) — مولّدة، مفيش ملفات ===== */
  var AC = null;
  function ac() {
    if (AC) return AC;
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; }
    return AC;
  }
  function tone(freq, dur, type, delay, vol) {
    var c = ac(); if (!c) return;
    try {
      var t0 = c.currentTime + (delay || 0);
      var o = c.createOscillator(), g = c.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol || 0.16, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.02);
    } catch (e) {}
  }
  function sfxRight() { tone(680, 0.09, 'sine', 0, 0.15); tone(920, 0.13, 'sine', 0.085, 0.13); }
  function sfxWrong() { tone(210, 0.13, 'triangle', 0, 0.14); tone(150, 0.17, 'triangle', 0.11, 0.13); }
  function sfxTap() { tone(520, 0.06, 'sine', 0, 0.09); }

  /* ===== اللعبة: البالونات ===== */
  var ROUNDS = 5;

  function playBalloons() {
    var u = state.unit, l = state.lesson;
    var pool = l.letters.slice();
    var round = 0, score = 0;
    var host = el('div', 'play');
    document.body.appendChild(host);

    var top = el('div', 'play-top');
    var close = el('button', 'p-close', '✕');
    close.onclick = function () { host.remove(); };
    var roundLbl = el('div', 'p-round', '');
    var scoreLbl = el('div', 'p-score', '⭐ ' + arNum(0));
    top.appendChild(close); top.appendChild(roundLbl); top.appendChild(scoreLbl);
    host.appendChild(top);

    var ask = el('div', 'play-ask', '');
    host.appendChild(ask);

    var field = el('div', 'field');
    host.appendChild(field);

    var dots = el('div', 'play-dots');
    for (var i = 0; i < ROUNDS; i++) dots.appendChild(el('i'));
    host.appendChild(dots);

    var timers = [];
    var locked = false;

    function nextRound() {
      if (round >= ROUNDS) return finish();
      locked = false;
      field.innerHTML = '';
      var target = pool[Math.floor(Math.random() * pool.length)];
      var others = shuffle(pool.filter(function (x) { return x !== target; }));
      var opts = shuffle([target].concat(others.slice(0, 3)));
      roundLbl.textContent = 'الجولة ' + arNum(round + 1) + ' من ' + arNum(ROUNDS);
      ask.innerHTML = 'اضرب البالونة اللي عليها <b>' + target + '</b>';

      var colors = ['#FF8A7A', '#7FD1FF', '#FFD37A', '#B79BFF'];
      /* شبكة آمنة: هامش 24px من كل ناحية و24px بين البالونات — مفيش قص ومفيش تداخل */
      var fw = field.clientWidth || 360, fh = field.clientHeight || 500;
      var M = 24, GAP = 24, BW = 84, BH = 104;
      var cols = 2, rows = Math.ceil(opts.length / cols);
      var cellW = (fw - 2 * M - (cols - 1) * GAP) / cols;
      var cellH = (fh - 2 * M - (rows - 1) * GAP) / rows;
      opts.forEach(function (op, idx) {
        var b = el('div', 'balloon', op);
        var c = idx % cols, r = Math.floor(idx / cols);
        var x = M + c * (cellW + GAP) + Math.max(0, (cellW - BW) / 2);
        var y = M + r * (cellH + GAP) + Math.max(0, (cellH - BH) / 2);
        b.style.left = Math.round(x) + 'px';
        b.style.top = Math.round(y) + 'px';
        b.style.bottom = 'auto';
        b.style.background = 'radial-gradient(circle at 32% 28%, #fff8, transparent 42%), ' + colors[idx % colors.length];
        b.style.animation = 'bob 2.8s ease-in-out ' + (idx * 0.3) + 's infinite alternate';
        field.appendChild(b);

        b.onclick = function () {
          if (locked || b._dead) return;
          if (op === target) {
            locked = true; b._dead = true;
            b.classList.add('pop');
            score++;
            sfxRight();
            scoreLbl.textContent = '⭐ ' + arNum(score);
            dots.children[round].classList.add('on');
            round++;
            setTimeout(nextRound, 380);
          } else {
            b.classList.add('wrong');
            sfxWrong();
            setTimeout(function () { b.classList.remove('wrong'); }, 320);
          }
        };
      });
    }

    function finish() {
      var stars = score >= 5 ? 3 : score >= 4 ? 2 : score >= 2 ? 1 : 0;
      var key = u.id + '/' + l.id;
      if (stars > (store[key] || 0)) { store[key] = stars; save(); paintStars(); }
      var res = el('div', 'result');
      var card = el('div', 'result-card');
      card.innerHTML = '<div class="r-emoji">' + (stars >= 3 ? '🎉' : stars >= 1 ? '👏' : '💪') + '</div>'
        + '<h3>' + (stars >= 3 ? 'ممتاز!' : stars >= 1 ? 'أحسنت!' : 'حاول تاني') + '</h3>'
        + '<div class="r-stars">' + '⭐'.repeat(stars) + '☆'.repeat(3 - stars) + '</div>'
        + '<div class="r-line">جبت ' + arNum(score) + ' من ' + arNum(ROUNDS) + ' — ' + l.title + '</div>';
      var btns = el('div', 'r-btns');
      var again = el('button', 'r-again', 'العب تاني');
      again.onclick = function () { res.remove(); host.remove(); playBalloons(); };
      var back = el('button', 'r-back', 'رجوع');
      back.onclick = function () { res.remove(); host.remove(); screenLessonGames(); };
      btns.appendChild(again); btns.appendChild(back);
      card.appendChild(btns);
      res.appendChild(card);
      document.body.appendChild(res);
    }

    nextRound();
  }


  /* ===== اللعبة ٢: صيد الصوت ===== */
  function soundKeyFor(letter) {
    var base = String(letter || '').replace(/[\u064B-\u0652\u0670]/g, '');
    if (window.Voice && Voice.letterKey) return Voice.letterKey(base);
    return null;
  }

  function playSound() {
    var u = state.unit, l = state.lesson;
    var pool = l.letters.slice();
    var round = 0, score = 0;
    var host = el('div', 'play');
    document.body.appendChild(host);

    var top = el('div', 'play-top');
    var close = el('button', 'p-close', '✕');
    close.onclick = function () { if (window.Voice) Voice.stop(); host.remove(); };
    var roundLbl = el('div', 'p-round', '');
    var scoreLbl = el('div', 'p-score', '⭐ ' + arNum(0));
    top.appendChild(close); top.appendChild(roundLbl); top.appendChild(scoreLbl);
    host.appendChild(top);

    var ask = el('div', 'play-ask', '');
    var hear = el('button', 'p-hear', '🔊 اسمع');
    hear.type = 'button';
    ask.appendChild(hear);
    host.appendChild(ask);

    var field = el('div', 'field sea');
    host.appendChild(field);

    var dots = el('div', 'play-dots');
    for (var i = 0; i < ROUNDS; i++) dots.appendChild(el('i'));
    host.appendChild(dots);

    var locked = false;
    var currentKey = null;
    if (window.Voice && Voice.loadIndex) { try { Voice.loadIndex(); } catch (e) {} }

    function speak() {
      if (currentKey && window.Voice) { Voice.stop(); Voice.play(currentKey); }
    }
    hear.onclick = function (e) { e.preventDefault(); speak(); };

    function nextRound() {
      if (round >= ROUNDS) return finish();
      locked = false;
      field.innerHTML = '';
      var target = pool[Math.floor(Math.random() * pool.length)];
      var others = shuffle(pool.filter(function (x) { return x !== target; }));
      var opts = shuffle([target].concat(others.slice(0, 3)));
      currentKey = soundKeyFor(target);
      host.setAttribute('data-target', target);
      roundLbl.textContent = 'الجولة ' + arNum(round + 1) + ' من ' + arNum(ROUNDS);
      ask.firstChild && ask.firstChild.nodeType === 3 ? null : null;
      /* العنوان: اسمع، وصوّر الحرف للاحتياط لو الكليب مش موجود */
      ask.innerHTML = '';
      ask.appendChild(hear);
      ask.appendChild(el('span', 'ask-txt', currentKey
        ? 'اسمع الحرف واصطد اللي زي صوته'
        : 'اصطد الحرف: ' + target));
      setTimeout(speak, 250);

      var lanes = [14, 38, 62, 84];
      var colors = ['#7FD1FF', '#FFD37A', '#B79BFF', '#FF8A7A'];
      opts.forEach(function (op, idx) {
        var it = el('button', 'fish', op);
        it.type = 'button';
        it.style.top = lanes[idx % lanes.length] + '%';
        it.style.background = 'radial-gradient(circle at 34% 30%, #fff9, transparent 46%), ' + colors[idx % colors.length];
        field.appendChild(it);
        var w = field.clientWidth || 360;
        /* تبدأ ظاهرة على الشاشة موزّعة، وتتحرك ببطء وتلف لما تخرج */
        var x = 18 + idx * Math.max(64, Math.floor((w - 100) / 4));
        var speed = 38 + Math.random() * 22;
        var last = null;
        function step(ts) {
          if (last === null) last = ts;
          var dt = Math.min(64, ts - last) / 1000;
          last = ts;
          if (it._dead) return;
          x += speed * dt;
          if (x > w + 100) x = -110;
          it.style.transform = 'translateX(' + x + 'px)';
          it._raf = requestAnimationFrame(step);
        }
        it._raf = requestAnimationFrame(step);

        it.onclick = function () {
          if (locked || it._dead) return;
          if (op === target) {
            locked = true; it._dead = true;
            cancelAnimationFrame(it._raf);
            it.classList.add('caught');
            score++;
            sfxRight();
            sfxRight();
            scoreLbl.textContent = '⭐ ' + arNum(score);
            dots.children[round].classList.add('on');
            round++;
            setTimeout(nextRound, 420);
          } else {
            it.classList.add('wrong');
            sfxWrong();
            setTimeout(function () { it.classList.remove('wrong'); }, 320);
            setTimeout(speak, 260);
          }
        };
      });
    }

    function finish() {
      if (window.Voice) Voice.stop();
      var stars = score >= 5 ? 3 : score >= 4 ? 2 : score >= 2 ? 1 : 0;
      var key = u.id + '/' + l.id;
      if (stars > (store[key] || 0)) { store[key] = stars; save(); paintStars(); }
      var res = el('div', 'result');
      var card = el('div', 'result-card');
      card.innerHTML = '<div class="r-emoji">' + (stars >= 3 ? '🎉' : stars >= 1 ? '👏' : '💪') + '</div>'
        + '<h3>' + (stars >= 3 ? 'ممتاز!' : stars >= 1 ? 'أحسنت!' : 'حاول تاني') + '</h3>'
        + '<div class="r-stars">' + '⭐'.repeat(stars) + '☆'.repeat(3 - stars) + '</div>'
        + '<div class="r-line">جبت ' + arNum(score) + ' من ' + arNum(ROUNDS) + ' — ' + l.title + '</div>';
      var btns = el('div', 'r-btns');
      var again = el('button', 'r-again', 'العب تاني');
      again.onclick = function () { res.remove(); host.remove(); playSound(); };
      var back = el('button', 'r-back', 'رجوع');
      back.onclick = function () { res.remove(); host.remove(); screenLessonGames(); };
      btns.appendChild(again); btns.appendChild(back);
      card.appendChild(btns);
      res.appendChild(card);
      document.body.appendChild(res);
    }

    nextRound();
  }

  /* صوت خفيف لكل زرار وكارت (مش البالونات والكرات، لهم أصواتهم) */
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('button,a,.gh-unit,.gh-lesson,.gh-game') : null;
    if (!t) return;
    if (t.classList && (t.classList.contains('balloon') || t.classList.contains('fish'))) return;
    sfxTap();
  }, true);

  /* ===== تشغيل ===== */
  paintStars();
  screenUnits();
  window.GamesHub = { units: UNITS, screenUnits: screenUnits };
})();
