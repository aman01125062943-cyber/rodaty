/* عالم حمزة — صفحة الأقسام + صفحة القسم (بيانات حقيقية من الكود، مفيش رقم مكتوب) */
(function () {
  if (!window.App || !App.Screens) return;
  var S = App.Screens;

  function ar(n) { return App.arNum ? App.arNum(n) : String(n); }
  function plural(n, one, two, few, many) {
    if (n === 0) return 'بدون';
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return ar(n) + ' ' + few;
    return ar(n) + ' ' + many;
  }
  function lessonsLabel(n) { return n === 0 ? 'بدون دروس' : plural(n, 'درس واحد', 'درسان', 'دروس', 'درسًا'); }
  function gamesLabel(n) { return n === 0 ? 'بدون ألعاب' : plural(n, 'لعبة واحدة', 'لعبتان', 'ألعاب', 'لعبة'); }
  function booksLabel(n) { return n === 0 ? 'بدون كتب' : plural(n, 'كتاب واحد', 'كتابان', 'كتب', 'كتابًا'); }

  function chain(id) { try { return (window.Unlock && Unlock.chain) ? (Unlock.chain(id) || []) : []; } catch (e) { return []; } }
  function gamesFor(chainId, i) {
    var out = [];
    try {
      Object.keys(Unlock.MAP).forEach(function (k) {
        var m = Unlock.MAP[k];
        if (m.chain === chainId && m.i === i) out.push(k);
      });
    } catch (e) {}
    return out;
  }
  function gameName(key) {
    var list = (typeof GAME_LIST !== 'undefined' && GAME_LIST) || [];
    for (var i = 0; i < list.length; i++) if (list[i].key === key) return list[i].name;
    return key;
  }

  /* أعداد المراحل والكتب من المنهج نفسه */
  function curriculumCounts() {
    var levels = [], books = 0, lessons = 0, lettersBooks = 0, numbersBooks = 0;
    var C = (typeof CURRICULUM !== 'undefined' && CURRICULUM) || [];
    C.forEach(function (lv) {
      var row = { id: lv.id, name: lv.short || lv.name || lv.id, emoji: lv.emoji || '🎒', books: 0, lessons: 0 };
      (lv.subjects || []).forEach(function (su) {
        (su.books || []).forEach(function (bk) {
          row.books++; books++; lessons += (bk.lessons || []).length;
          var sid = String(su.id || '');
          if (sid.indexOf('letters') >= 0) lettersBooks++;
          if (sid.indexOf('numbers') >= 0) numbersBooks++;
        });
      });
      levels.push(row);
    });
    return { levels: levels, books: books, lessons: lessons, lettersBooks: lettersBooks, numbersBooks: numbersBooks };
  }

  function learned(id) { return !!(App.state && App.state.learned && App.state.learned['dars_' + id]); }

  /* ---------- صفحة الأقسام ---------- */
  var GROUPS = [
    {
      title: 'المراحل', emoji: '🎒', sub: 'كل مرحلة بعالمها',
      cards: [
        { id: 'pre', title: 'تمهيدي', sub: 'الأصغر — حروف وأرقام أولى', emoji: '🧸', tint: 'coral', thumb: 'assets/puppet/school/sajda-512.webp', href: 'LEVEL:pre', kind: 'level' },
        { id: 'kg1', title: 'المستوى الأول', sub: 'حروفي الجميلة وأرقامي', emoji: '1️⃣', tint: 'teal', thumb: 'assets/puppet/school/hamza-340.webp', href: 'LEVEL:kg1', kind: 'level' },
        { id: 'kg2', title: 'المستوى الثاني', sub: 'التنوين والقراءة', emoji: '2️⃣', tint: 'purple', thumb: 'assets/puppet/school/tasneem-340.webp', href: 'LEVEL:kg2', kind: 'level' }
      ]
    },
    {
      title: 'اللغة العربية', emoji: '📗', sub: 'الحروف والحركات والكتب والدروس',
      cards: [
        { id: 'letters', title: 'الحروف والحركات', sub: 'أصوات وأشكال الحروف', emoji: '🔤', tint: 'coral', thumb: 'img/sec/find.webp', kind: 'letters' },
        { id: 'books', title: 'الكتب', sub: 'كتب المنهج لكل مرحلة', emoji: '📚', tint: 'teal', href: 'BOOKS', kind: 'books' },
        { id: 'lessons', title: 'الدروس', sub: 'كل الدروس مرتبة', emoji: '📝', tint: 'sun', href: 'LESSONS', kind: 'lessons' }
      ]
    },
    {
      title: 'الأرقام', emoji: '🔢', sub: 'العدد والعدّ والجمع',
      cards: [
        { id: 'numbers', title: 'الأرقام', sub: 'من ١٠ إلى ما بعد العشرة', emoji: '🔢', tint: 'purple', kind: 'numbers' },
        { id: 'nbooks', title: 'كتب الأرقام', sub: 'كتب الحساب والعدّ', emoji: '🧮', tint: 'green', href: 'NBOOKS', kind: 'nbooks' }
      ]
    }
  ];
;

  function chainPre(id) { return chain(id).filter(function (e) { return e.level === 'pre'; }); }
  function badgeFor(card) {
    var L = chainPre('ar-letters'), N = chainPre('ar-numbers'), C = curriculumCounts();
    if (card.kind === 'letters') return lessonsLabel(L.length);
    if (card.kind === 'numbers') return lessonsLabel(N.length);
    if (card.kind === 'books') return booksLabel(C.books);
    if (card.kind === 'nbooks') return booksLabel(C.numbersBooks);
    if (card.kind === 'lessons') return lessonsLabel(L.length);
    if (card.kind === 'level') {
      var id = card.href.split(':')[1], n = 0;
      ((typeof CURRICULUM !== 'undefined' && CURRICULUM) || []).forEach(function (lv) {
        if (lv.id !== id) return;
        (lv.subjects || []).forEach(function (su) {
          (su.books || []).forEach(function (bk) { n += (bk.lessons || []).length; });
        });
      });
      return lessonsLabel(n);
    }
    return '';
  }

  function cardHref(card) {
    if (card.kind === 'letters' || card.kind === 'numbers') return '#/section/' + card.id;
    if (card.kind === 'level') return '#/level/' + card.href.split(':')[1];
    if (card.kind === 'books') return '#/level/pre';
    if (card.kind === 'nbooks') return '#/level/pre';
    if (card.kind === 'lessons') return '#/section/letters';
    return '#/sections';
  }

  S.sections = function () {
    var root = document.createElement('section');
    root.className = 'screen sec-screen';
    var h = '<div class="sec-head"><h1>كل أقسام عالم حمزة</h1>' +
      '<p>مرتبة في مجموعات: افتح ما تحتاجه من هنا.</p></div>';
    GROUPS.forEach(function (g) {
      h += '<div class="sec-group"><div class="sg-head"><span class="sg-e" aria-hidden="true">' + g.emoji + '</span>' +
        '<div class="sg-t"><b>' + g.title + '</b><small>' + g.sub + '</small></div></div><div class="sg-grid' + (g.title === 'المراحل' ? ' sg-grid--lv' : '') + '">';
      g.cards.forEach(function (c) {
        var img = c.thumb
          ? '<img class="sc-img" src="' + c.thumb + '" alt="" width="300" height="300" loading="lazy" decoding="async">'
          : '<span class="sc-img sc-emoji" aria-hidden="true">' + c.emoji + '</span>';
        h += '<a class="sec-card2 t-' + c.tint + '" href="' + cardHref(c) + '">' +
          '<i class="sc-strip"></i>' + img +
          '<span class="sc-badge">' + badgeFor(c) + '</span>' +
          '<span class="sc-title">' + c.title + '</span>' +
          '<span class="sc-sub">' + c.sub + '</span></a>';
      });
      h += '</div></div>';
    });
    root.innerHTML = h;
    return root;
  };

  /* ---------- صفحة القسم: دروس + عدد ألعاب كل درس ---------- */
  function lessonRows(chainId, title, sub, levelId) {
    var list = chain(chainId).filter(function (e) { return !levelId || e.level === levelId; });
    var firstOpen = -1;
    for (var i = 0; i < list.length; i++) if (!learned(list[i].lesson.id)) { firstOpen = i; break; }
    var h = '';
    list.forEach(function (e, i) {
      var g = gamesFor(chainId, i);
      var id = e.lesson.id;
      var done = learned(id);
      var open = (firstOpen < 0) || (i <= firstOpen);
      var ch = String(e.lesson.title || '').replace(/^(حرف|رقم)\s*/, '').split('·')[0].trim();
      h += '<a class="les-row' + (open ? '' : ' locked') + (i === firstOpen ? ' now' : '') + '" href="#/dars/' + e.book + '/' + e.idx + '">' +
        '<span class="lr-lock" aria-hidden="true">' + (open ? '›' : '🔒') + '</span>' +
        '<span class="lr-mid"><span class="lr-k">الدرس ' + ar(i + 1) + '</span>' +
        '<span class="lr-t">' + (e.lesson.title || '') + '</span>' +
        '<span class="lr-g">' + gamesLabel(g.length) + '</span>' +
        '<span class="lr-bar"><i style="width:' + (done ? 100 : 0) + '%"></i></span></span>' +
        '<span class="lr-ch">' + ch + '</span>' +
        (i === firstOpen ? '<span class="lr-play">العب</span>' : '') +
        '</a>';
    });
    var root = document.createElement('section');
    root.className = 'screen sec-screen';
    root.innerHTML = '<div class="sec-head sec-head--inner"><a class="sec-back" href="#/sections" aria-label="رجوع للأقسام">‹</a>' +
      '<h1>' + title + '</h1><span class="sc-badge2">' + lessonsLabel(list.length) + '</span></div>' +
      '<div class="sec-start"><div class="ss-t"><small>ابدأ من هنا</small><b>' +
      (firstOpen >= 0 && list[firstOpen] ? list[firstOpen].lesson.title : 'خلصت كل الدروس') + '</b></div>' +
      (firstOpen >= 0 && list[firstOpen] ? '<a class="ss-btn" href="#/dars/' + list[firstOpen].book + '/' + list[firstOpen].idx + '">العب</a>' : '') +
      '</div>' +
      '<div class="les-card"><div class="lc-head"><b>' + title + '</b><small>' + lessonsLabel(list.length) + ' · ' + sub + '</small></div>' +
      h + '</div>';
    return root;
  }

  S.section = function (id) {
    if (id === 'numbers') return lessonRows('ar-numbers', 'الأرقام', 'عدّ وجمع ومقارنة', 'pre');
    if (id === 'letters') return lessonRows('ar-letters', 'الحروف والحركات', 'أصوات وأشكال الحروف', 'pre');
    return S.sections();
  };
})();
