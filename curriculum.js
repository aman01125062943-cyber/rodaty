/* روضتي — هيكل المنهج: المستوى ← المادة ← الكتاب ← الألعاب
   الخريطة من غلاف سلسلة دار روان «تعلم معنا» (١٠ كتب، ٥ لكل مستوى).
   لإضافة كتاب: ضيف عنصر جوه books بتاعة المادة المناسبة، وحطّ مفاتيح ألعابه في games.
   مفيش حاجة تانية في التطبيق محتاجة تتغير. */

const SERIES = { name: 'تعلم معنا', publisher: 'دار روان' };

const CURRICULUM = [
  {
    id: 'pre', name: 'تمهيدي', short: 'تمهيدي', en: 'PRE', emoji: '🍼', color: 'green',
    tagline: 'أول خطوة — الكتب جاية قريب',
    subjects: [
      { id: 'ar-letters', name: 'عربي — حروف', emoji: '🔤', color: 'coral', books: [] },
      { id: 'ar-numbers', name: 'عربي — أرقام', emoji: '🔢', color: 'sun', books: [] },
      { id: 'en-letters', name: 'إنجليزي — حروف', emoji: '🔠', color: 'purple', books: [] },
      { id: 'en-numbers', name: 'إنجليزي — أرقام', emoji: '🔟', color: 'blue', books: [] },
      { id: 'manners', name: 'آداب وفضائل', emoji: '🌟', color: 'green', books: [] }
    ]
  },
  {
    id: 'kg1', name: 'المستوى الأول', short: 'المستوى ١', en: 'KG1', emoji: '🎒', color: 'teal',
    tagline: 'خمس كتب — حروفي وأرقامي وآدابي',
    subjects: [
      {
        id: 'ar-letters', name: 'عربي — حروف', emoji: '🔤', color: 'coral',
        books: [
          { id: 'kg1-ar-letters', name: 'حروفي الجميلة — المستوى الأول',
            author: 'دار روان', term: 'سلسلة تعلم معنا', emoji: '📗', color: 'coral', games: [] }
        ]
      },
      {
        id: 'ar-numbers', name: 'عربي — أرقام', emoji: '🔢', color: 'sun',
        books: [
          { id: 'kg1-ar-numbers', name: 'أرقامي الجميلة — المستوى الأول',
            author: 'دار روان', term: 'سلسلة تعلم معنا', emoji: '📒', color: 'sun', games: [] }
        ]
      },
      {
        id: 'en-letters', name: 'إنجليزي — حروف', emoji: '🔠', color: 'purple',
        books: [
          { id: 'kg1-en-letters', name: 'ALPHABET Book 1',
            author: 'Dar Rawan', term: 'Learn With Us', emoji: '📘', color: 'purple', games: [] }
        ]
      },
      {
        id: 'en-numbers', name: 'إنجليزي — أرقام', emoji: '🔟', color: 'blue',
        books: [
          { id: 'kg1-en-numbers', name: 'MY FIRST NUMBERS Book 1',
            author: 'Dar Rawan', term: 'Learn With Us', emoji: '📙', color: 'blue', games: [] }
        ]
      },
      {
        id: 'manners', name: 'آداب وفضائل', emoji: '🌟', color: 'green',
        books: [
          { id: 'kg1-manners', name: 'فضائل وآداب لصغار الأحباب — الجزء الأول',
            author: 'دار روان', term: 'سلسلة تعلم معنا', emoji: '📕', color: 'green', games: [] }
        ]
      }
    ]
  },
  {
    id: 'kg2', name: 'المستوى الثاني', short: 'المستوى ٢', en: 'KG2', emoji: '🎒', color: 'coral',
    tagline: 'سبعة كتب — وأرقامي ٢ جاهز بألعابه',
    subjects: [
      {
        id: 'ar-letters', name: 'عربي — حروف', emoji: '🔤', color: 'coral',
        books: [
          { id: 'kg2-ar-letters', name: 'حروفي الجميلة — المستوى الثاني',
            author: 'دار روان', term: 'سلسلة تعلم معنا', emoji: '📗', color: 'coral', games: [] }
        ]
      },
      {
        id: 'ar-numbers', name: 'عربي — أرقام', emoji: '🔢', color: 'sun',
        books: [
          { id: 'kg2-ar-numbers', name: 'أرقامي الجميلة — المستوى الثاني',
            author: 'دار روان', term: 'سلسلة تعلم معنا', emoji: '📒', color: 'sun', games: [] },
          { id: 'arqami2', name: 'أرقامي ٢', author: 'دار حفص', term: 'المستوى الثاني',
            emoji: '📕', color: 'coral',
            games: ['arq-order', 'arq-before', 'arq-missing', 'arq-compare',
                    'arq-addend', 'arq-tens', 'arq-bigger'] },
          { id: 'tanween', name: 'روضة التنوينات', author: 'دار حفص', term: 'التنوين بالفتح والضم والكسر',
            emoji: '📓', color: 'teal', games: [] }
        ]
      },
      {
        id: 'en-letters', name: 'إنجليزي — حروف', emoji: '🔠', color: 'purple',
        books: [
          { id: 'kg2-en-letters', name: 'ALPHABET Book 2',
            author: 'Dar Rawan', term: 'Learn With Us', emoji: '📘', color: 'purple', games: [] }
        ]
      },
      {
        id: 'en-numbers', name: 'إنجليزي — أرقام', emoji: '🔟', color: 'blue',
        books: [
          { id: 'kg2-en-numbers', name: 'MY FIRST NUMBERS Book 2',
            author: 'Dar Rawan', term: 'Learn With Us', emoji: '📙', color: 'blue', games: [] }
        ]
      },
      {
        id: 'manners', name: 'آداب وفضائل', emoji: '🌟', color: 'green',
        books: [
          { id: 'kg2-manners', name: 'فضائل وآداب لصغار الأحباب — الجزء الثاني',
            author: 'دار روان', term: 'سلسلة تعلم معنا', emoji: '📕', color: 'green', games: [] }
        ]
      }
    ]
  }
];

