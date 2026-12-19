/* ---------- محرك الاختبارات: بيقرا البنوك، مفيش سؤال مكتوب هنا ----------
   درس → أسئلته من البنك. مستوى+مادة → امتحان المستوى من نفس البنك. */
(function () {
  if (!window.App || !App.Screens) return;
  var el = App.el;
  function ar(n) { return (App.arNum ? App.arNum(n) : String(n)); }
  function iso(s) { return (window.HW && HW.iso) ? HW.iso(s) : String(s == null ? '' : s); }
  var SUBS = {
    ar: 'عربي', en: 'إنجليزي', math: 'حساب', rel: 'تربية دينية',
    kg1_ar: 'KG1 عربي', kg1_en: 'KG1 إنجليزي', kg1_math: 'KG1 حساب', kg1_rel: 'KG1 دين',
    pre_ar: 'تمهيدي عربي', pre_math: 'تمهيدي حساب', pre_rel: 'تمهيدي دين', pre_col: 'تمهيدي ألوان', pre_skill: 'تمهيدي مهارات',
    kg2_ar: 'KG2 عربي', kg2_math: 'KG2 حساب', kg2_en: 'KG2 إنجليزي', kg2_rel: 'KG2 دين',
    kg1_quran: 'KG1 قرآن', kg2_quran: 'KG2 قرآن'
  };
  var SK = 'rodaty.tests';

  function banks() { return window.TEST_BANKS || {}; }
  function lessons() {
    var out = [], B = banks();
    Object.keys(B).forEach(function (k) {
      ((B[k] || {}).lessons || []).forEach(function (L) {
        out.push({ sub: k, lesson_id: L.lesson_id, title: L.lesson_title, book: L.book_id, qs: L.questions || [] });
      });
    });
    return out;
  }
  /* أسئلة الاختيار بس اللي المشغّل بيعرضها دلوقتي؛ أسئلة التوصيل بتتخطى (بتتحسب في التقرير) */
  function kindOf(q) {
    if (!q) return null;
    if (q.type === 'match' && (q.pairs || []).length >= 2) return 'match';
    if (q.type === 'order' && (q.answer || []).length >= 2 && (q.options || []).length >= 2) return 'order';
    if (q.options && q.options.length && q.answer != null &&
        q.options.some(function (o) { return String(o) === String(q.answer); })) return 'choice';
    return null;
  }
  function playable(qs) {
    return (qs || []).filter(function (q) { return kindOf(q) !== null; });
  }
  /* درس في المنهج اسمه غير اسمه في البنك: بنربطهم صريح بدل ما نكتب أسئلة جديدة */
  var ALIAS = { 'kg1-man-truth': 'kg1-sidq' };
  function byLesson(id) {
    var out = [], want = ALIAS[id] || id;
    lessons().forEach(function (L) { if (L.lesson_id === want) out = out.concat(L.qs); });
    return playable(out);
  }
  function examOf(sub) { var B = banks(); return (B[sub] || {}).exam || null; }
  function results() { try { return JSON.parse(localStorage.getItem(SK) || '{}'); } catch (e) { return {}; } }
  function saveResult(key, c, n) {
    var r = results();
    var prev = r[key];
    if (!prev || c > prev.c) r[key] = { c: c, n: n, at: Date.now() };
    try { localStorage.setItem(SK, JSON.stringify(r)); } catch (e) {}
  }
  function counts() {
    /* بنعد اللي الطفل يقدر يجاوبه بس — أسئلة الاسترجاع النصّي مستثناة */
    var out = { questions: 0, lessons: 0, exams: 0, pending: 0 };
    lessons().forEach(function (L) {
      var p = playable(L.qs).length;
      var raw = L.qs.length;
      out.pending += (raw - p);
      if (p) { out.lessons++; out.questions += p; }
    });
    Object.keys(banks()).forEach(function (k) { if (examOf(k)) out.exams++; });
    return out;
  }

  function css() {
    if (document.getElementById('ts-css')) return;
    var st = document.createElement('style'); st.id = 'ts-css';
    st.textContent = [
      '.ts-screen{position:relative;padding:8px 12px 10px}',
      '.ts-top{background:linear-gradient(135deg,#0F766E,#14B8A6);color:#fff;border-radius:15px;padding:8px 12px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center}',
      '.ts-top b{font-size:16px}',
      '.ts-top span{font-size:12px;opacity:.92}',
      '.ts-q{background:#FFFDF8;border:1.5px solid #EFE6D6;border-radius:15px;padding:9px 10px;margin-bottom:6px}',
      '.ts-p{font-size:15.5px;font-weight:800;color:#243B34;line-height:1.45;margin-bottom:7px}',
      '.ts-opt{width:100%;min-height:48px;border:1.5px solid #E4D8C3;background:#FFF9EE;border-radius:13px;font-family:inherit;font-size:20px;font-weight:800;color:#3A2E1E;margin-bottom:8px;padding:8px}',
      '.ts-opt-pic{display:flex;align-items:center;gap:10px;justify-content:center;min-height:64px}',
      '.ts-opt-pic .ts-opt-im{font-size:30px;line-height:1;display:inline-flex;align-items:center;justify-content:center}',
      '.ts-opt-pic .ts-opt-im svg{width:30px;height:30px;display:block}',
      '.ts-opt-pic .ts-opt-tx{font-size:20px;font-weight:800}',
      '.ts-opt.ok{background:#DCFCE7;border-color:#86EFAC;color:#166534}',
      '.ts-opt.try{background:#FEF3F2;border-color:#F5C2BC;color:#9B3B30}',
      '.ts-fb{font-size:13.5px;font-weight:800;color:#9B3B30;text-align:center;min-height:18px}',
      '.ts-fb.ok{color:#166534}',
      '.ts-res{background:#FFFDF8;border:1.5px solid #EFE6D6;border-radius:16px;padding:16px;text-align:center}',
      '.ts-res .big{font-size:34px;font-weight:800;color:#0F766E}',
      '.ts-res .lbl{font-size:13px;color:#6B7F76;margin-top:2px}',
      '.ts-btn{width:100%;height:42px;border:0;border-radius:13px;font-family:inherit;font-weight:800;font-size:15px;margin-top:6px;background:#0F766E;color:#fff}',
      '.ts-btn.alt{background:#F4EDE0;color:#4A3B22}',
      '.ts-list{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}',
      '.ts-match{display:flex;gap:10px}',
      '.ts-col{flex:1;display:flex;flex-direction:column;gap:8px;min-width:0}',
      '.ts-opt.ts-half{min-height:44px;font-size:16px;margin:0}',
      '.ts-opt.sel{border-color:#0F766E;background:#E6FFFA}',
      '.ts-slots{display:flex;gap:8px;justify-content:center;margin-bottom:10px;flex-direction:row-reverse}',
      '.ts-slot{width:46px;height:46px;border:1.5px dashed #CBBEA6;border-radius:12px;display:grid;place-items:center;font-size:22px;font-weight:800;color:#243B34;background:#FFF9EE}',
      '.ts-slot.has{border-style:solid;border-color:#0F766E;background:#E6FFFA}',
      '.ts-bank{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}',
      '.ts-opt.ts-chip-l{width:52px;min-height:52px;font-size:22px;margin:0;padding:4px}',
      '.ts-chip{background:#E6FFFA;color:#0F766E;border-radius:999px;padding:3px 9px;font-size:11.5px;font-weight:800}'
    ].join('\n');
    document.head.appendChild(st);
  }
  css();

  /* ---------- التوصيل: دوس على الشمال وبعده على اليمين ---------- */
  function shuffle(a) { var x = a.slice(); for (var i = x.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = x[i]; x[i] = x[j]; x[j] = t; } return x; }
  function paintMatch(card, q, fb, okAll, miss) {
    var pairs = q.pairs || [];
    var left = shuffle(pairs.map(function (p, i) { return { t: p.left, i: i }; }));
    var right = shuffle(pairs.map(function (p, i) { return { t: p.right, i: i }; }));
    var picked = null, done = 0;
    var wrap = el('div', 'ts-match');
    var colL = el('div', 'ts-col'), colR = el('div', 'ts-col');
    function btn(item, side) {
      var b = el('button', 'ts-opt ts-half', item.t);
      b.type = 'button';
      b.dataset.i = item.i;
      b.onclick = function () {
        if (b.disabled) return;
        if (side === 'l') {
          Array.prototype.forEach.call(colL.children, function (x) { x.classList.remove('sel'); });
          b.classList.add('sel');
          picked = b;
          return;
        }
        if (!picked) { miss(); return; }
        if (picked.dataset.i === b.dataset.i) {
          picked.classList.remove('sel');
          picked.classList.add('ok'); b.classList.add('ok');
          picked.disabled = true; b.disabled = true;
          picked = null; done++;
          fb.className = 'ts-fb ok';
          fb.textContent = 'تمام 💚';
          if (done === pairs.length) okAll();
        } else {
          b.classList.add('try');
          setTimeout(function () { b.classList.remove('try'); }, 500);
          picked.classList.remove('sel');
          picked = null;
          miss();
        }
      };
      return b;
    }
    left.forEach(function (x) { colL.appendChild(btn(x, 'l')); });
    right.forEach(function (x) { colR.appendChild(btn(x, 'r')); });
    wrap.appendChild(colL); wrap.appendChild(colR);
    card.appendChild(wrap);
  }

  /* ---------- الترتيب: دوس الحروف بالترتيب ---------- */
  function paintOrder(card, q, fb, okAll, miss) {
    var answer = (q.answer || []).map(String);
    var bank = shuffle((q.options || []).map(String));
    var slots = [];
    var row = el('div', 'ts-slots');
    var bankRow = el('div', 'ts-bank');
    function paintSlots() {
      row.innerHTML = '';
      answer.forEach(function (_, k) {
        row.appendChild(el('div', 'ts-slot' + (slots[k] ? ' has' : ''), slots[k] || '·'));
      });
    }
    function paintBank() {
      bankRow.innerHTML = '';
      bank.forEach(function (ch, k) {
        var b = el('button', 'ts-opt ts-chip-l', ch);
        b.type = 'button';
        b.disabled = bank[k] === null;
        b.onclick = function () {
          if (slots.length >= answer.length) return;
          slots.push(ch);
          bank[k] = null;
          paintSlots(); paintBank();
          if (slots.length === answer.length) {
            var ok = slots.every(function (c, n) { return c === answer[n]; });
            if (ok) okAll();
            else {
              miss();
              slots = [];
              bank = shuffle((q.options || []).map(String));
              paintSlots(); paintBank();
            }
          }
        };
        bankRow.appendChild(b);
      });
    }
    paintSlots(); paintBank();
    card.appendChild(row);
    card.appendChild(bankRow);
  }

  /* ---------- مشغّل الأسئلة ---------- */
  function run(title, qs, key, backHash) {
    var s = el('section', 'screen ts-screen');
    var i = 0, firstTry = 0, tried = false;
    var top = el('div', 'ts-top');
    s.appendChild(top);
    var host = el('div');
    s.appendChild(host);

    function paintTop() {
      top.innerHTML = '';
      top.appendChild(el('b', null, title));
      top.appendChild(el('span', null, 'سؤال ' + ar(Math.min(i + 1, qs.length)) + ' من ' + ar(qs.length)));
    }
    function paint() {
      if (i >= qs.length) return done();
      paintTop();
      host.innerHTML = '';
      var q = qs[i];
      var kind = kindOf(q);
      var card = el('div', 'ts-q');
      card.appendChild(el('div', 'ts-p', q.prompt));
      var fb = el('div', 'ts-fb', '');
      var okAll = function () {
        fb.className = 'ts-fb ok';
        fb.textContent = tried ? 'أحسنت! 💚' : 'أحسنت! 💚';
        if (!tried) firstTry++;
        if (window.Sound && Sound.sfx && Sound.sfx.win) { try { Sound.sfx.win(); } catch (e) {} }
        Array.prototype.forEach.call(card.querySelectorAll('button'), function (x) { x.disabled = true; });
        setTimeout(function () { i++; tried = false; paint(); }, 650);
      };
      var miss = function () {
        fb.className = 'ts-fb';
        fb.textContent = q.wrong_feedback || 'قربت، جرّب تاني';
        tried = true;
      };
      if (kind === 'match') { paintMatch(card, q, fb, okAll, miss); host.appendChild(card); card.appendChild(fb); return; }
      if (kind === 'order') { paintOrder(card, q, fb, okAll, miss); host.appendChild(card); card.appendChild(fb); return; }
      (q.options || []).forEach(function (opt, oi) {
        /* الصورة/الإيموجي اللي في البنك كانت بتتكتب ومحدش بيقراها —
           الطفل ٥ سنين مش بيقرا، فالكلمة لوحدها مش اختيار */
        var label = (typeof opt === 'number') ? ar(opt) : opt;
        var pic = (q.option_images || [])[oi];
        if (window.WORD_PIC) {
          /* رسمتنا للكلمة تغلب أي إيموجي قديم في البنك (رُمَّان كان بيطلع تفاحة) */
          var _nk = function (x) { return String(x).replace(/[\u064B-\u065F\u0670]/g, '').replace(/^ال/, '').trim(); };
          if (!window.__WPICN) { window.__WPICN = {}; for (var _k in window.WORD_PIC) window.__WPICN[_nk(_k)] = window.WORD_PIC[_k]; }
          var wp = window.WORD_PIC[label] || window.__WPICN[_nk(label)];
          if (wp) pic = wp;
        }
        var b = el('button', 'ts-opt');
        if (pic) {
          b.classList.add('ts-opt-pic');
          var im = el('span', 'ts-opt-im');
          if (/^\s*<svg/i.test(String(pic))) im.innerHTML = pic; else im.textContent = pic;
          var tx = el('span', 'ts-opt-tx', label);
          b.appendChild(im); b.appendChild(tx);
          b.setAttribute('aria-label', label);
        } else {
          b.textContent = label;
        }
        b.type = 'button';
        b.onclick = function () {
          var right = (opt === q.answer) || (String(opt) === String(q.answer));
          if (right) {
            b.classList.add('ok');
            fb.className = 'ts-fb ok';
            fb.textContent = tried ? 'أحسنت! 💚' : 'أحسنت! 💚';
            if (!tried) firstTry++;
            if (window.Sound && Sound.sfx && Sound.sfx.win) { try { Sound.sfx.win(); } catch (e) {} }
            Array.prototype.forEach.call(card.querySelectorAll('.ts-opt'), function (x) { x.disabled = true; });
            setTimeout(function () { i++; tried = false; paint(); }, 620);
          } else {
            b.classList.add('try');
            b.disabled = true;
            fb.className = 'ts-fb';
            fb.textContent = q.wrong_feedback || 'قربت، جرّب تاني';
            tried = true;
          }
        };
        card.appendChild(b);
      });
      card.appendChild(fb);
      host.appendChild(card);
      var hasAnswer = (q.options || []).some(function (o) { return String(o) === String(q.answer); });
      if (!hasAnswer) setTimeout(function () { i++; paint(); }, 30);
    }
    function done() {
      saveResult(key, firstTry, qs.length);
      paintTop();
      host.innerHTML = '';
      var res = el('div', 'ts-res');
      res.appendChild(el('div', 'big', ar(firstTry) + ' من ' + ar(qs.length)));
      res.appendChild(el('div', 'lbl', firstTry === qs.length ? 'كله صح من أول مرة 🌟' : 'خلّصت الاختبار — جرّب تاني وتطلع أحسن'));
      var again = el('button', 'ts-btn', 'جرّب تاني');
      again.type = 'button';
      again.onclick = function () { i = 0; firstTry = 0; tried = false; paint(); };
      res.appendChild(again);
      var back = el('button', 'ts-btn alt', 'ارجع');
      back.type = 'button';
      back.onclick = function () { App.go(backHash || '#/home'); };
      res.appendChild(back);
      host.appendChild(res);
      if (window.confetti && firstTry === qs.length) { try { confetti(40); } catch (e) {} }
    }
    paint();
    return s;
  }

  /* ---------- شاشات ---------- */
  App.Screens.test = function (lessonId) {
    var qs = byLesson(lessonId);
    if (!qs.length) return App.Screens.home();
    var t = '';
    lessons().forEach(function (L) { if (L.lesson_id === lessonId) t = L.title || lessonId; });
    return run('اختبار: ' + t, qs, 'L:' + lessonId, '#/dars/' + (window.__lastBook || 'kg1-ar-letters') + '/' + (window.__lastIdx || 0));
  };

  App.Screens.exam = function (sub) {
    var ex = examOf(sub);
    if (!ex || !(ex.questions || []).length) return App.Screens.home();
    return run('امتحان ' + (SUBS[sub] || sub), playable(ex.questions), 'E:' + sub, '#/revision');
  };

  /* ---------- تاب الامتحانات عند المدير ---------- */
  App.Screens.testsHome = function () {
    if (window.HWmgrChrome) HWmgrChrome('ex');
    var s = el('section', 'screen ts-screen');
    var c = counts();
    var top = el('div', 'ts-top');
    top.innerHTML = '';
    top.appendChild(el('b', null, 'الامتحانات'));
    top.appendChild(el('span', null, ar(c.questions) + ' سؤال · ' + ar(c.lessons) + ' درس'));
    s.appendChild(top);
    var r = results();
    Object.keys(banks()).forEach(function (k) {
      var ex = examOf(k);
      var L = (banks()[k].lessons || []);
      var qn = 0;
      L.forEach(function (x) { qn += playable(x.questions || []).length; });
      var card = el('div', 'ts-q');
      card.appendChild(el('div', 'ts-p', SUBS[k] || k));
      var chips = el('div', 'ts-list');
      chips.appendChild(el('div', 'ts-chip', ar(L.length) + ' درس'));
      chips.appendChild(el('div', 'ts-chip', ar(qn) + ' سؤال'));
      if (ex) chips.appendChild(el('div', 'ts-chip', 'امتحان ' + ar(playable(ex.questions || []).length) + ' سؤال'));
      card.appendChild(chips);
      var done = 0;
      L.forEach(function (x) { if (r['L:' + x.lesson_id]) done++; });
      card.appendChild(el('div', 'ts-fb ok', 'اتعمل ' + ar(done) + ' من ' + ar(L.length) + ' درس'));
      if (ex) {
        var b = el('button', 'ts-btn', 'ابدأ امتحان ' + (SUBS[k] || k));
        b.type = 'button';
        b.onclick = function () { App.go('#/exam/' + k); };
        card.appendChild(b);
      }
      s.appendChild(card);
    });
    return s;
  };

  window.Tests = { has: function (id) { return byLesson(id).length > 0; }, byLesson: byLesson, counts: counts, results: results, lessons: lessons };
})();
