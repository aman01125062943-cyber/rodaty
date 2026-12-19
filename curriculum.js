/* عالم حمزة — هيكل المنهج: المستوى ← المادة ← الكتاب ← الألعاب
   الخريطة من غلاف سلسلة دار روان «تعلم معنا» (١٠ كتب، ٥ لكل مستوى).
   لإضافة كتاب: ضيف عنصر جوه books بتاعة المادة المناسبة، وحطّ مفاتيح ألعابه في games.
   مفيش حاجة تانية في التطبيق محتاجة تتغير. */

const SERIES = { name: 'تعلم معنا', publisher: 'دار روان' };
function ayahWord(n){ return App.arNum(n) + ' ' + (n === 1 ? 'آية' : n === 2 ? 'آيتان' : (n >= 3 && n <= 10 ? 'آيات' : 'آية')); }


const CURRICULUM = [
  {
    id: 'pre', name: 'تمهيدي', short: 'تمهيدي', en: 'PRE', emoji: '🍼', color: 'green',
    tagline: 'أول خطوة — حروف وأرقام وألوان ومهارات وسور قصار',
    subjects: [
      { id: 'ar-letters', name: 'حروفي الأولى', emoji: '🔤', color: 'coral',
        books: [{ id: 'pre-letters', name: 'أتعرف على الحروف وأرسمها', author: 'عالم حمزة',
          term: '٨ حروف · سن ٣–٤', emoji: '🔤', color: 'coral', games: [], lessons: PRE_LESSONS_LETTERS }] },
      { id: 'ar-numbers', name: 'أرقامي الأولى', emoji: '🔢', color: 'sun',
        books: [{ id: 'pre-numbers', name: 'الأرقام من ١ لـ ١٠', author: 'عالم حمزة',
          term: '١٠ دروس', emoji: '🔢', color: 'sun', games: [], lessons: PRE_LESSONS_NUMS }] },
      { id: 'colors', name: 'ألوان وأشكال', emoji: '🎨', color: 'purple',
        books: [{ id: 'pre-colors', name: 'ألوان وأشكال حواليا', author: 'عالم حمزة',
          term: '٦ ألوان · ٤ أشكال', emoji: '🎨', color: 'purple', games: [], lessons: PRE_LESSONS_COLORS }] },
      { id: 'skills', name: 'مهارات يدي', emoji: '✏️', color: 'blue',
        books: [{ id: 'pre-skills', name: 'إمساك القلم والخط والقص', author: 'عالم حمزة',
          term: '٦ مهارات', emoji: '✏️', color: 'blue', games: [], lessons: PRE_LESSONS_SKILLS }] },
      { id: 'quran', name: 'سور قصار', emoji: '📖', color: 'teal',
        books: [{ id: 'pre-quran', name: 'سور قصار أحفظها', author: 'عالم حمزة',
          term: '٤ سور', emoji: '📖', color: 'teal', games: [], lessons: PRE_LESSONS_SURAHS }] }
    ]
  },
  {
    id: 'kg1', name: 'KG1', short: 'KG1', en: 'KG1', emoji: '🎒', color: 'teal',
    tagline: 'خمس كتب — حروفي وأرقامي وآدابي',
    subjects: [
      {
        id: 'ar-letters', name: 'عربي — حروف', emoji: '🔤', color: 'coral',
        books: [
          { id: 'kg1-ar-letters', name: 'حروفي الجميلة — المستوى الأول',
            author: 'دار روان', term: 'سلسلة تعلم معنا', emoji: '📗', color: 'coral', games: [],
            orderNote: 'الدروس ١–١٠ بترتيب منهج وزارة التربية والتعليم — KG1 الترم الأول · الباقي إضافة من عالم حمزة',
            lessons: (typeof AR_LESSONS_KG1 !== 'undefined' ? AR_LESSONS_KG1 : []) },
          { id: 'mawadi', name: 'مواضع الحروف — أول ووسط وآخر',
            author: 'عالم حمزة', term: '١٠ حروف · مكان الحرف في الكلمة',
            emoji: '🧩', color: 'purple', games: [] }
        ]
      },
      {
        id: 'ar-numbers', name: 'عربي — أرقام', emoji: '🔢', color: 'sun',
        books: [
          { id: 'kg1-ar-numbers', name: 'أرقامي الجميلة — المستوى الأول',
            author: 'دار روان', term: 'سلسلة تعلم معنا', emoji: '📒', color: 'sun', games: [] },
          { id: 'arqami2-kg1', name: 'أرقامي ٢ — أنشطة الأعداد', author: 'دار حفص', term: 'المستوى الأول',
            emoji: '📕', color: 'coral',
            games: ['arq-order', 'arq-before', 'arq-missing', 'arq-compare',
                    'arq-addend', 'arq-tens', 'arq-bigger'] }
        ]
      },
      {
        id: 'en-letters', name: 'إنجليزي — حروف', emoji: '🔠', color: 'purple',
        books: [
          { id: 'kg1-en-letters', name: 'حروفي الإنجليزية A–Z',
            author: 'عالم حمزة', term: 'المستوى الأول · حرف وصوته وكلمتين', emoji: '📘', color: 'purple',
            games: [], lessons: EN_LESSONS_KG1 }
        ]
      },
      {
        id: 'en-numbers', name: 'إنجليزي — أرقام', emoji: '🔟', color: 'blue',
        books: [
          { id: 'kg1-en-numbers', name: 'أرقامي الإنجليزية ١–١٠',
            author: 'عالم حمزة', term: 'المستوى الأول', emoji: '📙', color: 'blue',
            games: [], lessons: EN_NUMS_KG1 }
        ]
      },
      {
        id: 'manners', name: 'دين وآداب', emoji: '🌟', color: 'green',
        books: [
          { id: 'kg1-manners', name: 'فضائل وآداب لصغار الأحباب — الجزء الأول',
            author: 'دار روان', term: 'سلسلة تعلم معنا', emoji: '📕', color: 'green', games: [] },
          { id: 'kg1-adab2', name: 'فضائل وآداب لصغار الأحباب — الجزء الثاني',
            author: 'دار روان', term: 'د. إيمان عبد الفتاح', emoji: '📗', color: 'green',
            games: [], lessons: ADAB_LESSONS.concat(typeof ADAB_KG1_EXTRA !== 'undefined' ? ADAB_KG1_EXTRA : []) }
        ]
      },
      {
        id: 'quran', name: 'قرآن كريم', emoji: '📖', color: 'teal',
        books: [
          /* الأزهر — مستوى أول: من الفاتحة والناس لحد العاديات. القائمة الكاملة بانتظار التأكيد */
          { id: 'kg1-quran', name: 'حفظ القرآن — المستوى الأول',
            author: 'الأزهر الشريف', term: 'من الفاتحة والناس إلى العاديات',
            emoji: '📖', color: 'teal', games: [],
            surahs: ['الفاتحة', 'الناس', 'الفلق', 'الإخلاص', 'المسد', 'النصر', 'الكافرون',
                     'الكوثر', 'الماعون', 'قريش', 'الفيل', 'الهمزة', 'العصر', 'التكاثر',
                     'القارعة', 'العاديات'] }
        ]
      }
    ]
  },
  {
    id: 'kg2', name: 'KG2', short: 'KG2', en: 'KG2', emoji: '🎒', color: 'coral',
    tagline: 'سبعة كتب — وأرقامي ٢ جاهز بألعابه',
    subjects: [
      {
        id: 'ar-letters', name: 'عربي — حروف', emoji: '🔤', color: 'coral',
        books: [
          { id: 'kg2-ar-letters', name: 'حروفي الجميلة — المستوى الثاني',
            author: 'دار روان', term: 'سلسلة تعلم معنا', emoji: '📗', color: 'coral', games: [] },
          { id: 'tanween', name: 'روضة التنوينات', author: 'مؤسسة دار حفص',
            term: 'التنوين بالفتح · الكسر · الضم', emoji: '📓', color: 'teal',
            games: [], lessons: TANWEEN_LESSONS }
        ]
      },
      {
        id: 'ar-numbers', name: 'عربي — أرقام', emoji: '🔢', color: 'sun',
        extraGames: ['add'],
        books: [
          { id: 'kg2-ar-numbers', name: 'أرقامي الجميلة — المستوى الثاني',
            author: 'دار روان', term: 'سلسلة تعلم معنا', emoji: '📒', color: 'sun', games: [] },
          { id: 'hisab', name: 'حسابي — جمع وطرح',
            author: 'عالم حمزة', term: '٤ دروس · جمع وطرح لحد ١٠',
            emoji: '➕', color: 'teal', games: [] },
          { id: 'arqami2', name: 'أرقامي ٢', author: 'دار حفص', term: 'المستوى الثاني',
            emoji: '📕', color: 'coral',
            /* حلقات اليوتيوب: مفتاح اللعبة ← معرّف الفيديو. فاضي = مفيش زرار */
            episodes: {},
            games: ['arq-order', 'arq-before', 'arq-missing', 'arq-compare',
                    'arq-addend', 'arq-tens', 'arq-bigger'] },
        ]
      },
      {
        id: 'en-letters', name: 'إنجليزي — حروف', emoji: '🔠', color: 'purple',
        books: [
          { id: 'kg2-en-letters', name: 'حروفي الإنجليزية — المستوى الثاني',
            author: 'عالم حمزة', term: 'حرف وصوته وكلمتين جديدين', emoji: '📘', color: 'purple',
            games: [], lessons: EN_LESSONS_KG2 }
        ]
      },
      {
        id: 'en-numbers', name: 'إنجليزي — أرقام', emoji: '🔟', color: 'blue',
        books: [
          { id: 'kg2-en-numbers', name: 'أرقامي الإنجليزية ١١–٢٠ + كلمات شائعة',
            author: 'عالم حمزة', term: 'المستوى الثاني', emoji: '📙', color: 'blue',
            games: [], lessons: EN_NUMS_KG2.concat(EN_WORDS_KG2) }
        ]
      },
      {
        id: 'manners', name: 'دين وآداب', emoji: '🌟', color: 'green',
        books: [
          { id: 'kg2-manners', name: 'فضائل وآداب لصغار الأحباب — الجزء الثاني',
            author: 'دار روان', term: 'د. إيمان عبد الفتاح', emoji: '📕', color: 'green',
            games: [], lessons: ADAB_LESSONS_KG2 }
        ]
      },
      {
        id: 'quran', name: 'قرآن كريم', emoji: '📖', color: 'teal',
        books: [
          /* الأزهر — مستوى ثاني: من الضحى لحد الطارق. القائمة الكاملة بانتظار التأكيد */
          { id: 'kg2-quran', name: 'حفظ القرآن — المستوى الثاني',
            author: 'الأزهر الشريف', term: 'من الضحى إلى الطارق',
            emoji: '📖', color: 'teal', games: [],
            surahs: ['الطارق', 'الأعلى', 'الغاشية', 'الفجر', 'البلد', 'الشمس', 'الليل', 'الضحى',
                     'الشرح', 'التين', 'العلق', 'القدر', 'البينة', 'الزلزلة',
                     'النبأ', 'النازعات', 'عبس', 'التكوير', 'الانفطار', 'المطففين', 'الانشقاق', 'البروج'] }
        ]
      }
    ],
    /* كتب برة المنهج — مش جزء من التسلسل الأساسي */
    extras: []
  }
];

