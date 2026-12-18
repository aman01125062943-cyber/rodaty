/* ---------- مراجعة امتحانات الترم الأول: ٢٧ / ٢٨ / ٢٩ ديسمبر + الحفلتين ----------
   المحتوى كله من حزمة جاهزة (exam-pack.js) — مفيش نص مكتوب هنا بإيد. */
(function () {
  if (!window.App || !App.Screens) return;
  var el = App.el, P = window.EXAM_PACK;
  function ar(n) { return (App.arNum ? App.arNum(n) : String(n)); }
  function iso(s) { return (window.HW && HW.iso) ? HW.iso(s) : String(s == null ? '' : s); }
  var DAYS = ['الأحد', 'الاتنين', 'التلاتا', 'الأربعا', 'الخميس', 'الجمعة', 'السبت'];
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function dstr(d) { var x = new Date(d + 'T00:00:00'); return DAYS[x.getDay()] + ' ' + ar(x.getDate()) + ' ' + MONTHS[x.getMonth()]; }
  var TITLES = { quran: 'القرآن', tanween: 'التنوين', math: 'الحساب', english: 'إنجليزي', ar: 'عربي — حروفي' };
  /* كل قسم بيخص مين: التنوين كتاب KG2 في المنهج، فمينفعش يظهر لطفل KG1 */
  var LEVELS = { quran: ['kg1', 'kg2'], tanween: ['kg2'], math: ['kg1', 'kg2'], english: ['kg1', 'kg2'], ar: ['kg1'] };
  var SUBJ = { quran: 'دين', tanween: 'عربي', ar: 'عربي', math: 'حساب', english: 'إنجليزي' };
  var LV_NAME = { kg1: 'KG1', kg2: 'KG2', pre: 'تمهيدي' };
  var pickedLevel = 'all';
  var ICON = { quran: 'sura', tanween: 'book', math: 'calc', english: 'letters', ar: 'letters' };
  function ic(k) { return (window.SVGI ? SVGI(ICON[k] || 'book', 14) : ''); }
  var PARTIES = [{ d: '2026-12-30', t: 'حفلة تمهيدي وKG2' }, { d: '2026-12-31', t: 'حفلة KG1' }];

  function css() {
    if (document.getElementById('rv-css')) return;
    var st = document.createElement('style'); st.id = 'rv-css';
    st.textContent = [
      '.rv-top{background:linear-gradient(135deg,#7C3AED,#A78BFA);color:#fff;border-radius:15px;padding:7px 11px;margin-bottom:6px}',
      '.rv-top b{display:block;font-size:17px}',
      '.rv-top span{font-size:12px;opacity:.93}',
      '.rv-day{display:flex;gap:8px;align-items:center;background:#FFFDF8;border:1.5px solid #EFE6D6;border-radius:13px;padding:5px 8px;margin-bottom:5px}',
      '.rv-date{flex:0 0 50px;text-align:center;background:#F3EDFF;border-radius:9px;padding:3px 2px;color:#5B21B6;font-weight:800;font-size:11px;line-height:1.25}',
      '.rv-date b{display:block;font-size:17px}',
      '.rv-main{flex:1;min-width:0}',
      '.rv-ttl{font-size:14px;font-weight:800;color:#243B34}',
      '.rv-sub{font-size:11.5px;color:#8A7F6B}',
      '.rv-links{display:flex;gap:6px;flex-wrap:wrap;margin-top:5px}',
      '.rv-link{border:0;background:#0F766E;color:#fff;border-radius:999px;padding:4px 10px;font-family:inherit;font-size:12px;font-weight:700}',
      '.rv-link.party{background:#A78BFA}',
      '.rv-card{background:#FFFDF8;border:1.5px solid #EFE6D6;border-radius:13px;padding:8px 10px;margin-bottom:6px}',
      '.rv-h{font-size:14px;font-weight:800;color:#243B34;margin-bottom:4px}',
      '.rv-p{font-size:12.5px;color:#4A5B55;line-height:1.55}',
      '.rv-ayah{display:flex;gap:8px;align-items:flex-start;padding:7px 0;border-bottom:1px solid #F1EADA}',
      '.rv-ayah .tx{flex:1;font-size:16px;line-height:2;color:#1F2E2A;font-weight:600}',
      '.rv-num{flex:0 0 26px;height:26px;border-radius:9px;background:#F3EDFF;color:#5B21B6;font-weight:800;font-size:12px;display:grid;place-items:center}',
      '.rv-play{flex:0 0 auto;border:0;background:#E6FFFA;color:#0F766E;border-radius:9px;padding:4px 8px;font-size:12px;font-weight:800;font-family:inherit}',
      '.rv-words{display:flex;gap:6px;flex-wrap:wrap;margin-top:5px}',
      '.rv-word{background:#FFF9EE;border:1.5px solid #F0E4CE;border-radius:10px;padding:5px 9px;font-size:16px;font-weight:700;color:#3A2E1E}',
      '.rv-q{background:#FFFDF8;border:1.5px solid #EFE6D6;border-radius:12px;padding:8px 10px;margin-bottom:6px;display:flex;align-items:center;justify-content:space-between;gap:8px}',
      '.rv-q .ex{font-size:17px;font-weight:800;color:#243B34;direction:ltr}',
      '.rv-ans{border:0;background:#F4EDE0;color:#4A3B22;border-radius:10px;padding:6px 12px;font-family:inherit;font-weight:800;font-size:14px;min-width:52px}',
      '.rv-ans.on{background:#DCFCE7;color:#166534}',
      '.rv-back{position:absolute;left:12px;right:12px;bottom:78px;height:48px;border:0;border-radius:14px;background:#F4EDE0;color:#4A3B22;font-family:inherit;font-weight:800;font-size:15px}',
      '.rv-screen{position:relative;padding:8px 12px 10px}',
      '.rv-grid{display:flex;gap:6px;flex-wrap:wrap}',
      '.rv-numcard{flex:0 0 calc(33.33% - 4px);background:#FFFDF8;border:1.5px solid #EFE6D6;border-radius:10px;padding:3px 6px;display:flex;align-items:center;gap:5px}',
      '.rv-numcard b{font-size:14px;color:#0F766E}',
      '.rv-numcard span{font-size:11px;color:#4A5B55;font-weight:700}'
    ].join('\n');
    document.head.appendChild(st);
  }
  css();

  function backBtn() {
    var b = el('button', 'rv-back', '← رجوع');
    b.type = 'button';
    b.onclick = function () { App.go('#/revision'); };
    return b;
  }
  function screenShell(title, sub) {
    var s = el('section', 'screen rv-screen');
    var t = el('div', 'rv-top');
    t.appendChild(el('b', null, title));
    if (sub) t.appendChild(el('span', null, sub));
    s.appendChild(t);
    return s;
  }

  /* ---------- شاشة الجدول ---------- */
  function schedule() {
    var s = screenShell('مراجعة الامتحانات', 'الترم الأول · اختار مستوى الفصل الأول');
    var chips = el('div', 'hw-chips');
    [{ k: 'all', t: 'كل المستويات' }, { k: 'kg1', t: 'KG1' }, { k: 'kg2', t: 'KG2' }].forEach(function (c) {
      var b = el('button', 'hw-chip' + (pickedLevel === c.k ? ' on' : ''), c.t);
      b.type = 'button';
      b.onclick = function () { pickedLevel = c.k; App.render(); };
      chips.appendChild(b);
    });
    s.appendChild(chips);
    var sch = (P && P.meta && P.meta.examSchedule) || [];
    /* KG1 عربي مالوش قسم في الحزمة (الحزمة فيها التنوين وهو KG2) — بنضيف قسم الحروف */
    sch = sch.map(function (d) {
      var secs = (d.sections || []).slice();
      if (secs.indexOf('quran') >= 0 && secs.indexOf('ar') < 0) secs.splice(secs.length, 0, 'ar');
      return { date: d.date, subjects: d.subjects, sections: secs };
    });
    sch.forEach(function (day) {
      var row = el('div', 'rv-day');
      var dd = el('div', 'rv-date');
      dd.innerHTML = '<b>' + ar(new Date(day.date + 'T00:00:00').getDate()) + '</b>ديسمبر';
      row.appendChild(dd);
      var main = el('div', 'rv-main');
      main.appendChild(el('div', 'rv-ttl', dstr(day.date)));
      var vis = (day.sections || []).filter(function (k) { return (pickedLevel === 'all') || (LEVELS[k] || []).indexOf(pickedLevel) >= 0; });
      var subs = [];
      vis.forEach(function (k) { var n = SUBJ[k]; if (n && subs.indexOf(n) < 0) subs.push(n); });
      main.appendChild(el('div', 'rv-sub', subs.length ? subs.join(' · ') : day.subjects.join(' · ')));
      var links = el('div', 'rv-links');
      (day.sections || []).forEach(function (k) {
        var lvOk = (pickedLevel === 'all') || (LEVELS[k] || []).indexOf(pickedLevel) >= 0;
        if (!lvOk) return;
        var b = el('button', 'rv-link', (TITLES[k] || k));
        if (window.SVGI) b.innerHTML = (TITLES[k] || k) + ic(k);
        b.type = 'button';
        b.onclick = function () { App.go('#/revision/' + k); };
        links.appendChild(b);
      });
      main.appendChild(links);
      row.appendChild(main);
      s.appendChild(row);
    });
    PARTIES.forEach(function (p) {
      var row = el('div', 'rv-day');
      var dd = el('div', 'rv-date');
      dd.innerHTML = '<b>' + ar(new Date(p.d + 'T00:00:00').getDate()) + '</b>ديسمبر';
      row.appendChild(dd);
      var main = el('div', 'rv-main');
      main.appendChild(el('div', 'rv-ttl', p.t));
      main.appendChild(el('div', 'rv-sub', dstr(p.d) + ' · مفيش امتحان · لكل المستويات'));
      row.appendChild(main);
      s.appendChild(row);
    });
    return s;
  }

  /* ---------- القرآن ---------- */
  function quranIndex() {
    var s = screenShell('مراجعة القرآن', '٤ سور · آية آية');
    (P.quran || []).forEach(function (q, i) {
      var row = el('button', 'rv-day');
      row.type = 'button';
      row.style.width = '100%';
      row.style.fontFamily = 'inherit';
      row.style.textAlign = 'right';
      var dd = el('div', 'rv-date');
      dd.innerHTML = '<b>' + ar(q.ayahCount) + '</b>آيات';
      row.appendChild(dd);
      var main = el('div', 'rv-main');
      main.appendChild(el('div', 'rv-ttl', 'سورة ' + q.name));
      main.appendChild(el('div', 'rv-sub', 'اضغط تفتح الآيات وتسمعها'));
      row.appendChild(main);
      row.onclick = function () { App.go('#/revision/quran/' + i); };
      s.appendChild(row);
    });
    s.appendChild(backBtn());
    if (window.HWpin) requestAnimationFrame(function () { HWpin(s.querySelector('.rv-back')); });
    return s;
  }
  function quranSurah(i) {
    var q = (P.quran || [])[+i];
    if (!q) return quranIndex();
    var s = screenShell('سورة ' + q.name, ar(q.ayahCount) + ' آيات · ' + P.meta.quranAudio.reciter);
    if (q.basmala) {
      var bm = el('div', 'rv-card');
      bm.appendChild(el('div', 'rv-p', q.basmala));
      s.appendChild(bm);
    }
    var whole = el('button', 'rv-link', '🔊 اسمع السورة كاملة');
    whole.type = 'button';
    whole.onclick = function () {
      if (window.SuraAudio) { Sound && Sound.sfx && Sound.sfx.tap(); SuraAudio.playSurah(q.n, { btn: whole }); }
    };
    var w = el('div', 'rv-links');
    w.style.marginBottom = '6px';
    w.appendChild(whole);
    s.appendChild(w);
    var box = el('div', 'rv-card');
    (q.ayahs || []).forEach(function (a) {
      var row = el('div', 'rv-ayah');
      row.appendChild(el('div', 'rv-num', ar(a.i)));
      row.appendChild(el('div', 'tx', a.text));
      var pb = el('button', 'rv-play', '🔊');
      pb.type = 'button';
      pb.setAttribute('aria-label', 'اسمع الآية ' + a.i);
      pb.onclick = function () {
        if (window.SuraAudio) SuraAudio.playAyah(q.n, a.audioAyah || a.i, { btn: pb });
      };
      row.appendChild(pb);
      box.appendChild(row);
    });
    s.appendChild(box);
    s.appendChild(backBtn());
    if (window.HWpin) requestAnimationFrame(function () { HWpin(s.querySelector('.rv-back')); });
    return s;
  }

  /* ---------- عربي (KG1): دروس الحروف بترتيبها ---------- */
  function arabicLetters() {
    var s = screenShell('مراجعة عربي', 'دروس الحروف بترتيب المنهج');
    var C = (typeof CURRICULUM !== 'undefined') ? CURRICULUM : (window.CURRICULUM || []);
    var bk = null;
    C.forEach(function (lv) {
      (lv.subjects || []).forEach(function (su) { (su.books || []).forEach(function (b) { if (b.id === 'kg1-ar-letters') bk = b; }); });
    });
    if (!bk || !(bk.lessons || []).length) {
      s.appendChild(el('div', 'rv-card', 'مفيش دروس حروف'));
      s.appendChild(backBtn());
      return s;
    }
    var card = el('div', 'rv-card');
    bk.lessons.forEach(function (ls, i) {
      var row = el('button', 'rv-ayah');
      row.type = 'button';
      row.style.width = '100%';
      row.style.background = 'none';
      row.style.border = '0';
      row.style.fontFamily = 'inherit';
      row.style.textAlign = 'right';
      row.appendChild(el('div', 'rv-num', ar(i + 1)));
      row.appendChild(el('div', 'tx', ls.title || ls.id));
      row.onclick = function () { App.go('#/dars/kg1-ar-letters/' + i); };
      card.appendChild(row);
    });
    s.appendChild(card);
    s.appendChild(backBtn());
    if (window.HWpin) requestAnimationFrame(function () { HWpin(s.querySelector('.rv-back')); });
    return s;
  }

  /* ---------- التنوين ---------- */
  function tanween() {
    var s = screenShell('مراجعة التنوين', 'تنوين الفتح وتنوين الكسر');
    if (P.tanween.intro) {
      var c0 = el('div', 'rv-card');
      c0.appendChild(el('div', 'rv-p', P.tanween.intro));
      s.appendChild(c0);
    }
    ['fath', 'kasr'].forEach(function (k) {
      var t = P.tanween[k];
      if (!t) return;
      var c = el('div', 'rv-card');
      c.appendChild(el('div', 'rv-h', t.name + ' ' + t.mark));
      c.appendChild(el('div', 'rv-p', t.rule));
      var w = el('div', 'rv-words');
      (t.words || []).forEach(function (x) {
        var wd = el('div', 'rv-word', x.word);
        w.appendChild(wd);
      });
      c.appendChild(w);
      s.appendChild(c);
    });
    s.appendChild(backBtn());
    if (window.HWpin) requestAnimationFrame(function () { HWpin(s.querySelector('.rv-back')); });
    return s;
  }

  /* ---------- الحساب ---------- */
  function mathLevels() {
    var out = [];
    ['addition', 'subtraction'].forEach(function (op) {
      (P.math[op].levels || []).forEach(function (lv) { out.push(lv); });
    });
    return out;
  }
  function mathScreen(lvIdx) {
    var lvs = mathLevels();
    if (lvIdx != null && lvs[+lvIdx]) {
      var lv = lvs[+lvIdx];
      var s2 = screenShell(lv.title, 'اضغط على ؟ تشوف الإجابة');
      var card2 = el('div', 'rv-card');
      (lv.items || []).forEach(function (it) {
        var row = el('div', 'rv-q');
        row.appendChild(el('div', 'ex', ar(it.a) + ' ' + (it.op === '+' ? '+' : '−') + ' ' + ar(it.b) + ' = ؟'));
        var btn = el('button', 'rv-ans', '؟');
        btn.type = 'button';
        btn.onclick = function () { btn.textContent = ar(it.answer); btn.classList.add('on'); };
        row.appendChild(btn);
        card2.appendChild(row);
      });
      s2.appendChild(card2);
      s2.appendChild(backBtn());
      if (window.HWpin) requestAnimationFrame(function () { HWpin(s2.querySelector('.rv-back')); });
      return s2;
    }
    var s = screenShell('مراجعة الحساب', 'جمع وطرح لحد ١٠ · الأرقام بالكلمات');
    var c = el('div', 'rv-card');
    c.appendChild(el('div', 'rv-h', 'الأرقام من ٠ لـ ١٠'));
    var g = el('div', 'rv-grid');
    (P.math.numbers || []).forEach(function (n) {
      var card = el('div', 'rv-numcard');
      card.appendChild(el('b', null, ar(n.n)));
      card.appendChild(el('span', null, n.word));
      g.appendChild(card);
    });
    c.appendChild(g);
    s.appendChild(c);
    lvs.forEach(function (lv, i) {
      var row = el('button', 'rv-day');
      row.type = 'button';
      row.style.width = '100%'; row.style.fontFamily = 'inherit'; row.style.textAlign = 'right';
      var dd = el('div', 'rv-date');
      dd.innerHTML = '<b>' + ar((lv.items || []).length) + '</b>تمرين';
      row.appendChild(dd);
      var main = el('div', 'rv-main');
      main.appendChild(el('div', 'rv-ttl', lv.title));
      main.appendChild(el('div', 'rv-sub', 'اضغط تحل التمارين'));
      row.appendChild(main);
      row.onclick = function () { App.go('#/revision/math/' + i); };
      s.appendChild(row);
    });
    s.appendChild(backBtn());
    if (window.HWpin) requestAnimationFrame(function () { HWpin(s.querySelector('.rv-back')); });
    return s;
  }

  /* ---------- إنجليزي ---------- */
  function english() {
    var E = P.english;
    var s = screenShell('مراجعة إنجليزي', 'حرف Mm والأرقام 13–15');
    var c = el('div', 'rv-card');
    c.appendChild(el('div', 'rv-h', E.letter.upper + ' ' + E.letter.lower + ' — ' + E.letter.name));
    c.appendChild(el('div', 'rv-p', 'الصوت: ' + E.letter.sound + ' (' + E.letter.soundAr + ')'));
    s.appendChild(c);
    (E.words || []).forEach(function (w) {
      var card = el('div', 'rv-card');
      card.appendChild(el('div', 'rv-h', w.word + ' — ' + w.ar));
      card.appendChild(el('div', 'rv-p', w.sentence));
      card.appendChild(el('div', 'rv-p', w.sentenceAr));
      s.appendChild(card);
    });
    var cn = el('div', 'rv-card');
    cn.appendChild(el('div', 'rv-h', 'الأرقام'));
    var g = el('div', 'rv-grid');
    (E.numbers || []).forEach(function (n) {
      var card = el('div', 'rv-numcard');
      card.appendChild(el('b', null, n.digits));
      card.appendChild(el('span', null, n.word));
      g.appendChild(card);
    });
    cn.appendChild(g);
    s.appendChild(cn);
    s.appendChild(backBtn());
    if (window.HWpin) requestAnimationFrame(function () { HWpin(s.querySelector('.rv-back')); });
    return s;
  }

  App.Screens.revision = function (sec, sub) {
    if (window.HWmgrChrome) HWmgrChrome('ex');
    if (!P) return App.Screens.home();
    if (!sec) return schedule();
    if (sec === 'quran') return sub != null ? quranSurah(sub) : quranIndex();
    if (sec === 'ar') return arabicLetters();
    if (sec === 'tanween') return tanween();
    if (sec === 'math') return mathScreen(sub);
    if (sec === 'english') return english();
    return schedule();
  };
})();