/* ---------------- شاشات المنهج ---------------- */
(function () {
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

  function subjectGrid(lv) {
    var g = el('div', 'subj-grid');
    lv.subjects.forEach(function (su) {
      var n = gamesInSubject(su);
      var a = el('a', 'subj-card ' + su.color,
        '<span class="sc-e">' + su.emoji + '</span>' +
        '<span class="sc-t">' + su.name + '</span>' +
        '<span class="sc-s">' + (n ? plays(n) : 'قريبًا') + '</span>');
      a.href = '#/subject/' + lv.id + '/' + su.id;
      g.appendChild(a);
    });
    return g;
  }

  function bookCard(lv, su, bk) {
    var n = gamesOf(bk).length;
    var a = el('a', 'book-card' + (n ? '' : ' is-soon'));
    a.href = '#/book/' + bk.id;
    a.appendChild(el('div', 'bc-cover ' + bk.color, bk.emoji));
    var main = el('div', 'bc-main');
    main.appendChild(el('div', 'bc-name', bk.name));
    main.appendChild(el('div', 'bc-meta', bk.author + ' · ' + su.name));
    a.appendChild(main);
    a.appendChild(el('div', 'bc-count' + (n ? '' : ' soon'), n ? plays(n) : 'قريبًا'));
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

  /* ---------- الرئيسية: المستوى ← المادة ← الكتاب ---------- */
  S.home = function () {
    var s = el('section', 'screen');
    var hero = el('div', 'hero');
    var hello = state.name ? 'أَهْلًا يَا ' + state.name + '!' : 'أَهْلًا يَا بَطَل!';
    hero.appendChild(el('div', 'hero-inner', '<h2>' + hello + '</h2><p>اختار مستواك وكتابك وابدأ اللعب</p>'));
    hero.appendChild(el('div', 'mascot', App.mascotSVG(104)));
    s.appendChild(hero);

    var cur = levelById(state.curLevel || 'kg2');

    s.appendChild(el('h2', 'section-title', '🎒 المستوى'));
    var row = el('div', 'level-row');
    CURRICULUM.forEach(function (lv) {
      var b = el('button', 'level-pill ' + lv.color + (lv.id === cur.id ? ' is-on' : ''),
        '<span class="lp-e">' + lv.emoji + '</span>' +
        '<span class="lp-t">' + lv.short + '</span>' +
        '<span class="lp-s">' + lv.en + ' · ' + books(bookCount(lv)) + '</span>');
      b.type = 'button';
      b.onclick = function () {
        state.curLevel = lv.id;
        App.save();
        if (window.Sound) Sound.sfx.tap();
        App.render();
      };
      row.appendChild(b);
    });
    s.appendChild(row);

    s.appendChild(el('h2', 'section-title', '📚 المادة'));
    s.appendChild(subjectGrid(cur));

    s.appendChild(el('h2', 'section-title', '📖 كتب ' + cur.name));
    s.appendChild(el('p', 'sub', 'كل كتاب وحدة لوحده — ألعابه جوه صفحته.'));
    s.appendChild(bookList(cur));

    var foot = el('a', 'btn teal wide', '🎮 كل الألعاب');
    foot.href = '#/games';
    foot.style.marginTop = '18px';
    foot.style.display = 'block';
    foot.style.textAlign = 'center';
    s.appendChild(foot);
    return s;
  };

  /* ---------- المستوى ---------- */
  S.level = function (id) {
    var lv = levelById(id);
    var s = el('section', 'screen');
    s.appendChild(crumbs([{ label: 'روضتي', href: '#/home' }, { label: lv.name }]));
    s.appendChild(el('h1', 'page-title', lv.emoji + ' ' + lv.name));
    s.appendChild(el('p', 'sub', lv.tagline));
    s.appendChild(el('h2', 'section-title', '📚 المادة'));
    s.appendChild(subjectGrid(lv));
    s.appendChild(el('h2', 'section-title', '📖 الكتب'));
    s.appendChild(bookList(lv));
    return s;
  };

  /* ---------- المادة ---------- */
  S.subject = function (levelId, subjectId) {
    var lv = levelById(levelId);
    var su = subjectById(lv, subjectId);
    var s = el('section', 'screen');
    if (!su) return S.level(levelId);
    s.appendChild(crumbs([
      { label: 'روضتي', href: '#/home' },
      { label: lv.name, href: '#/level/' + lv.id },
      { label: su.name }
    ]));
    s.appendChild(el('h1', 'page-title', su.emoji + ' ' + su.name));
    s.appendChild(el('p', 'sub', lv.name + ' · اختار الكتاب'));
    s.appendChild(bookList(lv, su));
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
      { label: 'روضتي', href: '#/home' },
      { label: f.level.short, href: '#/level/' + f.level.id },
      { label: f.subject.name, href: '#/subject/' + f.level.id + '/' + f.subject.id },
      { label: bk.name }
    ]));
    var head = el('div', 'book-head ' + bk.color);
    head.appendChild(el('div', 'bh-cover', bk.emoji));
    var main = el('div', 'bh-main');
    main.appendChild(el('div', 'bh-name', bk.name));
    main.appendChild(el('div', 'bh-meta', bk.author + ' · ' + bk.term));
    head.appendChild(main);
    head.appendChild(el('div', 'bh-badge', games.length ? plays(games.length) : 'قريبًا'));
    s.appendChild(head);

    if (games.length) {
      s.appendChild(el('h2', 'section-title', '🎮 الألعاب'));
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


  /* ---------------- اسم الطالب ---------------- */
  function nameModal(force) {
    if (document.getElementById('name-modal')) return;
    var wrap = el('div', 'name-modal');
    wrap.id = 'name-modal';
    var card = el('div', 'nm-card');
    card.appendChild(el('div', 'nm-mascot', App.mascotSVG(96)));
    card.appendChild(el('h2', null, 'إسمك إيه؟'));
    card.appendChild(el('p', null, 'عشان نناديك باسمك في كل حاجة'));
    var inp = document.createElement('input');
    inp.id = 'nm-input';
    inp.className = 'nm-input';
    inp.type = 'text';
    inp.maxLength = 20;
    inp.placeholder = 'اكتب اسمك هنا';
    inp.value = state.name || '';
    card.appendChild(inp);

    var ok = el('button', 'btn coral wide', 'يلا نبدأ');
    ok.type = 'button';
    var skip = el('button', 'btn ghost', force ? 'إلغاء' : 'بعدين');
    skip.type = 'button';
    card.appendChild(ok);
    card.appendChild(skip);
    wrap.appendChild(card);

    function close() {
      wrap.classList.remove('show');
      setTimeout(function () { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); }, 220);
    }
    ok.onclick = function () {
      var v = (inp.value || '').trim();
      if (v) state.name = v;
      state.nameAsked = true;
      App.save();
      if (window.Sound) Sound.sfx.pop();
      close();
      App.render();
    };
    skip.onclick = function () {
      state.nameAsked = true;
      App.save();
      close();
      App.render();
    };
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') ok.click(); });

    document.body.appendChild(wrap);
    requestAnimationFrame(function () { wrap.classList.add('show'); });
    setTimeout(function () { try { inp.focus(); } catch (e) {} }, 260);
  }

  /* صف اسم الطالب في لوحة الأبوان */
  var origParents = S.parents;
  S.parents = function () {
    var s = origParents ? origParents() : el('section', 'screen');
    var card = el('div', 'list-card');
    var row = el('div', 'row');
    row.appendChild(el('div', 'r-emoji', '👦'));
    var main = el('div', 'r-main');
    main.appendChild(el('div', 'r-title', 'اسم الطالب'));
    var sub = el('div', 'r-sub', state.name || 'لسه مش متسجل');
    main.appendChild(sub);
    row.appendChild(main);
    var btn = el('button', 'btn sm teal', state.name ? 'تغيير' : 'اكتب الاسم');
    btn.type = 'button';
    btn.onclick = function () { nameModal(true); };
    row.appendChild(btn);
    card.appendChild(row);
    s.insertBefore(card, s.children[1] || null);
    return s;
  };

  /* أول فتح: اسأل الاسم مرة واحدة */
  function maybeAskName() {
    if (state.name || state.nameAsked) return;
    nameModal(false);
  }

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
    document.addEventListener('DOMContentLoaded', function () { watchStars(); maybeAskName(); });
  } else { watchStars(); maybeAskName(); }
})();
