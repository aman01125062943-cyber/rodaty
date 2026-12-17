/* عالم حمزة — تحدي صاحب أونلاين (نسخة أولى على خدمة محلية).
   ملاحظة: duel.js القديم بتاع «مسابقة بين طفلين على نفس الجهاز» سايبه زي ما هو —
   ده ملف تاني ومسار تاني (#/duel-online) لحد ما نقرر ندمجهم.
   لما Supabase Realtime يتربط، بيتغيّر DuelService بس — الشاشات زي ما هي. */
(function () {
  if (!window.App || !App.Screens) return;
  var el = App.el, ar = App.arNum;
  var TOTAL_Q = 5, SEC_PER_Q = 15, WAIT_SEC = 30;

  function uuid() {
    try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (e) {}
    return 'd' + Math.random().toString(36).slice(2) + Date.now().toString(36);
  }
  var FRIENDS = [
    { id: 'f1', name: 'تسنيم', emoji: '🦁', online: true, sub: 'فاضل ٣ نجوم للهدف' },
    { id: 'f2', name: 'مريم', emoji: '🐼', online: true, sub: 'لعبت النهارده ١٢ دقيقة' },
    { id: 'f3', name: 'آدم', emoji: '🦊', online: false, sub: 'آخر ظهور امبارح' }
  ];
  /* ---------- خدمة التحدي: Realtime لو متاح، وإلا نسخة محلية ---------- */
  /* اسم مستعار لكل جلسة — اسم الطفل الحقيقي مايخرجش من الجهاز في أي حالة */
  function sessionId() {
    if (!window.__duelSid) window.__duelSid = 's' + Math.random().toString(36).slice(2, 10);
    return window.__duelSid;
  }
  function meMeta() {
    if (!window.__duelNick) window.__duelNick = 'لاعب ' + (10 + Math.floor(Math.random() * 90));
    return { id: sessionId(), nick: window.__duelNick };
  }
  var RT = window.DuelRT || null;
  var rtDuel = null, rtPeers = [];

  /* كود الدعوة: ٤ أرقام عشوائية، جلسة واحدة، ومحاولات محدودة للضيف */
  function newCode() { return String(1000 + Math.floor(Math.random() * 9000)); }
  function triesLeft() {
    var o = {};
    try { o = JSON.parse(localStorage.getItem('duel.tries') || '{}'); } catch (e) {}
    if (!o.t0 || Date.now() - o.t0 > 10 * 60 * 1000) { o = { n: 0, t0: Date.now() }; }
    return Math.max(0, 5 - (o.n || 0));
  }
  function countTry() {
    var o = {};
    try { o = JSON.parse(localStorage.getItem('duel.tries') || '{}'); } catch (e) {}
    if (!o.t0 || Date.now() - o.t0 > 10 * 60 * 1000) o = { n: 0, t0: Date.now() };
    o.n = (o.n || 0) + 1;
    try { localStorage.setItem('duel.tries', JSON.stringify(o)); } catch (e) {}
  }

  var DuelService = {
    online: function () { return !!RT; },
    /* صاحب الكود */
    host: function (onEvent) {
      var code = newCode();
      rtDuel = RT.openDuel(code, function (ev, pl) {
        if (ev === 'hello') {
          rtDuel.send('open', { nick: meMeta().nick });   /* الضيف لازم يعرف إن الكود صح */
          onEvent({ type: 'guest', code: code, nick: (pl && pl.nick) || 'لاعب' });
          return;
        }
        onEvent({ type: ev, code: code, from: (pl && pl.from) || {}, qi: pl && pl.qi, correct: pl && pl.correct, ms: pl && pl.ms });
      }, function () { onEvent({ type: 'failed' }); });
      setTimeout(function () { rtDuel.send('open', { nick: meMeta().nick }); }, 500);
      return { code: code, cancel: function () { if (rtDuel) rtDuel.close(); } };
    },
    /* الضيف: بيدخل بكود */
    join: function (code, onEvent) {
      if (triesLeft() <= 0) { onEvent({ type: 'locked' }); return { cancel: function () {} }; }
      var found = false;
      rtDuel = RT.openDuel(code, function (ev, pl) {
        if (ev === 'open') { found = true; onEvent({ type: 'open', code: code, nick: (pl && pl.nick) || 'لاعب' }); return; }
        onEvent({ type: ev, code: code, from: (pl && pl.from) || {}, at: pl && pl.at, qi: pl && pl.qi, correct: pl && pl.correct, ms: pl && pl.ms });
      }, function () { onEvent({ type: 'failed' }); });
      setTimeout(function () { rtDuel.send('hello', { nick: meMeta().nick }); }, 500);
      setTimeout(function () { if (!found) { countTry(); onEvent({ type: 'nocode' }); } }, 3500);
      return { cancel: function () { if (rtDuel) rtDuel.close(); } };
    },
    begin: function (at) { if (rtDuel) rtDuel.send('start', { at: at }); },
    send: function (ev, payload) { if (rtDuel) rtDuel.send(ev, payload); }
  };
  window.DuelService = DuelService;

  function levelBooks(levelId) {
    var C = (typeof CURRICULUM !== 'undefined' ? CURRICULUM : []);
    var lv = C.filter(function (l) { return l.id === levelId; })[0] || C[0];
    var out = [];
    (lv.books || []).forEach(function (b) { out.push(b); });
    (lv.subjects || []).forEach(function (s) { (s.books || []).forEach(function (b) { out.push(b); }); });
    return out;
  }
  function lettersOf(book) {
    var out = [];
    (book.lessons || []).forEach(function (ls) {
      var m = /حرف\s+(\S+)/.exec(ls.title || '');
      if (m) out.push({ ch: m[1], lesson: ls.title });
    });
    return out;
  }
  /* اسم الحرف مع «ال» بشكل سليم: الشمسية بتتشدد (الدَّال · النُّون) والقمرية ساكنة (الْبَاء) */
  var AL = {
    'ألف': 'الْأَلِف', 'الف': 'الْأَلِف', 'باء': 'الْبَاء', 'تاء': 'التَّاء', 'ثاء': 'الثَّاء',
    'جيم': 'الْجِيم', 'حاء': 'الْحَاء', 'خاء': 'الْخَاء', 'دال': 'الدَّال', 'ذال': 'الذَّال',
    'راء': 'الرَّاء', 'زاي': 'الزَّاي', 'سين': 'السِّين', 'شين': 'الشِّين', 'صاد': 'الصَّاد',
    'ضاد': 'الضَّاد', 'طاء': 'الطَّاء', 'ظاء': 'الظَّاء', 'عين': 'الْعَيْن', 'غين': 'الْغَيْن',
    'فاء': 'الْفَاء', 'قاف': 'الْقَاف', 'كاف': 'الْكَاف', 'لام': 'اللَّام', 'ميم': 'الْمِيم',
    'نون': 'النُّون', 'هاء': 'الْهَاء', 'واو': 'الْوَاو', 'ياء': 'الْيَاء'
  };
  function bare(ch) { return String(ch || '').replace(/[\u064B-\u0652\u0670]/g, ''); }
  function withAl(ch) { return AL[bare(ch)] || ('الْ' + bare(ch)); }
  /* شكل الحرف من اسمه: «نُون» → ن ، «أَلِف» → أ */
  /* خريطة الشكل → اسم الحرف (الاختيارات أسماء حروف زي ما اتقرر) */
  var GLYPH2NAME = {};
  Object.keys(AL).forEach(function (n) { var g = shapeOf(n); if (g && !GLYPH2NAME[g]) GLYPH2NAME[g] = n; });

  function shapeOf(name) {
    var b = bare(name);
    if (/^ا/.test(b) || /^أ/.test(b)) return 'أ';
    return b.charAt(0);
  }

  function mulberry(seed) {
    var a = 0;
    for (var i = 0; i < String(seed).length; i++) a = (a * 31 + String(seed).charCodeAt(i)) >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function buildQuestions(n, seed) {
    var rnd = seed ? mulberry(seed) : Math.random;
    var lv = (App.state && App.state.curLevel) || 'kg1';
    function poolOf(id) {
      var out = [];
      levelBooks(id).forEach(function (b) { out = out.concat(lettersOf(b)); });
      return out;
    }
    var uniq = [], seen = {};
    function addAll(list) {
      list.forEach(function (x) { if (x && x.ch && !seen[x.ch]) { seen[x.ch] = 1; uniq.push(x); } });
    }
    addAll(poolOf(lv));
    /* لو المستوى الحالي مفيهوش دروس حروف كفاية، نكمّل من المستويات التانية */
    if (uniq.length < 4) {
      (typeof CURRICULUM !== 'undefined' ? CURRICULUM : []).forEach(function (L) {
        if (uniq.length < 4 && L.id !== lv) addAll(poolOf(L.id));
      });
    }
    if (uniq.length < 4) return [];
    var picked = [], used = {};
    while (picked.length < Math.min(n, uniq.length)) {
      var i = Math.floor(rnd() * uniq.length);
      if (used[i]) continue;
      used[i] = 1; picked.push(uniq[i]);
    }
    return picked.map(function (item) {
      var ans = GLYPH2NAME[item.ch] || item.ch;
      var choices = [ans];
      var guard = 0;
      while (choices.length < 4 && guard++ < 200) {
        var cand = GLYPH2NAME[uniq[Math.floor(rnd() * uniq.length)].ch];
        if (cand && choices.indexOf(cand) < 0) choices.push(cand);
      }
      choices.sort(function () { return rnd() - 0.5; });
      /* شكل الحرف كبير في النص + الاختيارات أسماء الحروف */
      return { prompt: 'مَا اسْمُ هَذَا الْحَرْف؟', show: shapeOf(ans), answer: ans, choices: choices, lesson: item.lesson };
    });
  }

  function style() {
    if (document.getElementById('duel-online-css')) return;
    var st = document.createElement('style');
    st.id = 'duel-online-css';
    st.textContent = [
      '.screen.home-duel-pad{padding-bottom:104px}',
      '.duelo-card{display:flex;align-items:center;gap:12px;background:linear-gradient(135deg,#ffe9c9,#ffd7d0);border:1px solid #f3cdb0;border-radius:20px;padding:14px;margin:14px 0;animation:dueloBob 1.8s ease-in-out infinite;text-decoration:none}',
      '@keyframes dueloBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}',
      '.duelo-card .dc-em{font-size:34px;line-height:1}',
      '.duelo-card .dc-t{display:block;font-size:16px;font-weight:900;color:#8a3a20}',
      '.duelo-card .dc-s{display:block;font-size:12px;color:#8a6a52;margin-top:2px}',
      '.duelo-card .dc-go{margin-inline-start:auto;background:#c2452d;color:#fff;border-radius:999px;padding:9px 16px;font-weight:900;font-size:13px}',
      '.duelo-fr{display:flex;align-items:center;gap:10px;width:100%;text-align:right;background:#fff;border:1px solid #ecdcc4;border-radius:16px;padding:12px;margin-bottom:10px}',
      '.duelo-fr .df-av{width:44px;height:44px;border-radius:50%;background:#f3ece0;display:flex;align-items:center;justify-content:center;font-size:22px}',
      '.duelo-fr .df-n{display:block;font-weight:900;color:#3a2f24;font-size:15px}',
      '.duelo-fr .df-s{display:block;font-size:12px;color:#7a6a58}',
      '.duelo-fr .df-on{width:10px;height:10px;border-radius:50%;background:#2fb673;margin-inline-start:auto}',
      '.duelo-fr.off{opacity:.55}',
      '.duelo-score{display:flex;gap:10px;margin-bottom:12px}',
      '.duelo-score>div{flex:1;background:#fbf7ef;border:1px solid #eee0c9;border-radius:14px;padding:8px;text-align:center}',
      '.duelo-score b{display:block;font-size:26px;color:#2f6b4f;min-height:34px;line-height:34px}',
      '.duelo-score b.zero{font-size:17px;font-weight:800;color:#7a6a58}',
      '.duelo-score span{font-size:12px;color:#7a6a58}',
      '.duelo-q{background:#fff;border:1px solid #ecdcc4;border-radius:18px;padding:14px;text-align:center}',
      '.duelo-q .dq-h{font-size:12px;color:#8a7a68}',
      '.duelo-q .dq-glyph{font-size:84px;font-weight:900;color:#c2452d;line-height:1.1;margin:4px 0 6px}',
      '.duelo-q .dq-p{font-size:22px;font-weight:900;color:#3a2f24;margin:6px 0 14px}',
      '.duelo-opt{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
      '.duelo-code{width:100%;text-align:center;font-size:34px;font-weight:900;letter-spacing:10px;padding:14px;border:2px solid #e2d3bb;border-radius:16px;background:#fff;color:#3a2f24;margin:10px 0}',
      '.duelo-opt button{background:#fbf7ef;border:2px solid #e2d3bb;border-radius:14px;padding:16px;font-size:27px;font-weight:900;color:#3a2f24;line-height:1.5}',
      '.duelo-opt button.ok{border-color:#2fb673;background:#e9f9f0}',
      '.duelo-opt button.no{border-color:#d9534f;background:#fdecec}',
      '.duelo-timer{height:8px;background:#f0e6d4;border-radius:99px;overflow:hidden;margin:12px 0}',
      '.duelo-timer i{display:block;height:100%;background:#c2452d;width:100%;transition:width 1s linear}',
      '.duelo-big{display:flex;align-items:center;justify-content:center;height:220px;font-size:96px;font-weight:900;color:#c2452d}',
      '.duelo-win{text-align:center;padding:18px 8px}',
      '.duelo-win .dw-c{font-size:64px}',
      '.duelo-win .dw-t{font-size:22px;font-weight:900;color:#c2452d;margin:6px 0}',
      '.duelo-win .dw-s{font-size:13px;color:#7a6a58;margin-bottom:14px}'
    ].join('');
    document.head.appendChild(st);
  }
  function card() {
    style();
    var a = el('a', 'duelo-card');
    a.href = '#/duel-online';
    a.innerHTML = '<span class="dc-em">🤝</span><span><span class="dc-t">تحدي صاحب</span><span class="dc-s">العب مع صاحبك ٥ أسئلة</span></span><span class="dc-go">يلا</span>';
    return a;
  }

  var ST = { phase: 'pick', friend: null, my: 0, opp: 0, qi: 0, qs: [], timer: null, inv: null, code: null, at: null, inv: null };
  function stop() { if (ST.timer) { clearInterval(ST.timer); ST.timer = null; } }

  function codeScreen() {
    style(); stop();
    var s = el('section', 'screen');
    s.appendChild(el('h1', 'page-title', '🤝 تحدي صاحب'));
    s.appendChild(el('p', 'sub', 'الاتنين يفتحوا التطبيق. واحد يعمل كود ويبعته لصاحبه.'));
    var hostBtn = el('button', 'btn coral wide', 'اعمل كود لصاحبي');
    hostBtn.type = 'button';
    hostBtn.onclick = function () { ST.phase = 'hosting'; App.render(); };
    s.appendChild(hostBtn);
    var joinBtn = el('button', 'btn teal wide', 'عندي كود');
    joinBtn.type = 'button';
    joinBtn.onclick = function () { ST.phase = 'enter'; App.render(); };
    s.appendChild(joinBtn);
    var back = el('button', 'btn ghost wide', 'رجوع');
    back.type = 'button';
    back.onclick = function () { stop(); App.go('#/home'); };
    s.appendChild(back);
    return s;
  }

  function hostingScreen() {
    style(); stop();
    var s = el('section', 'screen');
    s.appendChild(el('h1', 'page-title', 'الكود بتاعك'));
    var big = el('div', 'duelo-big', String(ST.code || '----'));
    big.style.letterSpacing = '8px';
    big.style.fontSize = '44px';
    s.appendChild(big);
    s.appendChild(el('p', 'sub', 'قول الكود لصاحبك — أول ما يدخله نبدأ على طول.'));
    var cancel = el('button', 'btn ghost wide', 'إلغاء');
    cancel.type = 'button';
    cancel.onclick = function () { stop(); if (ST.inv) ST.inv.cancel(); ST.phase = 'pick'; App.render(); };
    s.appendChild(cancel);
    if (!ST.inv) {
      ST.inv = DuelService.host(function (ev) {
        if (ev.type === 'guest') {
          ST.friend = { name: ev.nick || 'لاعب' };
          ST.code = ev.code || ST.code;
          ST.at = Date.now() + 3200;
          DuelService.begin(ST.at);
          ST.phase = 'count'; App.render(); return;
        }
        handleDuelEvent(ev);
      });
      ST.code = ST.inv && ST.inv.code;
      if (ST.code) setTimeout(function () { App.render(); }, 0);
    }
    return s;
  }

  function enterScreen() {
    style(); stop();
    var s = el('section', 'screen');
    s.appendChild(el('h1', 'page-title', 'اكتب الكود'));
    s.appendChild(el('p', 'sub', 'الكود ٤ أرقام — خده من صاحبك.'));
    var inp = document.createElement('input');
    inp.className = 'duelo-code';
    inp.type = 'tel'; inp.inputMode = 'numeric'; inp.maxLength = 4;
    inp.setAttribute('aria-label', 'كود التحدي');
    inp.placeholder = '····';
    s.appendChild(inp);
    var go = el('button', 'btn coral wide', 'يلا');
    go.type = 'button';
    go.onclick = function () {
      var v = String(inp.value || '').replace(/[^0-9]/g, '');
      if (v.length !== 4) { if (App.toast) App.toast('الكود ٤ أرقام'); return; }
      ST.code = v; ST.phase = 'connecting'; App.render();
      ST.inv = DuelService.join(v, function (ev) {
        if (ev.type === 'open') { ST.friend = { name: ev.nick || 'لاعب' }; ST.phase = 'ready'; App.render(); return; }
        if (ev.type === 'start') { ST.at = ev.at || Date.now(); ST.phase = 'count'; App.render(); return; }
        if (ev.type === 'nocode') { ST.phase = 'enter'; App.render(); if (App.toast) App.toast('مفيش حد بالكود ده'); return; }
        if (ev.type === 'locked') { ST.phase = 'enter'; App.render(); if (App.toast) App.toast('محاولات كتير — استنى شوية'); return; }
        handleDuelEvent(ev);
      });
    };
    s.appendChild(go);
    var back = el('button', 'btn ghost wide', 'رجوع');
    back.type = 'button';
    back.onclick = function () { stop(); ST.phase = 'pick'; App.render(); };
    s.appendChild(back);
    return s;
  }

  function connectingScreen() {
    style(); stop();
    var s = el('section', 'screen');
    s.appendChild(el('h1', 'page-title', 'بندوّر على صاحبك…'));
    s.appendChild(el('div', 'duelo-big', String(ST.code || '')));
    s.appendChild(el('p', 'sub', 'لو الكود صح، صاحبك هيدخلك على طول.'));
    return s;
  }

  function readyScreen() {
    style(); stop();
    var s = el('section', 'screen');
    s.appendChild(el('h1', 'page-title', 'دخلت التحدي ✅'));
    s.appendChild(el('p', 'sub', 'مستنيين صاحب الكود يبدأ…'));
    return s;
  }

  /* العد التنازلي بيتحسب من وقت واحد بيبعته صاحب الكود — الاتنين بيبدأوا في نفس اللحظة */
  function countScreen() {
    style(); stop();
    var s = el('section', 'screen');
    var big = el('div', 'duelo-big', '٣');
    s.appendChild(big);
    s.appendChild(el('p', 'sub', 'استعد…'));
    function tick() {
      var left = Math.ceil(((ST.at || Date.now()) - Date.now()) / 1000);
      if (left > 0) { big.textContent = String(ar(Math.min(3, left))); return; }
      stop();
      ST.qs = buildQuestions(TOTAL_Q, seedOf(ST.code + '#' + (ST.round || 0)));
      if (!ST.qs.length) {
        if (App.toast) App.toast('مش لاقي أسئلة من مستواك دلوقتي');
        ST.phase = 'pick'; App.go('#/home'); return;
      }
      ST.my = 0; ST.opp = 0; ST.qi = 0; ST.phase = 'q'; App.render();
    }
    tick();
    ST.timer = setInterval(tick, 250);
    return s;
  }

  function qScreen() {
    style(); stop();
    var q = ST.qs[ST.qi];
    var s = el('section', 'screen');
    var sc = el('div', 'duelo-score');
    /* الصفر في الأرقام العربية بيتكتب نقطة صغيرة — بنكتب «صفر» بكلمة عشان الطفل يشوفها */
    function scoreText(n) { return n === 0 ? 'صفر' : ar(n); }
    sc.innerHTML = '<div><b class="' + (ST.my === 0 ? 'zero' : '') + '">' + scoreText(ST.my) + '</b><span>أنت</span></div>' +
      '<div><b class="' + (ST.opp === 0 ? 'zero' : '') + '">' + scoreText(ST.opp) + '</b><span>' + (ST.friend ? ST.friend.name : 'صاحبك') + '</span></div>';
    s.appendChild(sc);
    var box = el('div', 'duelo-q');
    box.appendChild(el('div', 'dq-h', 'سؤال ' + ar(ST.qi + 1) + ' من ' + ar(ST.qs.length)));
    if (q.show) box.appendChild(el('div', 'dq-glyph', q.show));
    box.appendChild(el('div', 'dq-p', q.prompt));
    var bar = el('div', 'duelo-timer');
    var fill = document.createElement('i');
    bar.appendChild(fill);
    box.appendChild(bar);
    var opts = el('div', 'duelo-opt');
    var answered = false, oppDone = false;
    /* نافذة السؤال محسوبة من وقت البداية المشترك، فالاتنين شايفين نفس الثواني */
    function qStartMs(i) { return (ST.at || Date.now()) + i * (SEC_PER_Q * 1000 + 1200); }
    function leftNow() { return Math.max(0, Math.ceil((qStartMs(ST.qi) + SEC_PER_Q * 1000 - Date.now()) / 1000)); }
    var left = leftNow();
    function maybeNext() { if (answered && oppDone) setTimeout(next, 600); }
    function next() {
      stop();
      ST.qi++;
      if (ST.qi >= ST.qs.length) { ST.phase = 'end'; App.render(); }
      else { ST.phase = 'q'; App.render(); }
    }
    q.choices.forEach(function (c) {
      var b = el('button', null, c);
      b.type = 'button';
      b.onclick = function () {
        if (answered) return;
        answered = true;
        var ok = (c === q.answer);
        b.classList.add(ok ? 'ok' : 'no');
        var elapsed = (SEC_PER_Q - leftNow()) * 1000;
        if (ok) ST.my += 1 + (elapsed < 5000 ? 1 : 0);   /* +١ سرعة */
        DuelService.send('answer', { from: meMeta(), qi: ST.qi, correct: ok, ms: elapsed });
        if (ST.code) maybeNext(); else setTimeout(next, 700);
      };
      opts.appendChild(b);
    });
    box.appendChild(opts);
    s.appendChild(box);
    ST.timer = setInterval(function () {
      left = leftNow();
      fill.style.width = Math.max(0, (left / SEC_PER_Q) * 100) + '%';
      if (left <= 0) { answered = true; oppDone = true; next(); }
    }, 250);
    ST.oppAnswered = function () { oppDone = true; maybeNext(); };
    if (!ST.code) {
      var opp = DuelService.opponentAnswer(q);
      setTimeout(function () {
        if (opp.correct) ST.opp += 1 + (opp.ms < 5000 ? 1 : 0);
      }, Math.min(opp.ms, SEC_PER_Q * 1000 - 500));
    }
    return s;
  }

  function endScreen() {
    style(); stop();
    var s = el('section', 'screen');
    var win = ST.my > ST.opp, tie = ST.my === ST.opp;
    var box = el('div', 'duelo-win');
    box.innerHTML = '<div class="dw-c">' + (win ? '🏆' : tie ? '🤝' : '💪') + '</div>' +
      '<div class="dw-t">' + (win ? 'كسبت يا بطل!' : tie ? 'تعادل!' : 'خيرها في غيرها') + '</div>' +
      '<div class="dw-s">' + ar(ST.my) + ' مقابل ' + ar(ST.opp) + (ST.friend ? ' — ' + ST.friend.name + ' كان قريب' : '') + '</div>';
    s.appendChild(box);
    var again = el('button', 'btn coral wide', 'العب تاني');
    again.type = 'button';
    again.onclick = function () {
      if (!ST.code) { startNewRound(); return; }
      ST.proposedAt = Date.now() + 3200;
      DuelService.send('rematch', { from: meMeta(), at: ST.proposedAt });
      ST.phase = 'rematch-wait'; App.render();
    };
    s.appendChild(again);
    var home = el('button', 'btn ghost wide', 'رجوع للرئيسية');
    home.type = 'button';
    home.onclick = function () { ST.phase = 'pick'; App.go('#/home'); };
    s.appendChild(home);
    return s;
  }

  /* نفس الأسئلة للاتنين: البذرة من معرّف التحدي */
  function seedOf(id) {
    var t = String(id || 'x'), h = 0;
    for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 2147483647;
    return h || 7;
  }

  /* إجابة الخصم بتوصل من الشبكة — بنحدّث النتيجة على الشاشة من غير ما نعيد بناء السؤال */
  function handleDuelEvent(ev) {
    if (!ev) return;
    if (ev.type === 'rematch') {
      /* الطرف التاني طلب جولة تانية — بنقبل لو إحنا على شاشة النهاية */
      if (ST.phase !== 'end') return;
      ST.at = ev.at || Date.now() + 3200;
      DuelService.send('rematch-ok', { from: meMeta() });
      startNewRound();
      return;
    }
    if (ev.type === 'rematch-ok') {
      if (ST.phase !== 'rematch-wait') return;
      ST.at = ST.proposedAt || Date.now() + 3200;
      startNewRound();
      return;
    }
    if (ev.type !== 'answer') return;
    if (ev.qi !== ST.qi) return;
    if (ev.correct) ST.opp += 1 + ((ev.ms || 0) < 5000 ? 1 : 0);
    var bs = document.querySelectorAll('.duelo-score b');
    if (bs && bs[1]) { bs[1].textContent = ST.opp === 0 ? 'صفر' : ar(ST.opp); bs[1].className = ST.opp === 0 ? 'zero' : ''; }
    if (ST.oppAnswered) ST.oppAnswered();
  }

  /* جولة جديدة: نفس الكود، أسئلة جديدة (بذرة الجولة بتتغيّر)، ونتيجة من الصفر */
  function startNewRound() {
    stop();
    ST.round = (ST.round || 0) + 1;
    ST.my = 0; ST.opp = 0; ST.qi = 0; ST.qs = [];
    ST.phase = 'count';
    App.render();
  }

  function rematchWaitScreen() {
    style(); stop();
    var s = el('section', 'screen');
    s.appendChild(el('h1', 'page-title', 'بنسنّى صاحبك…'));
    s.appendChild(el('p', 'sub', 'بعتناله طلب جولة تانية.'));
    setTimeout(function () {
      if (ST.phase !== 'rematch-wait') return;
      ST.phase = 'end'; App.render();
      if (App.toast) App.toast('صاحبك مش موجود');
    }, 4500);
    return s;
  }

  App.Screens['duel-online'] = function () {
    if (ST.phase === 'hosting') return hostingScreen();
    if (ST.phase === 'enter') return enterScreen();
    if (ST.phase === 'connecting') return connectingScreen();
    if (ST.phase === 'ready') return readyScreen();
    if (ST.phase === 'count') return countScreen();
    if (ST.phase === 'q') return qScreen();
    if (ST.phase === 'rematch-wait') return rematchWaitScreen();
    if (ST.phase === 'end') return endScreen();
    ST.phase = 'pick';
    return codeScreen();
  };

  /* الكارت في الرئيسية: بعد أول صف ألعاب (مش فوق) */
  var origHome = App.Screens.home;
  App.Screens.home = function () {
    var s = origHome.apply(App.Screens, arguments);
    /* على شاشة الترحيب (مفيش طفل) مفيش كارت تحدي — الشاشة تفضل قصيرة وبلا سكرول */
    try { if (!App.profiles().length) return s; } catch (e) {}
    try {
      s.classList.add('home-duel-pad');
      var grid = s.querySelector('.tile-grid');
      var c = card();
      if (grid && grid.nextSibling) s.insertBefore(c, grid.nextSibling);
      else s.appendChild(c);
    } catch (e) {}
    return s;
  };

  window.DuelOnline = { buildQuestions: buildQuestions, ST: ST };
})();