/* ---------------- شاشات المنهج ---------------- */
(function () {
  /* صفحة لوحة الحضانة بتحمّل الملف ده للدروس بس، من غير تطبيق الطفل — فمينفعش نفترض App موجود */
  if (!window.App || !App.Screens) {
    window.CURRICULUM_ONLY = true;
    return;
  }
  var S = App.Screens, el = App.el, arNum = App.arNum, state = App.state;

  /* عدّاد بالكلام — أوضح من ٥ اللي شكلها دايرة */
  var NUMS = ['', '', '', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة'];
  function countWords(n, one, two, few) {
    if (n === 1) return one;
    if (n === 2) return two;
    if (NUMS[n]) return NUMS[n] + ' ' + few;
    return arNum(n) + ' ' + few;
  }
  function books(n) { return n ? countWords(n, 'كتاب واحد', 'كتابان', 'كتب') : 'قريبًا'; }
  function plays(n) { return countWords(n, 'لعبة واحدة', 'لعبتان', 'ألعاب'); }

  function levelById(id) {
    return CURRICULUM.filter(function (l) { return l.id === id; })[0] || CURRICULUM[0];
  }
  function subjectById(lv, id) {
    return (lv.subjects || []).filter(function (s) { return s.id === id; })[0];
  }
  function findBook(bookId) {
    for (var i = 0; i < CURRICULUM.length; i++) {
      var lv = CURRICULUM[i];
      for (var j = 0; j < lv.subjects.length; j++) {
        var su = lv.subjects[j], books = su.books || [];
        for (var k = 0; k < books.length; k++) {
          if (books[k].id === bookId) return { level: lv, subject: su, book: books[k] };
        }
      }
      var ex = lv.extras || [];
      for (var m = 0; m < ex.length; m++) {
        if (ex[m].id === bookId) {
          return { level: lv, subject: { id: 'extras', name: 'إضافات', emoji: '➕', color: 'teal' }, book: ex[m], extra: true };
        }
      }
    }
    return null;
  }
  function gamesOf(book) {
    var all = (typeof GAME_LIST !== 'undefined' && GAME_LIST) ? GAME_LIST : [];
    return (book.games || []).map(function (key) {
      return all.filter(function (g) { return g.key === key; })[0];
    }).filter(Boolean);
  }
  function gamesInSubject(su) {
    var n = 0;
    (su.books || []).forEach(function (b) { n += (b.games || []).length; });
    return n;
  }
  function bookCount(lv) {
    var n = 0;
    (lv.subjects || []).forEach(function (s) { n += (s.books || []).length; });
    return n;
  }

  function crumbs(parts) {
    var c = el('nav', 'crumbs');
    parts.forEach(function (p, i) {
      if (i) c.appendChild(el('span', 'crumb-sep', '‹'));
      if (p.href) {
        var a = el('a', 'crumb', p.label);
        a.href = p.href;
        c.appendChild(a);
      } else {
        c.appendChild(el('span', 'crumb is-current', p.label));
      }
    });
    return c;
  }

  /* ألعاب المستوى اللي بتتفتح من مادة معيّنة */
  var SUBJECT_GAME_GROUPS = { 'ar-letters': 'letters' };

  function subjectLevelGames(lv, su) {
    var grp = SUBJECT_GAME_GROUPS[su.id];
    if (!grp) return [];
    var all = (typeof GAME_LIST !== 'undefined' && GAME_LIST) ? GAME_LIST : [];
    if (lv.id === 'kg1') return all.filter(function (g) { return g.group === grp; });
    if (lv.id === 'kg2' && grp === 'letters') return all.filter(function (g) { return g.group === grp; });
    return [];
  }

  /* مادة → مجموعة: عربي / إنجليزي / قرآن. الباقي (ألوان، مهارات، آداب) بيتبع العربي. */
  function groupOfSubject(id) {
    id = String(id || '');
    if (/^en-/.test(id)) return 'en';
    if (id === 'quran' || /^quran-/.test(id)) return 'quran';
    return 'ar';
  }
  function levelForGroup(g) {
    var L = (window.App && App.state && App.state.levels) || null;
    var id = (L && L[g]) || (window.App && App.state && App.state.curLevel) || 'pre';
    return levelById(id);
  }
  window.SubjectLevels = { groupOf: groupOfSubject, levelFor: levelForGroup };

  function subjectGrid(lv) {
    var g = el('div', 'subj-grid');
    lv.subjects.forEach(function (su) {
      /* المستوى بيتحدد لكل مادة لوحدها (عربي/إنجليزي/قرآن) — لو مش متظبط، بيمشي على مستوى الشاشة */
      var target = lv;
      var grp = groupOfSubject(su.id);
      var chosen = levelForGroup(grp);
      var alt = chosen && chosen.id !== lv.id ? subjectById(chosen, su.id) : null;
      var useSu = alt || su;
      if (alt) target = chosen;
      var gcount = gamesInSubject(useSu) + subjectLevelGames(target, useSu).length, l = lessonsInSubject(useSu);
      var scount = surahsInSubject(useSu), n = gcount + l + scount;
      var label = gcount ? plays(n) : (l ? arNum(l) + ' درس' : (scount ? arNum(scount) + ' سورة' : 'قريبًا'));
      var a = el('a', 'subj-card ' + su.color,
        '<span class="sc-e">' + su.emoji + '</span>' +
        '<span class="sc-t">' + su.name + '</span>' +
        '<span class="sc-s">' + label + '</span>' +
        (target.id !== lv.id ? '<span class="sc-lv">' + (target.short || target.name) + '</span>' : ''));
      var bks = useSu.books || [];
      a.href = (bks.length === 1) ? ('#/book/' + bks[0].id) : ('#/subject/' + target.id + '/' + useSu.id);
      g.appendChild(a);
    });
    return g;
  }

  function bookCard(lv, su, bk) {
    var n = gamesOf(bk).length;
    var les = (bk.lessons || []).length;
    var surahs = (bk.surahs || []).length;
    var a = el('a', 'book-card' + (n ? '' : ' is-soon'));
    a.href = '#/book/' + bk.id;
    a.appendChild(el('div', 'bc-cover ' + bk.color, bk.emoji));
    var main = el('div', 'bc-main');
    main.appendChild(el('div', 'bc-name', bk.name));
    main.appendChild(el('div', 'bc-meta', bk.author + ' · ' + su.name));
    a.appendChild(main);
    /* كتاب فيه ألعاب بس (زي «أرقامي ٢») = كتاب أنشطة — يتكتب عليه كده بدل ما يبان فاضي */
    a.appendChild(el('div', 'bc-count' + (n || surahs || les ? '' : ' soon'),
      surahs ? arNum(surahs) + ' سورة'
        : (les ? arNum(les) + ' درس' : (n ? 'أنشطة · ' + plays(n) : 'قريبًا'))));
    return a;
  }

  function bookList(lv, onlySubject) {
    var wrap = el('div', 'book-list'), n = 0;
    lv.subjects.forEach(function (su) {
      if (onlySubject && su.id !== onlySubject.id) return;
      (su.books || []).forEach(function (bk) { wrap.appendChild(bookCard(lv, su, bk)); n++; });
    });
    if (!n) {
      var soon = el('div', 'soon-card');
      soon.appendChild(el('div', 'big', '📚'));
      soon.appendChild(el('h3', null, 'الكتب جاية'));
      soon.appendChild(el('p', null, 'أول ما يتضاف كتاب هنا، ألعابه هتظهر في نفس اللحظة.'));
      wrap.appendChild(soon);
    }
    return wrap;
  }

  function extrasBlock(lv) {
    var ex = lv.extras || [];
    if (!ex.length) return el('div');
    var wrap = el('div');
    wrap.appendChild(el('h2', 'section-title', '➕ إضافات'));
    wrap.appendChild(el('p', 'sub', 'كتب برة المنهج — مش جزء من تسلسل المستوى.'));
    var list = el('div', 'book-list');
    ex.forEach(function (bk) {
      var n = (bk.games || []).length, les = (bk.lessons || []).length;
      var a = el('a', 'book-card' + (n || les ? '' : ' is-soon'));
      a.href = '#/book/' + bk.id;
      a.appendChild(el('div', 'bc-cover ' + bk.color, bk.emoji));
      var main = el('div', 'bc-main');
      main.appendChild(el('div', 'bc-name', bk.name));
      main.appendChild(el('div', 'bc-meta', bk.author + ' · ' + bk.term));
      a.appendChild(main);
      a.appendChild(el('div', 'bc-count' + (n || les ? '' : ' soon'),
        les ? arNum(les) + ' درس' : (n ? plays(n) : 'قريبًا')));
      list.appendChild(a);
    });
    wrap.appendChild(list);
    return wrap;
  }

  function surahList(bk) {
    var wrap = el('div');
    wrap.appendChild(el('h2', 'section-title', '📖 السور المقررة'));
    var list = el('div', 'surah-list');
    bk.surahs.forEach(function (nm, i) {
      var data = (window.SURAHS || {})[nm];
      var row = el(data ? 'a' : 'div', 'surah-row' + (data ? '' : ' is-soon'));
      if (data) { row.href = '#/sura/' + data.n; }
      row.appendChild(el('span', 'sr-n', arNum(i + 1)));
      row.appendChild(el('span', 'sr-t', 'سورة ' + nm));
      row.appendChild(el('span', 'sr-go', data ? ayahWord(data.ayahs.length) : 'قريبًا'));
      list.appendChild(row);
    });
    wrap.appendChild(list);
    wrap.appendChild(el('p', 'sub', 'المصدر: توزيع الأزهر الشريف لمرحلة رياض الأطفال — بترتيب التحفيظ.'));
    return wrap;
  }

  /* ---------- صفحة السورة ---------- */
  S.sura = function (n) {
    var s = el('section', 'screen');
    var found = null, name = '';
    var all = window.SURAHS || {};
    Object.keys(all).forEach(function (k) { if (String(all[k].n) === String(n)) { found = all[k]; name = k; } });
    if (!found) return S.home();
    s.appendChild(crumbs([
      { label: 'عالم حمزة', href: '#/home' },
      { label: 'قرآن كريم' }
    ]));
    var head = el('div', 'sura-head');
    head.appendChild(el('div', 'sh-name', 'سورة ' + name));
    head.appendChild(el('div', 'sh-meta', ayahWord(found.ayahs.length) + ' · ' + arNum(found.n)));

    var repeat = el('button', 'btn sun wide', '🎧 اسمع وكرّر آية آية');
    repeat.type = 'button';
    repeat.style.display = 'none';
    head.appendChild(repeat);
    var repHint = el('div', 'rep-hint', '');
    head.appendChild(repHint);
    var nextBtn = el('button', 'btn coral wide', 'اللي بعدها ✅');
    nextBtn.type = 'button';
    nextBtn.style.display = 'none';
    head.appendChild(nextBtn);
    s.appendChild(head);

    var box = el('div', 'ayahs');
    found.ayahs.forEach(function (txt, i) {
      var line = el('div', 'ayah');
      line.appendChild(el('span', 'ay-t', txt));
      line.appendChild(el('span', 'ay-n', arNum(i + 1)));
      box.appendChild(line);
    });
    s.appendChild(box);

    /* ---- جلسة التكرار: آية آية، والطفل يكرر ورا الشيخ ---- */
    var rep = { on: false, i: 0 };

    function clearNow() {
      Array.prototype.forEach.call(box.children, function (c) { c.classList.remove('is-now'); });
    }
    function step(i) {
      rep.i = i;
      Array.prototype.forEach.call(box.children, function (c, k) { c.classList.toggle('is-now', k === i); });
      var cur = box.children[i];
      if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'center' });
      repHint.textContent = 'اسمع الآية ' + arNum(i + 1) + ' وكرّر ورا الشيخ';
      SuraAudio.playAyah(found.n, i + 1, null, function () {
        if (!rep.on || rep.i !== i) return;
        repHint.textContent = 'دورك — قول الآية ' + arNum(i + 1) + ' بصوت عالي';
      });
    }
    repeat.onclick = function (e) {
      e.preventDefault();
      if (!rep.on) {
        rep.on = true;
        repeat.textContent = '⏹ وقّف التكرار';
        nextBtn.style.display = '';
        step(0);
        return;
      }
      rep.on = false;
      repeat.textContent = '🎧 اسمع وكرّر آية آية';
      repHint.textContent = '';
      nextBtn.style.display = 'none';
      SuraAudio.stop();
      clearNow();
    };
    nextBtn.onclick = function (e) {
      e.preventDefault();
      if (!rep.on) return;
      if (window.Praise) Praise.show();
      if (rep.i + 1 < found.ayahs.length) {
        step(rep.i + 1);
        return;
      }
      rep.on = false;
      repeat.textContent = '🎧 اسمع وكرّر آية آية';
      nextBtn.style.display = 'none';
      repHint.textContent = 'برافو! خلّصت سورة ' + name;
      clearNow();
    };

    var testBtn = el('button', 'btn ghost wide', '🧠 اختبر حفظك');
    testBtn.type = 'button';
    s.appendChild(testBtn);

    var testing = false, shown = 1;
    function render() {
      Array.prototype.forEach.call(box.children, function (el2, i) {
        el2.style.display = (!testing || i < shown) ? '' : 'none';
      });
      testBtn.textContent = testing ? ('🧠 اكشف الآية اللي بعدها (' + arNum(shown) + '/' + arNum(found.ayahs.length) + ')') : '🧠 اختبر حفظك';
    }
    testBtn.onclick = function () {
      if (!testing) { testing = true; shown = 1; render(); return; }
      if (shown < found.ayahs.length) { shown++; }
      else { testing = false; }
      render();
    };
    s.appendChild(el('p', 'sub ay-src', 'النص بالرسم العثماني — المصدر: Quran.com API (نسخة uthmani)، ومفيش أي تعديل على النص. الصوت لسه مش متضاف.'));
    return s;
  };

  function gamesGrid(book) {
    var list = gamesOf(book);
    var g = el('div', 'game-grid');
    list.forEach(function (gm) {
      var a = el('a', 'game-card ' + gm.color,
        '<span class="g-emoji">' + gm.emoji + '</span><span class="g-name">' + gm.name +
        '</span><span class="g-desc">' + gm.desc + '</span>');
      a.href = '#/game/' + gm.key;
      g.appendChild(a);
    });
    return g;
  }

  function gameCards2(list) {
    var g = el('div', 'game-grid');
    list.forEach(function (gm) {
      var a = el('a', 'game-card ' + gm.color,
        '<span class="g-emoji">' + gm.emoji + '</span><span class="g-name">' + gm.name +
        '</span><span class="g-desc">' + gm.desc + '</span>');
      a.href = '#/game/' + gm.key;
      g.appendChild(a);
    });
    return g;
  }

  /* ---------- دروس «دين وآداب» ---------- */
  function surahsInSubject(su) {
    var n = 0;
    (su.books || []).forEach(function (b) { n += (b.surahs || []).length; });
    return n;
  }

  function lessonsInSubject(su) {
    var n = 0;
    (su.books || []).forEach(function (b) { n += (b.lessons || []).length; });
    return n;
  }

  function lessonList(bk, subjectId) {
    var wrap = el('div', 'dars-list');
    /* الترتيب المعتمد في المنهج هو `order` مش ترتيب الملف — «دَال» كان بيطلع في مكان غلط */
    if ((bk.lessons || []).some(function (l) { return l && l.order != null; })) {
      bk.lessons = bk.lessons.slice().sort(function (a, b) {
        var x = (a && a.order != null) ? +a.order : 999, y = (b && b.order != null) ? +b.order : 999;
        return x - y;
      });
    }
    /* سبب القفل مكتوب بالعربي للطفل/الأهل — مش قفل صامت */
    var _guard0 = { lessons: bk.lessons, subjectId: subjectId || null };
    var _firstLocked = null;
    bk.lessons.forEach(function (ls, i) {
      var done0 = !!state.learned['dars_' + ls.id];
      var p0 = (window.Unlock ? Unlock.lessonLock(_guard0, i) : (i > 0 ? bk.lessons[i - 1] : null));
      if (window.Unlock && !p0) p0 = null;
      if (!_firstLocked && !done0 && p0) _firstLocked = { lesson: ls, prev: p0 };
    });
    if (_firstLocked) {
      wrap.appendChild(el('div', 'dars-locknote', 'الدرس بيفتح بعد اللي قبله: خلّص «' + _firstLocked.prev.title + '» الأول، وبعده يفتح «' + _firstLocked.lesson.title + '».'));
    }
    /* الترتيب بيتطبّق على سلسلة الحروف وسلسلة الأرقام بس (Unlock)،
       وباقي المواد مفتوحة. ومفتاح الأهل بيفتح كل حاجة. */
    var guard = { lessons: bk.lessons, subjectId: subjectId || null };
    bk.lessons.forEach(function (ls, i) {
      var done = !!state.learned['dars_' + ls.id];
      var prev = (window.Unlock ? Unlock.lessonLock(guard, i) : (i > 0 ? bk.lessons[i - 1] : null));
      if (window.Unlock && !prev) prev = null;
      var locked = !done && !!prev;
      var a = el('a', 'dars-card ' + ls.color + (done ? ' done' : '') + (locked ? ' locked' : ''));
      a.href = locked ? '#/book/' + bk.id : '#/dars/' + bk.id + '/' + i;
      a.innerHTML = '<span class="dc-e">' + ls.emoji + '</span>' +
        '<span class="dc-main"><span class="dc-t' + (ls.kind === 'حرف' ? ' dc-letter' : '') + '">' + ls.title + '</span>' +
        '<span class="dc-k' + (ls.kind === 'حرف' ? ' dc-letter' : '') + '">' + (locked ? 'بعد «' + prev.title + '»' : ls.kind) + '</span></span>' +
        '<span class="dc-n">' + (locked ? '🔒' : done ? '✅' : arNum(i + 1)) + '</span>';
      /* «من هنا»: بيحط الدرس ده بداية الطفل — الرئيسية بعدها بتقول «كمّل من حيث ما وقفت» عليه */
      if (!locked) {
        var pin = el('span', 'dc-pin', 'من هنا');
        pin.setAttribute('role', 'button');
        pin.setAttribute('tabindex', '0');
        pin.setAttribute('aria-label', 'ابدأ من درس ' + ls.title);
        pin.addEventListener('click', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          state.lastLesson = { book: bk.id, idx: i };
          App.save();
          if (App.toast) App.toast('هنبدأ من «' + ls.title + '»');
          return false;
        }, false);
        a.appendChild(pin);
      }
      if (locked) {
        a.addEventListener('click', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          a.classList.remove('is-shake');
          /* نقرأ الـreflow عشان الأنيميشن يشتغل تاني لو الطفل دوس مرتين */
          void a.offsetWidth;
          a.classList.add('is-shake');
          setTimeout(function () { a.classList.remove('is-shake'); }, 500);
          try {
            if (window.Sound && Sound.sfx) (Sound.sfx.lock || Sound.sfx.tap || function () {})();
          } catch (e) {}
          try { if (window.App && App.toast) App.toast('خلص «' + prev.title + '» الأول 💪'); } catch (e) {}
          return false;
        }, false);
      }
      wrap.appendChild(a);
    });
    return wrap;
  }

  function sayBtn(text, key) {
    var b = el('button', 'say-btn', '🔊');
    b.type = 'button';
    b.setAttribute('aria-label', 'اسمع');
    if (key && window.Voice) { Voice.bind(b, key); return b; }
    b.style.display = 'none';
    return b;
  }

  /* كارت الشرح للطفل: سطر واحد بس في المرة، إيموجي + كلام قصير،
     والنص الأصلي الكامل مستخبي ورا زرار صغير للكبير */
  function kidLines(b) {
    var w = el('div', 'blk blk-kid');
    w.setAttribute('dir', 'rtl');
    var lines = b.lines || [];
    var i = 0;
    var row = el('div', 'kid-row');
    var em = el('div', 'kid-emoji', lines.length ? lines[0][0] : '📖');
    var tx = el('div', 'kid-text', lines.length ? lines[0][1] : '');
    row.appendChild(em); row.appendChild(tx);
    w.appendChild(row);
    var next = el('button', 'btn coral wide kid-next', 'التالي ←');
    next.type = 'button';
    function paint() {
      em.textContent = lines[i][0];
      tx.textContent = lines[i][1];
      next.style.display = (i >= lines.length - 1) ? 'none' : '';
    }
    next.onclick = function (e) {
      e.preventDefault();
      if (i < lines.length - 1) { i++; paint(); }
    };
    if (lines.length > 1) w.appendChild(next);
    var full = el('button', 'kid-full', '📖 النص للكبير');
    full.type = 'button';
    var box = el('p', 'kid-full-txt', b.x);
    box.style.display = 'none';
    full.onclick = function (e) {
      e.preventDefault();
      var on = box.style.display === 'none';
      box.style.display = on ? '' : 'none';
      full.textContent = on ? '✖ اقفل النص' : '📖 النص للكبير';
    };
    w.appendChild(full);
    w.appendChild(box);
    w.appendChild(sayBtn(b.x, window.__lsKeys || null));
    return w;
  }

  /* يقسّم نص السورة لخطوات: كل خطوة فيها عدد آيات محدد */
  /* علامة ۝+الرقم في النصوص كانت مكتوبة **قبل** الآية، والصح إنها تيجي بعدها.
     بنعيد ترتيبها مرة واحدة هنا: كل رقم بيتنقل لآخر الآية اللي بيعنيه. */
  function fixAyahMarks(t) {
    if (!t) return t;
    var MARKRE = /\u06DD([\u0660-\u0669]+)|\uFD3F([\u0660-\u0669]+)\uFD3E/g;
    var all = [], m;
    while ((m = MARKRE.exec(t))) all.push({ index: m.index, len: m[0].length, num: m[1] || m[2] });
    if (!all.length) return t;
    var before = t.slice(0, all[0].index);
    /* الرقم مكتوب قبل الآية (﴿١﴾ أو ۝١ في الأول) ولا بعدها؟ */
    var prefixStyle = /^\s*$/.test(before) || /\n\s*$/.test(before);
    var out;
    if (prefixStyle) {
      out = before;                                  /* البسملة (أو أي نص قبل أول رقم) تفضل زي ما هي */
      for (var i = 0; i < all.length; i++) {
        var stop = (i + 1 < all.length) ? all[i + 1].index : t.length;
        var seg = t.slice(all[i].index + all[i].len, stop).replace(/[ \t]+$/, '');
        if (!seg.trim()) continue;
        out += seg.replace(/^\s+/, '') + ' \u06DD' + all[i].num + ' ';
      }
    } else {
      out = ''; var last = 0;
      for (var j = 0; j < all.length; j++) {
        var seg2 = t.slice(last, all[j].index).replace(/[ \t]+$/, '');
        out += seg2 + ' \u06DD' + all[j].num + ' ';
        last = all[j].index + all[j].len;
      }
      out += t.slice(last);
    }
    return out.replace(/[ \t]{2,}/g, ' ').replace(/\n{2,}/g, '\n').trim();
  }
  function ayahChunks(txt, per) {
    txt = fixAyahMarks(txt);
    var marks = [], re = /\u06DD[\u0660-\u0669]+|\uFD3F[\u0660-\u0669]+\uFD3E/g, m;
    while ((m = re.exec(txt))) marks.push(m.index + m[0].length);
    if (!marks.length) return [txt];
    var out = [], start = 0, count = 0;
    for (var i = 0; i < marks.length; i++) {
      count++;
      if (count === per) { out.push(txt.slice(start, marks[i]).trim()); start = marks[i]; count = 0; }
    }
    if (start < txt.length) out.push(txt.slice(start).trim());
    /* مسافة غير فاصلة قبل علامة الآية عشان الرقم ما ينزلش سطر لوحده */
    return out.map(function (c) {
      /* علامة نهاية الآية ۝ + الرقم في وحدة واحدة (ما تتفرقش على سطرين) */
      return c.replace(/\uFD3F([\u0660-\u0669]+)\uFD3E/g, '<span class="ayah-num">\u06DD$1</span> ')
              .replace(/\s+\u06DD/g, '\u00A0\u06DD');
    });
  }
  function blockEl(b, aud) {
    if (b.t === 'p') {
      if (b.lines && b.lines.length) return kidLines(b);
      var p = el('div', 'blk blk-p');
      p.appendChild(el('p', null, b.x));
      p.appendChild(sayBtn(b.x));
      return p;
    }
    if (b.t === 'basmala') {
      /* البسملة سطر لوحدها قبل الآية ١، من غير رقم آية */
      var bs = el('div', 'blk blk-basmala');
      bs.appendChild(el('div', 'blk-txt', b.x));
      return bs;
    }
    if (b.t === 'verse' || b.t === 'hadith') {
      var v = el('div', 'blk ' + (b.t === 'verse' ? 'blk-verse' : 'blk-hadith'));
      if (b.ref && !b.noRef) v.appendChild(el('div', 'blk-ref', b.ref));
      v.appendChild(el('div', 'blk-txt', b.t === 'verse' ? fixAyahMarks(b.x) : b.x));
      if (b.t === 'verse') v.querySelector('.blk-txt').style.whiteSpace = 'pre-line';
      /* نص قرآني: مفيش صوت ومفيش TTS — الصوت بيتضاف بس من مصدر مرخّص أو تسجيل أمين */
      if (b.t !== 'verse') v.appendChild(sayBtn(b.x));
      return v;
    }
    if (b.t === 'lines') {
      var l = el('div', 'blk blk-lines');
      b.x.forEach(function (line) { l.appendChild(el('div', 'bl-line', line)); });
      l.appendChild(sayBtn(b.x.join(' . ')));
      return l;
    }
    if (b.t === 'list') {
      var w = el('div', 'blk blk-list');
      if (b.title) w.appendChild(el('h3', null, b.title));
      var ol = el('ol');
      b.items.forEach(function (it) { ol.appendChild(el('li', null, it)); });
      w.appendChild(ol);
      w.appendChild(sayBtn(b.title + '. ' + b.items.join('. ')));
      return w;
    }
    if (b.t === 'words') {
      var ww = el('div', 'blk blk-words');
      if (b.title) ww.appendChild(el('h3', null, b.title));
      var chips = el('div', 'word-chips');
      b.items.forEach(function (it) {
        var ch = el('span', 'wchip', it);
        chips.appendChild(ch);
      });
      ww.appendChild(chips);
      ww.appendChild(sayBtn(b.say || b.items.join(' . ')));
      return ww;
    }
    if (b.t === 'cards') {
      var g = el('div', 'adab-grid');
      b.items.forEach(function (it) {
        var c = el('div', 'adab-card' + (it.e ? '' : ' adab-deco'));
        /* أسماء الله وصفاته: مفيش إيموجي رمزي — زخرفة هندسية محايدة بس */
        if (it.e) { c.appendChild(el('span', 'ad-e', it.e)); }
        else { c.appendChild(el('span', 'ad-e ad-e-deco', ORNAMENT)); }
        c.appendChild(el('span', 'ad-x', it.x));
        c.appendChild(sayBtn(it.x));
        g.appendChild(c);
      });
      return g;
    }
    var tip = el('div', 'blk blk-tip');
    if (b.lines && b.lines.length) {
      var kl = kidLines(b);
      kl.classList.add('blk-tip');
      return kl;
    }
    tip.appendChild(el('p', null, b.x));
    tip.appendChild(sayBtn(b.x));
    return tip;
  }


  /* صورة الدرس التمهيدي — صورة واحدة لكل درس، باسم الدرس نفسه (pre-let-0 … pre-sur-5) */
  function preIll(ls) {
    var fig = el('figure', 'pre-ill');
    var img = el('img');
    img.src = 'img/pre/' + ls.id + '.webp';
    img.alt = ls.title;
    img.setAttribute('width', '1200');
    img.setAttribute('height', '900');
    img.setAttribute('loading', 'lazy');
    img.setAttribute('decoding', 'async');
    fig.appendChild(img);
    return fig;
  }

  /* زخرفة هندسية بسيطة (نجمة ثمانية) — ملهاش أي معنى رمزي */
  var ORNAMENT = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">' +
    '<path d="M12 2l2.4 5.1 5.1 2.4-5.1 2.4L12 17l-2.4-5.1L4.5 9.5l5.1-2.4z" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
    '<path d="M12 22l-2.4-5.1L4.5 14.5l5.1-2.4L12 7l2.4 5.1 5.1 2.4-5.1 2.4z" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".55"/>' +
    '</svg>';

  /* ---------- زرار «قول الحرف» (مايك) ---------- */
  function micBtn(ch) {
    var b = el('button', 'btn purple wide mic-btn', '🎤 قول الحرف');
    b.type = 'button';
    if (!window.Mic || !Mic.supported()) { b.style.display = 'none'; return b; }
    var tries = 0;
    b.onclick = function (e) {
      e.preventDefault();
      if (b.disabled) return;
      b.disabled = true;
      var old = b.textContent;
      b.textContent = '🎤 اسمع… قول الحرف';
      if (window.Sound) Sound.unlock();
      Mic.listen(ch).then(function (res) {
        b.disabled = false;
        if (res.ok) {
          b.textContent = '✅ برافو!';
          App.addStars(1);
          if (window.Praise) Praise.show();
          setTimeout(function () { b.textContent = old; }, 2200);
          return;
        }
        if (res.error === 'not-allowed' || res.error === 'service-not-allowed') {
          window.__micBlocked = true;
          wrap.classList.add('is-blocked');
          b.textContent = '🎤 المايك مقفول — اسمح له من المتصفح';
          setTimeout(function () { b.textContent = old; }, 2600);
          return;
        }
        tries++;
        /* المحاولة الغلط مبتعديش ومبتديش نجمة أبدًا — بنسهّل الطلب بس:
           بنقول الحرف ببطء وبنقرب الكلمة، والطفل يفضل يحاول. */
        if (tries >= 2) {
          b.textContent = '🎤 قول معايا بالراحة: ' + ch;
          try { if (window.Voice && Voice.slow) Voice.slow(ch); else if (window.Voice && Voice.say) Voice.say(ch); } catch (e) {}
          setTimeout(function () { b.textContent = old; }, 3000);
          return;
        }
        b.textContent = '🎤 قولها تاني يا بطل';
        setTimeout(function () { b.textContent = old; }, 2400);
      });
    };
    return b;
  }

  function lessonLetter(ls) {
    var m = /^حرف\s+(?:ال)?(.)/.exec(ls.title || '');
    if (m) return m[1];
    var m2 = /^Letter\s+([A-Za-z])/.exec(ls.title || '');
    if (m2) return m2[1];
    return null;
  }

  function plainOf(b) {
    if (b.t === 'lines') return b.x.join(' . ');
    if (b.t === 'list') return (b.title ? b.title + '. ' : '') + b.items.join('. ');
    if (b.t === 'cards') return b.items.map(function (i) { return i.x; }).join('. ');
    if (b.t === 'words') return (b.title ? b.title + '. ' : '') + b.items.join('. ');
    return b.x;
  }


  /* ---------- مخرج بديل دائم لو المايك مقفول أو مش موجود ----------
     ممنوع الطفل يقف في درس ومفيش زرار شغال على الشاشة. */
  function micSkipBtn(onUse) {
    /* التقدّم الأساسي بالإجابة الصح. المخرج ده بيظهر في حالة واحدة بس:
       الجهاز مفيهوش مايك أو المتصفح مش بيدعم السمع — عشان الدرس مايتقفلش خالص. */
    var b = el('button', 'btn ghost wide mic-skip', 'كمّل من غير مايك ←');
    b.type = 'button';
    b.style.display = 'none';
    b.onclick = function (e) {
      if (e && e.preventDefault) e.preventDefault();
      if (typeof onUse === 'function') onUse();
    };
    b.__show = function (why) {
      b.style.display = '';
      b.textContent = why || 'كمّل من غير مايك ←';
    };
    return b;
  }
  /* المايك متاح؟ Web Speech + getUserMedia. لو أي واحد مش موجود، الطفل ميقدرش يتكلم */
  function micUsable() {
    try {
      if (!(window.Mic && Mic.supported && Mic.supported())) return false;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return false;
      return true;
    } catch (e) { return false; }
  }


  /* ---------- سهم إرشاد للمايك ----------
     بيظهر بعد ٤ ثواني لو الطفل مالمسش المايك، وبينطق مرة واحدة بس.
     لمس المايك = الطفل عرف: السهم يختفي. ولو رجع للخطوة تاني، العد يبدأ من جديد. */
  var micGuideSaid = {};
  var MIC_CLIP = 'assets/sounds/mic-guide-1.mp3';
  var SKIP_CLIP = 'assets/sounds/mic-guide-2.mp3';

  /* بيشغّل الكليب المسجّل مرة واحدة؛ لو ما اتحمّلش/ما اشتغلش، ينطق بالصوت الآلي بدلًا منه (مش الاتنين) */
  function playGuideClip(src, k, fallback) {
    if (micGuideSaid[k]) return;
    micGuideSaid[k] = true;
    try { if (window.Sound && Sound.isEnabled && !Sound.isEnabled()) return; } catch (e) {}
    var settled = false;
    function fail() { if (!settled) { settled = true; if (fallback) fallback(); } }
    try {
      var a = new Audio(src);
      a.preload = 'auto';
      window.__guideClip = src;
      window.__guideAudio = a;
      a.onerror = fail;
      var pr = a.play();
      if (pr && pr.then) { pr.then(function () { settled = true; }).catch(fail); }
      else { settled = true; }
    } catch (e) { fail(); }
  }

  var MIC_HAND = '<svg viewBox="0 0 80 96" aria-hidden="true" focusable="false">' +
    '<g fill="#F7C99B" stroke="#3E3226" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">' +
      '<rect x="8" y="8" width="18" height="56" rx="9" transform="rotate(-14 17 36)"/>' +
      '<rect x="22" y="44" width="44" height="46" rx="18"/>' +
      '<rect x="56" y="56" width="16" height="26" rx="8" transform="rotate(20 64 69)"/>' +
    '</g>' +
    '<g fill="#F7C99B" stroke="none">' +
      '<rect x="8" y="8" width="18" height="56" rx="9" transform="rotate(-14 17 36)"/>' +
      '<rect x="22" y="44" width="44" height="46" rx="18"/>' +
      '<rect x="56" y="56" width="16" height="26" rx="8" transform="rotate(20 64 69)"/>' +
    '</g>' +
    '<rect x="26" y="80" width="38" height="14" rx="7" fill="#FF4A2E" stroke="#3E3226" stroke-width="6"/>' +
  '</svg>';

  /* إيد بإصبع مرفوع على الزرار: بتنزل تلمس وتطلع، مع ripple ونبضة للزرار */
  function handOn(btn) {
    if (!btn) return null;
    btn.classList.add('mg-host');
    var h = el('div', 'mg-hand', MIC_HAND);
    var r = el('span', 'mg-ripple');
    btn.appendChild(h);
    btn.appendChild(r);
    return { hand: h, ripple: r, btn: btn };
  }

  function attachMicGuide(micWrap, skipBtn, sayText, key) {
    if (!micWrap) return null;
    var micBtn = micWrap.querySelector('.mic-round');
    var hMic = handOn(micBtn), hSkip = handOn(skipBtn);
    var timer = null, touched = false, wasVis = false, blocked = false;
    function hide() {
      micWrap.classList.remove('mg-on');
      if (hMic) { hMic.hand.classList.remove('is-on'); hMic.btn.classList.remove('mg-pulse'); }
      if (hSkip) { hSkip.hand.classList.remove('is-on'); hSkip.btn.classList.remove('mg-pulse'); }
    }
    function say(text, k) {
      if (micGuideSaid[k]) return;          /* مرة واحدة بس — مش كل شوية */
      micGuideSaid[k] = true;
      try { if (window.Speak) Speak.arabic(text); } catch (e) {}
    }
    function smooth() {
      try { return (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) ? 'auto' : 'smooth'; } catch (e) { return 'auto'; }
    }
    function show() {
      if (blocked) {
        hide();
        if (hSkip) { hSkip.hand.classList.add('is-on'); hSkip.btn.classList.add('mg-pulse'); }
        if (skipBtn) { try { skipBtn.scrollIntoView({ block: 'center', behavior: smooth() }); } catch (e) {} }
        playGuideClip(SKIP_CLIP, key + '-skip', function () { say('اضغط هنا وكمّل', key + '-skip-say'); });
        return;
      }
      if (touched) return;
      if (hMic) { hMic.hand.classList.add('is-on'); hMic.btn.classList.add('mg-pulse'); micWrap.classList.add('mg-on'); }
      try { micWrap.scrollIntoView({ block: 'center', behavior: smooth() }); } catch (e) {}
      playGuideClip(MIC_CLIP, key + '-mic', function () { say('دوس على الزرار ده وقول: ' + sayText, key + '-mic-say'); });
    }
    function arm() {
      var vis = !!(micWrap.parentNode && micWrap.parentNode.offsetParent) || !!micWrap.offsetParent;
      clearTimeout(timer);
      if (!vis) { hide(); wasVis = false; return; }   /* الخطوة مش معروضة */
      if (!wasVis) { wasVis = true; touched = false; } /* رجع للخطوة: نعيد العد */
      if (touched) return;
      timer = setTimeout(show, 4000);
    }
    function stop() { touched = true; clearTimeout(timer); hide(); }
    micWrap.addEventListener('pointerdown', stop, true);
    micWrap.addEventListener('click', stop, true);
    document.addEventListener('micblocked', function () {
      blocked = true; clearTimeout(timer); show();
    });
    return { arm: arm, hide: hide, stop: stop };
  }

  /* ---------- كارت «كرّر ورايا» الموحّد ---------- */
  function micCard(targets, labelText, ariaLabel, onCorrect) {
    var wrap = el('div', 'mic-wrap');
    var mic = el('button', 'mic-round', MIC_SVG);
    mic.type = 'button';
    mic.setAttribute('aria-label', ariaLabel || ('قول ' + labelText));
    var base = 'دوس على المايك وقول ' + labelText;
    var hint = el('div', 'mic-hint', base);
    if (!window.Mic || !Mic.supported()) {
      var noMic = el('div', 'mic-hint', 'المايك مش شغال — لازم تسمعني عشان تكمّل');
      wrap.appendChild(noMic);
      return wrap;
    }
    var tries = 0;
    mic.onclick = function (e) {
      e.preventDefault();
      if (mic.disabled) return;
      mic.disabled = true;
      mic.classList.add('is-listening');
      hint.textContent = 'بيسمعك… قول ' + labelText;
      if (window.Sound) Sound.unlock();
      Mic.listen(targets).then(function (res) {
        mic.disabled = false;
        mic.classList.remove('is-listening');
        if (res.ok) {
          mic.classList.add('is-ok');
          hint.textContent = 'برافو! سمعتك';
          App.addStars(1);
          var _pp = window.Praise ? Praise.show() : null;
          /* الانتقال يستنى الصوت يخلص (مدة الملف الحقيقية) + ٣٠٠ms، أو لمسة تخطّي */
          if (onCorrect) { if (_pp && _pp.then) _pp.then(function () { onCorrect(); }); else setTimeout(function () { onCorrect(); }, 1500); }
          setTimeout(function () { mic.classList.remove('is-ok'); hint.textContent = base; }, 2200);
          return;
        }
        var _blockedErr = ['not-allowed','service-not-allowed','NotFoundError','DevicesNotFoundError','NotReadableError','SecurityError','AbortError'];
        if (_blockedErr.indexOf(res.error) >= 0) {
          window.__micBlocked = true;
          wrap.classList.add('is-blocked');
          try { document.dispatchEvent(new CustomEvent('micblocked')); } catch (e2) {}
          hint.textContent = 'المايك مش شغال — لازم تسمعني عشان تكمّل';
          setTimeout(function () { hint.textContent = base; }, 2600);
          return;
        }
        tries++;
        /* مفيش عدّاد محاولات ولا تقدّم من غير إجابة صح — الطفل يفضل يحاول */
        hint.textContent = 'قولها تاني يا بطل';
        setTimeout(function () { hint.textContent = base; }, 2400);
      });
    };
    wrap.appendChild(mic);
    wrap.appendChild(hint);
    return wrap;
  }

  /* ---------- إيه اللي الطفل يكرّره في درس تمهيدي ---------- */
  function repeatTarget(ls) {
    var t = ls.title || '';
    var m = /^حرف\s+(.)/.exec(t);
    if (m) return { targets: m[1], label: 'الحرف', aria: 'قول الحرف' };
    m = /^رقم\s+\S+\s*·\s*(.+)$/.exec(t);
    if (m) return { targets: [m[1].trim(), m[1].trim().replace(/^ال/, '')], label: 'الرقم', aria: 'قول الرقم' };
    m = /^لون\s+(.+)$/.exec(t);
    if (m) return { targets: [m[1].trim(), m[1].trim().replace(/^ال/, '')], label: 'اللون', aria: 'قول اللون' };
    m = /^شكل\s+(.+)$/.exec(t);
    if (m) return { targets: [m[1].trim(), m[1].trim().replace(/^ال/, '')], label: 'الشكل', aria: 'قول الشكل' };
    m = /^سورة\s+(.+)$/.exec(t);
    if (m) return { targets: ['سورة ' + m[1], m[1], m[1].replace(/^ال/, '')], label: 'اسم السورة', aria: 'قول اسم السورة' };
    m = /^Number\s+(\d+)\s*·\s*(.+)$/.exec(t);
    if (m) return { targets: [m[2].trim()], label: 'الرقم بالإنجليزي', aria: 'قول الرقم' };
    m = /^([A-Za-z][A-Za-z' ]*)\s*·\s*(.+)$/.exec(t);
    if (m) return { targets: [m[1].trim()], label: 'الكلمة بالإنجليزي', aria: 'قول الكلمة' };
    if (ls.say) return { targets: ls.say, label: 'الكلمة', aria: 'قول الكلمة' };
    if (ls.kind === 'مهارة يد') {
      var words = t.split(/\s+/).filter(function (w) { return w.length >= 3; })
        .map(function (w) { return w.replace(/^ال/, ''); });
      return { targets: [t].concat(words), label: 'الكلمة', aria: 'قول اسم المهارة' };
    }
    return null;
  }

  /* النجمة بتطلع لوحدها أول ما الطفل يخلص الدرس، مرة واحدة بس */
  function awardLesson(ls, levelId, btn, host, bookId, idx) {
    /* الدرس خلص: آخر خطوة تتعلّم خلصت عشان زرار «خلّص الدرس» يبقى مفعّل */
    if (host && host.querySelector) {
      var sw = host.querySelector('.steps');
      if (sw && sw.__finish) sw.__finish();
    }
    if (btn && btn.__done) return;      /* مرة واحدة بس لكل فتحة درس */
    if (btn) btn.__done = true;
    var key = 'dars_' + ls.id;
    if (!state.learned[key]) {
      App.markLearned(key);
      App.addStars(1);
      if (window.Praise) Praise.show();
    }
    /* النجمة طلعت خلاص: الزرار مش محتاج يفضل واخد مساحة */
    if (btn) { btn.style.display = 'none'; }
    /* المايك مقفول؟ مفيش انتقال تلقائي — «التالي» بس */
    if (!window.__micBlocked && host && bookId != null) { try { autoNext(host, levelId, bookId, +idx); } catch (e) {} }
    if (App.checkLevelUp) { try { App.checkLevelUp(levelId); } catch (e) {} }
    /* أكتر من طفل؟ نسلّم الدور بالاسم */
    if (window.Turn && App.profiles && App.profiles().length > 1) {
      var nxt = Turn.nextOf(App.currentProfileId ? App.currentProfileId() : null);
      if (nxt) setTimeout(function () { Turn.show(nxt); }, 900);
    }
  }

  /* الدرس اللي بعده في نفس المستوى (بترتيب المواد والكتب) */
  function nextInLevel(levelId, bookId, idx) {
    var lv = null;
    for (var i = 0; i < CURRICULUM.length; i++) if (CURRICULUM[i].id === levelId) lv = CURRICULUM[i];
    if (!lv) return null;
    var flat = [];
    (lv.subjects || []).forEach(function (su) {
      (su.books || []).forEach(function (bk) {
        (bk.lessons || []).forEach(function (ls, k) { flat.push({ book: bk.id, idx: k, title: ls.title }); });
      });
    });
    for (var j = 0; j < flat.length; j++) {
      if (flat[j].book === bookId && flat[j].idx === idx) return flat[j + 1] || null;
    }
    return null;
  }

  /* شريط الانتقال التلقائي: عدّاد + «استنى» — مفيش انتقال من غير مخرج */
  var autoTimer = null;
  window.__clearAutoNext = function () {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    document.body.classList.remove('nextbar-on');
    var olds = document.querySelectorAll('.next-bar');
    for (var i = 0; i < olds.length; i++) olds[i].remove();
  };
  /* الزرار الأساسي في خطوة المايك يتثبّت فوق التاب بار بـ١٦px — بنقيس ونظبط الإزاحة */
  function pinNext(host, tries, sel) {
    if (tries == null) tries = 4;
    try {
      var btn = host.querySelector(sel || '.steps-next');
      var tabs = document.querySelector('#tabs');
      if (!btn || !tabs) return;
      var want = tabs.getBoundingClientRect().top - 16 - btn.getBoundingClientRect().height;
      var cur = btn.getBoundingClientRect().top;
      var cb = parseFloat(getComputedStyle(btn).bottom) || 0;
      var next = Math.max(0, cb + (cur - want));
      btn.style.bottom = Math.round(next) + 'px';
      /* القياس بعد الرسم — بنكرر لحد ما الفرق يبقى بكسل واحد */
      if (tries > 0 && Math.abs(cur - want) > 1) {
        requestAnimationFrame(function () { pinNext(host, tries - 1, sel); });
      }
    } catch (e) {}
  }
  window.addEventListener('resize', function () { var h = document.querySelector('.letter-page.mic-step'); if (h) setTimeout(function () { pinNext(h); }, 120); });

  function autoNext(host, levelId, bookId, idx) {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    var nx = nextInLevel(levelId, bookId, idx);
    if (!nx) return;                      /* آخر درس في المستوى: شاشة المستوى بتتكفل */
    var olds = document.querySelectorAll('.next-bar');
    for (var oi = 0; oi < olds.length; oi++) olds[oi].remove();
    var bar = el('div', 'next-bar');
    var t = el('div', 'nb-t', 'الدرس اللي بعده: ' + nx.title);
    var s2 = el('div', 'nb-s');
    /* R10: مفيش عدّاد ومفيش انتقال لوحده — الطفل هو اللي يدوس */
    s2.textContent = 'جاهز لما تحب';
    var stay = el('button', 'btn sun nb-stay', 'يلا نكمّل ←');
    stay.type = 'button';
    bar.appendChild(t); bar.appendChild(s2); bar.appendChild(stay);
    /* جوه التدفق تحت المحتوى مباشرة: مفيش أي تغطية، والصفحة بتعمل سكرول ليه */
    /* R10/R11: مفيش شريط منفصل — زر الدرس الجاي جوّه لوحة النهاية */
    bar.style.display = 'none';
    /* الشخصية والفقاعة بيخلصوا شغلهم هنا — الشريط أهم وميلمسهمش */
    try { if (window.LevelKid) LevelKid.hide(); } catch (e) {}
    /* الزرار الأساسي بيختفي بعد ما الدرس يخلص — الشريط بياخد مكانه */
    /* R10: مفيش زرارين لنفس الحاجة — «التالي» بيختفي والشريط هو الفعل الوحيد */
    try { window.__lessonDone = true; } catch (e) {}
    try {
      var _nxs = document.querySelectorAll('.steps-next, .steps-lock');
      for (var _ni = 0; _ni < _nxs.length; _ni++) _nxs[_ni].style.display = 'none';
    } catch (e) {}
    /* كارت الفوز: الطفل لازم يشوف إنه كسب حاجة */
    try {
      if (!host.querySelector('.win-card')) {
        var wc = el('div', 'win-card');
        var starWrap = el('div', 'wc-starwrap');
        var svg = '<svg viewBox="0 0 24 24" width="96" height="96" aria-hidden="true"><path d="M12 1.8l3.1 6.3 6.9 1-5 4.9 1.2 6.9L12 17.6 5.8 20.9 7 14 2 9.1l6.9-1z" fill="#F5B731" stroke="#C98F00" stroke-width="1.1" stroke-linejoin="round"/></svg>';
        starWrap.innerHTML = svg + '<span class="wc-sp s1">✦</span><span class="wc-sp s2">✦</span><span class="wc-sp s3">✦</span>';
        wc.appendChild(starWrap);
        wc.appendChild(el('div', 'wc-t', 'برافو يا بَطَل!'));
        wc.appendChild(el('div', 'wc-s', 'خلصت الدرس وكسبت نجمة'));
        /* R11: عدد نجوم الدرس (كل خطوة = نجمة) — مقيس من نقاط الخطوات نفسها */
        var stN = 0, stD = 0;
        try {
          var swN = host.querySelector('.steps');
          if (swN && swN.__count) { stN = swN.__count(); for (var qN = 0; qN < stN; qN++) if (swN.__done(qN)) stD++; }
        } catch (e) {}
        /* النجوم اللي طلعت فعلاً في الدرس ده (مقيسة من عدّاد النجوم نفسه) */
        var gotN = 0;
        try { gotN = +(window.__lessonStars || 0); } catch (e) { gotN = 0; }
        if (!gotN) gotN = stD;   /* النجوم اللي طلعت فعلاً — مش عدد الخطوات */
        if (gotN) wc.appendChild(el('div', 'wc-s wc-stars', 'نجومك في الدرس: ' + arNum(gotN)));
        /* زر الدرس الجاي — الفعل الوحيد في الشاشة، وبيشتغل بالدوس بس */
        var goNext = el('button', 'btn sun wide wc-next', 'الدرس الجاي: ' + nx.title + ' ←');
        goNext.type = 'button';
        goNext.onclick = function (e) { e.preventDefault(); App.go('#/dars/' + nx.book + '/' + nx.idx); };
        wc.appendChild(goNext);
        host.appendChild(wc);
      }
    } catch (e) {}
    /* الدرس خلص: بلوك المايك والإرشاد والتخطي بيختفوا مع بعض — مفيش إرشاد بيطلب حاجة اختفت */
    try {
      ['.mic-wrap', '.mic-card', '.mic-skip', '.train-card', '.step-h', '.steps-body', '.steps-dots', '.dh-test', '.learn-goal'].forEach(function (q) {
        Array.prototype.forEach.call(document.querySelectorAll(q), function (e) { e.style.display = 'none'; });
      });
    } catch (e) {}
    setTimeout(function () { try { bar.scrollIntoView({ block: 'end' }); } catch (e) {} }, 60);
    /* R10: الزرار هو اللي بينقل — مفيش أي مؤقّت بيمشي لوحده */
    stay.onclick = function (e) { e.preventDefault(); App.go('#/dars/' + nx.book + '/' + nx.idx); };
  }

  /* ---------- صفحة درس الحرف: الحرف → اسمع → قول → تدرّب ---------- */
  var MIC_SVG = '<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="11" rx="3" fill="currentColor" stroke="none"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v4"/><path d="M8.5 22h7"/></svg>';

  /* ---------- بلوك «العب الدرس»: بياخد بيانات اللعبة من الدرس نفسه ---------- */
  function lessonGames(ls, bookId, idx) {
    var g = ls.game || {};
    /* درس كلمة إنجليزية شائعة: لعبة «ابني الكلمة» من الكلمة نفسها */
    (function () {
      if (!/^en-word-/.test(String(ls.id || ''))) return;
      var parts5 = String(ls.title || '').split('·');
      var wEN = (parts5[0] || '').trim();
      var wAR = (parts5[1] || '').trim();
      if (!wEN) return;
      var g5 = {};
      for (var k5 in g) if (Object.prototype.hasOwnProperty.call(g, k5)) g5[k5] = g[k5];
      if (!g5.build || !g5.build.word) g5.build = { word: wEN, emoji: wAR || '💬' };
      g = g5;
    })();

    /* مهارة يد (تمهيدي): لعبة «دوس على الأداة» */
    (function () {
      if (!/^pre-skl-/.test(String(ls.id || ''))) return;
      var T = [['إمساك القلم', '✏️'], ['الخط المستقيم', '📏'], ['الخط المايل', '↗️'], ['الدواير', '⭕'], ['القص بالمقص', '✂️'], ['اللزق والتلوين', '🖍️']];
      var nmS = String(ls.title || '').trim();
      var poolT = T.map(function (x) { return { name: x[0], e: x[1] }; });
      var found = false;
      for (var q = 0; q < poolT.length; q++) if (poolT[q].name === nmS) found = true;
      if (!found) return;
      var g8 = {};
      for (var k8 in g) if (Object.prototype.hasOwnProperty.call(g, k8)) g8[k8] = g[k8];
      g8.tools = { name: nmS, pool: poolT };
      g = g8;
    })();

    /* درس دين وآداب: لعبة «اختار الصح» من سؤال الدرس */
    (function () {
      var Qz = window.ADAB_QUIZ || {};
      var Q = Qz[String(ls.id || '')] || Qz[String(ls.id || '').replace(/^kg[0-9]+-/, '')];
      if (!Q) return;
      var gq2 = {};
      for (var kq2 in g) if (Object.prototype.hasOwnProperty.call(g, kq2)) gq2[kq2] = g[kq2];
      gq2.quiz = Q;
      g = gq2;
    })();

    /* درس سورة (قرآن): لعبة «رتّب كلمات الآية» — من غير صوت خالص */
    (function () {
      var mq = String(ls.title || '').match(/^سورة\s+(.+)$/);
      if (!mq) return;
      var nmQ = mq[1].trim();
      var S = window.SURAHS || {};
      var sd = S[nmQ] || S[String(ls.ref || '').replace(/^سورة\s+/, '').trim()] || null;
      if (!sd || !sd.ayahs || !sd.ayahs.length) return;
      var g9 = {};
      for (var k9 in g) if (Object.prototype.hasOwnProperty.call(g, k9)) g9[k9] = g[k9];
      g9.verse = { name: nmQ, ayahs: sd.ayahs };
      g = g9;
    })();

    /* درس شكل (تمهيدي): لعبة «دوس على الشكل» */
    (function () {
      var ms = String(ls.title || '').match(/^شكل\s*(.+)$/);
      if (!ms) return;
      var EM = { 'دَايْرَة': '⭕', 'مُرَبَّع': '🟥', 'مُثَلَّث': '🔺', 'نَجْمَة': '⭐' };
      var nm = ms[1].trim();
      if (!EM[nm]) return;
      var poolS = Object.keys(EM).map(function (k) { return { name: k, e: EM[k] }; });
      var g7 = {};
      for (var k7 in g) if (Object.prototype.hasOwnProperty.call(g, k7)) g7[k7] = g[k7];
      g7.shapes = { name: nm, pool: poolS };
      g = g7;
    })();

    /* درس لون (تمهيدي): لعبة «دوس على اللون» */
    (function () {
      var mc = String(ls.title || '').match(/^لون\s*(.+)$/);
      if (!mc) return;
      var HEX = { 'أَحْمَر': '#E8453C', 'أَزْرَق': '#2D7FF9', 'أَصْفَر': '#F5C518', 'أَخْضَر': '#35A85B', 'أَبْيَض': '#FFFFFF', 'أَسْوَد': '#1B1B1B' };
      var name = mc[1].trim();
      if (!HEX[name]) return;
      var pool = Object.keys(HEX).map(function (k) { return { name: k, hex: HEX[k] }; });
      var g6 = {};
      for (var k6 in g) if (Object.prototype.hasOwnProperty.call(g, k6)) g6[k6] = g[k6];
      g6.colors = { name: name, pool: pool };
      g = g6;
    })();

    /* درس رقم إنجليزي: بنك أرقام كامل للعبة «اسمع واختار» */
    (function () {
      var mn = String(ls.title || '').match(/^(?:Number|رقم)\s*([0-9٠-٩]+)/);
      if (!mn) return;
      var isAr = /[٠-٩]/.test(mn[1]);
      var num = parseInt(mn[1].replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }), 10);
      if (!num) return;
      var poolN = [];
      var topN = Math.max(10, num);
      for (var z = 1; z <= topN; z++) poolN.push(isAr ? App.arNum(z) : String(z));
      var g4 = {};
      for (var k4 in g) if (Object.prototype.hasOwnProperty.call(g, k4)) g4[k4] = g[k4];
      if (!g4.find || !g4.find.answer) g4.find = { answer: isAr ? App.arNum(num) : String(num), choices: poolN, numPool: poolN };
      /* تمهيدي (أرقام عربية): لعبة تانية — اتتبّع الرقم بإيدك */
      if (isAr && !g4.traceNum) g4.traceNum = num;
      g = g4;
    })();

    /* درس حرف إنجليزي: نفس المحرّك ببيانات إنجليزية */
    (function () {
      var mm = String(ls.title || '').match(/^Letter\s*([A-Za-z])/);
      if (!mm) return;
      var ec = mm[1].toUpperCase();
      var CONF2 = ['OQ', 'IL', 'PR', 'MW', 'CG', 'EF', 'UV'];
      function fam(c) { for (var z = 0; z < CONF2.length; z++) { if (CONF2[z].indexOf(c) >= 0) return z; } return -1; }
      var taught = [];
      try {
        var chn2 = (window.Unlock && Unlock.chain) ? (Unlock.chain('en-letters') || []) : [];
        for (var z2 = 0; z2 < chn2.length; z2++) {
          if (chn2[z2].lesson && chn2[z2].lesson.id === ls.id) break;
          var m2 = /^Letter\s*([A-Za-z])/.exec((chn2[z2].lesson && chn2[z2].lesson.title) || '');
          if (m2) taught.push(m2[1].toUpperCase());
        }
      } catch (e) {}
      var want = taught.length >= 3 ? 4 : (taught.length >= 1 ? 3 : 2);
      var used = {}; used[fam(ec)] = 1;
      var picks = [];
      var src = taught.concat(['B', 'F', 'G', 'J', 'L', 'O', 'Q', 'U', 'V', 'W', 'X', 'Y', 'Z', 'A', 'C', 'D', 'E', 'H', 'I', 'K', 'M', 'N', 'P', 'R', 'S', 'T']);
      for (var z3 = 0; z3 < src.length && picks.length < want - 1; z3++) {
        var c2 = src[z3];
        if (!c2 || c2 === ec || picks.indexOf(c2) >= 0) continue;
        var f2 = fam(c2);
        if (f2 >= 0 && used[f2]) continue;
        picks.push(c2); if (f2 >= 0) used[f2] = 1;
      }
      var g3 = {};
      for (var k3 in g) if (Object.prototype.hasOwnProperty.call(g, k3)) g3[k3] = g[k3];
      if (!g3.trace) g3.trace = ec;
      if (!g3.find || !g3.find.answer) g3.find = { answer: ec, choices: [ec].concat(picks) };
      if (!g3.build) {
        var wl = null;
        try { wl = (typeof EN_ALPHABET !== 'undefined' ? EN_ALPHABET : []).filter(function (x) { return x.ch === ec; })[0]; } catch (e) {}
        if (wl && wl.w && wl.w[0] && wl.w[0][0]) g3.build = { word: wl.w[0][0] };
      }
      g = g3;
    })();

    /* درس حرف: لو مفيش ألعاب متسجلة، نبنيها من الحرف نفسه على المحرّك الموجود */
    (function () {
      /* بس دروس الحروف فعلًا — «حرف X» — مش أي درس بيبدأ بحرف عربي */
      if (!/^حرف\s/.test(String(ls.title || '').trim())) return;
      var ch = String(ls.title || '').replace(/^حرف\s*/, '').trim().charAt(0);
      if (!ch || !/^[\u0621-\u064A]$/.test(ch)) return;
      /* اختيار الخيارات الغلط: ممنوع حرف شبيه في الرسم، ومن الحروف اللي اتدرست قبله،
         وفي أول ٥ دروس نختار الأبعد شكلًا، وبعدها نقرّب التشابه تدريجيًا */
      var CONF = ['اأإآ', 'بتثني', 'جحخعغ', 'دذ', 'رز', 'سش', 'صض', 'طظ', 'فق', 'كلمهو'];
      function bare(c) { return String(c || '').replace(/[\u0640\u064B-\u0652\u0670]/g, '').charAt(0); }
      function groupOf(c) { c = bare(c); for (var q = 0; q < CONF.length; q++) { if (CONF[q].indexOf(c) >= 0) return q; } return -1; }
      var pool = (typeof AR_LETTERS !== 'undefined' && AR_LETTERS ? AR_LETTERS : []).map(function (x) { return x.ch; }).filter(function (c) { return c && c !== ch && groupOf(c) !== groupOf(ch) && groupOf(c) !== -2; });
      /* الحروف اللي قبل الدرس ده في السلسلة */
      var taught = [];
      try {
        var chn = (window.Unlock && Unlock.chain) ? (Unlock.chain('ar-letters') || []) : [];
        for (var q2 = 0; q2 < chn.length; q2++) {
          if (chn[q2].lesson && chn[q2].lesson.id === ls.id) break;
          var tc = String((chn[q2].lesson && chn[q2].lesson.title) || '').replace(/^حرف\s*/, '').trim().charAt(0);
          if (tc && /^[\u0621-\u064A]$/.test(tc)) taught.push(tc);
        }
      } catch (e) {}
      var fromTaught = pool.filter(function (c) { return taught.indexOf(c) >= 0; });
      var base = fromTaught.length >= 3 ? fromTaught : pool;
      var picks = base.slice(0, 3);
      var g2 = {};
      for (var k in g) if (Object.prototype.hasOwnProperty.call(g, k)) g2[k] = g[k];
      if (!g2.trace) g2.trace = ch;
      if (!g2.find || !g2.find.answer) g2.find = { answer: ch, choices: [ch].concat(picks) };
      /* تنقية نهائية: نشيل أي خيار شبيه في الرسم بالحرف المطلوب (أ/ا · ب/ت/ث …) */
      if (g2.find && g2.find.answer && (g2.find.choices || []).length) {
        var gA = groupOf(g2.find.answer);
        var used = {}; used[gA] = 1;
        var keep = [];
        /* تدريج: عدد الخيارات حسب اللي اتدرست قبل كده — ومنجيبش حرف لسه ما اتعلمهوش */
        var want = taught.length >= 3 ? 4 : (taught.length >= 1 ? 3 : 2);
        var cand = taught.filter(function (c) { return c !== g2.find.answer; })
                        .concat((g2.find.choices || []), pool);
        var need = want - 1;
        for (var q3 = 0; q3 < cand.length && keep.length < need; q3++) {
          var cc = cand[q3];
          if (!cc || cc === g2.find.answer || keep.indexOf(cc) >= 0) continue;
          var gq = groupOf(cc);
          if (gq >= 0 && used[gq]) continue;      /* مفيش اتنين من نفس العيلة في سؤال واحد */
          /* لو الخيارات المتدرّسة خلصت، منجيبش حرف جديد غير لو السؤال هيبقى خيار واحد */
          if (keep.length >= Math.max(1, taught.length - 1) && keep.length >= need - 1 && taught.indexOf(cc) < 0 && taught.length >= 3) continue;
          keep.push(cc);
          if (gq >= 0) used[gq] = 1;
        }
        g2.find = { answer: g2.find.answer, choices: [g2.find.answer].concat(keep.slice(0, 3)) };
      }
      g = g2;
    })();

    /* تمهيدي: لعبة تانية لكل نوع درس — ألوان/أشكال/مهارات (دوس على الحاجة) وسور (كمّل الآية) */
    (function () {
      var pid = String(ls.id || '');
      if (pid.indexOf('pre-') !== 0) return;
      var kindP = String(ls.kind || '');
      var nameP = String(ls.title || '').replace(/^(?:لون|شكل|حرف|رقم)\s*/, '').trim();
      var COLOR_ITEMS = {
        'أَحْمَر': [['🍎', 'تُفَّاح'], ['🍓', 'فَرَاوْلَة'], ['🚗', 'عَرَبِيَّة']],
        'أَزْرَق': [['💧', 'مَيَّة'], ['🐳', 'حُوت'], ['🫐', 'تُوت']],
        'أَصْفَر': [['☀️', 'شَمْس'], ['🍌', 'مَوْز'], ['🌟', 'نَجْمَة']],
        'أَخْضَر': [['🌳', 'شَجَرَة'], ['🥒', 'خِيَار'], ['🐸', 'ضِفْدَع']],
        'أَبْيَض': [['🤍', 'قَلْب'], ['🥛', 'لَبَن'], ['☁️', 'سَحَاب']],
        'أَسْوَد': [['🖤', 'قَلْب'], ['🌑', 'قَمَر'], ['⚫', 'كُرَة']]
      };
      var SHAPE_ITEMS = {
        'دَايْرَة': [['⚽', 'كُرَة'], ['🕐', 'سَاعَة'], ['🍪', 'بِسْكوت']],
        'مُرَبَّع': [['📦', 'كَرْتُون'], ['🧇', 'وافِل'], ['🟥', 'مُرَبَّع']],
        'مُثَلَّث': [['🔺', 'مُثَلَّث'], ['🍕', 'بِيتْزا'], ['⛰️', 'جَبَل']],
        'نَجْمَة': [['🌟', 'نَجْمَة'], ['⭐', 'نَجْمَة'], ['✨', 'نَجْمَة']]
      };
      var SKILL_Q = {
        'إمساك القلم': ['إيه اللي بنكتب بيه؟', '✏️'],
        'الخط المستقيم': ['إيه اللي بنعمل بيه خط مستقيم؟', '📏'],
        'الخط المايل': ['إيه اللي شكله خط مايل؟', '↗️'],
        'الدواير': ['إيه اللي شكله دايرة؟', '⭕'],
        'القص بالمقص': ['إيه اللي بنقص بيه؟', '✂️'],
        'اللزق والتلوين': ['إيه اللي بنلوّن بيه؟', '🖍️']
      };
      var gp = {};
      for (var kp in g) if (Object.prototype.hasOwnProperty.call(g, kp)) gp[kp] = g[kp];
      if (kindP === 'لون' && COLOR_ITEMS[nameP]) {
        var cpool = [];
        for (var cn in COLOR_ITEMS) {
          if (!Object.prototype.hasOwnProperty.call(COLOR_ITEMS, cn)) continue;
          COLOR_ITEMS[cn].forEach(function (it) { cpool.push({ name: cn, emoji: it[0], label: it[1] }); });
        }
        gp.items = { q: 'دوس على الحاجة لونها ' + nameP, answer: nameP, pool: cpool };
        g = gp;
        return;
      }
      if (kindP === 'شكل' && SHAPE_ITEMS[nameP]) {
        var spool = [];
        for (var sn in SHAPE_ITEMS) {
          if (!Object.prototype.hasOwnProperty.call(SHAPE_ITEMS, sn)) continue;
          SHAPE_ITEMS[sn].forEach(function (it) { spool.push({ name: sn, emoji: it[0], label: it[1] }); });
        }
        gp.items = { q: 'دوس على الحاجة اللي شكلها ' + nameP, answer: nameP, pool: spool };
        g = gp;
        return;
      }
      if (kindP === 'مهارة يد' && SKILL_Q[nameP]) {
        var tpool = Object.keys(SKILL_Q).map(function (k) { return { name: k, emoji: SKILL_Q[k][1], label: k }; });
        gp.items = { q: SKILL_Q[nameP][0], answer: nameP, pool: tpool };
        g = gp;
        return;
      }
      if (kindP === 'سورة') {
        var mq2 = String(ls.title || '').match(/^سورة\s+(.+)$/);
        var nm2 = mq2 ? mq2[1].trim() : '';
        var S2 = (window.SURAHS || {})[nm2];
        if (S2 && S2.ayahs && S2.ayahs.length) gp.next = { name: nm2, ayahs: S2.ayahs };
        g = gp;
        return;
      }
    })();

    var box = el('div', 'lesson-games');
    box.appendChild(el('div', 'lg-h', 'العب الدرس'));
    var row = el('div', 'lg-row');
    function add(label, cls, run) {
      var b = el('button', 'lg-btn ' + cls, label);
      b.type = 'button';
      b.onclick = run;
      row.appendChild(b);
    }
    var back = '#/dars/' + bookId + '/' + idx;
    if (/^kg1-ar-let-/.test(String(ls.id || '')) && window.GameEngine) {
      add('🎈 اسمع والمس البالونة', 'sun', function () {
        window.__lessonGame = { kind: 'listen', data: { start: ls.id }, back: back };
        location.hash = '#/game/listen';
      });
    }
    if (g.items && g.items.q) {
      add('🖐️ دوس على الحاجة', 'sun', function () {
        window.__lessonGame = { kind: 'items', data: g.items, back: back };
        location.hash = '#/game/items';
      });
    }
    if (g.next && g.next.ayahs) {
      add('🧠 كمّل الآية', 'teal', function () {
        window.__lessonGame = { kind: 'next', data: g.next, back: back };
        location.hash = '#/game/next';
      });
    }
    if (g.trace) {
      add('✍️ اتتبّع ' + g.trace, 'teal', function () { location.hash = '#/trace/' + encodeURIComponent(g.trace); });
    }
    if (g.traceNum) {
      add('✍️ اتتبّع ' + App.arNum(g.traceNum), 'teal', function () { location.hash = '#/trace/num/' + g.traceNum; });
    }
    if (g.find && g.find.answer && (g.find.choices || []).length) {
      add('👂 اسمع واختار', 'sun', function () {
        window.__lessonGame = { kind: 'find', data: g.find, back: back };
        location.hash = '#/game/find';
      });
    }
    if (g.tools && g.tools.name) {
      add('✏️ دوس على الأداة', 'sun', function () {
        window.__lessonGame = { kind: 'tools', data: g.tools, back: back };
        location.hash = '#/game/tools';
      });
    }
    if (g.shapes && g.shapes.name) {
      add('🔺 دوس على الشكل', 'teal', function () {
        window.__lessonGame = { kind: 'shapes', data: g.shapes, back: back };
        location.hash = '#/game/shapes';
      });
    }
    if (g.colors && g.colors.name) {
      add('🎨 دوس على اللون', 'purple', function () {
        window.__lessonGame = { kind: 'colors', data: g.colors, back: back };
        location.hash = '#/game/colors';
      });
    }
    if (g.quiz && g.quiz.q && g.quiz.right) {
      add('✅ اختار الصح', 'green', function () {
        window.__lessonGame = { kind: 'quiz', data: g.quiz, back: back };
        location.hash = '#/game/quiz';
      });
    }
    if (g.verse && g.verse.ayahs && g.verse.ayahs.length) {
      add('📖 رتّب كلمات الآية', 'teal', function () {
        window.__lessonGame = { kind: 'verse', data: g.verse, back: back };
        location.hash = '#/game/verse';
      });
    }
    if (g.build && g.build.word) {
      add('🔤 ابني الكلمة', 'coral', function () {
        window.__lessonGame = { kind: 'build', data: g.build, back: back };
        location.hash = '#/game/build';
      });
    }
    box.appendChild(row);
    return row.children.length ? box : el('div');
  }

  function letterLessonPage(ls, ch, bookId, idx, hostSection) {
    var s = el('section', 'screen letter-page');
    var LW = window.LETTER_WORDS || {};
    var W = LW[ch] || LW[String(ch).replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')] || null;
    var stepsWrap = null;
    function goStep(i) { if (stepsWrap && stepsWrap.__complete) stepsWrap.__complete(i - 1); if (stepsWrap && stepsWrap.__show) stepsWrap.__show(i); }

    /* ---------- خطوة ١: اسمع ----------
       الحرف موجود في صورة الدرس اللي فوق، فمفيش كارت تاني بيعيده.
       الصوت بينطق لوحده أول ما الخطوة تفتح، والطفل بيتشجّع يقول وراه. */
    var step1 = el('div', 'step-card');
    step1.appendChild(el('div', 'step-h', '١) اسمع'));
    var nm = (ls.title || '').replace(/^حرف\s+/, '').replace(/^Letter\s+([A-Za-z]).*/, '$1');
    var sayAlong = el('div', 'say-along');
    sayAlong.appendChild(el('div', 'sa-h', 'قولها معايا'));
    sayAlong.appendChild(el('div', 'sa-ch', ch));
    step1.appendChild(sayAlong);
    /* صورة الدرس بتظهر مرة واحدة بس في رأس الشاشة (الهيرو) — كارت «اسمع» بيعرض
       الحرف/الرقم الكبير، عشان الصورة ما تتكررش مرتين على نفس الشاشة. */

    var listen = el('button', 'btn ghost sm say-again', '🔊 اسمع تاني');
    listen.type = 'button';
    listen.style.display = 'none';
    var keys = [ls.id, 'dars-' + ls.id];
    var listenNote = el('div', 'step-note', 'اسمع من الكبير اللي جنبك');
    listenNote.style.display = 'none';
    var hitKey = null, autoPlayed = false;

    var letterRetried = false;
    function playLetter(auto) {
      if (!hitKey || listen.disabled) return;
      listen.disabled = true;
      if (!auto) listen.textContent = '🔊 بيقول الحرف…';
      if (window.Sound) Sound.unlock();
      /* شبكة أمان: إعادة محاولة صامتة مرة واحدة، وبعدها الخطوة تتفتح —
         مفيش أي نص خطأ بيظهر للطفل. */
      var audioDone = false;
      var guard = setTimeout(function () {
        if (audioDone) return;
        listen.disabled = false;
        listen.textContent = '🔊 اسمع تاني';
        if (!letterRetried) { letterRetried = true; playLetter(auto); return; }
        if (stepsWrap && stepsWrap.__complete) stepsWrap.__complete(0, auto);
      }, 6000);
      Voice.play(hitKey, { onEnd: function () {
        audioDone = true; clearTimeout(guard);
        listen.disabled = false;
        listen.textContent = '🔊 اسمع تاني';
        if (stepsWrap && stepsWrap.__complete) stepsWrap.__complete(0, auto);   /* نجمة لو الطفل هو اللي داس */
        sayAlong.classList.add('is-now');
      } });
    }

    if (window.Voice) {
      var lk = Voice.letterKey(ch);
      if (lk) keys.push(lk);
      Voice.loadIndex().then(function (ix) {
        for (var i2 = 0; i2 < keys.length; i2++) { if (keys[i2] && ix[keys[i2]]) { hitKey = keys[i2]; break; } }
        if (!hitKey) {
          listenNote.textContent = 'اسمع من الكبير اللي جنبك الأول';
          listenNote.style.display = '';
          if (stepsWrap && stepsWrap.__drop) stepsWrap.__drop(0);
          return;
        }
        listen.style.display = '';
        listen.textContent = '🔊 اسمع الحرف';
        listen.onclick = function (e) {
          e.preventDefault();
          playLetter(false);
          /* الدوسة نفسها فعل الطفل — النجمة عليها، مش على انتهاء الصوت */
          try { if (stepsWrap && stepsWrap.__complete) stepsWrap.__complete(0); } catch (e2) {}
        };
        /* النجمة على فعل الطفل: مفيش نطق تلقائي — الطفل يدوس «اسمع الحرف» */
      }).catch(function () { listenNote.style.display = ''; });
    } else { listenNote.style.display = ''; }
    step1.appendChild(listen);
    step1.appendChild(listenNote);

    /* ---------- خطوة ٢: اكتب بإيدك ---------- */
    var step2 = el('div', 'step-card');
    step2.appendChild(el('div', 'step-h', '٢) اكتب'));
    if (window.TracePad) {
      step2.appendChild(TracePad({ guide: ch, title: '✍️ اكتب بإيدك', note: 'اتبع الشكل الرمادي بإصبعك', onDone: function () { goStep(2); } }));
    }

    /* ---------- خطوة ٣: تدرّب + قول ---------- */
    var step3 = el('div', 'step-card');
    step3.appendChild(el('div', 'step-h', '٣) العب واتكلم'));
    if (W) {
      var train = el('div', 'train-card');
      train.appendChild(el('div', 'tr-title', 'تدرّب'));
      var row = el('div', 'tr-row');
      var pic = el('div', 'tr-pic');
      if (W.svg) { pic.innerHTML = W.svg; } else { pic.textContent = W.e || ''; }
      row.appendChild(pic);
      var w = W.w || '';
      var hl = el('div', 'tr-word');
      hl.innerHTML = '<span class="hl">' + w.charAt(0) + '</span>' + w.slice(1);
      row.appendChild(hl);
      train.appendChild(row);
      train.appendChild(el('div', 'tr-note', 'الحرف في أول الكلمة'));
      step3.appendChild(train);
    }
    var doneBtn = el('button', 'btn ' + (state.learned['dars_' + ls.id] ? 'ghost' : 'coral') + ' wide',
      state.learned['dars_' + ls.id] ? '✅ خلّصت الحرف' : '⭐ خلّصت الحرف');
    doneBtn.type = 'button';
    doneBtn.onclick = function (e) {
      e.preventDefault();
      awardLesson(ls, 'pre', doneBtn, hostSection || s, bookId, idx);
    };
    var micWrapL = micCard(ch, 'الحرف', 'قول الحرف', function () { setTimeout(function () { doneBtn.click(); }, 700); });
    step3.appendChild(micWrapL);
    var skipWrapL = micSkipBtn(function () {
      if (stepsWrap && stepsWrap.__finish) stepsWrap.__finish();
      doneBtn.click();
    });
    /* مفيش مخرج من غير مايك — الزر مخفي دايمًا */
    skipWrapL.classList.add('mic-skip-sm');
    try { step3.insertBefore(skipWrapL, micWrapL.nextSibling); } catch (e) { step3.appendChild(skipWrapL); }
    var guideL = attachMicGuide(micWrapL, skipWrapL, ch, ls.id);
    /* المايك اتقفل أو مش موجود: الزرار يتفتح تلقائيًا بدل ما الطفل يقف مكانه */
    document.addEventListener('micblocked', function () {
      if (stepsWrap && stepsWrap.__finish) { try { stepsWrap.__finish(); } catch (e) {} }
    });
    /* R5: إذن المايك — بنطلبه مرة واحدة. مرفوض = بنكمّل تلقائي،
       ولو المتصفح ما ردّش خلال ٢ ثانية بنظهر «كمّل من غير مايك» عشان مفيش طريق مسدود. */
    /* خطوة المايك مابتقفلش «التالي» أبدًا: الزرار شغال و«كمّل من غير مايك» ظاهر دايمًا */
    setTimeout(function () {
      try {
        var cards = [].slice.call(document.querySelectorAll('.step-card'));
        var mi = -1;
        cards.forEach(function (c, k) { if (c.contains(micWrapL)) mi = k; });
        if (mi >= 0 && stepsWrap && stepsWrap.__complete) stepsWrap.__complete(mi, true);   /* المايك لسه ما اتجربش */
        if (skipWrapL && skipWrapL.__show) skipWrapL.__show('كمّل من غير مايك ←');
      } catch (e) {}
    }, 700);
    (function micPermissionPath() {
      /* العيب: لو المايك مش متاح كان بيقفل الدرس لوحده بعد ١٫٢ ثانية —
         الطفل بيشوف «برافو يا بَطَل» ونجمة من غير ما يعمل حاجة.
         دلوقتي بنعرض «كمّل من غير مايك» والطفل هو اللي يدوس. */
      var autoOn = function (msg) {
        skipWrapL.__show(msg);
      };
      var showSkip = function (msg) { skipWrapL.__show(msg); };
      if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) { showSkip('مفيش مايك — كمّل عادي'); return; }
      var settled = false;
      var tmo = setTimeout(function () {
        if (settled) return;
        settled = true;
        showSkip('مفيش مايك — كمّل عادي');
      }, 2000);
      try {
        navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
          settled = true; clearTimeout(tmo);
          try { (st.getTracks ? st.getTracks() : []).forEach(function (t) { t.stop(); }); } catch (e) {}
        }).catch(function () {
          if (settled) return;
          settled = true; clearTimeout(tmo);
          autoOn('المايك مش مسموح — بنكمّل عادي');
        });
      } catch (e) { settled = true; clearTimeout(tmo); autoOn('مش قادر أفتح المايك — بنكمّل عادي'); }
    })();
    doneBtn.style.display = 'none';    /* النجمة والانتقال بيبدأوا بعد النطق أو «خلّص الدرس» */
    step3.appendChild(doneBtn);

    /* بلاش تعليمة تانية لنفس الحاجة — سطر واحد تحت المايك كفاية */

    /* خطوة لعبة حقيقية (المستوى الثاني بس دلوقتي): «اسمع والمس الهدف» من game-engine */
    var stepGame = null;
    var _withGame = /^kg[12]-ar-let-\d\d$/.test(String(ls.id || ''));
    /* دروس الحروف في التمهيدي: لعبتين من المحرك المسجّل (اسمع واختار + أول حرف) */
    var _preLet = /^pre-let-\d+$/.test(String(ls.id || '')) || /^en-l[12]-/.test(String(ls.id || ''));
    if (_withGame && window.GameEngine && window.GameEngine.listenTarget) {
      stepGame = el('div', 'step-card');
      stepGame.appendChild(el('div', 'step-h', '٤) العب'));
      var gameHost = el('div', 'ge-host');
      stepGame.appendChild(gameHost);
      var mounted = false;
      stepGame.__mount = function () {
        if (mounted) return;
        mounted = true;
        try { window.__lessonGame = { data: { start: ls.id } }; } catch (e) {}
        var finishAll = function () { if (stepsWrap && stepsWrap.__complete) stepsWrap.__complete(3); };
        try {
          window.GameEngine.listenTarget(gameHost, function () {
            /* بعد جولة الحروف: جولة الصور في نفس المكان */
            if (window.GameEngine.listenPicture) { gameHost.innerHTML = ''; window.GameEngine.listenPicture(gameHost, finishAll); }
            else finishAll();
          });
        } catch (e) { finishAll(); }
      };
    }

    var preLetGames = [];
    if (_preLet && window.startGame) {
      (/^en-l[12]-/.test(String(ls.id || '')) ? ['read', 'build'] : ['find', 'first']).forEach(function (k) {
        var box = el('div', 'step-card');
        box.appendChild(el('div', 'step-h', (preLetGames.length ? '٥' : '٤') + ') العب'));
        var h = el('div', 'ge-host');
        box.appendChild(h);
        var mounted = false;
        box.__mount = function () {
          if (mounted) return;
          mounted = true;
          try { window.startGame(k, h, function () { if (stepsWrap && stepsWrap.__complete) stepsWrap.__complete(3 + preLetGames.indexOf(box)); }); } catch (e) {}
        };
        preLetGames.push(box);
      });
    }
    if (window.LessonSteps) {
      var stepList = [
          { node: step1, todo: 'اسمع الحرف' },
          { node: step2, todo: 'اكتب الحرف بإيدك' },
          { node: step3, done: !stepGame && !preLetGames.length }
        ];
      if (stepGame) stepList.push({ node: stepGame, done: true });
      preLetGames.forEach(function (b) { stepList.push({ node: b, done: true }); });
      stepsWrap = LessonSteps({ steps: stepList,
        /* التمهيدي: خطوتين (كلمة+صورة وصفحة الكتاب) بيتضافوا بعد البناء —
           بنحجز مكانهم في المؤشر عشان يبان ٧ من أول فريم */
        extraDots: /^pre-/.test(String(ls.id || '')) ? 2 : 0,
        storeKey: (window.stepsKey ? window.stepsKey(ls.id) : ('rodaty_steps_' + ls.id)),
        doneUpTo: (function () { try { return +((window.stepsGet ? window.stepsGet(ls.id) : localStorage.getItem('rodaty_steps_' + ls.id)) || 0); } catch (e) { return 0; } })(),
        onStep: function (i) {
          if (i === 3 && stepGame && stepGame.__mount) stepGame.__mount();
          var _nd = stepList[i] && stepList[i].node;
          if (_nd && _nd.__mount) _nd.__mount();
          if (guideL) guideL.arm();
          /* آخر خطوة (اللعب والكلام): نخفي صورة الدرس الكبيرة عشان المايك والتخطي يبانوا فوق الزرار */
          try {
            var _ill = (hostSection && hostSection.querySelector) ? hostSection.querySelector('.pre-ill') : null;
            if (_ill) _ill.style.display = (i === 2) ? 'none' : '';
            /* خطوة الكتابة: صورة أصغر + زرار تحت الكانفس مش فوقه */
            if (hostSection && hostSection.classList) {
              hostSection.classList.toggle('writing-step', i === 1);
              hostSection.classList.toggle('listen-step', i === 0);
              hostSection.classList.toggle('mic-step', i === 2);
              if (i === 2) setTimeout(function () { pinNext(hostSection, 5); }, 80);
            }
          } catch (e) {}
          /* آخر خطوة: الألعاب تطلع فوق الزرار — الطفل يشوف اللي المفروض يعمله قبل الزرار المقفول */
          try {
            var g = (hostSection && hostSection.querySelector) ? hostSection.querySelector('.lesson-games') : null;
            var nx = stepsWrap ? stepsWrap.querySelector('.steps-next') : null;
            if (g && nx) {
              if (i === 2 && g.parentNode !== stepsWrap) stepsWrap.insertBefore(g, nx);
              else if (i !== 2 && g.parentNode === stepsWrap) hostSection.appendChild(g);
            }
          } catch (e) {}
        },
        onLast: function () {
          doneBtn.click();
          /* «خلّص الدرس» لازم يوصّل مكان حتى لو المايك مقفول (مفيش انتقال تلقائي ساعتها) */
          var nx0 = nextInLevel('pre', bookId, +idx);
          if (nx0 && window.__micBlocked) setTimeout(function () { App.go('#/dars/' + nx0.book + '/' + nx0.idx); }, 700);
        } });
      s.appendChild(stepsWrap);
      s.__stepsWrap = stepsWrap;   /* عشان نلاقي مكان الزرار من برّه */
    } else {
      s.appendChild(step1); s.appendChild(step2); s.appendChild(step3);
    }
    return s;
  }

  S.micBtn = micBtn;

  /* R11: نجوم الدرس — بنعدّ النجوم اللي طلعت في الدرس ده من أول ما فتح */
  function lessonStarHook() {
    window.__lessonStars = 0;
    if (window.__lessonStarHook) return;
    window.__lessonStarHook = true;
    var orig = App.addStars;
    App.addStars = function (n) {
      try { window.__lessonStars = (window.__lessonStars || 0) + (+n || 0); } catch (e) {}
      return orig.apply(App, arguments);
    };
  }

  S.dars = function (bookId, idx) {
    try { lessonStarHook(); window.__lessonDone = false; } catch (e) {}
    var f = findBook(bookId);
    var s = el('section', 'screen');
    if (!f || !(f.book.lessons || []).length) return S.home();
    var bk = f.book, ls = bk.lessons[+idx];
    if (!ls) return S.book(bookId);
    state.lastBook = bookId;
    state.lastLesson = { book: bookId, idx: +idx };
    window.__lsKeys = [ls.id, 'dars-' + ls.id];
    App.save();

    /* مسار واحد بس — الطفل مش محتاج شجرة تنقّل */
    s.appendChild(crumbs([{ label: f.subject.name }]));

    /* صورة الدرس التمهيدي: بتظهر مع درسها بالظبط، فوق الشرح */
    if (/^pre-/.test(ls.id)) s.appendChild(preIll(ls));

    /* درس حرف؟ صفحة الحرف ليها تخطيطها الخاص: الحرف → اسمع → قول → تدرّب */
    var _lch = lessonLetter(ls);
    if (_lch) {
      var lp = letterLessonPage(ls, _lch, bookId, idx, s);
      Array.prototype.slice.call(lp.childNodes).forEach(function (n) { s.appendChild(n); });
      s.classList.add('letter-page');   /* الكلاس لازم يكون على الشاشة نفسها */
      /* درس الحرف بيرجع هنا قبل الهيدر، فزرار الاختبار بيتحط هنا */
      try {
        if (window.Tests && Tests.has(ls.id)) {
          var lpTest = el('button', 'btn teal dh-test letter-test', (window.SVGI ? SVGI('test', 17) : '') + 'اختبر نفسك');
          lpTest.type = 'button';
          lpTest.setAttribute('aria-label', 'اختبر نفسك في الدرس');
          lpTest.onclick = function () { window.__lastBook = bookId; window.__lastIdx = idx; App.go('#/test/' + ls.id); };
          /* مكانه في التدفق جوه كارت الخطوة اللي فيه «اسمع تاني» — مش فوق الرسم */
          /* الليبل «قولها معايا» بره الكادر — عشان حرف زي «أ» ما يلمسوش */
          try {
            var tileEl = s.querySelector('.say-along');
            var lblEl = tileEl ? tileEl.querySelector('.sa-h') : null;
            if (tileEl && lblEl && tileEl.parentNode) tileEl.parentNode.insertBefore(lblEl, tileEl);
          } catch (e) {}
          var nxb = s.querySelector('.steps-next');
          if (nxb && nxb.parentNode) nxb.parentNode.insertBefore(lpTest, nxb);
          else s.appendChild(lpTest);
          lpTest.style.position = 'static';
          lpTest.style.margin = '10px auto 4px';

        }
      } catch (e) {}
      /* شاشة الدرس ٣ حاجات بس: الحرف · المايك · زرار واحد. الألعاب مكانها تاب «ألعاب» */
      return s;
    }

    /* صورة الدرس: بتظهر بس لو الملف موجود فعلاً في assets/img/kg1/<id>.webp */
    var lessonPic = null;
    if (ls.id && window.IMG_IDS && IMG_IDS[ls.id]) {
      lessonPic = document.createElement('img');
      lessonPic.className = 'lesson-pic';
      lessonPic.alt = '';
      lessonPic.setAttribute('loading', 'lazy');
      lessonPic.src = 'assets/img/kg1/' + ls.id + '.webp';
      lessonPic.onerror = function () { if (this.parentNode) this.parentNode.removeChild(this); };
    }

    var head = el('div', 'dars-head ' + ls.color);
    if (lessonPic) head.appendChild(lessonPic);
    head.appendChild(el('div', 'dh-e', ls.emoji));
    head.appendChild(el('div', 'dh-t', ls.title));
    head.appendChild(el('div', 'dh-k', ls.kind));
    /* زرار سمع ثابت في رأس الدرس: خطوة «اسمع» بتتقدّم لوحدها، فمن غير الزرار ده
       الطفل ميفضلش عنده طريقة يسمع الدرس تاني */
    var dhListen = el('button', 'btn dh-listen', '🔊 اسمع الدرس');
    dhListen.type = 'button';
    dhListen.setAttribute('aria-label', 'اسمع شرح الدرس');
    if (window.Voice) { Voice.bind(dhListen, [ls.id, 'dars-' + ls.id]); } else { dhListen.style.display = 'none'; }
    head.appendChild(dhListen);
    /* اختبار الدرس: بيظهر بس لو الدرس ليه أسئلة في البنك */
    try {
      var dhTools = null;
      function tools() { if (!dhTools) { dhTools = el('div', 'dh-tools'); head.appendChild(dhTools); } return dhTools; }
      if (window.Tests && Tests.has(ls.id)) {
        var dhTest = el('button', 'btn teal dh-test', (window.SVGI ? SVGI('test', 17) : '') + 'اختبر نفسك');
        dhTest.type = 'button';
        dhTest.setAttribute('aria-label', 'اختبر نفسك في الدرس');
        dhTest.onclick = function () { window.__lastBook = bookId; window.__lastIdx = idx; App.go('#/test/' + ls.id); };
        tools().appendChild(dhTest);
      }
      /* درس سورة: زرار يفتح صفحة السورة (سماع وترديد آية آية) */
      if (ls.surah_number) {
        var dhSura = el('button', 'btn teal dh-sura', (window.SVGI ? SVGI('sura', 17) : '') + 'افتح السورة');
        dhSura.type = 'button';
        dhSura.setAttribute('aria-label', 'افتح صفحة السورة');
        dhSura.onclick = function () { App.go('#/sura/' + ls.surah_number); };
        tools().appendChild(dhSura);
      }
    } catch (e) {}
    s.appendChild(head);

    s.classList.add('dars-num');   /* درس رقم/حكاية: تخطيط مضغوط، صفر سكرول */
    /* ---------- خطوات الدرس: ١ اسمع · ٢ افهم · ٣ اكتب · ٤ العب واتكلم ---------- */
    var stepsWrap = null;
    function goStep(i) { if (stepsWrap && stepsWrap.__complete) stepsWrap.__complete(i - 1); if (stepsWrap && stepsWrap.__show) stepsWrap.__show(i); }
    var KEY_AR = ['\u0661', '\u0662', '\u0663', '\u0664', '\u0665'];

    /* ١) اسمع — بس لو فيه مقطع مسجّل للدرس */
    var stepListen = el('div', 'step-card');
    var all = el('button', 'btn teal wide', '🔊 دوس واسمع');
    all.type = 'button';
    stepListen.appendChild(all);
    var listenNote = el('div', 'step-note', 'اسمع من الكبير اللي جنبك');
    listenNote.style.display = 'none';
    stepListen.appendChild(listenNote);
    var hasAudio = !!window.Voice, autoSpoken = false;
    if (window.Voice) {
      /* الكليبات أحيانًا متسجّلة باسم مختصر من غير بادئة المستوى (adab-nazafa بدل kg2-adab-nazafa) */
      /* كليبات التمهيدي الجديدة (Achernar): <id>-intro / -word / -tip */
      var lk = [ls.id, 'dars-' + ls.id, ls.id + '-intro', ls.id + '-word', 'dars-' + ls.id + '-intro'];
      var shortId = String(ls.id).replace(/^kg[0-9]+-/, '');
      if (shortId && shortId !== ls.id) { lk.push(shortId, 'dars-' + shortId); }
      /* دروس الأرقام: الكليب متسجّل باسم ar-num-l01 (بحرف l) مش ar-num-01 */
      var _mn = /(?:^|-)num-(\d\d)$/.exec(String(ls.id));
      if (_mn) { lk.push('ar-num-l' + _mn[1], 'dars-ar-num-l' + _mn[1]); }
      /* حارس خطوة السماع — عشان الطفل مايقفش في أول خطوة لو الصوت مش شغال:
         ١) مفيش تقدّم في الصوت خلال ٦ ثواني من الدوسة → الخطوة تتفتح على طول.
         ٢) الصوت بدأ وبعدين وقف → نستنى لحد ٣٠ ثانية. */
      function _listenStuck() {
        return !stepsWrap || !stepsWrap.__done || !stepsWrap.__done(0);
      }
      var _lgStart = setTimeout(function () {
        if (!_listenStuck()) return;
        try { console.log('listen_nostart', ls.id, '6s'); } catch (e) {}
        goStep(1);
      }, 6000);
      var _lgStall = null;
      all.addEventListener('click', function () {
        if (_lgStart) clearTimeout(_lgStart);
        if (_lgStall) clearTimeout(_lgStall);
        _lgStart = setTimeout(function () {
          var a = window.__voiceAudio;
          var moved = !!(a && a.currentTime > 0.2);
          if (!_listenStuck() || moved) return;
          try { console.log('listen_nostart', ls.id, '6s'); } catch (e) {}
          goStep(1);
        }, 6000);
        _lgStall = setTimeout(function () {
          if (!_listenStuck()) return;
          try { console.log('listen_timeout', ls.id, '30s'); } catch (e) {}
          goStep(1);
        }, 30000);
      });
      Voice.loadIndex().then(function (ix) {
        if (!(lk.some(function (k) { return ix[k]; }))) {
          all.style.display = 'none';
          if (stepsWrap && stepsWrap.__drop) stepsWrap.__drop(0);
        } else if (!autoSpoken) {
          /* نطق تلقائي أول ما الدرس يفتح — الطفل مايحتاجش يدوس عشان يسمع */
          autoSpoken = true;
          setTimeout(function () { try { all.click(); } catch (e) {} }, 450);
        }
      }).catch(function () {});
    } else { all.style.display = 'none'; }

    /* ٢) افهم — الآيات آيتين في كل خطوة (نص كبير، من غير سكرول) */
    var stepUnderstand = null, verseSteps = [];
    if ((ls.blocks || []).length) {
      var vIdx = {};
      var mainCard = null;
      ls.blocks.forEach(function (b) {
        var aud = null;
        if (b.t === 'verse' && window.SURAHS) {
          var nm = String(b.ref || '').replace(/^سورة\s+/, '').trim();
          var sd = window.SURAHS[nm];
          if (sd && sd.n) {
            /* رقم الآية الحقيقي من المرجع (١٧:١٠٢ مش ١) — الأرقام في المرجع عربية */
            var _start = null;
            var _m = /(?:الآيات|الآية|آية)\s*([٠-٩]+)/.exec(String(b.ref || ''));
            if (_m) {
              var _ar = '٠١٢٣٤٥٦٧٨٩';
              _start = 0;
              for (var _c = 0; _c < _m[1].length; _c++) _start = _start * 10 + _ar.indexOf(_m[1].charAt(_c));
            }
            if (_start) vIdx[sd.n] = _start - 1;
            vIdx[sd.n] = (vIdx[sd.n] || 0) + 1;
            aud = { sura: sd.n, ayah: vIdx[sd.n] };
          }
        }
        if (b.t === 'verse' && /\uFD3F/.test(String(b.x || ''))) {
          ayahChunks(String(b.x), 2).forEach(function (chunk) {
            var card = el('div', 'step-card step-verse');
            card.appendChild(blockEl({ t: 'verse', ref: b.ref, noRef: true, x: chunk }, aud));
            verseSteps.push(card);
          });
          return;
        }
        if (!mainCard) mainCard = el('div', 'step-card');
        mainCard.appendChild(blockEl(b, aud));
      });
      if (mainCard) stepUnderstand = mainCard;
    }

    /* ٣) اكتب — اللوحة */
    var stepWrite = null;
    if (window.TracePad && f.level.id === 'pre' && ls.kind === 'رقم') {
      var nm2 = /^رقم\s+(\S+)/.exec(ls.title || '');
      var dig = nm2 ? arNum(parseInt(nm2[1], 10) || nm2[1]) : '';
      stepWrite = el('div', 'step-card');
      stepWrite.appendChild(TracePad({ guide: dig, title: '✍️ اكتب الرقم بإيدك', note: 'اتبع الشكل الرمادي بإصبعك', onDone: function () { goStep(3); } }));
    } else if (window.TracePad && f.level.id === 'pre' && ls.kind === 'مهارة يد') {
      var g = 'free';
      if (/المستقيم/.test(ls.title)) g = 'line-v';
      else if (/المايل/.test(ls.title)) g = 'line-d';
      else if (/الدواير|دواير/.test(ls.title)) g = 'circle';
      stepWrite = el('div', 'step-card');
      stepWrite.appendChild(TracePad({ guide: g, title: '✍️ جرّبها بإيدك', note: 'ارسم على الشاشة بإصبعك', onDone: function () { goStep(3); } }));
    }

    /* ٤) العب واتكلم — المايك والنجمة */
    var stepPlay = el('div', 'step-card');
    var rt = repeatTarget(ls);
    var micWrapG = null, skipWrapG = null, guideG = null;
    if (rt) {
      micWrapG = micCard(rt.targets, rt.label, rt.aria, function () { setTimeout(function () { if (doneBtn) doneBtn.click(); }, 700); });
      stepPlay.appendChild(micWrapG);
      skipWrapG = micSkipBtn(function () {
        if (stepsWrap && stepsWrap.__finish) stepsWrap.__finish();
        if (doneBtn) doneBtn.click();
      });
      stepPlay.appendChild(skipWrapG);
      guideG = attachMicGuide(micWrapG, skipWrapG, (rt.targets && rt.targets[0]) || ls.title, ls.id);
      /* مفيش مايك أو إذن مرفوض: لازم يبقى فيه طريق يعدّي بدل ما الدرس يقف */
      /* نفس إصلاح التمهيدي: مفيش مايك = «كمّل من غير مايك» ظاهر، ومفيش إتمام لوحده */
      function autoSkip(msg) {
        skipWrapG.__show(msg);
      }
      if (!micUsable()) {
        autoSkip('مفيش مايك — بنكمّل عادي');
      } else {
        var settled = false;
        var tmo = setTimeout(function () {
          if (settled) return;
          settled = true;
          autoSkip('المايك مش مسموح — بنكمّل عادي');
        }, 1500);
        try {
          navigator.mediaDevices.getUserMedia({ audio: true }).then(function () {
            settled = true; clearTimeout(tmo);
          }).catch(function () {
            if (settled) return;
            settled = true; clearTimeout(tmo);
            autoSkip('المايك مش مسموح — بنكمّل عادي');
          });
        } catch (e) { settled = true; clearTimeout(tmo); autoSkip('مش قادر أفتح المايك — بنكمّل عادي'); }
      }
    }

    /* بطاقة تلوين لكل دروس «ألوان وأشكال حوالينا» (١٠ دروس) */
    if (window.ColorPad && (ls.kind === 'لون' || ls.kind === 'شكل')) {
      var tgt = null, shp = 'star';
      var mc = /^لون\s+(.+)$/.exec(ls.title || '');
      if (mc) {
        tgt = mc[1].trim();
        var order = ['apple', 'drop', 'star', 'leaf', 'heart', 'fish'];
        shp = order[(+idx) % order.length] || 'apple';
      }
      var ms = /^شكل\s+(.+)$/.exec(ls.title || '');
      if (ms) {
        var nmS = ms[1].trim();
        shp = /دَايْرَة/.test(nmS) ? 'circle' : /مُرَبَّع/.test(nmS) ? 'square' : /مُثَلَّث/.test(nmS) ? 'triangle' : 'star';
      }
      stepPlay.insertBefore(ColorPad({ target: tgt, shape: shp }), stepPlay.firstChild);
    }

    var key = 'dars_' + ls.id;
    var doneBtn = el('button', 'btn ' + (state.learned[key] ? 'ghost' : 'coral') + ' wide', '');
    doneBtn.type = 'button';
    doneBtn.textContent = state.learned[key] ? '✅ خلّصت الدرس' : '⭐ خلّصت الدرس — خد نجمة';
    doneBtn.onclick = function (e) {
      if (e && e.preventDefault) e.preventDefault();
      awardLesson(ls, f.level.id, doneBtn, s, bookId, idx);
    };
    doneBtn.style.display = 'none';    /* النجمة والانتقال بيبدأوا بعد النطق أو «التالي» */
    stepPlay.appendChild(doneBtn);

    /* تركيب الخطوات وترقيمها بالترتيب الحقيقي */
    var plan = [];
    if (verseSteps.length && s.classList) s.classList.add('has-verse');
    if (hasAudio) plan.push(['اسمع', stepListen]);
    verseSteps.forEach(function (vc) { plan.push(['افهم', vc]); });
    if (stepUnderstand) plan.push(['افهم', stepUnderstand]);
    if (stepWrite) plan.push(['اكتب', stepWrite]);
    /* خطوتين لعب لدروس التمهيدي — من نفس محرك الألعاب المسجّل (startGame) */
    var preGames = [];
    if (Array.isArray(ls.games) && ls.games.length && window.startGame) {
      ls.games.slice(0, 2).forEach(function (gm) {
        if (!gm || !gm.key) return;
        if (gm.key === 'countTap') return;   /* لعبة العدّ ليها خطوتها الخاصة تحت */
        var box = el('div', 'step-card');
        var h = el('div', 'ge-host');
        box.appendChild(h);
        var mounted = false;
        box.__mount = function () {
          if (mounted) return;
          mounted = true;
          try { window.startGame(gm.key, h, function () { if (stepsWrap && stepsWrap.__complete) stepsWrap.__complete(plan.indexOf(plan.filter(function (x) { return x[1] === box; })[0])); }); } catch (e) {}
        };
        box.__mountKey = gm.key;
        preGames.push(box);
      });
    }

    /* خطوة لعبة حقيقية لدروس الأرقام: «عُدّ واضغط الرقم» من game-engine */
    var numGame = null;
    if (/^kg[12]-ar-num-\d\d$/.test(String(ls.id || '')) && window.GameEngine && window.GameEngine.countTap) {
      numGame = el('div', 'step-card');
      var numHost = el('div', 'ge-host');
      numGame.appendChild(numHost);
      var nmounted = false;
      numGame.__mount = function () {
        if (nmounted) return;
        nmounted = true;
        try { window.__lessonGame = { data: { start: ls.id } }; } catch (e) {}
        try { window.GameEngine.countTap(numHost, function () { if (stepsWrap && stepsWrap.__complete) stepsWrap.__complete(plan.indexOf(plan.filter(function (x) { return x[1] === numGame; })[0])); }); } catch (e) {}
      };
      plan.push(['العب', numGame]);
    }
    preGames.forEach(function (box) { plan.push(['العب', box]); });
    plan.push([(numGame || preGames.length) ? 'اتكلم' : 'العب واتكلم', stepPlay]);
    plan.forEach(function (pp, i) {
      var kn = KEY_AR[i] || (window.App && App.arNum ? App.arNum(i + 1) : String(i + 1));
      pp[1].insertBefore(el('div', 'step-h', kn + ') ' + pp[0]), pp[1].firstChild);
    });
    /* اللعبة بتبني أول ما خطوتها تبان — مش بالاعتماد على نداء الخطوة */
    var lazyMount = preGames.slice();
    if (numGame) lazyMount.push(numGame);
    if (lazyMount.length) {
      try {
        var _io = new IntersectionObserver(function (es) {
          es.forEach(function (e) { if (e.isIntersecting && e.target && e.target.__mount) e.target.__mount(); });
        }, { threshold: 0.15 });
        lazyMount.forEach(function (n) { _io.observe(n); });
      } catch (e) {}
    }
    if (window.LessonSteps) {
      stepsWrap = LessonSteps({ steps: plan.map(function (pp) { return { node: pp[1] }; }), extraDots: /^pre-/.test(String(ls.id || '')) ? 2 : 0,
        onStep: function (i) { if (numGame && plan[i] && plan[i][1] === numGame && numGame.__mount) numGame.__mount(); if (plan[i] && plan[i][1] && plan[i][1].__mount) plan[i][1].__mount(); if (guideG) guideG.arm(); },
        onLast: function () {
          doneBtn.click();
          /* «خلّص الدرس» لازم يوصّل مكان حتى لو المايك مقفول (مفيش انتقال تلقائي ساعتها) */
          var nx1 = nextInLevel(f.level.id, bookId, +idx);
          if (nx1 && window.__micBlocked) setTimeout(function () { App.go('#/dars/' + nx1.book + '/' + nx1.idx); }, 700);
        } });
      s.appendChild(stepsWrap);
    } else {
      plan.forEach(function (pp) { s.appendChild(pp[1]); });
    }
    /* أزرار ألعاب الدرس — كانت للحروف بس؛ الأرقام محتاجة «اتتبّع» زيها */
    s.appendChild(lessonGames(ls, bookId, idx));
    /* السبورة: درس حرف عربي → «اكتب الحرف» بصباعه */
    (function () {
      var m = String(ls.title || '').trim().match(/^حرف\s*([\u0621-\u064A])/);
      if (!m) return;
      if (!window.LetterTrace || !LetterTrace.strokes[LetterTrace.keyOf(m[1])]) return;
      var a = el('a', 'btn teal wide write-cta', '✍️ اكتب الحرف «' + m[1] + '» بصباعك');
      a.href = '#/write/' + encodeURIComponent(m[1]);
      a.style.marginTop = '12px';
      a.style.display = 'block';
      a.style.textAlign = 'center';
      s.appendChild(a);
    })();
    return s;
  };

  /* ---------- الرئيسية: المستوى ← المادة ← الكتاب ---------- */
  /* الدرس الجاي للطفل: أول درس مفتوح مش خلصه، وإلا أول لعبة مفتوحة */
  function nextThing() {
    var best = null;
    CURRICULUM.forEach(function (lv) {
      if (window.Unlock && !Unlock.canSeeLevel(lv.id)) return;
      (lv.subjects || []).forEach(function (su) {
        (su.books || []).forEach(function (bk) {
          var les = bk.lessons || [];
          for (var i = 0; i < les.length; i++) {
            var ls = les[i];
            if (state.learned['dars_' + ls.id]) continue;
            var lock = (window.Unlock && Unlock.lessonLock) ? Unlock.lessonLock({ lessons: les, subjectId: su.id }, i) : null;
            if (!lock && !best) {
              best = {
                kind: 'درسك الجاي', title: ls.title, emoji: ls.emoji || '📖',
                sub: 'اضغط وابدأ الدرس', color: ls.color || 'coral',
                href: '#/dars/' + bk.id + '/' + i
              };
            }
            break;
          }
        });
      });
    });
    if (best) return best;
    /* مفيش دروس فاضلة: أول لعبة مفتوحة */
    var gl = (typeof GAME_LIST !== 'undefined' ? GAME_LIST : []);
    for (var k = 0; k < gl.length; k++) {
      if (window.Unlock && !Unlock.isOpen(gl[k].key)) continue;
      return { kind: 'العب دلوقتي', title: gl[k].name, emoji: gl[k].emoji || '🎮',
               sub: gl[k].desc || 'لعبة', color: gl[k].color || 'teal', href: '#/game/' + gl[k].key };
    }
    return { kind: 'ابدأ من هنا', title: 'حروفي', emoji: '🔤', sub: 'اختار درس', color: 'coral', href: '#/ar' };
  }

  /* مسرح الشخصيات 3D (حمزة وتسنيم) + بالونات كلام */
  function heroStage(h, balloons) {
    var d = el('div', 'hero-stage');
    d.setAttribute('data-hero3d', '1');
    /* ارتفاع المشهد نسبي لشاشة الجهاز — يملأ الشاشة بدل ما يتكدس في النص */
    var vh = window.innerHeight || 800;
    /* شاشات الموبايل القصيرة: المسرح ياخد اللي فاضل بس، مش نسبة ثابتة */
    var hh = Math.max(92, Math.min(252, Math.round(vh < 700 ? 240 : (vh <= 780 ? vh - 548 : vh * 0.285))));
    d.setAttribute("data-h", String(hh));
    d.setAttribute('data-chars', JSON.stringify(['hamza','sagda','tasneem']));
    d.setAttribute('data-balloons', JSON.stringify(balloons || [
      { side: 'l', text: 'أَنَا حَمْزَة، كِيجِي تُو!' },
      { side: 'c', text: 'أَنَا سَاجْدَة، تَمْهِيدِي!' },
      { side: 'r', text: 'أَنَا سِيما، كِيجِي وَنْ!' }
    ]));
    if (window.HeroStage) setTimeout(function () { window.HeroStage.autoMount(); }, 0);
    return d;
  }
  window.heroStageEl = heroStage;

  S.home = function () {
    var s = el('section', 'screen home');
    /* لسه مفيش طفل: شاشة ترحيب نضيفة من غير أي محتوى */
    if (!App.profiles().length) {
      var w = el('div', 'welcome');
      w.appendChild(el('h1', 'wc-title', 'أَهْلًا بِيك فِي عَالَم حَمْزَة'));
      w.appendChild(el('p', 'wc-sub', 'ألعاب وحروف وأرقام لكل الأطفال — من غير حساب ومن غير إعلانات'));
      w.appendChild(heroStage());
      var playBtn = el('button', 'btn coral wide wc-play', 'يلا نلعب ▶');
      playBtn.type = 'button';
      playBtn.setAttribute('aria-label', 'ابدأ اللعب على طول من غير تسجيل');
      playBtn.onclick = function () {
        if (window.Sound) Sound.sfx.pop();
        App.addProfile({ name: 'بَطَل', avatar: '\uD83E\uDD81', color: 'coral', grade: null });
        if (window.Students && Students.skipAsk) Students.skipAsk();
        App.render();
      };
      w.appendChild(playBtn);
      /* «مين بيلعب؟» اتشال من الترحيب — الاختيار بقى من شاشة «مين في الحلقة دي» جوه الألعاب */

      s.appendChild(w);
      return s;
    }
    /* الاسم والنجوم فوق — للعرض بس، مش زرار، عشان أول حاجة تتضغط تبقى الدرس */
    var hero = el('div', 'hero');
    var hello = state.name ? 'أَهْلًا يَا ' + state.name + '!' : ((window.PlayerVoice && PlayerVoice.girl()) ? 'أَهْلًا يَا بَطَلَة!' : 'أَهْلًا يَا بَطَل!');
    hero.appendChild(el('div', 'hero-inner', '<h2>' + hello + '</h2><p>يلا نكمّل من حيث ما وقفنا</p>'));
    hero.appendChild(heroStage(280));
    hero.appendChild(el('div', 'mascot', App.mascotSVG(104)));
    s.appendChild(hero);

    /* ---------- أول حاجة: زرار واحد كبير بياخده على الدرس الجاي ---------- */
    var next = nextThing();
    var big = el('a', 'play-now ' + (next.color || 'coral'));
    big.href = next.href;
    big.innerHTML =
      '<span class="pn-emoji">' + next.emoji + '</span>' +
      '<span class="pn-main">' +
        '<span class="pn-k">' + next.kind + '</span>' +
        '<span class="pn-t">' + next.title + '</span>' +
        '<span class="pn-sub">' + next.sub + '</span>' +
      '</span>' +
      '<span class="pn-go">▶</span>';
    big.onclick = function () { if (window.Sound) Sound.sfx.tap(); };
    s.appendChild(big);

    /* صف واحد صغير: ألعاب · فيديوهات · لوحة الشطار */
    var quick = el('div', 'home-quick');
    [{ h: '#/sections', e: '🧩', t: 'الأقسام' },
     { h: '#/level/' + (state.curLevel || 'kg1'), e: '📚', t: 'الكتب' },
     { h: next.href, e: '✏️', t: 'الدروس' },
     { h: '#/videos', e: '🎬', t: 'فيديوهات' }].forEach(function (q) {
      var a = el('a', 'hq', '<span class="hq-e">' + q.e + '</span><span class="hq-t">' + q.t + '</span>');
      a.href = q.h;
      quick.appendChild(a);
    });
    s.appendChild(quick);

    s.appendChild(whoChip());

    /* المستويات اتشالت من الرئيسية: الرئيسية = التلاتة + الدرس + البلاطات بس.
       المراحل ليها صفحة من «الأقسام → المراحل». */
    /* tree مش بتترسم هنا — بتترسم في صفحة المراحل */
    return s;
  };

  /* ---------- المستوى ---------- */

  /* كل دروس المستوى وعدد اللي خلصهم الطفل */
  function levelProgress(lv) {
    var total = 0, done = 0, first = null;
    (lv.subjects || []).forEach(function (su) {
      (su.books || []).forEach(function (bk) {
        var les = bk.lessons || [];
        total += les.length;
        les.forEach(function (ls, i) {
          if (!first) first = { book: bk.id, idx: i, title: ls.title };
          if (state.learned['dars_' + ls.id]) done++;
        });
      });
    });
    return { total: total, done: done, first: first };
  }

  function progressCards(lv) {
    var wrap = el('div', 'prog-wrap');
    var pr = levelProgress(lv);

    var card = el('div', 'prog-card');
    var top = el('div', 'prog-top');
    top.appendChild(el('div', 'prog-t', 'تقدّمك في ' + lv.short));
    top.appendChild(el('div', 'prog-n', arNum(pr.done) + ' من ' + arNum(pr.total) + ' درس'));
    card.appendChild(top);
    var bar = el('div', 'prog-bar');
    var fill = el('div', 'prog-fill');
    fill.style.width = (pr.total ? Math.round((pr.done / pr.total) * 100) : 0) + '%';
    bar.appendChild(fill);
    card.appendChild(bar);
    wrap.appendChild(card);

    /* كمّل من حيث ما وقفت */
    var last = state.lastLesson;
    var go = null, label = '';
    if (last && last.book) {
      var f = findBook(last.book);
      if (f && (f.book.lessons || [])[last.idx]) {
        go = '#/dars/' + last.book + '/' + last.idx;
        label = 'آخر درس فتحته: ' + f.book.lessons[last.idx].title;
      }
    }
    if (!go && pr.first) { go = '#/dars/' + pr.first.book + '/' + pr.first.idx; label = 'أول درس: ' + pr.first.title; }
    if (go) {
      var a = el('a', 'cont-card');
      a.href = go;
      a.appendChild(el('div', 'cc-e', '▶️'));
      var m = el('div', 'cc-main');
      m.appendChild(el('div', 'cc-t', last ? 'كمّل من حيث ما وقفت' : 'ابدأ أول درس'));
      m.appendChild(el('div', 'cc-s', label));
      a.appendChild(m);
      a.appendChild(el('div', 'cc-go', '➜'));
      wrap.appendChild(a);
    }
    return wrap;
  }


  /* ---------- شيت مبدّل المستوى (بعد بوابة الأهل) ---------- */
  function levelSheet(current) {
    function show() {
      var sheet = el('div', 'hw-sheet');
      var panel = el('div', 'hw-panel');
      panel.appendChild(el('div', 'hw-grab'));
      panel.appendChild(el('div', 'hw-ptitle', 'بنتعلم في أنهي مستوى؟'));
      CURRICULUM.forEach(function (lv) {
        /* الأهل محتاجين يعرفوا الدروس مش عدد الكتب */
        var subs = (lv.subjects || []).length, lessons = 0;
        (lv.subjects || []).forEach(function (su) { (su.books || []).forEach(function (bk) { lessons += (bk.lessons || []).length; }); });
        var b = el('button', 'lv-opt' + (lv.id === current ? ' on' : ''));
        b.type = 'button';
        b.innerHTML = '<b>' + (lv.short || lv.name) + '</b><small class="lv-count">' + arNum(subs) + ' مواد · ' + arNum(lessons) + ' درس</small>' + (lv.id === current ? '<span class="lvo-tick">✓</span>' : '');
        b.onclick = function () {
          if (lv.id !== current) {
            state.curLevel = lv.id;
            App.save();
            if (window.Sound && Sound.sfx && Sound.sfx.tap) { try { Sound.sfx.tap(); } catch (e) {} }
          }
          sheet.remove();
          App.go('#/level/' + lv.id);
        };
        panel.appendChild(b);
      });
      var cancel = el('button', 'hw-btn alt', 'إلغاء');
      cancel.onclick = function () { sheet.remove(); };
      panel.appendChild(cancel);
      sheet.appendChild(panel);
      sheet.onclick = function (e) { if (e.target === sheet) sheet.remove(); };
      document.body.appendChild(sheet);
    }
    if (window.ParentGate && ParentGate.ask && !(ParentGate.isUnlocked && ParentGate.isUnlocked())) {
      var sheet = el('div', 'hw-sheet');
      var panel = el('div', 'hw-panel');
      panel.appendChild(el('div', 'hw-grab'));
      panel.appendChild(el('div', 'hw-ptitle', 'تغيير المستوى — للأهل'));
      panel.appendChild(el('div', 'hw-note', 'جاوب السؤال عشان تفتح اختيار المستوى.'));
      panel.appendChild(ParentGate.ask(function () { sheet.remove(); show(); }));
      var c2 = el('button', 'hw-btn alt', 'إلغاء');
      c2.onclick = function () { sheet.remove(); };
      panel.appendChild(c2);
      sheet.appendChild(panel);
      document.body.appendChild(sheet);
      return;
    }
    show();
  }

  S.level = function (id) {
    if (window.Unlock && !Unlock.canSeeLevel(id)) {
      if (App.toast) App.toast('المستوى ده فوق صف ' + (Unlock.gradeName() || 'الطفل'));
      return S.home();
    }
    var lv = levelById(id);
    var s = el('section', 'screen');
    /* هوية المرحلة لصاحبها */
    var OWN = { pre: { name: 'عالم سجدة', img: 'img/sagda.png', line: 'مرحلة سجدة — الأصغر في البيت' },
                kg1: { name: 'عالم تسنيم', img: 'img/tasneem.png', line: 'مرحلة تسنيم — KG1' },
                kg2: { name: 'عالم حمزة', img: 'img/hamza.png', line: 'مرحلة حمزة — KG2' } }[lv.id] || null;
    s.appendChild(crumbs([{ label: 'عالم حمزة', href: '#/home' }, { label: OWN ? OWN.name : lv.name }]));
    if (OWN) {
      var ownerBox = el('div', 'lv-owner');
      ownerBox.innerHTML = '<img src="' + OWN.img + '" alt="" width="52" height="52" loading="lazy">' +
        '<span class="lvo-t"><b>' + OWN.name + '</b><small>' + OWN.line + '</small></span>';
      s.appendChild(ownerBox);
    }
    /* مبدّل المستوى: ظاهر للأهل، مقفول ببوابة، وبيتخزن في ملف الطفل */
    var lvSwitch = el('button', 'lv-switch');
    lvSwitch.type = 'button';
    lvSwitch.innerHTML = '<span class="lvs-k">بنتعلم في</span><b>' + lv.short + '</b><span class="lvs-c">تغيير ⌄</span>';
    lvSwitch.onclick = function () { levelSheet(lv.id); };
    s.appendChild(lvSwitch);
    s.appendChild(el('h1', 'page-title', lv.emoji + ' ' + lv.name));
    s.appendChild(el('p', 'sub', lv.tagline));
    s.appendChild(progressCards(lv));
    s.appendChild(el('h2', 'section-title', '📚 مواد ' + lv.short));
    s.appendChild(subjectGrid(lv));
    var lg = levelGames(lv);
    if (lg.length) {
      s.appendChild(el('h2', 'section-title', '🎮 ألعاب ' + lv.short));
      var gg = el('div', 'game-grid');
      lg.forEach(function (gm) {
        var a = el('a', 'game-card ' + gm.color,
          '<span class="g-emoji">' + gm.emoji + '</span><span class="g-name">' + gm.name +
          '</span><span class="g-desc">' + gm.desc + '</span>');
        a.href = '#/game/' + gm.key;
        gg.appendChild(a);
      });
      s.appendChild(gg);
    }
    return s;
  };

  /* ألعاب كل مستوى لوحده */
  function levelGames(lv) {
    var all = (typeof GAME_LIST !== 'undefined' && GAME_LIST) ? GAME_LIST : [];
    if (lv.id === 'kg1') return all.filter(function (g) { return g.group === 'letters'; });
    if (lv.id === 'kg2') return all.slice();
    return [];
  }

  /* ---------- المادة ---------- */
  S.subject = function (levelId, subjectId) {
    var lv = levelById(levelId);
    var su = subjectById(lv, subjectId);
    var s = el('section', 'screen');
    if (!su) return S.level(levelId);
    s.appendChild(crumbs([
      { label: 'عالم حمزة', href: '#/home' },
      { label: lv.name, href: '#/level/' + lv.id },
      { label: su.name }
    ]));
    s.appendChild(el('h1', 'page-title', su.emoji + ' ' + su.name));
    s.appendChild(el('p', 'sub', lv.name + ' · اختار الكتاب'));
    s.appendChild(bookList(lv, su));
    var legacy = { 'ar-letters': ['#/ar', '🔤 افتح كل الحروف'], 'ar-numbers': ['#/num', '🔢 افتح الأرقام'],
                   'en-letters': ['#/en', '🔠 Open the letters'], 'en-numbers': ['#/en', '🔠 Open the letters'] }[su.id];
    if (legacy) {
      var lb = el('a', 'btn teal wide', legacy[1]);
      lb.href = legacy[0];
      lb.style.marginTop = '14px';
      lb.style.display = 'block';
      lb.style.textAlign = 'center';
      s.appendChild(lb);
    }
    var slg = subjectLevelGames(lv, su);
    if (slg.length) {
      s.appendChild(el('h2', 'section-title', '🎮 ألعاب ' + su.name));
      s.appendChild(gameCards2(slg));
    }
    var extra = (su.extraGames || []).map(function (k) {
      var all = (typeof GAME_LIST !== 'undefined' && GAME_LIST) ? GAME_LIST : [];
      return all.filter(function (g) { return g.key === k; })[0];
    }).filter(Boolean);
    if (extra.length) {
      s.appendChild(el('h2', 'section-title', '➕ ألعاب إضافية'));
      var eg = el('div', 'game-grid');
      extra.forEach(function (gm) {
        var a = el('a', 'game-card ' + gm.color,
          '<span class="g-emoji">' + gm.emoji + '</span><span class="g-name">' + gm.name +
          '</span><span class="g-desc">' + gm.desc + '</span>');
        a.href = '#/game/' + gm.key;
        eg.appendChild(a);
      });
      s.appendChild(eg);
    }
    return s;
  };

  /* ---------- الكتاب ---------- */
  S.book = function (bookId) {
    var f = findBook(bookId);
    var s = el('section', 'screen');
    if (!f) return S.home();
    state.lastBook = bookId;
    App.save();
    var bk = f.book, games = gamesOf(bk);
    s.appendChild(crumbs([
      { label: 'عالم حمزة', href: '#/home' },
      { label: f.level.short, href: '#/level/' + f.level.id },
      { label: f.subject.name, href: '#/subject/' + f.level.id + '/' + f.subject.id },
      { label: bk.name }
    ]));
    var head = el('div', 'book-head ' + bk.color);
    head.appendChild(el('div', 'bh-cover', bk.emoji));
    var main = el('div', 'bh-main');
    main.appendChild(el('div', 'bh-name', bk.name));
    main.appendChild(el('div', 'bh-meta', bk.author + ' · ' + bk.term));
    if (bk.orderNote) main.appendChild(el('div', 'bh-note', bk.orderNote));
    head.appendChild(main);
    var les = (bk.lessons || []).length;
    head.appendChild(el('div', 'bh-badge',
      (bk.surahs && bk.surahs.length) ? arNum(bk.surahs.length) + ' سورة'
        : (les ? arNum(les) + ' درس' : (games.length ? 'أنشطة · ' + plays(games.length) : 'قريبًا'))));
    s.appendChild(head);

    if (bk.surahs && bk.surahs.length) {
      s.appendChild(surahList(bk));
    } else if (les) {
      s.appendChild(el('h2', 'section-title', '📚 الدروس'));
      s.appendChild(lessonList(bk, f.subject ? f.subject.id : null));
      if (games.length) { s.appendChild(el('h2', 'section-title', '🎮 الألعاب')); s.appendChild(gamesGrid(bk)); }
    } else if (games.length) {
      /* كتاب أنشطة: مفيش دروس بالتصميم، والألعاب هي المحتوى */
      s.appendChild(el('h2', 'section-title', 'أنشطة الكتاب'));
      s.appendChild(el('p', 'sub', 'كتاب أنشطة — كل اللي هنا ألعاب، مفيش دروس تحفظ.'));
      s.appendChild(gamesGrid(bk));
    } else {
      var soon = el('div', 'soon-card');
      soon.appendChild(el('div', 'big', bk.emoji));
      soon.appendChild(el('h3', null, bk.name + ' — قريبًا'));
      soon.appendChild(el('p', null, 'الكتاب متسجل في المنهج، ومكانه محجوز. أول ما ألعابه تتضاف هتظهر هنا لوحدها.'));
      s.appendChild(soon);
    }
    return s;
  };


  /* ---------------- بروفايلات الأطفال ---------------- */
  var AV = App.AVATARS, COL = App.COLORS;

  function closeModal(wrap) {
    wrap.classList.remove('show');
    setTimeout(function () { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); }, 220);
  }

  /* مين بيلعب؟ */
  function picker(mode) {
    if (document.getElementById('name-modal')) return;
    var wrap = el('div', 'name-modal');
    wrap.id = 'name-modal';
    var card = el('div', 'nm-card wide');
    card.appendChild(el('h2', null, 'مين بيلعب؟'));
    card.appendChild(el('p', null, 'اختار اسمك، أو ضيف طفل جديد'));

    var list = App.profiles();
    if (list.length) {
      var grid = el('div', 'pf-grid');
      list.forEach(function (pf) {
        var b = el('button', 'pf ' + pf.color + (pf.id === App.currentProfileId() ? ' on' : ''));
        b.type = 'button';
        b.innerHTML = '<span class="pf-av">' + pf.avatar + '</span>' +
                      '<span class="pf-nm">' + pf.name + '</span>' +
                      '<span class="pf-st">' + (pf.stars ? App.arNum(pf.stars) + ' \u2B50' : 'لسه جديد') + '</span>';
        b.onclick = function () {
          App.switchProfile(pf.id);
          if (window.Sound) Sound.sfx.pop();
          closeModal(wrap);
          App.render();
        };
        grid.appendChild(b);
      });
      card.appendChild(grid);
    }
    var add = el('button', 'btn teal wide', '+ طفل جديد');
    add.type = 'button';
    add.onclick = function () { closeModal(wrap); addChild(); };
    card.appendChild(add);
    if (mode !== 'first') {
      var later = el('button', 'btn ghost', 'بعدين');
      later.type = 'button';
      later.onclick = function () { closeModal(wrap); };
      card.appendChild(later);
    }
    wrap.appendChild(card);
    document.body.appendChild(wrap);
    requestAnimationFrame(function () { wrap.classList.add('show'); });
  }

  /* إضافة طفل */
  function addChild() {
    var wrap = el('div', 'name-modal');
    wrap.id = 'name-modal';
    var card = el('div', 'nm-card');
    card.appendChild(el('div', 'nm-mascot', App.mascotSVG(84)));
    card.appendChild(el('h2', null, 'اسم الطفل إيه؟'));
    card.appendChild(el('p', null, 'اكتب الاسم واختار شكله'));

    var inp = document.createElement('input');
    inp.id = 'nm-input';
    inp.className = 'nm-input';
    inp.type = 'text';
    inp.maxLength = 20;
    inp.placeholder = 'اكتب الاسم هنا';
    card.appendChild(inp);

    var chosen = { avatar: AV[Math.floor(Math.random() * AV.length)], color: COL[Math.floor(Math.random() * COL.length)] };
    var avRow = el('div', 'av-row');
    AV.forEach(function (a) {
      var b = el('button', 'av' + (a === chosen.avatar ? ' on' : ''), a);
      b.type = 'button';
      b.onclick = function () {
        chosen.avatar = a;
        Array.prototype.forEach.call(avRow.children, function (c) { c.classList.remove('on'); });
        b.classList.add('on');
      };
      avRow.appendChild(b);
    });
    card.appendChild(avRow);

    /* الصف — الطفل بيشوف صفه وكل اللي قبله */
    card.appendChild(el('div', 'nm-label', 'صف الطفل'));
    var grade = { v: null };
    var gRow = el('div', 'pill-row nm-grades');
    [{ v: '', t: 'الكل' }].concat(CURRICULUM.map(function (lv) { return { v: lv.id, t: lv.short }; })).forEach(function (o) {
      var b = el('button', 'pill' + (o.v === '' ? ' on' : ''), o.t);
      b.type = 'button';
      b.onclick = function () {
        grade.v = o.v || null;
        Array.prototype.forEach.call(gRow.children, function (c) { c.classList.remove('on'); });
        b.classList.add('on');
      };
      gRow.appendChild(b);
    });
    card.appendChild(gRow);
    card.appendChild(el('div', 'nm-hint', 'اختار صف الطفل — التطبيق بيفتح صفه وكل اللي قبله. «الكل» = كل المستويات.'));

    var ok = el('button', 'btn coral wide', 'يلا نبدأ');
    ok.type = 'button';
    ok.onclick = function () {
      var v = (inp.value || '').trim();
      if (!v) {
        inp.focus();
        inp.classList.add('shake');
        setTimeout(function () { inp.classList.remove('shake'); }, 420);
        return;
      }
      App.addProfile({ name: v, avatar: chosen.avatar, color: chosen.color, grade: grade.v });
      if (window.Sound) Sound.sfx.pop();
      closeModal(wrap);
      App.render();
    };
    var back = el('button', 'btn ghost', 'رجوع');
    back.type = 'button';
    back.onclick = function () {
      closeModal(wrap);
      picker(App.profiles().length ? 'switch' : 'first');
    };
    card.appendChild(ok);
    card.appendChild(back);
    wrap.appendChild(card);
    document.body.appendChild(wrap);
    requestAnimationFrame(function () { wrap.classList.add('show'); });
    setTimeout(function () { try { inp.focus(); } catch (e) {} }, 260);
  }

  /* شريحة «مين بيلعب» في الرئيسية */
  function whoChip() {
    var a = el('button', 'who ' + (state.color || 'coral'));
    a.type = 'button';
    a.innerHTML = '<span class="who-av">' + (state.avatar || '\uD83E\uDD81') + '</span>' +
      '<span class="who-txt"><b>' + (state.name || 'بَطَل') + '</b><i>تغيير الطفل</i></span>' +
      '<span class="who-stars">⭐ ' + arNum(state.stars || 0) + '</span>' +
      '<span class="who-sw">\u21C4</span>';
    a.onclick = function () { if (window.Sound) Sound.sfx.tap(); picker('switch'); };
    return a;
  }

  /* ---------------- تصدير واستيراد بروفايل (كله على الجهاز) ---------------- */
  function downloadJSON(filename, obj) {
    var blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
  }
  function exportChild(pf) {
    var data = App.exportProfile(pf.id);
    if (!data) return;
    downloadJSON('rodaty-' + (pf.name || 'child') + '.json', data);
    App.toast('اتحفظ ملف ' + pf.name);
  }
  function importChild() {
    var inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'application/json,.json';
    inp.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0';
    inp.onchange = function () {
      var f = inp.files && inp.files[0];
      if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try {
          var res = App.importProfile(JSON.parse(r.result));
          App.toast('اتضاف ' + res.name);
          App.render();
        } catch (e) { App.toast('الملف مش مقروء'); }
      };
      r.readAsText(f);
    };
    document.body.appendChild(inp);
    inp.click();
    setTimeout(function () { inp.remove(); }, 60000);
  }

  /* إدارة البروفايلات في لوحة الأبوين */
  var origParents = S.parents;
  S.parents = function () {
    var s = origParents ? origParents() : el('section', 'screen');
    var card = el('div', 'list-card');
    var list = App.profiles();
    list.forEach(function (pf) {
      var row = el('div', 'row');
      row.appendChild(el('div', 'r-emoji', pf.avatar));
      var main = el('div', 'r-main');
      /* الاسم من غير تشكيل في العرض — بعض الخطوط بتشوّه الحركات على الأحجام الصغيرة */
      main.appendChild(el('div', 'r-title', String(pf.name || '').replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, '') + (pf.id === App.currentProfileId() ? ' — بيلعب دلوقتي' : '')));
      main.appendChild(el('div', 'r-sub', App.arNum(pf.stars) + ' نجمة'));
      row.appendChild(main);
      if (pf.id !== App.currentProfileId()) {
        var sw2 = el('button', 'btn sm teal', 'تبديل');
        sw2.type = 'button';
        sw2.onclick = function () { App.switchProfile(pf.id); App.render(); };
        row.appendChild(sw2);
      }
      var ex = el('button', 'btn sm sun', 'تصدير');
      ex.type = 'button';
      ex.onclick = function () { exportChild(pf); };
      row.appendChild(ex);
      var del = el('button', 'btn sm ghost', 'حذف');
      del.type = 'button';
      del.onclick = function () {
        if (!window.confirm('متأكد إنك عايز تحذف «' + pf.name + '»؟ كل نجومه وتقدمه هيتمسحوا.')) return;
        App.deleteProfile(pf.id);
        App.render();
      };
      row.appendChild(del);
      card.appendChild(row);
    });
    var addRow = el('div', 'row');
    addRow.appendChild(el('div', 'r-emoji', '\u2795'));
    var m2 = el('div', 'r-main');
    m2.appendChild(el('div', 'r-title', 'إضافة طفل جديد'));
    m2.appendChild(el('div', 'r-sub', list.length ? 'كل طفل ليه نجومه وتقدمه لوحده' : 'لسه مفيش أطفال'));
    addRow.appendChild(m2);
    var addBtn = el('button', 'btn sm teal', 'إضافة');
    addBtn.type = 'button';
    addBtn.onclick = function () { addChild(); };
    addRow.appendChild(addBtn);
    card.appendChild(addRow);

    var impRow = el('div', 'row');
    impRow.appendChild(el('div', 'r-emoji', '\uD83D\uDCE5'));
    var m3 = el('div', 'r-main');
    m3.appendChild(el('div', 'r-title', 'استيراد ملف طفل'));
    m3.appendChild(el('div', 'r-sub', 'ملف اتصدّر من جهاز تاني'));
    impRow.appendChild(m3);
    var impBtn = el('button', 'btn sm teal', 'استيراد');
    impBtn.type = 'button';
    impBtn.onclick = function () { importChild(); };
    impRow.appendChild(impBtn);
    card.appendChild(impRow);
    s.insertBefore(card, s.children[1] || null);
    return s;
  };


  /* طباعة / حفظ PDF للشهادة */
  var origCert = S.cert;
  if (origCert) {
    S.cert = function () {
      var s = origCert.apply(null, arguments);
      var lvl = levelById(state.curLevel || 'kg2');
      var h2 = s.querySelector('.cert h2');
      if (h2) h2.textContent = 'عالم حمزة — ' + lvl.name;
      var actions = s.querySelector('.actions');
      if (actions && actions.parentNode) {
        var pr = el('button', 'btn ghost wide', '\uD83D\uDDA8\uFE0F طباعة أو حفظ PDF');
        pr.type = 'button';
        pr.style.marginTop = '10px';
        pr.onclick = function () { window.print(); };
        actions.parentNode.insertBefore(pr, actions.nextSibling);
      }
      return s;
    };
  }

  /* ---------------- حلقة اليوتيوب جوه التطبيق ---------------- */
  function episodeFor(bookId, key) {
    var f = findBook(bookId);
    if (!f) return null;
    var eps = f.book.episodes || {};
    return eps[key] || eps['*'] || null;
  }
  function openEpisode(videoId, title) {
    if (!navigator.onLine) {
      App.toast('محتاج نت عشان تشوف الحلقة');
      return;
    }
    var wrap = el('div', 'ep-sheet');
    var head = el('div', 'ep-head');
    head.appendChild(el('span', 'ep-title', title || 'الحلقة'));
    var close = el('button', 'ep-close', '\u2715');
    close.type = 'button';
    head.appendChild(close);
    wrap.appendChild(head);
    var frame = el('div', 'ep-frame');
    var ifr = document.createElement('iframe');
    ifr.src = 'https://www.youtube-nocookie.com/embed/' + videoId +
      '?rel=0&modestbranding=1&playsinline=1&fs=1';
    ifr.setAttribute('allow', 'encrypted-media; fullscreen; picture-in-picture');
    ifr.setAttribute('allowfullscreen', '');
    ifr.setAttribute('frameborder', '0');
    frame.appendChild(ifr);
    wrap.appendChild(frame);
    var note = el('div', 'ep-note', 'الحلقة من عالم حمزة — اقفلها ترجع لنفس المكان');
    wrap.appendChild(note);
    close.onclick = function () {
      wrap.classList.remove('show');
      ifr.src = 'about:blank';
      setTimeout(function () { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); }, 200);
    };
    document.body.appendChild(wrap);
    requestAnimationFrame(function () { wrap.classList.add('show'); });
  }
  function episodeAny(key) {
    for (var i = 0; i < CURRICULUM.length; i++) {
      var lv = CURRICULUM[i];
      for (var j = 0; j < lv.subjects.length; j++) {
        var bs = lv.subjects[j].books || [];
        for (var k = 0; k < bs.length; k++) {
          var eps = bs[k].episodes || {};
          if (eps[key]) return { id: eps[key], book: bs[k] };
        }
      }
    }
    return null;
  }
  function episodeButton(bookId, key, title) {
    var id = episodeFor(bookId, key);
    if (!id) { var any = episodeAny(key); if (any) id = any.id; }
    if (!id) return null;
    var b = el('button', 'btn sun wide ep-btn', '\u25B6\uFE0F اتفرج على الحلقة');
    b.type = 'button';
    b.onclick = function () { openEpisode(id, title); };
    return b;
  }

  /* زر الحلقة في شاشة اللعبة/الدرس */
  var origGame = S.game;
  if (origGame) {
    S.game = function (key) {
      var s = origGame.apply(null, arguments);
      var btn = episodeButton(state.lastBook, key, null);
      if (btn) {
        btn.style.margin = '0 0 12px';
        var host = s.querySelector('.play');
        if (host && host.parentNode) host.parentNode.insertBefore(btn, host);
        else s.appendChild(btn);
      }
      return s;
    };
  }

  /* أول زيارة: مفيش مودال بيتفتح لوحده — شاشة الترحيب فيها زرار «يلا نلعب» بس */
  function maybePickProfile() {}
  /* النجمة تنبض لما تكسب نجمة */
  function watchStars() {
    var pill = document.getElementById('star-counter');
    var num = document.getElementById('star-count');
    if (!pill || !num || !window.MutationObserver) return;
    new MutationObserver(function () {
      pill.classList.remove('bump');
      void pill.offsetWidth;
      pill.classList.add('bump');
    }).observe(num, { childList: true, characterData: true, subtree: true });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { watchStars(); maybePickProfile(); });
  } else { watchStars(); maybePickProfile(); }
})();
