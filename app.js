/* عالم حمزة — قلب التطبيق: الحالة، الراوتر، الشاشات */
var App = (function () {
  var KEY = 'rodaty_v2';
  var OLDKEY = 'rodaty_v1';

  /* كل حاجة بتاعة الطفل في بروفايل لوحده — الاستخدام مشترك على نفس الموبايل */
  var store = { profiles: [], currentId: null, sound: true };

  var state = {
    stars: 0, name: '', avatar: '\uD83E\uDD81', color: 'coral', sound: true, level: 2, levels: null,
    learned: {}, plays: 0, games: {}, created: null, curLevel: 'kg2', lastBook: null, lastLesson: null, grade: null, usage: null
  };

  var AVATARS = ['\uD83E\uDD81', '\uD83D\uDC30', '\uD83D\uDC3C', '\uD83E\uDD8A', '\uD83D\uDC2F',
                 '\uD83D\uDC38', '\uD83D\uDC28', '\uD83E\uDD84', '\uD83D\uDC19', '\uD83D\uDC35'];
  var COLORS = ['coral', 'teal', 'sun', 'purple', 'blue', 'green'];

  function uid() {
    return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }
  function mkProfile(name, src) {
    src = src || {};
    return {
      id: uid(),
      name: name || 'بَطَل',
      avatar: src.avatar || AVATARS[Math.floor(Math.random() * AVATARS.length)],
      color: src.color || COLORS[Math.floor(Math.random() * COLORS.length)],
      stars: src.stars || 0,
      learned: src.learned || {},
      plays: src.plays || 0,
      games: src.games || {},
      level: src.level || 2,
      curLevel: src.curLevel || 'kg2',
      levels: src.levels || null,
      lastBook: src.lastBook || null,
      lastLesson: src.lastLesson || null,
      grade: src.grade || null,
      usage: src.usage || null,
      created: src.created || new Date().toISOString().slice(0, 10)
    };
  }
  function profileById(id) {
    for (var i = 0; i < store.profiles.length; i++) if (store.profiles[i].id === id) return store.profiles[i];
    return null;
  }
  function loadProfile(id) {
    var p = profileById(id);
    if (!p) return;
    state.name = p.name;
    state.avatar = p.avatar;
    state.color = p.color;
    state.stars = p.stars;
    state.learned = p.learned;
    state.plays = p.plays;
    state.games = p.games;
    state.level = p.level;
    state.curLevel = p.curLevel;
    state.levels = p.levels || null;
    state.lastBook = p.lastBook;
    state.lastLesson = p.lastLesson || null;
    state.created = p.created;
    state.grade = p.grade || null;
    state.usage = p.usage || null;
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && o.profiles) store = o;
      }
    } catch (e) {}
    if (!store.profiles) store = { profiles: [], currentId: null, sound: true };

    /* ترحيل من النسخة القديمة (طفل واحد) */
    if (!store.profiles.length) {
      try {
        var old = JSON.parse(localStorage.getItem(OLDKEY) || 'null');
        if (old && (old.name || old.stars)) {
          var p0 = mkProfile(old.name || 'بَطَل', old);
          store.profiles.push(p0);
          store.currentId = p0.id;
        }
      } catch (e) {}
    }
    store.sound = store.sound !== false;
    if (store.currentId && profileById(store.currentId)) loadProfile(store.currentId);
    Sound.setEnabled(store.sound);
  }

  function save() {
    var p = profileById(store.currentId);
    if (p) {
      p.name = state.name; p.avatar = state.avatar; p.color = state.color;
      p.stars = state.stars; p.learned = state.learned; p.plays = state.plays;
      p.games = state.games; p.level = state.level; p.curLevel = state.curLevel;
      p.levels = state.levels || null;
      p.lastBook = state.lastBook;
      p.lastLesson = state.lastLesson || null;
      p.grade = state.grade || null;
      p.usage = state.usage || null;
    }
    store.sound = state.sound !== false;
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {}
  }

  /* ---- البروفايلات ---- */
  /* البروفايل كامل — للأهل بس (فيه الصف والدروس) */
  function fullProfiles() {
    return store.profiles.map(function (p) {
      return {
        id: p.id, name: p.name, avatar: p.avatar, color: p.color,
        stars: p.stars || 0, plays: p.plays || 0,
        learned: p.learned || {}, grade: p.grade || null, usage: p.usage || null,
        games: p.games || {},
        lastBook: p.lastBook || null, lastLesson: p.lastLesson || null,
        curLevel: p.curLevel || null, levels: p.levels || null, created: p.created || null
      };
    });
  }

  function profiles() {
    return store.profiles.map(function (p) {
      return { id: p.id, name: p.name, avatar: p.avatar, color: p.color, stars: p.stars, plays: p.plays || 0 };
    });
  }
  function currentProfileId() { return store.currentId; }
  function addProfile(o) {
    o = o || {};
    save();
    var p = mkProfile(o.name, o);
    store.profiles.push(p);
    store.currentId = p.id;
    loadProfile(p.id);
    save();
    return { id: p.id, name: p.name, avatar: p.avatar, color: p.color, stars: p.stars, grade: p.grade || null };
  }
  /* مسح قيمة مفتاح «مين يظهر على اللوحة» اللي اتشال — من الملف المخزّن مباشرة
     (مش من الستور اللي في الذاكرة، عشان ما نكتبش نسخة فاضية قبل ما التطبيق يحمّل) */
  function clearBoardFlags() {
    var n = 0;
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return 0;
      var o = JSON.parse(raw);
      if (!o || !o.profiles) return 0;
      o.profiles.forEach(function (p) { if ('board' in p) { delete p.board; n++; } });
      if (n) localStorage.setItem(KEY, JSON.stringify(o));
    } catch (e) {}
    return n;
  }

  function switchProfile(id) {
    if (!profileById(id)) return false;
    save();
    store.currentId = id;
    loadProfile(id);
    save();
    return true;
  }
  function exportProfile(id) {
    if (id === store.currentId) save();
    var p = profileById(id);
    if (!p) return null;
    return {
      app: 'rodaty', kind: 'profile', version: 2,
      exported: new Date().toISOString(),
      profile: {
        name: p.name, avatar: p.avatar, color: p.color, stars: p.stars,
        learned: p.learned, plays: p.plays, games: p.games,
        level: p.level, curLevel: p.curLevel, created: p.created
      }
    };
  }
  function importProfile(obj) {
    if (!obj || obj.kind !== 'profile' || !obj.profile) throw new Error('الملف مش ملف طفل من عالم حمزة');
    var src = obj.profile;
    var p = mkProfile(String(src.name || 'بَطَل').slice(0, 20), src);
    store.profiles.push(p);
    store.currentId = p.id;
    loadProfile(p.id);
    save();
    return { id: p.id, name: p.name };
  }

  function deleteProfile(id) {
    var wasCurrent = store.currentId === id;
    store.profiles = store.profiles.filter(function (p) { return p.id !== id; });
    if (wasCurrent) {
      store.currentId = store.profiles.length ? store.profiles[0].id : null;
      if (store.currentId) loadProfile(store.currentId);
    }
    save();
    return true;
  }

  function settings() { return state; }

  function arNum(n) {
    var map = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    return String(n).replace(/\d/g, function (d) { return map[+d]; });
  }

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._tm);
    t._tm = setTimeout(function () { t.classList.remove('show'); }, 2000);
  }

  function confetti(n) {
    var box = document.getElementById('confetti');
    var colors = ['#F2704F', '#FFC53D', '#2FB3A6', '#8E7CC3', '#FF9FB2'];
    for (var i = 0; i < n; i++) {
      var b = document.createElement('i');
      b.className = 'confetti-bit';
      b.style.left = Math.random() * 100 + '%';
      b.style.background = colors[i % colors.length];
      b.style.animationDelay = (Math.random() * 0.5) + 's';
      b.style.transform = 'rotate(' + Math.random() * 360 + 'deg)';
      box.appendChild(b);
      (function (node) { setTimeout(function () { node.remove(); }, 2400); })(b);
    }
  }

  function addStars(n) {
    state.stars += n;
    if (window.Sound && Sound.ui) Sound.ui('star');
    save();
    var sc = document.getElementById('star-count');
    if (sc) sc.textContent = arNum(state.stars);
  }

  /* عدّ عربي سليم: ١ / ٢ / ٣-١٠ / ١١+ */
  function countAr(n, zero, one, two, few, many) {
    if (!n) return zero;
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return arNum(n) + ' ' + few;
    return arNum(n) + ' ' + many;
  }
  /* زرار صوت: لو مفيش كليب مسجّل بيختفي بدل ما يبقى زرار ميت */
  function bindAudio(btn, key) {
    if (window.Voice && key) { Voice.bind(btn, key); } else { btn.style.display = 'none'; }
    return btn;
  }

  function lettersAr(n) { return countAr(n, 'ولا حرف', 'حرف واحد', 'حرفين', 'حروف', 'حرفًا'); }
  function starsAr(n) { return countAr(n, 'ولا نجمة', 'نجمة واحدة', 'نجمتين', 'نجوم', 'نجمة'); }

  function markLearned(id) {
    if (!state.learned[id]) { state.learned[id] = true; save(); }
  }

  function mascotSVG(size) {
    return '<svg viewBox="0 0 120 120" width="' + size + '" height="' + size + '" aria-hidden="true">' +
      '<circle cx="60" cy="60" r="40" fill="#FFC53D"/>' +
      '<g stroke="#F2A93B" stroke-width="5" stroke-linecap="round">' +
      '<line x1="60" y1="6" x2="60" y2="18"/><line x1="60" y1="102" x2="60" y2="114"/>' +
      '<line x1="6" y1="60" x2="18" y2="60"/><line x1="102" y1="60" x2="114" y2="60"/>' +
      '<line x1="22" y1="22" x2="30" y2="30"/><line x1="90" y1="90" x2="98" y2="98"/>' +
      '<line x1="98" y1="22" x2="90" y2="30"/><line x1="30" y1="90" x2="22" y2="98"/>' +
      '</g>' +
      '<circle cx="46" cy="52" r="5.5" fill="#4A3427"/><circle cx="74" cy="52" r="5.5" fill="#4A3427"/>' +
      '<path d="M45 72 Q60 86 75 72" stroke="#4A3427" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<circle cx="38" cy="66" r="6" fill="#FF9FB2" opacity=".7"/><circle cx="82" cy="66" r="6" fill="#FF9FB2" opacity=".7"/>' +
      '</svg>';
  }

  /* ---------------- الشاشات ---------------- */
  var Screens = {};

  Screens.home = function (compact) {
    var s = el('section', 'screen' + (compact === false ? '' : ' home-compact'));
    var hero = el('div', 'hero');
    var hello = state.name ? 'أَهْلًا يَا ' + state.name + '!' : ((window.PlayerVoice && PlayerVoice.girl()) ? 'أَهْلًا يَا بَطَلَة!' : 'أَهْلًا يَا بَطَل!');
    hero.appendChild(el('div', 'hero-inner',
      '<h2>' + hello + '</h2><p>إيه اللي هنلعبه النهاردة؟</p>'));
    var st = el('div', 'hero-stage');
    st.setAttribute('data-hero3d', '1');
    st.setAttribute('data-h', '300');
    st.setAttribute('data-balloons', JSON.stringify([
      { side: 'l', text: (window.PlayerVoice && PlayerVoice.girl()) ? 'أَهْلًا يَا بَطَلَة!' : 'أَهْلًا يَا بَطَل!' },
      { side: 'r', text: 'يَلَّا نِلْعَب وِنِتْعَلِّم!' }
    ]));
    hero.appendChild(st);
    s.appendChild(hero);
    /* الرئيسية = شاشة واحدة: هيدر + عنوان + الشخصيتين + «يلا نلعب» + التابات.
       باقي الأقسام زي ما هي على مسار #/unit والتابات. */
    if (compact !== false) {
      var lb = el('a', 'btn btn-go home-play', '<span>▶</span> يلا نلعب');
      lb.href = '#/games';
      s.appendChild(lb);
      return s;
    }

    var g = el('div', 'tile-grid');
    var tiles = [
      { href: '#/ar', cls: 'coral', e: '🔤', t: 'حروفي', sub: 'حروف عربي بالصوت' },
      { href: '#/en', cls: 'teal', e: '🔠', t: 'English', sub: 'Letters & words' },
      { href: '#/num', cls: 'sun', e: '🔢', t: 'أرقامي', sub: '٠ لـ ١٠٠ وأشكال' },
      { href: '#/games', cls: 'purple', e: '🎮', t: 'ألعاب', sub: '٨ ألعاب تعلّم' },
      { href: '#/board', cls: 'green', e: '🏅', t: 'لوحة الشطار', sub: 'نجومك ومكانك' }
    ];
    tiles.forEach(function (t) {
      var a = el('a', 'tile ' + t.cls,
        '<span class="t-emoji">' + t.e + '</span><span class="t-title">' + t.t + '</span><span class="t-sub">' + t.sub + '</span>');
      a.href = t.href;
      g.appendChild(a);
    });
    s.appendChild(g);

    s.appendChild(el('h2', 'section-title', '🔢 ألعاب أرقامي ٢'));
    s.appendChild(el('p', 'sub', 'سبع مهارات من كتاب الأرقام — من الترتيب للعشرات والآحاد.'));
    s.appendChild(gameCards('num'));

    s.appendChild(el('h2', 'section-title', '📚 منهج الحضانة'));
    var unitsWrap = el('div', 'tile-grid');
    UNITS_AR.forEach(function (u) {
      var a = el('a', 'tile', '<span class="t-emoji">' + u.emoji + '</span><span class="t-title">' + u.title + '</span><span class="t-sub">' + u.sub + '</span>');
      a.href = '#/unit/' + u.id;
      unitsWrap.appendChild(a);
    });
    var kg2 = el('a', 'tile soon', '<span class="t-emoji">🎒</span><span class="t-title">KG2</span><span class="badge-soon">قريبًا</span>');
    kg2.href = '#/unit/kg2';
    unitsWrap.appendChild(kg2);
    s.appendChild(unitsWrap);

    s.appendChild(el('h2', 'section-title', '🌟 تقدّمي'));
    var known = Object.keys(state.learned).length;
    var card = el('div', 'list-card');
    var row = el('div', 'row');
    row.appendChild(el('div', 'r-emoji', '🔤'));
    var main = el('div', 'r-main');
    main.appendChild(el('div', 'r-title', 'حروفي اللي اتعلمتها: ' + arNum(known) + ' من ' + arNum(AR_LETTERS.length)));
    var bar = el('div', 'progress-bar');
    var fill = el('i');
    fill.style.width = Math.min(100, Math.round((known / AR_LETTERS.length) * 100)) + '%';
    bar.appendChild(fill);
    main.appendChild(bar);
    row.appendChild(main);
    card.appendChild(row);
    s.appendChild(card);

    var cert = el('button', 'btn sun wide', '🏅 شهادة الطفل');
    cert.type = 'button';
    cert.onclick = function () { Sound.sfx.tap(); go('#/cert'); };
    s.appendChild(cert);
    return s;
  };

  Screens.ar = function () {
    var s = el('section', 'screen');
    s.appendChild(el('h1', 'page-title', '🔤 حروفي العربي'));
    s.appendChild(el('p', 'sub', 'حروف منهج KG1 بالترتيب اللي في كتاب الوزارة — دوس على أي حرف تسمعه وتكتبه.'));
    var grid = el('div', 'grid');
    AR_LETTERS.forEach(function (L, i) {
      var a = el('a', 'cell' + (state.learned['ar_' + L.ch] ? ' learned' : ''),
        '<span class="ch">' + L.ch + '</span><span class="nm">' + L.name + '</span>' +
        (state.learned['ar_' + L.ch] ? '<span class="done">✅</span>' : ''));
      a.href = '#/ar/' + i;
      grid.appendChild(a);
    });
    s.appendChild(grid);

    s.appendChild(el('h2', 'section-title', '🔠 كل حروف الهجاء'));
    s.appendChild(el('p', 'sub', 'استكشف كل الحروف — منها اللي هتتعلمه السنة الجاية.'));
    var all = el('div', 'grid');
    AR_ALPHABET.forEach(function (ch) {
      var a = el('a', 'cell', '<span class="ch">' + ch + '</span>');
      a.href = '#/letter/' + encodeURIComponent(ch);
      all.appendChild(a);
    });
    s.appendChild(all);
    return s;
  };

  function wordList(words, lang) {
    var wrap = el('div', 'word-list');
    words.forEach(function (w) {
      var row = el('div', 'word-row',
        '<span class="we">' + w.e + '</span><span class="ww">' + w.w + '</span>');
      var b = el('button', 'spk', '🔊');
      b.type = 'button';
      b.setAttribute('aria-label', 'اسمع ' + w.w);
      if (window.Voice) { Voice.bind(b, Voice.wordKey(w.w)); } else { b.style.display = 'none'; }
      row.appendChild(b);
      wrap.appendChild(row);
    });
    return wrap;
  }

  /* كارت الكلمة: كلمة واحدة بس + صورتها، نفس اللي في كليب الصوت */
  function wordCard(ch) {
    var LW = window.LETTER_WORDS || {};
    var W = LW[ch] || LW[String(ch).replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')];
    var card = el('div', 'word-card');
    if (!W) return card;
    var pic = el('div', 'wc-pic');
    if (W.svg) { pic.innerHTML = W.svg; } else { pic.textContent = W.e || ''; }
    card.appendChild(pic);
    card.appendChild(el('div', 'wc-word', W.w));
    var b = el('button', 'spk', '🔊');
    b.type = 'button';
    b.setAttribute('aria-label', 'اسمع ' + W.w);
    if (window.Voice) { Voice.bind(b, Voice.wordKey(W.w)); } else { b.style.display = 'none'; }
    card.appendChild(b);
    return card;
  }

  Screens.letter = function (idx) {
    var s = el('section', 'screen');
    var L = AR_LETTERS[+idx];
    if (!L) return Screens.ar();
    var head = el('div', 'detail-head');
    head.appendChild(el('div', 'big-letter', L.ch));
    var info = el('div', 'detail-info');
    info.appendChild(el('h1', null, 'حَرْف ' + L.name));
    info.appendChild(el('p', null, 'من وحدة ' + (L.unit === 'u2' ? 'أنا وأسرتي' : 'الطبيعة من حولي')));
    head.appendChild(info);
    s.appendChild(head);

    var actions = el('div', 'actions');
    var listen = el('button', 'btn', '🔊 اسمع الحرف');
    listen.type = 'button';
    if (window.Voice) {
      Voice.bind(listen, Voice.letterKey(L.ch));
    } else { listen.style.display = 'none'; }
    var trace = el('button', 'btn teal', '✍️ اكتب الحرف');
    trace.type = 'button';
    trace.onclick = function () { Sound.sfx.tap(); go('#/trace/ar/' + idx); };
    var play = el('button', 'btn purple', '🎮 العب');
    play.type = 'button';
    play.onclick = function () { Sound.sfx.tap(); go('#/games'); };
    actions.appendChild(listen); actions.appendChild(trace); actions.appendChild(play);
    s.appendChild(actions);
    if (Screens.micBtn) { s.appendChild(Screens.micBtn(L.ch)); }

    s.appendChild(el('h2', 'section-title', '🖼️ كلمة بحرف ' + L.ch));
    s.appendChild(wordCard(L.ch));
    return s;
  };

  Screens.letterAll = function (ch) {
    var s = el('section', 'screen');
    var head = el('div', 'detail-head');
    head.appendChild(el('div', 'big-letter', ch));
    var info = el('div', 'detail-info');
    info.appendChild(el('h1', null, 'حَرْف ' + ch));
    info.appendChild(el('p', null, 'من حروف الهجاء'));
    head.appendChild(info);
    s.appendChild(head);
    var actions = el('div', 'actions');
    var listen = el('button', 'btn', '🔊 اسمع');
    listen.type = 'button';
    if (window.Voice) { Voice.bind(listen, Voice.letterKey(ch)); } else { listen.style.display = 'none'; }
    var trace = el('button', 'btn teal', '✍️ اكتبه');
    trace.type = 'button';
    trace.onclick = function () { go('#/trace/ch/' + encodeURIComponent(ch)); };
    actions.appendChild(listen); actions.appendChild(trace);
    s.appendChild(actions);
    if (Screens.micBtn) { s.appendChild(Screens.micBtn(ch)); }
    s.appendChild(el('h2', 'section-title', '🖼️ كلمة بحرف ' + ch));
    s.appendChild(wordCard(ch));
    return s;
  };

  Screens.num = function () {
    var s = el('section', 'screen');
    s.appendChild(el('h1', 'page-title', '🔢 أرقامي'));
    s.appendChild(el('p', 'sub', 'الأرقام من ٠ لـ ١٠ من كراس الرياضيات KG1.'));
    var grid = el('div', 'grid num');
    NUMBERS.forEach(function (N, i) {
      var a = el('a', 'cell', '<span class="ch">' + arNum(N.n) + '</span><span class="nm">' + N.ar + '</span>');
      a.href = '#/number/' + i;
      grid.appendChild(a);
    });
    s.appendChild(grid);

    s.appendChild(el('h2', 'section-title', '🔷 الأشكال'));
    var shapes = el('div', 'tile-grid');
    SHAPES.forEach(function (sh) {
      var b = el('div', 'tile sun', '<span class="t-emoji">' + sh.emoji + '</span><span class="t-title">' + sh.ar + '</span><span class="t-sub">' + sh.en + '</span>');
      shapes.appendChild(b);
    });
    s.appendChild(shapes);

    s.appendChild(el('h2', 'section-title', '🎨 الألوان'));
    var colors = el('div', 'tile-grid');
    COLORS.forEach(function (c) {
      var b = el('div', 'tile',
        '<span class="t-emoji"><i style="display:inline-block;width:40px;height:40px;border-radius:50%;background:' + c.hex + '"></i></span><span class="t-title">' + c.ar + '</span><span class="t-sub">' + c.en + '</span>');
      b.type = 'button';
      colors.appendChild(b);
    });
    s.appendChild(colors);

    s.appendChild(el('h2', 'section-title', '🎮 ألعاب الأرقام'));
    s.appendChild(el('p', 'sub', 'سبع مهارات من كتاب أرقامي ٢.'));
    s.appendChild(gameCards('num'));
    return s;
  };

  Screens.number = function (i) {
    var s = el('section', 'screen');
    var N = NUMBERS[+i];
    if (!N) return Screens.num();
    var head = el('div', 'detail-head');
    head.appendChild(el('div', 'big-letter', arNum(N.n)));
    var info = el('div', 'detail-info');
    info.appendChild(el('h1', null, N.ar));
    info.appendChild(el('p', null, N.en));
    head.appendChild(info);
    s.appendChild(head);
    var p = el('div', 'prompt');
    var dots = el('div');
    dots.style.fontSize = '30px'; dots.style.letterSpacing = '6px';
    dots.textContent = new Array(N.n + 1).join('🟠');
    p.appendChild(dots);
    s.appendChild(p);
    var actions = el('div', 'actions');
    var listen = el('button', 'btn', '🔊 اسمع الرقم');
    listen.type = 'button';
    var whoNum = 'boy';
    try { if (window.PlayerVoice && PlayerVoice.girl && PlayerVoice.girl()) whoNum = 'girl'; } catch (e) {}
    bindAudio(listen, ['say-num-' + (N.n < 10 ? '0' + N.n : N.n) + '-' + whoNum, 'num-' + N.n, 'pre-num-' + N.n]);
    var trace = el('button', 'btn teal', '✍️ اكتب الرقم');
    trace.type = 'button';
    trace.onclick = function () { go('#/trace/num/' + i); };
    actions.appendChild(listen); actions.appendChild(trace);
    s.appendChild(actions);
    setTimeout(function () { Sound.say([{ t: N.ar, lang: 'ar' }]); }, 300);
    return s;
  };

  Screens.en = function () {
    var s = el('section', 'screen');
    s.appendChild(el('h1', 'page-title', '🔠 English'));
    s.appendChild(el('p', 'sub', 'حروف وكلمات KG1 — من كتاب الوزارة.'));
    var grid = el('div', 'grid en');
    EN_LETTERS.forEach(function (L, i) {
      var a = el('a', 'cell en', '<span class="ch">' + L.ch + L.lower + '</span><span class="nm">' + L.word + '</span>');
      a.href = '#/en/' + i;
      grid.appendChild(a);
    });
    s.appendChild(grid);

    s.appendChild(el('h2', 'section-title', '💬 كلمات'));
    var words = el('div', 'word-list');
    EN_WORDS.forEach(function (w) {
      var row = el('div', 'word-row', '<span class="we">' + w.e + '</span><span class="ww">' + w.w + '<div style="font-size:13px;color:#8A7461;font-weight:600">' + w.ar + '</div></span>');
      var b = el('button', 'spk', '🔊');
      b.type = 'button';
      bindAudio(b, 'en-word-' + String(w.w).toLowerCase().replace(/[^a-z0-9]+/g, '-'));
      row.appendChild(b);
      words.appendChild(row);
    });
    s.appendChild(words);

    s.appendChild(el('h2', 'section-title', '📚 الوحدات'));
    var u = el('div', 'tile-grid');
    UNITS_EN.forEach(function (unit) {
      var b = el('button', 'tile teal', '<span class="t-emoji">' + unit.emoji + '</span><span class="t-title">' + unit.title + '</span><span class="t-sub">' + unit.ar + '</span>');
      b.type = 'button';
      b.onclick = function () {
        Sound.say([{ t: unit.title, lang: 'en' }]);
        unit.words.forEach(function (w, k) { setTimeout(function () { Sound.say([{ t: w.w, lang: 'en' }]); }, 900 + k * 900); });
      };
      u.appendChild(b);
    });
    s.appendChild(u);
    return s;
  };

  Screens.enLetter = function (i) {
    var s = el('section', 'screen');
    var L = EN_LETTERS[+i];
    if (!L) return Screens.en();
    var head = el('div', 'detail-head');
    head.appendChild(el('div', 'big-letter en', L.ch + L.lower));
    var info = el('div', 'detail-info');
    info.appendChild(el('h1', null, L.ch + ' ' + L.lower));
    info.appendChild(el('p', null, L.word));
    head.appendChild(info);
    s.appendChild(head);
    var actions = el('div', 'actions');
    var listen = el('button', 'btn teal', '🔊 Listen');
    listen.type = 'button';
    /* الملفات المتسجلة اسمها en-l1-<letter> — الشاشة كانت بتطلب en-letter-<letter> فالصوت ماكانش بيشتغل */
    bindAudio(listen, 'en-l1-' + String(L.ch).toLowerCase());
    actions.appendChild(listen);
    s.appendChild(actions);
    var p = el('div', 'prompt');
    p.appendChild(el('div', 'big-emoji', L.e));
    p.appendChild(el('div', 'q', L.word));
    s.appendChild(p);
    setTimeout(function () { Sound.say([{ t: L.ch, lang: 'en' }, { t: L.word, lang: 'en' }]); }, 320);
    return s;
  };

  Screens.units = function () { return Screens.home(false); };

  Screens.unit = function (id) {
    var s = el('section', 'screen');
    if (id === 'kg2') {
      s.appendChild(el('h1', 'page-title', '🎒 KG2'));
      var card = el('div', 'soon-card');
      card.appendChild(el('div', 'big', '🎒'));
      card.appendChild(el('h3', null, 'محتوى KG2 قريبًا'));
      card.appendChild(el('p', null, 'KG1 جاهز بالكامل وتقدر تلعب فيه دلوقتي.<br>محتوى KG2 بيتجهز من صور المنهج، وأول ما يخلص هتلاقي هنا الحروف والأرقام وألعاب KG2.'));
      var badge = el('div');
      badge.style.marginTop = '14px';
      badge.innerHTML = '<span class="badge-soon">قريبًا</span>';
      card.appendChild(badge);
      s.appendChild(card);
      var backBtn = el('button', 'btn teal wide', '🎮 العب KG1 دلوقتي');
      backBtn.type = 'button';
      backBtn.style.marginTop = '16px';
      backBtn.onclick = function () { go('#/games'); };
      s.appendChild(backBtn);
      return s;
    }
    var u = UNITS_AR.filter(function (x) { return x.id === id; })[0];
    if (!u) return Screens.home();
    s.appendChild(el('h1', 'page-title', u.emoji + ' ' + u.title));
    s.appendChild(el('p', 'sub', u.sub));
    var list = el('div', 'word-list');
    var items = u.lessons || u.chapters || [];
    items.forEach(function (it, i) {
      var row = el('a', 'word-row');
      row.href = '#/lesson/' + u.id + '/' + i;
      row.style.textDecoration = 'none'; row.style.color = 'inherit';
      row.appendChild(el('span', 'we', it.emoji));
      var main = el('div', 'ww');
      main.innerHTML = it.title + (it.letter ? '<div style="font-size:13px;color:#8A7461;font-weight:600">حرف ' + it.letter + '</div>' : '');
      row.appendChild(main);
      row.appendChild(el('span', null, '➜'));
      list.appendChild(row);
    });
    s.appendChild(list);
    return s;
  };

  Screens.lesson = function (uid, idx) {
    var s = el('section', 'screen');
    var u = UNITS_AR.filter(function (x) { return x.id === uid; })[0];
    if (!u) return Screens.home();
    var items = u.lessons || u.chapters || [];
    var it = items[+idx];
    if (!it) return Screens.unit(uid);
    s.appendChild(el('h1', 'page-title', it.emoji + ' ' + it.title));
    s.appendChild(el('p', 'sub', u.title + ' · ' + u.sub));
    s.appendChild(wordList(it.words));
    if (it.letter) {
      var letterIdx = -1;
      AR_LETTERS.forEach(function (L, i) { if (L.ch === it.letter) letterIdx = i; });
      if (letterIdx >= 0) {
        var b = el('button', 'btn teal wide', '🔤 اتعلم حرف ' + it.letter);
        b.type = 'button';
        b.style.marginTop = '16px';
        b.onclick = function () { go('#/ar/' + letterIdx); };
        s.appendChild(b);
      }
    }
    return s;
  };

  function gameCards(group, keys, hero) {
    var g = el('div', 'game-grid');
    GAME_LIST.filter(function (x) {
      if (keys) return keys.indexOf(x.key) >= 0;
      return x.group === group && x.key !== 'add';
    }).forEach(function (gm, i) {
      var a = el('a', 'game-card ' + gm.color + (hero && i === 0 ? ' hero' : ''),
        '<span class="g-emoji">' + gm.emoji + '</span><span class="g-name">' + gm.name + '</span><span class="g-desc">' + gm.desc + '</span>');
      a.href = '#/game/' + gm.key;
      g.appendChild(a);
    });
    return g;
  }

  Screens.games = function () {
    var s = el('section', 'screen');
    var lvName = (typeof CURRICULUM !== 'undefined' && state.curLevel)
      ? (CURRICULUM.filter(function (x) { return x.id === state.curLevel; })[0] || {}).short || ''
      : '';
    s.appendChild(el('h1', 'page-title', '🎮 ألعاب حرة'));
    s.appendChild(el('p', 'sub', 'كل لعبة بتتفتح بعد درسها' + (lvName ? ' — ' + lvName : '') + '. «الذاكرة» مفتوحة دايمًا.'));
    /* قسم الحروف والحركات — الألعاب التعليمية الجديدة (games-hub) */
    var hubCard = document.createElement('a');
    hubCard.className = 'hub-card';
    hubCard.href = 'games-hub.html';
    /* الأرقام بالحساب مش باللاتيني: ٧ وحدات · ١٦ درسًا (٦ حروف + ٣ حركات + ٢ مدود + ١ سكون + ٢ تنوين + ١ شدة + ١ وصل) */
    var hubSub = '٧ وحدات · ١٦ درسًا · بالونات وصيد وذاكرة';
    hubCard.innerHTML = '<span class="hub-card-emoji">🎈</span><span class="hub-card-txt"><b>الحروف والحركات</b><small></small></span><span class="hub-card-go">ابدأ ➜</span>';
    hubCard.querySelector('.hub-card-txt small').textContent = hubSub;
    s.appendChild(hubCard);
    /* كل الألعاب لكل المستويات — مفيش شاشة ألعاب فاضية أبدًا */
    if (App.profiles().length > 1) {
      var quizCard = el('a', 'duel-banner quiz-banner');
      quizCard.href = '#/quiz';
      quizCard.innerHTML = '<span class="db-e">🎯</span><span class="db-t"><b>امتحان بين طفلين</b>' +
        '<span>دور ورا دور — ونتيجة لايف قدام الاتنين</span></span>';
      s.appendChild(quizCard);
      var duelCard = el('a', 'duel-banner');
      duelCard.href = '#/duel';
      duelCard.innerHTML = '<span class="db-e">⚔️</span><span class="db-t"><b>مسابقة بين طفلين</b>' +
        '<span>اللي بيلعب قبال التاني — كل واحد بدوره واسمه</span></span>';
      s.appendChild(duelCard);
    }
    /* كل لعبة هنا اتفتحت واتجربت فعلًا قبل ما تتعرض.
       «اجري واقفز» (platform) اتصلحت: بتفتح وبتتلعب — اتأكدت من جوه الإطار
       (عدّاد الحروف والأرقام بيتغيّر والقفزة بتشتغل) قبل ما تتعرض. */
    function cards(list) { return gameCards(null, list); }
    s.appendChild(el('h2', 'section-title', '🔢 أرقام'));
    s.appendChild(cards(['platform', 'arq-order', 'arq-before', 'arq-missing', 'arq-compare',
      'arq-addend', 'arq-tens', 'arq-bigger', 'count', 'add', 'train']));
    s.appendChild(el('h2', 'section-title', '🃏 ذاكرة'));
    s.appendChild(cards(['memory', 'pairs']));
    s.appendChild(el('h2', 'section-title', '🎨 أشكال وألوان'));
    s.appendChild(cards(['shapes', 'colors', 'tools']));
    s.appendChild(el('h2', 'section-title', '📖 كلمات وحروف'));
    s.appendChild(cards(['find', 'first', 'build', 'read', 'ball', 'sling', 'catch', 'order', 'verse']));
    return s;
  };

  Screens.game = function (key) {
    var s = el('section', 'screen');
    var host = el('div', 'play');
    s.appendChild(host);
    /* مين في الحلقة دي — صور دايرية من ريندرات الحلقات نفسها */
    /* خلية واحدة: شخصية الطفل المختارة (بدل شريط التلات شخصيات) */
    var kid = (window.KidProfile && KidProfile.get()) ? KidProfile.get() : null;
    if (kid) {
      var cast = el('div', 'play-cast');
      var cell = el('div', 'cast-cell');
      var av = el('img', 'cast-av');
      av.src = /^data:/.test(kid.img) ? kid.img : (kid.img + '?v=' + (window.ASSET_V || '1'));
      av.alt = '';
      av.width = 50; av.height = 50;
      av.loading = 'lazy';
      cell.appendChild(av);
      var _nm = String(kid.name || kid.charName || '');
      if (_nm.length > 14) _nm = _nm.slice(0, 14).replace(/\s+$/, '') + '…';
      cell.appendChild(el('span', 'cast-n', _nm));
      cell.setAttribute('role', 'button');
      cell.setAttribute('tabindex', '0');
      cell.setAttribute('aria-label', 'تغيير الشخصية');
      cell.onclick = function () { if (window.Sound && Sound.sfx && Sound.sfx.tap) Sound.sfx.tap(); go('#/welcome/edit'); };
      cast.appendChild(cell);
      s.appendChild(cast);
    }
    Sound.stop();
    var done = function (action) {
      if (action === 'again') { Screens.render(Screens.game(key)); return; }
      /* جاي من درس؟ نرجع للدرس نفسه بدل قائمة الألعاب */
      var back = (window.__lessonGame && window.__lessonGame.back) || null;
      window.__lessonGame = null;
      if (back) { go(back); return; }
      go(state.lastBook ? '#/book/' + state.lastBook : '#/games');
    };
    setTimeout(function () { startGame(key, host, done); }, 0);
    var gm = GAME_LIST.filter(function (x) { return x.key === key; })[0];
    if (gm) document.getElementById('logo').innerHTML = gm.emoji + ' ' + gm.name + '<span class="logo-star">⭐</span>';
    return s;
  };

  /* التطبيق مش بيفتح على نص الشاشة: مفيش استرجاع سكرول تلقائي، وأول بيت دايما من فوق */
  try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}
  function pinTop() {
    try {
      if ((location.hash || '#/home').replace(/^#\/?/, '').split('/')[0] !== '') return;
      /* أكتر من محاولة: أحيانًا المتصفح بيرجّع الشاشة لتحت بعد أول paint (focus أو استرجاع) */
      var pin = function () { if (window.scrollY && window.scrollY < 120) window.scrollTo(0, 0); };
      pin();
      if (window.requestAnimationFrame) requestAnimationFrame(pin);
      [60, 200, 500, 900].forEach(function (ms) { setTimeout(pin, ms); });
    } catch (e) {}
  }

  /* ---------- خلصت المستوى؟ ---------- */
  function levelTotals(lv) {
    var total = 0, done = 0;
    (lv.subjects || []).forEach(function (su) {
      (su.books || []).forEach(function (bk) {
        (bk.lessons || []).forEach(function (ls) {
          total++;
          if (state.learned['dars_' + ls.id]) done++;
        });
      });
    });
    return { total: total, done: done };
  }
  function checkLevelUp(levelId) {
    if (typeof CURRICULUM === 'undefined') return;
    var lv = null;
    for (var i = 0; i < CURRICULUM.length; i++) if (CURRICULUM[i].id === levelId) lv = CURRICULUM[i];
    if (!lv) return;
    var t = levelTotals(lv);
    if (!t.total || t.done < t.total) return;
    state.levelDone = state.levelDone || {};
    if (state.levelDone[lv.id]) return;
    state.levelDone[lv.id] = true;
    save();
    showLevelUp(lv);
  }
  function showLevelUp(lv) {
    if (window.Sound && Sound.ui) Sound.ui('levelup');
    if (window.Praise && Praise.show) { try { Praise.show(); } catch (e) {} }
    var back = document.createElement('div');
    back.className = 'lvlup-back';
    var box = document.createElement('div');
    box.className = 'lvlup';
    /* المستوى اللي بعده في المنهج — لو مفيش، آخر مستوى */
    var lvIds = CURRICULUM.map(function (x) { return x.id; });
    var lvAt = lvIds.indexOf(lv.id);
    var nextLv = (lvAt >= 0 && lvAt + 1 < CURRICULUM.length) ? CURRICULUM[lvAt + 1] : null;
    box.innerHTML =
      '<div class="lvlup-emoji">🎉</div>' +
      '<div class="lvlup-t">خلصت ' + (lv.short || lv.name) + '!</div>' +
      '<div class="lvlup-s">' + (nextLv ? ('كل دروس المستوى خلصتها — يلا نبدأ ' + (nextLv.short || nextLv.name)) : 'كل دروس المستوى خلصتها — خد نجمة كبيرة ⭐') + '</div>' +
      '<div class="lvlup-star">' +
        '<svg viewBox="0 0 24 24" width="64" height="64" aria-hidden="true">' +
        '<path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.4L12 17.4 6.2 20.4l1.1-6.4L2.6 9.4l6.5-.9z" fill="#FFC53D" stroke="#F2A93B" stroke-width="1.2" stroke-linejoin="round"/>' +
        '</svg></div>';
    var b = document.createElement('button');
    b.className = 'btn coral wide';
    b.type = 'button';
    b.textContent = nextLv ? 'المستوى اللي بعده ←' : 'رجوع للمستويات ←';
    b.onclick = function (e) {
      e.preventDefault();
      back.remove();
      if (nextLv) {
        state.curLevel = nextLv.id;
        save();
        go('#/level/' + nextLv.id);
      } else {
        go('#/home');
      }
    };
    box.appendChild(b);
    back.appendChild(box);
    back.onclick = function (e) { if (e.target === back) back.remove(); };
    document.body.appendChild(back);
  }
  window.__checkLevelUp = checkLevelUp;

  /* ---------------- الراوتر ---------------- */
  var currentTab = 'home';
  function parse() {
    var h = (location.hash || '#/home').replace(/^#\/?/, '');
    return h.split('/').map(decodeURIComponent);
  }

  function go(hash) {
    if (location.hash === hash) render();
    else location.hash = hash;
  }

  /* أي تنقّل: كل صوت شغال يتوقف ويرجع من أوله */
  function stopAllAudio() {
    try { if (window.HeroVoice && HeroVoice.stop) HeroVoice.stop(); } catch (e) {}
    try { if (window.Voice && Voice.stop) Voice.stop(); } catch (e) {}
    try { if (window.Sound && Sound.stop) Sound.stop(); } catch (e) {}
    try {
      var as = document.querySelectorAll('audio');
      for (var i = 0; i < as.length; i++) { try { as[i].pause(); as[i].currentTime = 0; } catch (e) {} }
    } catch (e) {}
  }
  window.__playingAudio = function () {
    var as = document.querySelectorAll('audio'), n = 0;
    for (var i = 0; i < as.length; i++) if (!as[i].paused && as[i].currentTime > 0) n++;
    return n;
  };

  function render() {
    var p = parse();
    var name = p[0] || 'home';
    /* أول مرة: مفيش شخصية محفوظة → شاشة الاختيار، إلا لو رايح لوحة الأبوين */
    if (window.KidProfile && !KidProfile.has() && name !== 'welcome' && name !== 'parents' && name !== 'hw' && name !== 'homework' && name !== 'revision' && name !== 'test' && name !== 'exam' && name !== 'tests') name = 'welcome';
    stopAllAudio();
    var view;
    switch (name) {
      case '': case 'home': view = Screens.home(); currentTab = 'home'; break;
      case 'ar': view = p[1] != null ? Screens.letter(p[1]) : Screens.ar(); currentTab = 'ar'; break;
      case 'letter': view = Screens.letterAll(p[1]); currentTab = 'ar'; break;
      case 'num': view = p[1] != null ? Screens.number(p[1]) : Screens.num(); currentTab = 'num'; break;
      case 'number': view = Screens.number(p[1]); currentTab = 'num'; break;
      case 'en': view = p[1] != null ? Screens.enLetter(p[1]) : Screens.en(); currentTab = 'en'; break;
      case 'unit': view = Screens.unit(p[1]); currentTab = 'home'; break;
      case 'lesson': view = Screens.lesson(p[1], p[2]); currentTab = 'home'; break;
      case 'sections': view = Screens.sections ? Screens.sections() : Screens.games(); currentTab = 'games'; break;
      case 'section': view = Screens.section ? Screens.section(p[1]) : Screens.games(); currentTab = 'games'; break;
      case 'games': view = Screens.games(); currentTab = 'games'; break;
      case 'welcome': view = (window.KidProfile ? KidProfile.screen(p[1] === 'edit') : Screens.home()); currentTab = 'home'; break;
      case 'duel': view = Screens.duel ? Screens.duel() : Screens.home(); currentTab = 'games'; break;
      case 'quiz': view = Screens.quiz ? Screens.quiz() : Screens.home(); currentTab = 'games'; break;
      case 'review': view = Screens.review ? Screens.review(p[1]) : Screens.home(); currentTab = 'home'; break;
      case 'videos': view = Screens.videos ? Screens.videos() : Screens.home(); currentTab = 'videos'; break;
      case 'watch': view = Screens.watch ? Screens.watch(p[1]) : Screens.home(); currentTab = 'videos'; break;
      case 'hikayat':
        view = Screens.hikayat
          ? (p[2] != null ? Screens.hikayatScene(p[1], p[2])
            : (p[1] ? Screens.hikayatEp(p[1]) : Screens.hikayat()))
          : Screens.home();
        currentTab = 'videos'; break;
      case 'level': view = Screens.level ? Screens.level(p[1]) : Screens.home(); currentTab = 'home'; break;
      case 'subject': view = Screens.subject ? Screens.subject(p[1], p[2]) : Screens.home(); currentTab = 'home'; break;
      case 'book': view = Screens.book ? Screens.book(p[1]) : Screens.home(); currentTab = 'home'; break;
      case 'write': view = Screens.write ? Screens.write(p[1]) : Screens.home(); currentTab = 'home'; break;
      case 'sura': view = Screens.sura ? Screens.sura(p[1]) : Screens.home(); currentTab = 'home'; break;
      case 'test':
        view = Screens.test ? Screens.test(p[1]) : Screens.home(); currentTab = 'home'; break;
      case 'exam':
        view = Screens.exam ? Screens.exam(p[1]) : Screens.home(); currentTab = 'home'; break;
      case 'tests':
        view = Screens.testsHome ? Screens.testsHome() : Screens.home(); currentTab = 'home'; break;
      case 'revision':
        view = Screens.revision ? Screens.revision(p[1], p[2]) : Screens.home(); currentTab = 'home'; break;
      case 'hw':
        view = Screens.homework ? Screens.homework(p[1]) : Screens.home(); currentTab = 'home'; break;
      case 'homework':
        view = Screens.homeworkManager ? Screens.homeworkManager() : Screens.home(); currentTab = 'home'; break;
      case 'dars':
        view = Screens.dars ? Screens.dars(p[1], p[2]) : Screens.home(); currentTab = 'home';
        if (window.Usage && window.CURRICULUM) {
          try {
            var _bk = null;
            CURRICULUM.forEach(function (lv) { (lv.subjects || []).forEach(function (su) { (su.books || []).forEach(function (b) { if (b.id === p[1]) _bk = b; }); }); });
            var _ls = _bk && _bk.lessons ? _bk.lessons[+p[2]] : null;
            if (_ls) Usage.lesson(_ls.id, _ls.title);
          } catch (e) {}
        }
        break;
      case 'lessons': view = Screens.lessonsTab ? Screens.lessonsTab() : Screens.home(); currentTab = 'lessons'; break;
      case 'game': view = Screens.game(p[1]); currentTab = 'games'; break;
      case 'trace': view = Screens.trace(p[1], p[2]); currentTab = 'ar'; break;
      case 'parents': view = Screens.parents(); currentTab = 'parents'; break;
      case 'report': view = Screens.report ? Screens.report() : Screens.parents(); currentTab = 'parents'; break;
      case 'roster': view = Screens.roster ? Screens.roster() : Screens.parents(); currentTab = 'parents'; break;
      case 'board': view = Screens.board ? Screens.board() : Screens.home(); currentTab = 'home'; break;
      case 'admin': view = Screens.admin ? Screens.admin() : Screens.parents(); currentTab = 'parents'; break;
      case 'stats': view = Screens.stats ? Screens.stats() : Screens.parents(); currentTab = 'parents'; break;
      case 'duel-online': view = Screens['duel-online'] ? Screens['duel-online']() : Screens.home(); currentTab = 'games'; break;
      case 'privacy': view = Screens.privacy ? Screens.privacy() : Screens.home(); currentTab = 'parents'; break;
      case 'terms': view = Screens.terms ? Screens.terms() : Screens.home(); currentTab = 'parents'; break;
      case 'cert': view = Screens.cert(); currentTab = 'cert'; break;
      case 'album': view = Screens.album ? Screens.album() : Screens.cert(); currentTab = 'cert'; break;
      case 'journey': view = Screens.journey ? Screens.journey() : Screens.home(); currentTab = 'home'; break;
      default: view = Screens.home(); currentTab = 'home';
    }
    var app = document.getElementById('app');
    app.innerHTML = '';
    app.appendChild(view);
    /* كروت الألعاب المقفولة: بتقول اسم الدرس اللي بيفتحها وبتوّدي عليه */
    if (window.Unlock && Unlock.decorate) { try { Unlock.decorate(app); } catch (e) {} }
    /* ترحيب حمزة وتسنيم: يبدأ من الأول كل مرة ترجع للرئيسية */
    if ((name === 'home' || name === '') && window.HeroVoice && HeroVoice.start) { try { HeroVoice.start(); } catch (e) {} }
    /* حمزة وتسنيم جوّه شاشة اللعب */
    if (name === 'game' && window.Characters) {
      /* بوابة الصوت بس — الشخصيات المرسومة اتشالت من شاشة اللعب (شكلها ماكانش لايق) */
      try { Characters.hook(); } catch (e) {}
    }
    document.body.classList.toggle('game-mode', name === 'game');
    document.body.classList.toggle('dars-mode', name === 'dars');
    document.body.classList.toggle('videos-mode', name === 'videos');
    document.body.classList.toggle('watch-mode', name === 'watch');
    document.body.classList.toggle('sec-mode', name === 'sections' || name === 'section');
    document.body.classList.toggle('home-mode', name === 'home' || name === '');
    document.body.classList.toggle('browse-mode',
      ['home', 'level', 'subject', 'book', 'games', 'videos', 'dars', 'duel', 'roster', 'quiz', 'board', 'admin', 'stats', 'duel-online'].indexOf(name) >= 0);
    window.scrollTo(0, 0); pinTop();
    // التابات
    Array.prototype.forEach.call(document.querySelectorAll('#tabs a'), function (a) {
      a.classList.toggle('active', a.dataset.tab === currentTab);
    });
    // زر الرجوع
    var back = document.getElementById('btn-back');
    var isRoot = ['home', 'ar', 'num', 'en', 'games', 'videos'].indexOf(name) >= 0 && p[1] == null;
    back.classList.toggle('hidden', isRoot);
    // اللوجو
    document.getElementById('logo').innerHTML = '<span class="logo-wrap">عالم حمزة<span class="logo-sub">تعلّم والعب</span></span><span class="logo-star">⭐</span>';
    // النجمة
    document.getElementById('star-count').textContent = arNum(state.stars);
    Sound.stop();
  }

  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol === 'file:') return;
    window.addEventListener('load', function () {
      /* updateViaCache:'none' = المتصفح يسأل عن sw.js نفسه دايمًا، والإصلاح يوصل من أول فتحة */
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(function (reg) {
        try { reg.update(); } catch (e) {}
      }).catch(function () {});
    });
    /* لو نسخة جديدة من الـ SW مسكت الصفحة وأحنا لسه في أول ثواني التحميل:
       نعمل refresh واحد عشان المستخدم يشوف النسخة الجديدة من أول فتحة */
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (window.__rodatyReloaded) return;
        if (performance.now() > 12000) return;
        window.__rodatyReloaded = true;
        location.reload();
      });
    }
  }

  function init() {
    load();
    registerSW();
    if (window.Mascot) Mascot.mountHeader();
    window.addEventListener('hashchange', function () {
      if (window.__clearAutoNext) { try { window.__clearAutoNext(); } catch (e) {} }
      if (window.Sound && Sound.ui) Sound.ui('nav');
      render();
    });
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (t && t.closest && t.closest('button, a, .cell, .opt, .tile, .game-card, .lv-card')) {
        if (window.Sound && Sound.ui) Sound.ui('click');
      }
    }, true);
    if (window.Sound && Sound.uiLoad) { try { Sound.uiLoad(); } catch (e) {} }
    document.getElementById('btn-back').addEventListener('click', function () {
      Sound.sfx.tap();
      if (history.length > 1) history.back(); else go('#/home');
    });
    document.getElementById('btn-parents').addEventListener('click', function () {
      Sound.sfx.tap();
      go('#/parents');
    });
    document.body.addEventListener('touchstart', function () { Sound.unlock(); }, { once: true });
    document.body.addEventListener('click', function () { Sound.unlock(); }, { once: true });
    render();
    /* أول مرة: شاشة اختيار الشخصية قبل أي حاجة */
    try { if (window.KidProfile && !KidProfile.has()) go('#/welcome'); } catch (e) {}
  }

  return {
    init: init, go: go, render: render, addStars: addStars, arNum: arNum, checkLevelUp: checkLevelUp,
    profiles: profiles, fullProfiles: fullProfiles, addProfile: addProfile, switchProfile: switchProfile, clearBoardFlags: clearBoardFlags,
    deleteProfile: deleteProfile, currentProfileId: currentProfileId,
    exportProfile: exportProfile, importProfile: importProfile,
    AVATARS: AVATARS, COLORS: COLORS,
    settings: settings, save: save, state: state, markLearned: markLearned,
    el: el, toast: toast, confetti: confetti, mascotSVG: mascotSVG, Screens: Screens,
    lettersAr: lettersAr, starsAr: starsAr, countAr: countAr,
    refreshStars: function () { document.getElementById('star-count').textContent = arNum(state.stars); }
  };
})();

window.confetti = function (n) { App.confetti(n); };
window.praise = window.praise || function () { return 'أحسنت!'; };

document.addEventListener('DOMContentLoaded', App.init);
