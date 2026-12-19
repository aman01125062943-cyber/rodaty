/* ---------- واجب النهاردة: لينك + شاشة أهل + شاشة مدير (موديل الاختيار) ----------
   مفيش سيرفر ومفيش تسجيل دخول: الواجب كله متشفّر في اللينك نفسه. */
(function () {
  if (!window.App || !App.Screens) return;
  var el = App.el;
  function ar(n) { return (App.arNum ? App.arNum(n) : String(n)); }
  /* .screen عليها transform (أنيميشن) فـ position:fixed بيتحسب بالنسبة لها مش للشاشة.
     نقيس مكان التاب بار ونظبط bottom بالفرق، زي ما شاشة الدرس بتعمل. */
  function pinAboveTabs(btn, tries) {
    if (tries == null) tries = 6;
    try {
      var tabs = document.querySelector('#mgr-tabs') || document.querySelector('#tabs');
      if (!btn || !tabs) return;
      var host = btn.parentNode;
      var want = tabs.getBoundingClientRect().top - 14 - btn.getBoundingClientRect().height;
      btn.style.position = 'absolute';
      btn.style.left = '12px';
      btn.style.right = '12px';
      btn.style.bottom = 'auto';
      var top = Math.round(want - host.getBoundingClientRect().top);
      btn.style.top = top + 'px';
      var now = btn.getBoundingClientRect().top;
      if (tries > 0 && Math.abs(now - want) > 1) requestAnimationFrame(function () { pinAboveTabs(btn, tries - 1); });
    } catch (e) {}
  }
  window.HWpin = pinAboveTabs;

  /* ---------- شلّ المدير: تاب بار بتاعها، مش تاب بار الأهل ---------- */
  var MGR_TABS = [
    { k: 'hw', t: 'الواجب', i: 'clip', h: '#/homework' },
    { k: 'cls', t: 'القاعات', i: 'school', h: null },
    { k: 'ex', t: 'الامتحانات', i: 'chart', h: '#/revision' },
    { k: 'set', t: 'الإعدادات', i: 'gear', h: null }
  ];
  function mgrChrome(active) {
    if (!document.getElementById('mgr-css')) {
      var st = document.createElement('style'); st.id = 'mgr-css';
      st.textContent = [
        'body.mgr-mode #tabs{display:none!important}',
        '.mgr-tabs{position:fixed;left:0;right:0;bottom:0;height:66px;background:#FFFDF8;border-top:1.5px solid #EFE6D6;display:flex;z-index:40;padding-bottom:env(safe-area-inset-bottom)}',
        '.mgr-tab{flex:1;border:0;background:none;font-family:inherit;font-size:11px;color:#8A7F6B;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:6px 2px}',
        '.mgr-tab b{font-size:18px;font-weight:400;line-height:1}',
        '.mgr-tab.on{color:#0F766E}',
        '.mgr-tab.on b{filter:saturate(1.2)}',
        '.mgr-tab.off{opacity:.45}'
      ].join('\n');
      document.head.appendChild(st);
    }
    document.body.classList.add('mgr-mode');
    var old = document.getElementById('mgr-tabs');
    if (old) old.remove();
    var bar = el('div', 'mgr-tabs'); bar.id = 'mgr-tabs';
    MGR_TABS.forEach(function (t) {
      var b = el('button', 'mgr-tab' + (t.k === active ? ' on' : '') + (t.h ? '' : ' off'));
      b.type = 'button';
      b.innerHTML = '<b>' + (window.SVGI ? SVGI(t.i, 20) : '') + '</b>' + t.t;
      b.onclick = function () {
        if (!t.h) { if (App.toast) App.toast('هيفتح بعد ما الواجب يخلص'); return; }
        App.go(t.h);
      };
      bar.appendChild(b);
    });
    document.body.appendChild(bar);
    if (!window.__mgrHook) {
      window.__mgrHook = 1;
      window.addEventListener('hashchange', function () {
        var h = location.hash || '';
        if (h.indexOf('#/homework') < 0 && h.indexOf('#/revision') < 0) {
          document.body.classList.remove('mgr-mode');
          var b2 = document.getElementById('mgr-tabs');
          if (b2) b2.remove();
        }
      });
    }
  }
  window.HWmgrChrome = mgrChrome;
  var ISO = '\u2066', ISOE = '\u2069';
  /* أي كتلة فيها أرقام أو عمليات حساب: نعزلها LTR عشان ما تتقلبش جوه سطر عربي */
  function iso(s) {
    s = String(s == null ? '' : s);
    return s.replace(/[\d\u0660-\u0669](?:[\d\u0660-\u0669+\-\u2212\u00d7\u00f7=.,:%\s]*[\d\u0660-\u0669])?/g,
      function (m) { return ISO + m + ISOE; });
  }
  var DAYS = ['الأحد', 'الاتنين', 'التلاتا', 'الأربعا', 'الخميس', 'الجمعة', 'السبت'];
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function arDate(isoStr) {
    var d = new Date(isoStr + 'T00:00:00');
    if (isNaN(d)) return '';
    return DAYS[d.getDay()] + ' ' + ar(d.getDate()) + ' ' + MONTHS[d.getMonth()];
  }
  function todayISO() {
    var d = new Date(), m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }

  /* ---------- المواد: كل صف في شاشة المدير بياخد مواد محددة، مش المكتبة كلها ---------- */
  var ROWS = [
    { id: 'ar', name: 'لغة عربية', icon: 'book', color: 'coral', subjects: ['ar-letters'] },
    { id: 'ma', name: 'حساب', icon: 'calc', color: 'sun', subjects: ['ar-numbers'] },
    { id: 'en', name: 'إنجليزي', icon: 'letters', color: 'teal', subjects: ['en-letters', 'en-numbers'] },
    { id: 're', name: 'دين', icon: 'faith', color: 'green', subjects: ['manners', 'quran'] }
  ];
  function rowIcon(row, size) { return (window.SVGI && row && row.icon) ? SVGI(row.icon, size || 20) : ''; }
  function rowById(id) { for (var i = 0; i < ROWS.length; i++) if (ROWS[i].id === id) return ROWS[i]; return null; }
  var LEVELS = [{ id: 'kg1', name: 'KG1' }, { id: 'kg2', name: 'KG2' }, { id: 'pre', name: 'تمهيدي' }];

  function cur() {
    if (typeof CURRICULUM !== 'undefined') return CURRICULUM;
    return window.CURRICULUM || [];
  }
  /* دروس مادة معينة: [{book, idx, title, bookName, level, subject}] */
  function library(rowId) {
    var row = rowById(rowId), out = [];
    if (!row) return out;
    cur().forEach(function (lv) {
      (lv.subjects || []).forEach(function (su) {
        if (row.subjects.indexOf(su.id) < 0) return;
        (su.books || []).forEach(function (bk) {
          (bk.lessons || []).forEach(function (ls, i) {
            if (!ls || !ls.title) return;
            out.push({ book: bk.id, idx: i, title: ls.title, bookName: bk.name, level: lv.id, levelName: lv.short || lv.name, subject: su.name, emoji: ls.emoji || bk.emoji || '📘' });
          });
        });
      });
    });
    return out;
  }
  function findLesson(bookId, idx) {
    var f = null;
    cur().forEach(function (lv) {
      (lv.subjects || []).forEach(function (su) {
        (su.books || []).forEach(function (bk) {
          if (bk.id === bookId) f = { book: bk, level: lv };
        });
      });
      (lv.extras || []).forEach(function (bk) { if (bk.id === bookId) f = { book: bk, level: lv }; });
    });
    if (!f) return null;
    var ls = (f.book.lessons || [])[+idx];
    if (!ls) return null;
    return { title: ls.title, bookName: f.book.name, levelName: f.level.short || f.level.name };
  }

  /* ---------- التشفير: JSON → base64url (UTF-8) ---------- */
  function b64e(str) {
    var bytes = new TextEncoder().encode(str), bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64d(s) {
    s = String(s || '').replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    var bin = atob(s), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  function encode(hw) { return b64e(JSON.stringify(hw)); }
  function decode(p) { try { var o = JSON.parse(b64d(p)); if (o && o.i) return o; } catch (e) {} return null; }
  function baseUrl() {
    var u = location.href.split('#')[0];
    return u;
  }
  function linkFor(hw) { return baseUrl() + '#/hw/' + encode(hw); }
  function waText(hw) {
    var lines = ['واجب النهاردة — القاعة ' + hw.c + ' · ' + arDate(hw.d), ''];
    hw.i.forEach(function (it) {
      var row = rowById(it.s), nm = row ? row.name : '';
      var ls = it.b ? findLesson(it.b, it.x) : null;
      lines.push('• ' + nm + ': ' + (ls ? ls.title : 'مفيش درس') + (it.n ? ' — ' + it.n : ''));
    });
    lines.push('', 'اللينك: ' + linkFor(hw));
    return lines.join('\n');
  }

  /* ---------- إعدادات: أسماء الفصول وأعدادها (قابلة للتعديل) ---------- */
  var SK = 'rodaty.hw.settings', LK = 'rodaty.hw.last';
  function settings() {
    var d = { classes: ['أ', 'ب', 'ج', 'د', 'هـ'], counts: {}, name: 'حضانة' };
    try { var s = JSON.parse(localStorage.getItem(SK) || 'null'); if (s && s.classes) return s; } catch (e) {}
    return d;
  }
  function saveSettings(s) { try { localStorage.setItem(SK, JSON.stringify(s)); } catch (e) {} }
  function cacheLast(hw) { try { localStorage.setItem(LK, JSON.stringify(hw)); } catch (e) {} }
  function lastHw() { try { var o = JSON.parse(localStorage.getItem(LK) || 'null'); if (o && o.i) return o; } catch (e) {} return null; }

  /* ---------- CSS ---------- */
  function css() {
    if (document.getElementById('hw-css')) return;
    var st = document.createElement('style');
    st.id = 'hw-css';
    st.textContent = [
      '.hw-screen{padding:8px 12px 10px;position:relative}',
      '.hw-top{background:linear-gradient(135deg,#0F766E,#14B8A6);color:#fff;border-radius:16px;padding:9px 12px;margin-bottom:8px}',
      '.hw-top b{display:block;font-size:17px;line-height:1.25}',
      '.hw-top span{font-size:12px;opacity:.92}',
      '.hw-row{display:flex;align-items:center;gap:9px;background:#FFFDF8;border:1.5px solid #EFE6D6;border-radius:14px;padding:7px 10px;margin-bottom:7px;width:100%;text-align:right;font-family:inherit}',
      '.hw-row:active{transform:scale(.99)}',
      '.hw-ic{width:34px;height:34px;border-radius:11px;display:grid;place-items:center;font-size:17px;flex:0 0 34px;background:#F4EDE0}',
      '.hw-tx{flex:1;min-width:0}',
      '.hw-sub{font-size:12px;color:#8A7F6B}',
      '.hw-ttl{font-size:15px;font-weight:700;color:#243B34;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.hw-note{font-size:12px;color:#6B7F76;margin-top:2px}',
      '.hw-go{color:#0F766E;font-weight:800;font-size:13px;flex:0 0 auto}',
      '.hw-empty{font-size:13px;color:#B4574B;font-weight:700}',
      '.hw-primary{position:fixed;left:12px;right:12px;bottom:78px;height:52px;border:0;border-radius:16px;background:linear-gradient(135deg,#F59E0B,#FBBF24);color:#4A2E00;font-family:inherit;font-weight:800;font-size:17px;box-shadow:0 6px 16px rgba(245,158,11,.35)}',
      '.hw-mgr .hw-pick{flex:1;min-width:0;border:1.5px dashed #CBBEA6;border-radius:11px;padding:6px 8px;background:#FFFDF8;font-family:inherit;text-align:right;line-height:1.25;font-size:13.5px}',
      '.hw-mgr .hw-pick.set{border-style:solid;border-color:#14B8A6;background:#F0FDFA}',
      '.hw-chips{display:flex;gap:5px;flex-wrap:wrap;margin-top:6px}',
      '.hw-chip{border:1.5px solid #EFE6D6;background:#FFFDF8;border-radius:999px;padding:3px 11px;font-family:inherit;font-size:13px;font-weight:700;color:#6B5B45}',
      '.hw-chip.on{background:#0F766E;border-color:#0F766E;color:#fff}',
      '.hw-warn{background:#FEF3F2;border:1.5px solid #F5C2BC;color:#9B3B30;border-radius:11px;padding:6px 9px;font-size:12px;font-weight:700;margin:4px 0 8px}',
      '.hw-sheet{position:fixed;inset:0;background:rgba(20,30,28,.45);z-index:60;display:flex;align-items:flex-end}',
      '.hw-panel{background:#FFFDF8;border-radius:22px 22px 0 0;width:100%;max-height:78vh;display:flex;flex-direction:column;padding:10px 12px 14px}',
      '.hw-grab{width:44px;height:5px;border-radius:99px;background:#DCCFB8;margin:2px auto 8px}',
      '.hw-ptitle{font-weight:800;font-size:16px;color:#243B34;margin-bottom:8px}',
      '.hw-search{width:100%;border:1.5px solid #EFE6D6;border-radius:11px;padding:7px 10px;font-family:inherit;font-size:13.5px;background:#FFF9EE;margin-bottom:7px}',
      '.hw-list{overflow:auto;-webkit-overflow-scrolling:touch}',
      '.hw-item{display:flex;align-items:center;gap:8px;padding:9px 6px;border-bottom:1px solid #F1EADA;width:100%;background:none;border:0;font-family:inherit;text-align:right}',
      '.hw-item.sel{background:#ECFDF5;border-radius:10px}',
      '.hw-item .a{font-size:14px;font-weight:700;color:#243B34}',
      '.hw-item .b{font-size:11.5px;color:#8A7F6B}',
      '.hw-lv{font-size:11px;font-weight:800;color:#0F766E;background:#E6FFFA;border-radius:8px;padding:3px 7px;flex:0 0 auto}',
      '.hw-out{position:fixed;inset:0;background:rgba(20,30,28,.45);z-index:70;display:flex;align-items:center;justify-content:center;padding:16px}',
      '.hw-card{background:#FFFDF8;border-radius:18px;padding:14px;width:100%;max-width:360px}',
      '.hw-card h3{margin:0 0 6px;font-size:17px;color:#243B34}',
      '.hw-url{font-size:11px;color:#3F5A52;background:#F4EDE0;border-radius:10px;padding:8px;word-break:break-all;direction:ltr;text-align:left;max-height:78px;overflow:auto;font-family:monospace}',
      '.hw-btn{width:100%;height:46px;border:0;border-radius:12px;font-family:inherit;font-weight:800;font-size:15px;margin-top:8px;background:#0F766E;color:#fff}',
      '.hw-btn.alt{background:#F4EDE0;color:#4A3B22}'
    ].join('\n');
    document.head.appendChild(st);
  }
  css();
  window.HW = { ROWS: ROWS, rowIcon: rowIcon, library: library, findLesson: findLesson, encode: encode, decode: decode, linkFor: linkFor, waText: waText, iso: iso, settings: settings, saveSettings: saveSettings, cacheLast: cacheLast, lastHw: lastHw, arDate: arDate, todayISO: todayISO, rowById: rowById };
})();
/* ================= شاشة الأهل: الواجب اللي وصل من اللينك ================= */
(function () {
  if (!window.App || !App.Screens || !window.HW) return;
  var el = App.el;
  App.Screens.homework = function (payload) {
    var hw = payload ? HW.decode(payload) : null;
    var badLink = !!payload && !hw;      /* لينك موجود بس مش مفهوم = «مش موجود»، مش «مفيش محفوظ» */
    if (!hw && !badLink) hw = HW.lastHw();
    var s = el('section', 'screen hw-screen');
    if (!hw && badLink) {
      /* (٤) لينك غلط = تحذير أحمر، مش كارت أخضر بيقول «تمام» */
      var badTop = el('div', 'hw-top hw-top-bad', '<b>الواجب ده مش موجود</b><span>اتأكد إن اللينك كامل، أو اطلبه من المعلمة تاني</span>');
      badTop.style.cssText = 'color:#B3261E;background:#FEF3F2;border:1.5px solid #E8B4AE;border-radius:16px;padding:12px';
      s.appendChild(badTop);
      var b1 = el('button', 'btn primary wide', 'ارجع للبيت');
      b1.onclick = function () { App.go('#/home'); };
      s.appendChild(b1);
      return s;
    }
    if (!hw) {
      s.appendChild(el('div', 'hw-top', '<b>مفيش واجب محفوظ</b><span>افتح لينك الواجب اللي وصلك من الحضانة</span>'));
      var b0 = el('button', 'btn primary wide', 'ارجع للبيت');
      b0.onclick = function () { App.go('#/home'); };
      s.appendChild(b0);
      return s;
    }
    HW.cacheLast(hw);
    var head = el('div', 'hw-top');
    var who = '';
    try { who = localStorage.getItem('rodaty.hw.child') || ''; } catch (e) {}
    if (!who && window.App && App.state && App.state.name) who = String(App.state.name).trim();
    head.appendChild(el('b', null, who ? who + ' · القاعة ' + hw.c : 'واجب النهاردة · القاعة ' + hw.c));
    head.appendChild(el('span', null, HW.arDate(hw.d) + (who ? '' : ' · اكتب اسم الطفل مرة واحدة وبيفضل محفوظ')));
    s.appendChild(head);
    if (!who) {
      var nm = document.createElement('input');
      nm.className = 'hw-search';
      nm.setAttribute('placeholder', 'اسم الطفل');
      nm.onchange = function () {
        var v = (nm.value || '').trim();
        if (!v) return;
        try { localStorage.setItem('rodaty.hw.child', v); } catch (e) {}
        App.render();
      };
      s.appendChild(nm);
    }

    var first = null;
    (hw.i || []).forEach(function (it) {
      var row = HW.rowById(it.s);
      var ls = it.b ? HW.findLesson(it.b, it.x) : null;
      var card = el('button', 'hw-row');
      card.type = 'button';
      card.appendChild(el('div', 'hw-ic', (window.HW && HW.rowIcon) ? HW.rowIcon(row) : ''));
      var tx = el('div', 'hw-tx');
      tx.appendChild(el('div', 'hw-sub', row ? row.name : 'مادة'));
      tx.appendChild(el('div', 'hw-ttl', ls ? ls.title : 'مفيش درس مرتبط'));
      if (it.n) {
        var nt = el('div', 'hw-note');
        nt.innerHTML = 'ملاحظة: ' + HW.iso(it.n);
        tx.appendChild(nt);
      }
      card.appendChild(tx);
      if (ls) {
        card.appendChild(el('div', 'hw-go', 'افتح ←'));
        if (!first) first = { book: it.b, idx: it.x };
        card.onclick = function () { if (window.Sound) Sound.sfx.tap(); App.go('#/dars/' + it.b + '/' + it.x); };
      } else {
        card.appendChild(el('div', 'hw-empty', 'نص بس'));
        card.onclick = function () { if (window.App && App.toast) App.toast('السطر ده ملاحظة من المدرسة، مفيش درس وراه'); };
      }
      s.appendChild(card);
    });

    if (first) {
      var b = el('button', 'hw-primary', 'ابدأ بأول درس');
      b.type = 'button';
      b.onclick = function () { if (window.Sound) Sound.sfx.tap(); App.go('#/dars/' + first.book + '/' + first.idx); };
      s.appendChild(b);
      var _pin = window.HWpin || function () {};
      requestAnimationFrame(function () { _pin(b); });
      setTimeout(function () { _pin(b); }, 260);
    }
    return s;
  };

  /* مودال «الواجب جاهز» ما يفضلش فوق الشاشة: أي تنقّل بيقفله */
  window.addEventListener('hashchange', function () {
    try { Array.prototype.forEach.call(document.querySelectorAll('.hw-out'), function (x) { x.remove(); }); } catch (e) {}
  });
})();
/* ================= شاشة المدير: تختار درس من المكتبة، مفيش كتابة أسماء ================= */
(function () {
  if (!window.App || !App.Screens || !window.HW) return;
  var el = App.el;
  var DK = 'rodaty.hw.draft';
  function loadDraft() {
    try { var d = JSON.parse(localStorage.getItem(DK) || 'null'); if (d && d.i && d.i.length === 4) return d; } catch (e) {}
    return null;
  }
  function saveDraft(d) { try { localStorage.setItem(DK, JSON.stringify(d)); } catch (e) {} }

  App.Screens.homeworkManager = function () {
    if (window.HWmgrChrome) HWmgrChrome('hw');
    var st = HW.settings();
    var draft = loadDraft() || { c: st.classes[0] || 'أ', d: HW.todayISO(), i: HW.ROWS.map(function (r) { return { s: r.id, b: null, x: null, n: '' }; }) };
    var s = el('section', 'screen hw-screen hw-mgr');

    var head = el('div', 'hw-top');
    head.appendChild(el('b', null, 'واجب النهاردة'));
    head.appendChild(el('span', null, HW.arDate(draft.d) + ' · اختار الفصل واملأ المواد'));
    var chips = el('div', 'hw-chips');
    st.classes.forEach(function (c) {
      var ch = el('button', 'hw-chip' + (c === draft.c ? ' on' : ''), c);
      ch.type = 'button';
      ch.onclick = function () {
        draft.c = c; saveDraft(draft);
        Array.prototype.forEach.call(chips.children, function (x) { x.classList.toggle('on', x.textContent === c); });
      };
      chips.appendChild(ch);
    });
    var editCls = el('button', 'hw-chip', window.SVGI ? SVGI('gear', 16) : '⚙');
    editCls.type = 'button';
    editCls.setAttribute('aria-label', 'تعديل الفصول');
    editCls.onclick = function () { classesSheet(); };
    chips.appendChild(editCls);
    head.appendChild(chips);
    s.appendChild(head);

    var warn = el('div', 'hw-warn');
    warn.style.display = 'none';
    var rowsHost = el('div');
    s.appendChild(rowsHost);

    function refreshWarn() {
      var lonely = draft.i.filter(function (it) { return it.n && !it.b; }).length;
      var any = draft.i.filter(function (it) { return it.b; }).length;
      if (lonely) { warn.style.display = ''; warn.innerHTML = HW.iso(lonely) + ' سطر فيه ملاحظة من غير درس — هيوصل للأهل كنص بس، مش هيفتح درس.'; }
      else if (!any) { warn.style.display = ''; warn.textContent = 'اختار درس واحد على الأقل قبل ما تعمل اللينك.'; }
      else warn.style.display = 'none';
    }

    function rowNode(it, i) {
      var row = HW.ROWS[i];
      var wrap = el('div', 'hw-row');
      wrap.style.flexDirection = 'column';
      wrap.style.alignItems = 'stretch';
      var line = el('div');
      line.style.display = 'flex';
      line.style.alignItems = 'center';
      line.style.gap = '10px';
      line.appendChild(el('div', 'hw-ic', (window.HW && HW.rowIcon) ? HW.rowIcon(row) : ''));
      var nm = el('div', 'hw-sub', row.name);
      nm.style.flex = '0 0 64px';
      line.appendChild(nm);
      var pick = el('button', 'hw-pick');
      pick.type = 'button';
      var ls = it.b ? HW.findLesson(it.b, it.x) : null;
      if (ls) {
        pick.classList.add('set');
        pick.innerHTML = '<span style="font-weight:800">' + ls.title + '</span><br><span style="font-size:11.5px;color:#6B7F76">' + ls.bookName + ' · ' + ls.levelName + '</span>';
      } else {
        pick.innerHTML = '<span style="color:#9B8B72;font-weight:700">اختار درس ' + row.name + '</span>';
      }
      pick.onclick = function () { picker(row, it, function () { rebuild(); }); };
      line.appendChild(pick);
      wrap.appendChild(line);
      var note = document.createElement('input');
      note.className = 'hw-search';
      note.style.marginTop = '6px';
      note.style.marginBottom = '0';
      note.setAttribute('placeholder', 'ملاحظة (اختياري) — زي: صفحة ١٢ في الكراسة');
      note.value = it.n || '';
      note.oninput = function () { it.n = note.value; saveDraft(draft); refreshWarn(); };
      wrap.appendChild(note);
      return wrap;
    }

    function rebuild() {
      rowsHost.innerHTML = '';
      draft.i.forEach(function (it, i) { rowsHost.appendChild(rowNode(it, i)); });
      refreshWarn();
      saveDraft(draft);
    }
    rebuild();

    var go = el('button', 'hw-primary', 'اعمل لينك الواجب');
    go.type = 'button';
    go.onclick = function () {
      /* لو القاعة اتغيّر اسمها أو اتشالت، اللينك ما يحملش اسم مش موجود */
      if (st.classes.indexOf(draft.c) < 0) { draft.c = st.classes[0] || 'أ'; saveDraft(draft); }
      var items = draft.i.filter(function (it) { return it.b || it.n; }).map(function (it) { return { s: it.s, b: it.b, x: it.b ? it.x : null, n: it.n || '' }; });
      if (!items.filter(function (it) { return it.b; }).length) { refreshWarn(); if (App.toast) App.toast('اختار درس واحد على الأقل'); return; }
      outSheet({ v: 1, c: draft.c, d: draft.d, i: items });
    };
    s.appendChild(go);
    s.appendChild(warn);
    var _pin2 = window.HWpin || function () {};
    requestAnimationFrame(function () { _pin2(go); });
    setTimeout(function () { _pin2(go); }, 260);

    /* ---------- شيت اختيار الدرس: مفلتر بالمادة، وفيه بحث ---------- */
    function picker(row, it, done) {
      var lib = HW.library(row.id);
      var sheet = el('div', 'hw-sheet');
      var panel = el('div', 'hw-panel');
      panel.appendChild(el('div', 'hw-grab'));
      panel.appendChild(el('div', 'hw-ptitle', 'اختار درس ' + row.name));
      var search = document.createElement('input');
      search.className = 'hw-search';
      search.setAttribute('placeholder', 'اكتب اسم الدرس أو الحرف…');
      panel.appendChild(search);
      var list = el('div', 'hw-list');
      panel.appendChild(list);
      function paint() {
        var q = (search.value || '').trim();
        list.innerHTML = '';
        var hits = lib.filter(function (L) { return !q || L.title.indexOf(q) >= 0 || L.bookName.indexOf(q) >= 0; });
        hits.slice(0, 40).forEach(function (L) {
          var b = el('button', 'hw-item' + (it.b === L.book && it.x === L.idx ? ' sel' : ''));
          b.type = 'button';
          b.appendChild(el('div', 'hw-ic', (window.SVGI ? SVGI('book', 18) : '')));
          var tx = el('div', 'hw-tx');
          tx.appendChild(el('div', 'a', L.title));
          tx.appendChild(el('div', 'b', L.bookName));
          b.appendChild(tx);
          b.appendChild(el('div', 'hw-lv', L.levelName));
          b.onclick = function () {
            it.b = L.book; it.x = L.idx;
            sheet.remove();
            done();
          };
          list.appendChild(b);
        });
        if (!hits.length) list.appendChild(el('div', 'hw-empty', 'مفيش درس بالاسم ده في ' + row.name));
      }
      paint();
      search.oninput = paint;
      sheet.onclick = function (e) { if (e.target === sheet) sheet.remove(); };
      sheet.appendChild(panel);
      document.body.appendChild(sheet);
      setTimeout(function () { try { search.focus(); } catch (e) {} }, 120);
    }

    /* ---------- تعديل أسماء الفصول ---------- */
    function classesSheet() {
      var sheet = el('div', 'hw-sheet');
      var panel = el('div', 'hw-panel');
      panel.appendChild(el('div', 'hw-grab'));
      panel.appendChild(el('div', 'hw-ptitle', 'أسماء الفصول'));
      var inp = document.createElement('input');
      inp.className = 'hw-search';
      inp.value = HW.settings().classes.join(' ، ');
      panel.appendChild(inp);
      panel.appendChild(el('div', 'hw-note', 'اكتب أسماء الفصول بينهم فاصلة.'));
      var ok = el('button', 'hw-btn', 'حفظ');
      ok.onclick = function () {
        var names = inp.value.split(/[,،]/).map(function (x) { return x.trim(); }).filter(Boolean);
        if (!names.length) return;
        var s2 = HW.settings(); s2.classes = names; HW.saveSettings(s2);
        try { var d = loadDraft(); if (d && names.indexOf(d.c) < 0) { d.c = names[0]; saveDraft(d); } } catch (e) {}
        sheet.remove();
        App.render();
      };
      panel.appendChild(ok);
      var cancel = el('button', 'hw-btn alt', 'إلغاء');
      cancel.onclick = function () { sheet.remove(); };
      panel.appendChild(cancel);
      sheet.appendChild(panel);
      document.body.appendChild(sheet);
    }

    /* ---------- لوحة اللينك ونص الواتساب ---------- */
    function outSheet(hw) {
      var link = HW.linkFor(hw);
      var text = HW.waText(hw);
      HW.cacheLast(hw);
      var out = el('div', 'hw-out');
      var card = el('div', 'hw-card');
      card.appendChild(el('h3', null, 'الواجب جاهز'));
      card.appendChild(el('div', 'hw-note', 'القاعة ' + hw.c + ' · ' + HW.arDate(hw.d)));
      var url = el('div', 'hw-url');
      url.textContent = link;
      card.appendChild(url);
      function cp(v, msg) {
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(v); }
          else { var t = document.createElement('textarea'); t.value = v; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
          if (App.toast) App.toast(msg);
        } catch (e) { if (App.toast) App.toast('مش قادر أنسخ، اختار اللينك بإيدك'); }
      }
      var b1 = el('button', 'hw-btn', 'انسخ لينك الواجب');
      b1.onclick = function () { cp(link, 'اللينك اتنسخ ✅'); };
      card.appendChild(b1);
      var b2 = el('button', 'hw-btn alt', 'انسخ نص واتساب');
      b2.onclick = function () { cp(text, 'نص الواتساب اتنسخ ✅'); };
      card.appendChild(b2);
      var b3 = el('button', 'hw-btn alt', 'اعرض شاشة الأهل');
      b3.onclick = function () { out.remove(); App.go('#/hw/' + HW.encode(hw)); };
      card.appendChild(b3);
      var b4 = el('button', 'hw-btn alt', 'قفل');
      b4.onclick = function () { out.remove(); };
      card.appendChild(b4);
      out.appendChild(card);
      out.onclick = function (e) { if (e.target === out) out.remove(); };
      document.body.appendChild(out);
    }

    return s;
  };

  /* مودال «الواجب جاهز» ما يفضلش فوق الشاشة: أي تنقّل بيقفله */
  window.addEventListener('hashchange', function () {
    try { Array.prototype.forEach.call(document.querySelectorAll('.hw-out'), function (x) { x.remove(); }); } catch (e) {}
  });
})();
