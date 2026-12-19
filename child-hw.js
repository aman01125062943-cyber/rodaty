/* واجب النهاردة من السيرفر — مدخل الطفل بكوده (أساسي) أو كود الحضانة + المستوى (بديل).
   الكود بيتحفظ على الجهاز مرة واحدة، والواجب بيتخزن أوفلاين عشان يبان من غير نت. */
(function () {
  if (!window.App || !App.Screens) return;
  var el = App.el;
  var BASE = window.HW_API_BASE || 'https://hamza.187-127-85-232.sslip.io';
  var CFG = 'rodaty.srv.cfg', TOK = 'rodaty.srv.tok', CACHE = 'rodaty.srv.hw', VAC = 'rodaty.srv.vac';
  /* R12: كل كاش الطفل مفتاحه كود الطفل — مفيش بيانات طفل تتنقل لطفل تاني على نفس الجهاز */
  function codeNow() { var c = cfg(); return (c && c.kid) ? String(c.kid).toUpperCase() : ''; }
  function key(base) { var k = codeNow(); return k ? (base + '.' + k) : base; }
  function clearChild() {
    try {
      var kill = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i) || '';
        if (/^rodaty\.srv\.(hw|hwday|res|vac|tok)(\.|$)/.test(k) || /^rodaty_steps_/.test(k) || /^rodaty\.review(\.|$)/.test(k)) kill.push(k);
      }
      kill.forEach(function (k) { localStorage.removeItem(k); });
    } catch (e) {}
  }
  function ar(n) { return window.App.arNum ? App.arNum(n) : String(n); }
  function cfg() { try { return JSON.parse(localStorage.getItem(CFG) || 'null'); } catch (e) { return null; } }
  function saveCfg(c) {
    try {
      var before = codeNow();
      var after = (c && c.kid) ? String(c.kid).toUpperCase() : '';
      /* عزل بالمفتاح مش مسح: بيانات كل طفل بتفضل في مفاتيحها،
         والتبديل مايمسحش بيانات الطفل التاني (R12b). المسح بس عند «خروج ومسح البيانات». */
      localStorage.setItem(CFG, JSON.stringify(c));
    } catch (e) {}
  }
  function token() { try { return (JSON.parse(localStorage.getItem(key(TOK)) || '{}') || {}).t || ''; } catch (e) { return ''; } }
  function saveToken(t) { try { localStorage.setItem(key(TOK), JSON.stringify({ t: t })); } catch (e) {} }
  function cache(list) { try { localStorage.setItem(key(CACHE), JSON.stringify({ at: Date.now(), list: list })); } catch (e) {} }
  function saveVac(v) { try { localStorage.setItem(key(VAC), JSON.stringify(v || {})); } catch (e) {} }
  function vac() { try { return JSON.parse(localStorage.getItem(key(VAC)) || '{}') || {}; } catch (e) { return {}; } }
  var HWC = 'rodaty.srv.hwday';
  function saveHw(h) { try { localStorage.setItem(key(HWC), JSON.stringify(h || null)); } catch (e) {} }
  function hw() { try { return JSON.parse(localStorage.getItem(key(HWC)) || 'null'); } catch (e) { return null; } }
  function cached() { try { return (JSON.parse(localStorage.getItem(key(CACHE)) || 'null') || {}).list || []; } catch (e) { return []; } }

  /* المدخل: ?kid=CH-XXXX أو ?nursery=CODE&level=kg1 — بيتحفظ أول مرة وبعدها مش مطلوب */
  (function readUrl() {
    try {
      var q = new URLSearchParams(location.search);
      var kid = q.get('kid'), nursery = q.get('nursery'), level = q.get('level');
      if (kid || (nursery && level)) {
        var c = cfg() || {};
        if (kid) { c.kid = String(kid).trim().toUpperCase(); delete c.nursery; delete c.level; }
        if (nursery) c.nursery = String(nursery).trim().toUpperCase();
        if (level) c.level = String(level).trim();
        saveCfg(c);
        history.replaceState(null, '', location.pathname + location.hash);
      }
    } catch (e) {}
  })();

  function api(path, opts) {
    opts = opts || {};
    var h = { 'content-type': 'application/json' };
    if (opts.tok) h.authorization = 'Bearer ' + opts.tok;
    return fetch(BASE + path, { method: opts.method || 'GET', headers: h, body: opts.body ? JSON.stringify(opts.body) : undefined })
      .then(function (r) { return r.json().then(function (j) { return { status: r.status, json: j }; }); });
  }

  /* كود الطفل الغلط = خطأ دائم: مفيش إعادة محاولة ولا طلب تاني
     (على window عشان أي نسخة تانية من الملف تشوف نفس العلم) */
  function badCode() {
    try { if (window.__kidBadCode) return true; } catch (e) {}
    var st = stale();
    return !!(st && st.reason === 'bad_code');
  }
  /* طلب واحد بس في الهوا: أي نداء تاني (التحميل الأول + الريفريش الخلفي) بياخد نفس الوعد */
  var inflight = null;
  function refresh(force) {
    if (!force && badCode()) return Promise.reject(new Error('bad_code'));  /* كود غلط: مفيش طلب تاني */
    if (inflight) return inflight;
    inflight = doRefresh().then(function (v) { inflight = null; return v; }, function (e) { inflight = null; throw e; });
    return inflight;
  }

  /* بيجيب واجب النهاردة من السيرفر وبيخزنه */
  function doRefresh() {
    var c = cfg();
    if (!c) return Promise.resolve(null);
    if (c.kid) {
      return api('/api/parent/login', { method: 'POST', body: { code: c.kid } }).then(function (r) {
        if (r.status === 401 || r.status === 404 || (r.status !== 200 && !r.json.token)) {
          /* R15: الكود نفسه مش موجود — ده مش «مفيش واجب»، ده تحذير أحمر */
          markStale('bad_code');
          try { window.__kidBadCode = true; } catch (e) {}
          throw new Error('bad_code');
        }
        if (r.status !== 200 || !r.json.token) throw new Error('login_' + r.status);
        saveToken(r.json.token);
        return api('/api/kid/home', { tok: r.json.token });
      }).then(function (r) {
        if (r.status !== 200) throw new Error('home_' + r.status);
        saveVac(r.json.vacation || {});
        saveHw(r.json.homework || null);
        clearStale();
        try { window.__kidBadCode = false; } catch (e) {}
        try { localStorage.setItem(key('rodaty.srv.fetched'), String(Date.now())); } catch (e) {}
        try { document.dispatchEvent(new CustomEvent('kidhw', { detail: { at: Date.now() } })); } catch (e) {}
        /* الرئيسية مفتوحة؟ نرسمها تاني عشان كارت واجب النهاردة يظهر على طول */
        try { if (window.App && App.render && (location.hash === '#/home' || location.hash === '')) App.render(); } catch (e) {}
        var all = (r.json.assignments || []).concat(r.json.higher || []);
        cache(all);
        return r.json;
      });
    }
    return api('/api/content?code=' + encodeURIComponent(c.nursery) + '&level=' + encodeURIComponent(c.level))
      .then(function (r) {
        if (r.status !== 200) throw new Error('content_' + r.status);
        saveVac(r.json.vacation || {});
        var list = (r.json.assignments || []).map(function (a) {
          return { id: a.id, due_date: a.due_date, title: a.title, book: a.book, idx: a.idx, activity: a.activity, done: false };
        });
        cache(list);
        return { child: null, assignments: list };
      });
  }

  /* أي فشل في التحديث بيوسم الحالة عشان الرئيسية تقول الحقيقة (R13) */
  function refreshSafe(force) {
    return refresh(force).catch(function (e) {
      if (String(e && e.message) !== 'bad_code') markStale('net');
      try { document.dispatchEvent(new CustomEvent('kidhfault', { detail: { reason: String(e && e.message || 'net') } })); } catch (x) {}
      throw e;
    });
  }

  function markDone(id, score, total) {
    return api('/api/assignments/' + encodeURIComponent(id) + '/done',
      { method: 'POST', body: { score: score == null ? null : score, total: total == null ? null : total }, tok: token() })
      .then(function (r) {
        if (r.status !== 200) throw new Error('done_' + r.status);
        var list = cached().map(function (a) { return a.id === id ? Object.assign({}, a, { done: true, score: score, total: total }) : a; });
        cache(list);
        if (window.Haptic) Haptic.ok();
        return true;
      });
  }

  /* نتيجة النشاط بترجع للواجب: بندوّر على الواجب بنفس الكتاب والترتيب، وإلا أول واجب لسه ما خلصش */
  function reportScore(score, total, ref) {
    var list = cached();
    var target = null;
    if (ref && ref.book != null) {
      target = list.filter(function (a) { return String(a.book) === String(ref.book) && String(a.idx) === String(ref.idx); })[0] || null;
    }
    if (!target) target = list.filter(function (a) { return !a.done; })[0] || null;
    if (!target) return Promise.resolve(false);
    return markDone(target.id, score, total).then(function () { return target.id; }).catch(function () { return false; });
  }

  /* نتايج الطفل — بتوكن كود الطفل، وبترجع نتايجه هو بس */
  function results() {
    if (!token()) return Promise.resolve([]);
    return api('/api/results', { tok: token() }).then(function (r) {
      var list = (r.json && r.json.results) || [];
      try { localStorage.setItem('rodaty.srv.res', JSON.stringify(list.slice(-5))); } catch (e) {}
      return list;
    }).catch(function () { return cachedResults(); });
  }
  function cachedResults() { try { return JSON.parse(localStorage.getItem(key('rodaty.srv.res')) || '[]'); } catch (e) { return []; } }

  function fetched() { try { return !!localStorage.getItem(key('rodaty.srv.fetched')); } catch (e) { return false; } }
  /* R13/R15: آخر محاولة تحديث فشلت ليه؟ (bad_code = الكود مش موجود · net = الشبكة/السيرفر) */
  var STALE = 'rodaty.srv.stale';
  function markStale(reason) { try { localStorage.setItem(key(STALE), JSON.stringify({ reason: reason, at: Date.now() })); } catch (e) {} }
  function clearStale() { try { localStorage.removeItem(key(STALE)); } catch (e) {} }
  function stale() { try { return JSON.parse(localStorage.getItem(key(STALE)) || 'null'); } catch (e) { return null; } }
  function retry() { try { window.__kidBadCode = false; } catch (e) {} clearStale(); return refreshSafe(true); }
  window.KidHW = { cfg: cfg, save: saveCfg, refresh: refreshSafe, retry: retry, stale: stale, markStale: markStale, clearStale: clearStale, cached: cached, hw: hw, key: key, clearChild: clearChild, code: codeNow, fetched: fetched, markDone: markDone, vac: vac,
    reportScore: reportScore, results: results, cachedResults: cachedResults, base: BASE };

  /* ---------- شريط «مفيش نت» في شاشة الطفل ----------
     بيظهر لما الطلب يفشل، وبيختفي أول ما الشبكة ترجع، ومن غير ما يمسح الواجب الظاهر. */
  function offlineBar(show) {
    var id = 'rodaty-offline-bar';
    var el0 = document.getElementById(id);
    if (!show) { if (el0 && el0.parentNode) el0.parentNode.removeChild(el0); return; }
    if (el0) return;
    var d = el('div', 'offline-bar');
    d.id = id;
    d.textContent = 'مفيش نت — بتشوف آخر حاجة محفوظة';
    d.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:90;background:#FFF7E6;color:#8A5A00;' +
      'border-bottom:2px solid #E8C15A;font-family:inherit;font-size:14px;font-weight:800;text-align:center;padding:8px 12px';
    document.body.appendChild(d);
  }
  window.addEventListener('online', function () {
    offlineBar(false);
    try { refreshSafe().catch(function () {}); } catch (e) {}
  });
  window.addEventListener('offline', function () { offlineBar(true); });
  document.addEventListener('kidhfault', function (ev) {
    var r = ev && ev.detail && ev.detail.reason;
    if (r && String(r).indexOf('bad_code') >= 0) return;   /* كود غلط ≠ نت */
    offlineBar(true);
  });
  document.addEventListener('kidhw', function () { offlineBar(false); });

  /* ---------- كارت «واجب النهاردة» فوق الرئيسية ---------- */
  var open = false;
  var origHome = App.Screens.home;
  App.Screens.home = function () {
    var s = origHome.apply(App.Screens, arguments);
    try {
      var list = cached().filter(function (a) { return !a.done; });
      if (!cfg() || !list.length) return s;
      var first = list[0];
      var card = el('button', 'kidhw-card');
      card.type = 'button';
      card.style.cssText = 'display:flex;align-items:center;gap:10px;width:100%;text-align:right;font-family:inherit;background:#FFFDF8;border:1.5px solid #14B8A6;border-radius:16px;padding:10px 12px;margin:0 0 10px';
      card.appendChild(el('div', 'kidhw-ic', window.SVGI ? SVGI('clip', 20) : ''));
      var tx = el('div', 'kidhw-tx');
      var v = vac();
      tx.appendChild(el('div', 'kidhw-sub', 'واجب النهاردة' + (v && v.on ? ' · إجازة' : '')));
      tx.appendChild(el('div', 'kidhw-ttl', first.title || 'افتح الواجب'));
      if (list.length > 1) tx.appendChild(el('div', 'kidhw-note', ar(list.length) + ' واجبات'));
      card.appendChild(tx);
      card.appendChild(el('div', 'kidhw-go', 'افتح ←'));
      card.onclick = function () { open = true; App.go('#/home'); render(); };
      /* لما اللوحة مفتوحة، الكارت بيختفي — عنصر واحد بس بيتكلم */
      if (open) s.insertBefore(panel(list), s.firstChild);
      else s.insertBefore(card, s.firstChild);
    } catch (e) {}
    return s;
  };

  /* لوحة الواجبات: بتفتح فوق الرئيسية من غير راوتر جديد */
  function panel(list) {
    var box = el('div', 'kidhw-panel');
    box.style.cssText = 'background:#FFFDF8;border:1.5px solid #E4D8C3;border-radius:16px;padding:10px 12px;margin:0 0 10px';
    var head = el('div', 'kidhw-h');
    head.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-bottom:6px';
    head.appendChild(el('b', null, 'واجب النهاردة'));
    var close = el('button', 'kidhw-x', '×');
    close.type = 'button';
    close.style.cssText = 'border:0;background:none;font-size:20px;line-height:1;color:#8A7F6B;font-family:inherit';
    close.onclick = function () { open = false; render(); };
    head.appendChild(close);
    box.appendChild(head);
    list.forEach(function (a) {
      var row = el('div', 'kidhw-row');
      row.style.cssText = 'display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px dashed #EFE6D6';
      var t = el('div', null, (a.title || 'درس') + (a.higher ? ' · مستوى أعلى' : ''));
      t.style.cssText = 'flex:1;font-size:14px;font-weight:700;color:#3B3226';
      row.appendChild(t);
      var go = el('button', 'kidhw-open', 'افتح');
      go.type = 'button';
      go.style.cssText = 'font-family:inherit;font-size:13px;font-weight:700;background:#14B8A6;color:#fff;border:0;border-radius:12px;padding:6px 12px';
      go.onclick = function () { if (a.book) App.go('#/dars/' + a.book + '/' + a.idx); };
      row.appendChild(go);
      var done = el('button', 'kidhw-done', 'خلّصت');
      done.type = 'button';
      done.style.cssText = 'font-family:inherit;font-size:13px;font-weight:700;background:#FFFDF8;color:#0F766E;border:1.5px solid #14B8A6;border-radius:12px;padding:6px 10px';
      done.onclick = function () {
        markDone(a.id).then(function () { App.toast ? App.toast('تمام، وصل للمعلمة') : null; open = false; render(); })
          .catch(function () {
            if (window.ApiError) ApiError.show('مش قادر أسجّل إنك خلّصت — جرّب تاني', function () { done.onclick(); });
            else if (App.toast) App.toast('مش قادر أوصل للسيرفر');
          });
      };
      row.appendChild(done);
      box.appendChild(row);
    });
    return box;
  }

  function render() { try { App.go(location.hash || '#/home'); } catch (e) {} }

  /* أول تحميل: نجيب الواجب في الخلفية */
  function refreshWithWarning(isRetry) {
    return refreshSafe(!!isRetry).catch(function (e) {
      var bad = (String(e && e.message) === 'bad_code') || badCode();
      var text = bad ? 'كود الطفل مش موجود — اتأكد من الكود اللي وصلك، أو كلّم المعلمة.'
                     : 'مش قادر أجيب واجب النهاردة — اتأكد من النت وجرّب تاني';
      var again = function () { refreshWithWarning(true).then(function () { render(); }).catch(function () {}); };
      if (window.Warn && Warn.show) Warn.show({ text: text, retry: again });
      else if (window.ApiError) ApiError.show(text, again);
      throw new Error('refresh_failed');
    });
  }
  try { refreshWithWarning().catch(function () {}); } catch (e) {}
  if (document.readyState === 'complete' || document.readyState === 'interactive') setTimeout(function () {
    if (badCode()) return;   /* كود غلط: الطلب التاني على نفس الخطأ مالهوش لازمة */
    try { refreshSafe().catch(function () {}); } catch (e) {}
  }, 800);
})();
