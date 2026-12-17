/* شاشة الأقسام (٣ كروت غلاف) + القسم المفتوح بكروت الألعاب */
(function () {
  if (!window.App || !App.Screens) return;
  var S = App.Screens;

  /* الأقسام وعدد ألعابها مقيس من GAME_LIST في data.js (letters 12 · num 9) + ٣ ألعاب ٣D مستقلة */
  var GROUPS = [
    { id: 'letters', title: 'الحروف', sub: 'أصوات وحروف وحركات', cover: 'img/sec/find.webp',
      games: ['find', 'first', 'build', 'read', 'memory', 'order', 'count', 'ball', 'sling', 'catch', 'pairs', 'add'] },
    { id: 'numbers', title: 'الأرقام', sub: 'عدّ وجمع ومقارنة', cover: 'img/sec/arq-addend.webp',
      games: ['arq-order', 'arq-before', 'arq-missing', 'arq-compare', 'arq-addend', 'arq-tens', 'arq-bigger', 'platform', 'train'] },
    { id: '3d', title: 'مغامرات ٣D', sub: 'بالونات وسمك وجري', cover: 'img/sec/balloons.webp',
      games: ['balloons', 'sound', 'adventure'] }
  ];

  /* اللي عنده صورة من جوه اللعبة (بقية الكروت لسه بالإيموجي لحد ما تتصوّر) */
  var THUMB = {
    find: 'find', first: 'first', order: 'order', memory: 'memory',
    ball: 'ball', sling: 'sling', catch: 'catch',
    'arq-order': 'arq-order', 'arq-addend': 'arq-addend',
    balloons: 'balloons', sound: 'sound'
  };

  var STANDALONE = {
    balloons: 'game-balloons.html?instinct_verify=1',
    sound: 'game-sound.html?instinct_verify=1',
    adventure: 'game-adventure.html?instinct_verify=1'
  };

  var EXTRA = {
    balloons: { name: 'فرقّع البالونات', desc: 'اضرب البالون اللي شكله زي اللي فوق', emoji: '🎈' },
    sound: { name: 'اسمع واختار', desc: 'اسمع الصوت واختار الصورة', emoji: '🔊' },
    adventure: { name: 'مغامرة السمكة', desc: 'سبح واجمع في مغامرة ٣D', emoji: '🐠' }
  };

  function meta(key) {
    var list = (typeof GAME_LIST !== 'undefined' && GAME_LIST) || [];
    for (var i = 0; i < list.length; i++) if (list[i].key === key) return list[i];
    return EXTRA[key] || { key: key, name: key, desc: '', emoji: '🎮' };
  }

  /* كل الأرقام عربية — ولا رقم لاتيني في أي نص بيظهر للطفل */
  function countAr(n) {
    var a = App.arNum ? App.arNum(n) : String(n);
    return a + (n >= 3 && n <= 10 ? ' ألعاب' : ' لعبة');
  }

  S.sections = function () {
    var root = document.createElement('section');
    root.className = 'screen sec-screen';
    var h = '<div class="sec-head"><h1>الأقسام</h1><p>اختار قسم وابدأ اللعب</p></div><div class="sec-list">';
    GROUPS.forEach(function (g) {
      h += '<a class="sec-cover" href="#/section/' + g.id + '">' +
        '<img class="sc-img" src="' + g.cover + '" alt="" width="300" height="300" loading="lazy" decoding="async">' +
        '<div class="sc-body"><div class="sc-txt"><b class="sc-title">' + g.title + '</b>' +
        '<small class="sc-sub">' + g.sub + '</small></div>' +
        '<span class="sc-badge">' + countAr(g.games.length) + '</span></div></a>';
    });
    h += '</div><div class="sec-foot"><a href="#/games">كل الألعاب في صفحة واحدة</a></div>';
    root.innerHTML = h;
    return root;
  };

  /* درس واحد بألعابه — البناء حاليًا: قسم الحروف، الدرس الأول بس */
  function lessonInfo(i) {
    var ch = [];
    try { ch = Unlock.chain('ar-letters') || []; } catch (e) {}
    var l = ch[i];
    var games = [];
    try {
      Object.keys(Unlock.MAP).forEach(function (k) {
        var m = Unlock.MAP[k];
        if (m.chain === 'ar-letters' && m.i === i) games.push(k);
      });
    } catch (e) {}
    return { entry: l, lesson: l && l.lesson, games: games };
  }

  S.section = function (id) {
    var g = null;
    for (var i = 0; i < GROUPS.length; i++) if (GROUPS[i].id === id) g = GROUPS[i];
    if (!g) return S.games();
    var root = document.createElement('section');
    root.className = 'screen sec-screen';
    var h = '<div class="sec-head sec-head--inner">' +
      '<a class="sec-back" href="#/sections" aria-label="رجوع للأقسام">‹</a>' +
      '<h1>' + g.title + '</h1><span class="sc-badge">' + countAr(g.games.length) + '</span></div>';

    if (id !== 'letters') {
      h += '<div class="sec-soon"><b>' + g.title + '</b><p>بنشتغل عليه بعد ما قسم الحروف يخلص.</p></div>';
      root.innerHTML = h;
      return root;
    }

    /* الدرس الأول بس — أمين: قسم قسم، درس درس */
    var info = lessonInfo(0);
    var L = info.lesson;
    var line = '';
    if (L && L.blocks) for (var k = 0; k < L.blocks.length; k++) if (L.blocks[k].t === 'p') { line = L.blocks[k].x; break; }
    if (L) {
      h += '<a class="lesson-hero" href="#/dars/' + info.entry.book + '/' + info.entry.idx + '">' +
        '<span class="lh-emoji" aria-hidden="true">' + (L.emoji || '📖') + '</span>' +
        '<span class="lh-txt"><b class="lh-title">الدرس الأول · ' + L.title + '</b>' +
        '<small class="lh-sub">' + line + '</small></span>' +
        '<span class="lh-go" aria-hidden="true">›</span></a>';
      h += '<h2 class="sec-sub-title">ألعاب الدرس</h2><div class="sec-grid">';
      info.games.forEach(function (key) {
        var m = meta(key), t = THUMB[key];
        var img = t
          ? '<img class="sc-thumb" src="img/sec/' + t + '.webp" alt="" width="300" height="300" loading="lazy" decoding="async">'
          : '<span class="sc-thumb sc-thumb--emoji" aria-hidden="true">' + (m.emoji || '🎮') + '</span>';
        h += '<a class="game-card sec-card" href="#/game/' + key + '">' + img +
          '<span class="g-name">' + (m.name || key) + '</span>' +
          '<span class="g-desc">' + (m.desc || '') + '</span></a>';
      });
      h += '</div>';
    }
    root.innerHTML = h;
    return root;
  };
})();
