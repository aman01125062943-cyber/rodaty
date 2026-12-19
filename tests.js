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
      '.ts-chip{background:#E6FFFA;color:#0F766E;border-radius:999px;padding:3px 9px;font-size:11.5px;font-weight:800}',
      '.ts-hear{display:flex;align-items:center;justify-content:center;gap:7px;width:100%;height:44px;border:1.5px solid #BFEDE6;background:#E6FFFA;color:#0F766E;border-radius:13px;font-family:inherit;font-weight:800;font-size:15px;margin-bottom:8px}',
      '.ts-tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-bottom:6px}',
      '.ts-tile{position:relative;min-height:104px;border-radius:18px;border:2px solid #E4D8C3;background:#FFF9EE;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:8px 4px;font-family:inherit;font-weight:800;color:#243B34;margin:0}',
      '.ts-tile .ts-tile-tx{font-size:34px;line-height:1.1;text-align:center}',
      '.ts-tile .ts-tile-tx.sm{font-size:17px;line-height:1.25}',
      '.ts-tile .ts-opt-im{font-size:34px;line-height:1}',
      '.ts-tile .ts-opt-im svg{width:34px;height:34px;display:block}',
      '.ts-tile.c0{background:#E6FFFA;border-color:#99E6D9}',
      '.ts-tile.c1{background:#FFF3D6;border-color:#F5D48A}',
      '.ts-tile.c2{background:#FFEDEA;border-color:#F5C2BC}',
      '.ts-tile.ok{background:#DCFCE7;border-color:#86EFAC;color:#166534}',
      '.ts-tile.try{opacity:.45}',
      '.ts-ospk{position:absolute;top:4px;left:4px;width:24px;height:24px;border-radius:50%;background:rgba(255,255,255,.9);display:grid;place-items:center;border:1px solid rgba(0,0,0,.07);opacity:.85}',
      '.ts-ospk svg{width:13px;height:13px}',
      '.ts-tile{padding-top:30px!important}',
      '.ts-cel{background:linear-gradient(180deg,#FFF9EE,#FFFDF8);border:1.5px solid #EFE6D6;border-radius:20px;padding:14px 12px;text-align:center}',
      '.ts-cel img{width:96px;height:96px;border-radius:50%;object-fit:cover;border:3px solid #F5D48A;background:#FFF}',
      '.ts-cel .h{font-size:23px;font-weight:800;color:#0F766E;margin:8px 0 2px}',
      '.ts-cel .s{font-size:14px;color:#6B7F76;margin-bottom:6px}',
      '.ts-cel .stars{font-size:30px;letter-spacing:4px;margin:4px 0 8px;display:flex;justify-content:center;gap:4px}',
      '.ts-cel .stars svg{fill:#F5B301;stroke:#C98A00;stroke-width:1.4}',
      '.ts-cel .stars .off svg{fill:none;stroke:#D8CDBB;stroke-width:1.4}',
      '.ts-half{display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:8px 26px 8px 8px!important;min-height:60px!important;position:relative}',
      '.ts-half .ts-half-im{font-size:26px;line-height:1}',
      '.ts-half .ts-half-im svg{width:26px;height:26px;display:block}',
      '.ts-half .ts-half-tx{font-size:14.5px;font-weight:800;line-height:1.2;text-align:center;word-break:break-word}',
      '.ts-half .ts-half-tx.lg{font-size:24px}',
    ].join('\n');
    document.head.appendChild(st);
  }
  css();

  /* ---------- التوصيل: دوس على الشمال وبعده على اليمين ---------- */
  function _svgSound(sz) {
    var x = window.SVGI ? SVGI('sound', sz) : '';
    if (x) return x;
    return '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3l5 4V5.5l-5 4H4Z"/><path d="M16 9a4.2 4.2 0 0 1 0 6"/><path d="M18.6 6.4a7.8 7.8 0 0 1 0 11.2"/></svg>';
  }
  function shuffle(a) { var x = a.slice(); for (var i = x.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = x[i]; x[i] = x[j]; x[j] = t; } return x; }
  function _bareWord(x) { return String(x).replace(/[\u064B-\u065F\u0670]/g, '').replace(/^ال/, '').trim(); }
  /* صورة الكلمة من قاموس word-pics.js — نفس التطابق اللي في شاشة الاختيار */
  function picFor(label) {
    if (!window.WORD_PIC) return null;
    if (window.WORD_PIC[label]) return window.WORD_PIC[label];
    if (!window.__WPICN) { window.__WPICN = {}; for (var _k in window.WORD_PIC) window.__WPICN[_bareWord(_k)] = window.WORD_PIC[_k]; }
    return window.__WPICN[_bareWord(label)] || null;
  }
  function paintMatch(card, q, fb, okAll, miss) {
    var pairs = q.pairs || [];
    var left = shuffle(pairs.map(function (p, i) { return { t: p.left, i: i }; }));
    var right = shuffle(pairs.map(function (p, i) { return { t: p.right, i: i }; }));
    var picked = null, done = 0;
    var wrap = el('div', 'ts-match');
    var colL = el('div', 'ts-col'), colR = el('div', 'ts-col');
    function btn(item, side) {
      var b = el('button', 'ts-opt ts-half');
      b.type = 'button';
      b.dataset.i = item.i;
      var pic = picFor(item.t);
      if (pic) {
        var im = el('span', 'ts-half-im');
        if (/^\s*<svg/i.test(String(pic))) im.innerHTML = pic; else im.textContent = pic;
        b.appendChild(im);
      }
      b.appendChild(el('span', 'ts-half-tx' + (String(item.t).length <= 2 ? ' lg' : ''), item.t));
      var spk = el('span', 'ts-ospk', _svgSound(13));
      spk.setAttribute('role', 'button');
      spk.setAttribute('aria-label', 'اسمع ' + item.t);
      spk.onclick = function (ev) { if (ev && ev.stopPropagation) ev.stopPropagation(); hear(item.t); };
      b.appendChild(spk);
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

  /* ---------- الصوت: كليبات الحروف الـ٢٨ + صوت الجهاز العربي ---------- */
  var LETTER_SND = { 'ا':'alef','أ':'alef','ب':'ba','ت':'ta','ث':'tha','ج':'jeem','ح':'hha','خ':'kha',
    'د':'dal','ذ':'thal','ر':'ra','ز':'zay','س':'seen','ش':'sheen','ص':'sad','ض':'dad','ط':'taa','ظ':'zaa',
    'ع':'ain','غ':'ghain','ف':'fa','ق':'qaf','ك':'kaf','ل':'lam','م':'meem','ن':'noon','ه':'ha','و':'waw','ي':'ya' };
  var LETTER_NAME = { 'أَلِف':'ا','بَاء':'ب','تَاء':'ت','ثَاء':'ث','جِيم':'ج','حَاء':'ح','خَاء':'خ','دَال':'د',
    'ذَال':'ذ','رَاء':'ر','زَاي':'ز','سِين':'س','شِين':'ش','صَاد':'ص','ضَاد':'ض','طَاء':'ط','ظَاء':'ظ',
    'عَيْن':'ع','غَيْن':'غ','فَاء':'ف','قَاف':'ق','كَاف':'ك','لَام':'ل','مِيم':'م','نُون':'ن','هَاء':'ه','وَاو':'و','يَاء':'ي' };
  var _cur = null;
  function playLetter(ch) {
    var slug = LETTER_SND[ch];
    if (!slug) return false;
    try {
      if (_cur) { _cur.pause(); _cur = null; }
      _cur = new Audio('assets/sounds/letter-' + slug + '.mp3');
      var p = _cur.play();
      if (p && p.catch) p.catch(function () {});
      return true;
    } catch (e) { return false; }
  }
  /* بيرجع true لو طلع صوت فعلاً: كليب حرف لو النص حرف/اسم حرف، وإلا صوت الجهاز العربي */
  function hear(text, fallbackLetter) {
    var t = String(text == null ? '' : text).trim();
    if (LETTER_NAME[t]) return playLetter(LETTER_NAME[t]);
    if (t.length === 1 && LETTER_SND[t]) return playLetter(t);
    if (window.Speak && Speak.arabic) { try { if (Speak.arabic(t)) return true; } catch (e) {} }
    if (fallbackLetter) return playLetter(fallbackLetter);
    return false;
  }
  function answerLetter(q) {
    var a = String(q && q.answer != null ? q.answer : '').trim();
    if (LETTER_NAME[a]) return LETTER_NAME[a];
    if (a.length === 1 && LETTER_SND[a]) return a;
    return '';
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
      var hearBtn = el('button', 'ts-hear', _svgSound(18) + '<span>اسمع السؤال</span>');
      hearBtn.type = 'button';
      hearBtn.onclick = function () { hear(q.prompt, answerLetter(q)); };
      if (kind === 'match') { card.appendChild(hearBtn); paintMatch(card, q, fb, okAll, miss); host.appendChild(card); card.appendChild(fb); return; }
      if (kind === 'order') { card.appendChild(hearBtn); paintOrder(card, q, fb, okAll, miss); host.appendChild(card); card.appendChild(fb); return; }
      card.appendChild(hearBtn);
      var grid = el('div', 'ts-tiles');
      var _nOpt = (q.options || []).length;
      grid.style.gridTemplateColumns = 'repeat(' + (_nOpt === 4 ? 2 : Math.min(_nOpt || 3, 3)) + ',1fr)';
      if (_nOpt === 4) grid.style.gridAutoRows = '1fr';
      card.appendChild(grid);
      (q.options || []).forEach(function (opt, oi) {
        /* ٣ مربعات كبيرة ملوّنة: مساحة لمس كبيرة وحرف كبير — الطفل مش بيقرا سطر رفيع */
        var label = (typeof opt === 'number') ? ar(opt) : opt;
        var pic = (q.option_images || [])[oi];
        if (window.WORD_PIC) {
          var _nk = function (x) { return String(x).replace(/[\u064B-\u065F\u0670]/g, '').replace(/^ال/, '').trim(); };
          if (!window.__WPICN) { window.__WPICN = {}; for (var _k in window.WORD_PIC) window.__WPICN[_nk(_k)] = window.WORD_PIC[_k]; }
          var wp = window.WORD_PIC[label] || window.__WPICN[_nk(label)];
          if (wp) pic = wp;
        }
        var b = el('button', 'ts-opt ts-tile c' + (oi % 3));
        if (pic) {
          b.classList.add('ts-opt-pic');
          var im = el('span', 'ts-opt-im');
          if (/^\s*<svg/i.test(String(pic))) im.innerHTML = pic; else im.textContent = pic;
          b.appendChild(im);
        }
        var _L = String(label).length;
        var tx = el('span', 'ts-tile-tx' + (_L > 3 ? ' sm' : ''), label);
        tx.style.fontSize = (_L <= 2 ? 44 : _L <= 5 ? 30 : _L <= 8 ? 24 : 18) + 'px';
        b.appendChild(tx);
        var spk = el('span', 'ts-ospk', _svgSound(13));
        spk.setAttribute('role', 'button');
        spk.setAttribute('aria-label', 'اسمع ' + label);
        spk.onclick = function (ev) { if (ev && ev.stopPropagation) ev.stopPropagation(); hear(label); };
        b.appendChild(spk);
        b.setAttribute('aria-label', label);
        b.type = 'button';
        b.onclick = function () {
          var right = (opt === q.answer) || (String(opt) === String(q.answer));
          if (right) {
            b.classList.add('ok');
            fb.className = 'ts-fb ok';
            fb.textContent = 'أحسنت! 💚';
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
        grid.appendChild(b);
      });
      card.appendChild(fb);
      host.appendChild(card);
      var hasAnswer = (q.options || []).some(function (o) { return String(o) === String(q.answer); });
      if (!hasAnswer) setTimeout(function () { i++; paint(); }, 30);
    }
    function nextHashFor(hash) {
      /* «الدرس اللي بعده» من نفس الكتاب — بنقرا المنهج نفسه مش قائمة مكتوبة.
         بنفهم الشكلين: #/test/<lesson> و #/dars/<book>/<index> */
      try {
        var h = String(hash || '');
        var dm = /^#\/dars\/([^\/]+)\/(\d+)/.exec(h);
        var tm = /^#\/test\/(.+)$/.exec(h);
        var C = window.CURRICULUM || (typeof CURRICULUM !== 'undefined' ? CURRICULUM : []) || [];
        for (var a = 0; a < C.length; a++) {
          var subs = C[a].subjects || [];
          for (var b = 0; b < subs.length; b++) {
            var books = subs[b].books || [];
            for (var c = 0; c < books.length; c++) {
              var ls = books[c].lessons || [];
              if (dm && books[c].id === dm[1]) {
                var n = ls[+dm[2] + 1];
                if (n) return '#/dars/' + dm[1] + '/' + (+dm[2] + 1);
              }
              for (var d = 0; d < ls.length; d++) {
                if (tm && ls[d].id === tm[1] && ls[d + 1]) return '#/dars/' + books[c].id + '/' + (d + 1);
              }
            }
          }
        }
      } catch (e) {}
      return '';
    }
    function done() {
      saveResult(key, firstTry, qs.length);
      /* الدرجة بترجع للمعلمة لو الدرس ده واجب النهاردة (كود الطفل) */
      try {
        if (window.KidHW && KidHW.reportScore) {
          var m = /^#\/dars\/([^\/]+)\/(\d+)/.exec(backHash || '');
          KidHW.reportScore(firstTry, qs.length, m ? { book: m[1], idx: +m[2] } : null);
        }
      } catch (e) {}
      paintTop();
      /* الهيدر في شاشة النتيجة ميقولش «سؤال ٣ من ٣» — ده عنوان النتيجة */
      top.innerHTML = '';
      top.appendChild(el('b', null, title));
      top.appendChild(el('span', null, 'خلصت!'));
      host.innerHTML = '';
      var kid = {};
      try { kid = (window.KidProfile && KidProfile.get && KidProfile.get()) || {}; } catch (e) {}
      var nm = kid.name || 'بطل';
      var pic = kid.img || 'img/hamza.png';
      var ratio = qs.length ? (firstTry / qs.length) : 1;
      var full = ratio >= 1, mid = ratio >= 0.5 && ratio < 1;
      var filled = full ? 5 : (mid ? Math.max(1, Math.round(ratio * 5)) : 0);
      var head = full ? ('برافو يا ' + nm + '!') : (mid ? ('حلو يا ' + nm + '!') : ('تعالى نجرب تاني يا ' + nm));
      var sub = full ? 'كله صح من أول مرة' : (mid ? ('فاضل شوية — ' + ar(firstTry) + ' من ' + ar(qs.length) + ' من أول مرة') : 'محاولة تانية وتبقى أحسن');
      var starHtml = '';
      for (var si = 0; si < 5; si++) {
        var one = window.SVGI ? SVGI('star', 26) : '★';
        starHtml += (si < filled) ? one : ('<span class="off">' + one + '</span>');
      }
      var cel = el('div', 'ts-cel');
      /* R11: نتيجة الاختبار ونجوم الدرس في نفس اللوحة — مش واحدة بدل التانية */
      var lstars = 0;
      try { lstars = +(window.__lessonStars || 0); } catch (e) { lstars = 0; }
      if (!lstars) { try { lstars = +(document.querySelectorAll('.step-dot.is-done').length || 0); } catch (e) {} }   /* النجوم الفعلية للدرس؛ لو مفيش، عدد الخطوات المنجزة */
      cel.innerHTML =
        '<img src="' + pic + '" alt="">' +
        '<div class="h">' + head + '</div>' +
        '<div class="s">' + sub + '</div>' +
        '<div class="s ts-mystars">نجومك في الدرس: ' + ar(lstars) + '</div>' +
        (filled ? ('<div class="stars">' + starHtml + '</div>') : '');
      host.appendChild(cel);
      /* صوت الاحتفال: كليب جاهز لو موجود، وإلا صوت الجهاز */
      try {
        if (window.Voice && Voice.play) Voice.play('praise-generic-1');
        else if (window.Speak && Speak.arabic) Speak.arabic('برافو يا ' + nm);
      } catch (e) { try { if (window.Speak) Speak.arabic('برافو يا ' + nm); } catch (e2) {} }
      var nh = nextHashFor(backHash);
      /* النتيجة الضعيفة: الأولوية إنه يعيد، مش إنه يعدّي */
      var nx = null;
      if (nh) {
        nx = el('button', 'ts-btn' + (full ? '' : ' alt'), 'الدرس اللي بعده ←');
        nx.type = 'button';
        nx.onclick = function () { App.go(nh); };
      }
      var again = el('button', 'ts-btn' + (full ? ' alt' : ''), 'العب مرة تانية');
      again.type = 'button';
      again.onclick = function () { i = 0; firstTry = 0; tried = false; paint(); };
      cel.appendChild(again);
      if (nx) cel.appendChild(nx);
      var back = el('button', 'ts-btn alt', 'ارجع');
      back.type = 'button';
      back.onclick = function () { App.go(backHash || '#/home'); };
      cel.appendChild(back);
      if (window.confetti) { try { confetti(50); } catch (e) {} }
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
