/* عالم حمزة — الألعاب بقت جزء من الدرس: كل لعبة بتتفتح بعد الدرس اللي بيعلّم مهارتها.
   القاعدة: مفيش طريق مسدود — الكارت المقفول بيقول اسم الدرس وبيوّدي عليه.
   ترتيب الدروس بيتطبّق على سلسلة الحروف وسلسلة الأرقام بس، وباقي المواد مفتوحة. */
(function () {
  if (!window.App || typeof CURRICULUM === 'undefined') return;

  var LSKEY = 'rodaty_unlock_v1';          /* مفتاح الأهل: مستوى الجهاز مش الطفل */

  /* مين بيفتح مين — الفهرس جوه سلسلة المادة */
  var MAP = {
    /* ألعاب الحروف ← سلسلة دروس الحروف */
    'find':       { chain: 'ar-letters', i: 0 },
    'ball':       { chain: 'ar-letters', i: 1 },
    'sling':      { chain: 'ar-letters', i: 3 },
    'catch':      { chain: 'ar-letters', i: 4 },
    'pairs':      { chain: 'ar-letters', i: 5 },
    'train':      { chain: 'ar-numbers', i: 2 },
    'first':      { chain: 'ar-letters', i: 2 },
    'build':      { chain: 'ar-letters', i: 4 },
    'read':       { chain: 'ar-letters', i: 5 },
    'order':      { chain: 'ar-letters', i: 7 },
    /* ألعاب الأرقام ← سلسلة دروس الأرقام */
    'count':      { chain: 'ar-numbers', i: 2 },
    'add':        { chain: 'ar-numbers', i: 4 },
    'arq-order':  { chain: 'ar-numbers', i: 3 },
    'arq-before': { chain: 'ar-numbers', i: 5 },
    'arq-missing':{ chain: 'ar-numbers', i: 6 },
    'arq-compare':{ chain: 'ar-numbers', i: 7 },
    'arq-addend': { chain: 'ar-numbers', i: 8 },
    'arq-tens':   { chain: 'ar-numbers', i: 9 },
    'arq-bigger': { chain: 'ar-numbers', i: 9 }
    /* platform و memory مش في الخريطة = مفتوحين دايمًا */
  };

  var chains = {};
  function chain(subjectId) {
    if (chains[subjectId]) return chains[subjectId];
    var out = [];
    CURRICULUM.forEach(function (lv) {
      (lv.subjects || []).forEach(function (su) {
        if (su.id !== subjectId) return;
        (su.books || []).forEach(function (bk) {
          (bk.lessons || []).forEach(function (ls, i) {
            out.push({ book: bk.id, bookName: bk.name, idx: i, lesson: ls, level: lv.id, subject: subjectId });
          });
        });
      });
    });
    chains[subjectId] = out;
    return out;
  }

  function learned(id) { return !!(App.state && App.state.learned && App.state.learned['dars_' + id]); }
  function played(key) {
    var g = (App.state && App.state.games) || {};
    return !!g[key];
  }

  /* مفتاح الأهل — بيتحفظ على الجهاز */
  var allOpen = false;
  try { allOpen = localStorage.getItem(LSKEY) === '1'; } catch (e) {}
  function setAllOpen(v) {
    allOpen = !!v;
    try { localStorage.setItem(LSKEY, allOpen ? '1' : '0'); } catch (e) {}
  }

  function unlocker(key) {
    var m = MAP[key];
    if (!m) return null;
    var c = chain(m.chain);
    return c[m.i] || c[c.length - 1] || null;
  }

  /* أول لعبة في كل سلسلة مفتوحة من الأول — التبويب مايبقاش كله مقفول */
  /* ألعاب مفتوحة من أول يوم — الطفل لازم يلاقي ٣ ألعاب يلعبها فورًا مش جدار أقفال */
  var FIRST_OPEN = { 'find': true, 'count': true, 'platform': true, 'memory': true, 'arq-order': true };

  function isOpen(key) {
    var m = MAP[key];
    if (!m) return true;
    if (allOpen) return true;
    if (FIRST_OPEN[key]) return true;
    if (played(key)) return true;                 /* اللي اتلعب قبل كده مش بنقفله */
    var u = unlocker(key);
    if (!u) return true;
    return learned(u.lesson.id);
  }

  /* درس مقفول؟ الترتيب جوه المادة نفسها بس */
  function lessonLock(bk, i) {
    if (allOpen) return null;
    var sid = (bk && bk.subjectId) || null;
    if (!sid) return null;
    if (sid !== 'ar-letters' && sid !== 'ar-numbers') return null;
    var les = bk.lessons || [];
    if (i <= 0 || !les[i - 1]) return null;
    var prev = les[i - 1];
    if (learned(prev.id)) return null;
    if (learned(les[i].id)) return null;          /* اللي خلصه مش بيتقفل تاني */
    return prev;
  }

  /* الكارت المقفول: بيقول اسم الدرس وبيوّدي عليه */
  function lessonHref(u) {
    var next = chain(u.subject).filter(function (x) { return x.book === u.book; });
    var locked = false;
    for (var k = 0; k < next.length; k++) {
      if (next[k].idx === u.idx) break;
      if (!learned(next[k].lesson.id)) { locked = true; break; }
    }
    return locked ? ('#/book/' + u.book) : ('#/dars/' + u.book + '/' + u.idx);
  }

  function decorate(root) {
    if (!root) return;
    var cards = root.querySelectorAll ? root.querySelectorAll('a.game-card') : [];
    Array.prototype.forEach.call(cards, function (a) {
      var href = a.getAttribute('href') || '';
      var m = /^#\/game\/(.+)$/.exec(href);
      if (!m) return;
      var key = m[1];
      if (isOpen(key)) return;
      var u = unlocker(key);
      if (!u) return;
      a.classList.add('locked');
      /* المقفول ما يودّيش مكان: يقول مقفول ليه ويفضل في مكانه */
      a.setAttribute('href', '#/games');
      a.addEventListener('click', function (ev) {
        ev.preventDefault();
        if (App.toast) App.toast('بتتفتح بعد درس «' + u.lesson.title + '» 🔒');
      });
      var desc = a.querySelector('.g-desc');
      if (desc) desc.textContent = 'بعد درس «' + u.lesson.title + '»';
      var name = a.querySelector('.g-name');
      if (name && !a.querySelector('.g-lock')) {
        var lk = document.createElement('span');
        lk.className = 'g-lock';
        lk.textContent = '🔒';
        name.appendChild(lk);
      }
    });
    /* المفتوح الأول، المقفول بعده — في كل صف ألعاب */
    Array.prototype.forEach.call(root.querySelectorAll ? root.querySelectorAll('.game-grid') : [], function (g) {
      var kids = Array.prototype.slice.call(g.children);
      kids.sort(function (a, b) {
        return (a.classList.contains('locked') ? 1 : 0) - (b.classList.contains('locked') ? 1 : 0);
      });
      kids.forEach(function (k) { g.appendChild(k); });
    });
  }

  /* اللعبة اللي بتتفتح من جوّه الدرس نفسه: الدرس هو اللي بيفتحها، مش الترتيب.
     window.__lessonGame بيتحط في curriculum.js لما الطفل يدوس على زرار اللعبة
     جوه الدرس — ساعتها منعقلوش لكتاب تاني. */
  if (window.addEventListener) {
    window.addEventListener('hashchange', function () {
      if (location.hash.indexOf('#/game/') !== 0) { try { delete window.__lessonGame; } catch (e) { window.__lessonGame = null; } }
    });
  }

  /* لو حد فتح لعبة مقفولة بالرابط: نوديه الدرس اللي بيفتحها */
  if (App.Screens && App.Screens.game) {
    var origGame = App.Screens.game;
    App.Screens.game = function (key) {
      var LG = window.__lessonGame;
      if (LG && LG.kind === key && !isOpen(key)) return origGame.apply(App.Screens, arguments);
      if (!isOpen(key)) {
        var u = unlocker(key);
        if (u) {
          if (App.toast) App.toast('اللعبة دي بتتفتح بعد درس «' + u.lesson.title + '» 🔒');
          App.go('#/games');
          return App.el('section', 'screen');
        }
      }
      return origGame.apply(App.Screens, arguments);
    };
  }

  /* ---------- الصف: الطفل بيشوف صفه وكل اللي قبله ---------- */
  function gradeIndex() {
    var g = (App.state && App.state.grade) || null;
    if (!g) return -1;
    for (var i = 0; i < CURRICULUM.length; i++) if (CURRICULUM[i].id === g) return i;
    return -1;
  }
  function canSeeLevel(levelId) {
    if (allOpen) return true;
    var gi = gradeIndex();
    if (gi < 0) return true;                       /* مفيش صف = كل المستويات زي الأول */
    for (var i = 0; i < CURRICULUM.length; i++) {
      if (CURRICULUM[i].id === levelId) return i <= gi;
    }
    return true;
  }
  function levelsVisible() {
    var out = [];
    CURRICULUM.forEach(function (lv) { if (canSeeLevel(lv.id)) out.push(lv.id); });
    return out;
  }
  function gradeName() {
    var gi = gradeIndex();
    return gi < 0 ? '' : CURRICULUM[gi].name;
  }

  /* ---------- محتوى الألعاب محدود باللي الدروس غطّته ---------- */
  function coveredLessons(subjectId) {
    var c = chain(subjectId), out = [];
    for (var i = 0; i < c.length; i++) {
      if (learned(c[i].lesson.id)) { out.push(c[i]); continue; }
      if (i === 0) out.push(c[i]);   /* الدرس المفتوح الحالي محسوب */
      break;
    }
    return out;
  }
  var AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  function numIn(text) {
    var m = /[٠-٩]+/.exec(text || '');
    if (!m) return 0;
    var v = 0;
    for (var i = 0; i < m[0].length; i++) v = v * 10 + AR_DIGITS.indexOf(m[0].charAt(i));
    return v;
  }
  function letterPool() {
    var chars = coveredLessons('ar-letters').map(function (x) {
      var m = /حرف\s*(\S)/.exec(x.lesson.title || '');
      return m ? m[1] : null;
    }).filter(Boolean);
    var correct = (typeof AR_LETTERS !== 'undefined' ? AR_LETTERS : []).filter(function (L) {
      return chars.indexOf(L.ch) >= 0;
    });
    if (!correct.length && typeof AR_LETTERS !== 'undefined') correct = [AR_LETTERS[0]];
    var all = correct.slice();
    if (all.length < 5 && typeof AR_LETTERS !== 'undefined') {
      for (var i = 0; i < AR_LETTERS.length && all.length < 5; i++) {
        if (!all.some(function (x) { return x.ch === AR_LETTERS[i].ch; })) all.push(AR_LETTERS[i]);
      }
    }
    return { correct: correct, all: all };
  }
  /* عائلات الحروف اللي شكلها قريب — الطفل ٤ سنين مش بيفرّق بينها،
     فمينفعش نحط شبيه الحرف المطلوب ولا اتنين من نفس العيلة في نفس الاختيارات. */
  var FAMILIES = ['اأإآلك', 'بتثني', 'جحخ', 'دذرزو', 'سش', 'صض', 'طظ', 'عغ', 'فق', 'مه'];
  function familyOf(ch) {
    for (var i = 0; i < FAMILIES.length; i++) if (FAMILIES[i].indexOf(ch) >= 0) return i;
    return -1;
  }
  function shuffleIn(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  /* اختيارات غلط للحرف المطلوب: من غير شبيهه، ومن غير اتنين من نفس العيلة */
  function pickDistractors(targetCh, all, count) {
    var fam = familyOf(targetCh);
    var pool = shuffleIn((all || []).filter(function (x) { return x && x.ch !== targetCh; }));
    var used = {};
    var out = [];
    var spare = [];
    pool.forEach(function (x) {
      var f = familyOf(x.ch);
      if (f >= 0 && f === fam) return;               /* شبيه الحرف المطلوب */
      if (f >= 0 && used[f]) { spare.push(x); return; } /* نفس عيلة اختيار اتاخد */
      if (f >= 0) used[f] = true;
      out.push(x);
    });
    while (out.length < count && spare.length) out.push(spare.shift());
    if (out.length < count) {
      pool.forEach(function (x) {
        if (out.length >= count) return;
        if (!out.some(function (y) { return y.ch === x.ch; })) out.push(x);
      });
    }
    return out.slice(0, count);
  }

  function numberMax() {
    var n = 0;
    coveredLessons('ar-numbers').forEach(function (x) {
      var v = numIn(x.lesson.title);
      if (v > n) n = v;
    });
    return Math.max(3, n);      /* أقل حاجة عشان اللعبة تقدر تعرض اختيارات */
  }
  function numCap(diffMax) {
    if (allOpen) return diffMax;
    return Math.max(3, Math.min(diffMax, numberMax()));
  }

  window.Unlock = {
    canSeeLevel: canSeeLevel, levelsVisible: levelsVisible, gradeIndex: gradeIndex, gradeName: gradeName,
    letterPool: letterPool, pickDistractors: pickDistractors, familyOf: familyOf,
    numberMax: numberMax, numCap: numCap,
    coveredLessons: coveredLessons,
    MAP: MAP, chain: chain, unlocker: unlocker, isOpen: isOpen,
    lessonLock: lessonLock, decorate: decorate, lessonHref: lessonHref,
    allOpen: function () { return allOpen; }, setAllOpen: setAllOpen
  };
})();
