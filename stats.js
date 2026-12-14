/* عالم حمزة — شاشة إحصائيات المالك (جوه التطبيق).
   المدخل مخفي: ٥ ضغطات سريعة على ⚙️ فوق (أو #/stats في العنوان).
   البيانات من نفس مصدر تسجيل الزوار (supabase — جدول app_events عبر view للقراءة).
   مجهولة بالكامل: مفيش أسماء ولا إيميلات ولا معرّفات أجهزة — صفوف جلسات بس. */
(function () {
  if (!window.App || !App.Screens) return;
  var el = App.el;
  /* الإعدادات بتتقري وقت الطلب مش وقت التحميل: analytics.js بيتحمّل defer بعدنا */
  function cfg() { return window.APP_ANALYTICS || {}; }
  function base() { return String(cfg().url || '').replace(/\/+$/, ''); }
  function key() { return cfg().key || ''; }
  function app() { return cfg().app || 'kids'; }
  var VIEWS = ['app_events_read', 'app_events'];   /* الأول للقراءة، والتاني احتياطي */
  var LIVE_MS = 5 * 60 * 1000;                     /* جلسة «داخل الآن» لو آخر حدث خلال ٥ دقايق */
  var REFRESH_MS = 60 * 1000;

  function ar(n) { return (window.App && App.arNum) ? App.arNum(n) : String(n); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function hhmm(d) { return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function dur(ms) {
    if (!(ms > 0)) return '—';
    var m = Math.round(ms / 60000);
    if (m < 1) return 'أقل من دقيقة';
    if (m < 60) return ar(m) + ' دقيقة';
    var h = Math.floor(m / 60), r = m % 60;
    return ar(h) + ' س' + (r ? ' ' + ar(r) + ' د' : '');
  }
  /* أسماء الشاشات بالعربي — اللي مش معروف بيتكتب زي ما هو */
  var SCREEN_AR = {
    'home': 'الرئيسية', 'games': 'الألعاب', 'videos': 'الفيديوهات', 'cert': 'شهادتي',
    'parents': 'أهلي', 'privacy': 'الخصوصية', 'terms': 'الشروط', 'board': 'لوحة',
    'roster': 'قايمة الأطفال', 'admin': 'استخدام الأطفال', 'stats': 'الإحصائيات',
    'ar': 'الحروف', 'num': 'الأرقام', 'en': 'إنجليزي', 'level': 'المستوى',
    'subject': 'المادة', 'book': 'الكتاب', 'sura': 'السورة', 'quiz': 'كويز', 'duel': 'مبارزة'
  };
  function screenLabel(s) {
    if (!s) return '';
    var parts = String(s).split('/');
    var head = parts[0];
    var base = SCREEN_AR[head] || head;
    if (parts.length > 1) return base + ' › ' + parts.slice(1).join(' / ');
    return base;
  }
  function devLabel(d) {
    return d === 'mobile' ? '📱 موبايل' : (d === 'tablet' ? '📲 تابلت' : '💻 كمبيوتر');
  }

  /* ---------- جلب البيانات ---------- */
  function midnight() {
    var d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }
  function query(view) {
    var q = '/rest/v1/' + view +
      '?select=at,sid,kind,screen,dwell_ms,device,os,browser,qa' +
      '&app=eq.' + encodeURIComponent(app()) +
      '&at=gte.' + encodeURIComponent(midnight().toISOString()) +
      '&order=at.desc&limit=4000';
    return fetch(base() + q, {
      headers: { 'apikey': key(), 'Authorization': 'Bearer ' + key() },
      cache: 'no-store',
      credentials: 'omit'
    }).then(function (r) {
      if (!r.ok) { var e = new Error('http ' + r.status); e.status = r.status; throw e; }
      return r.json();
    });
  }
  function fetchRows() {
    if (!base() || !key()) return Promise.reject(new Error('no-config'));
    return query(VIEWS[0]).catch(function (e) {
      if (e && (e.status === 404 || e.status === 400 || e.status === 401 || e.status === 403)) return query(VIEWS[1]);
      throw e;
    });
  }

  /* ---------- تجميع ---------- */
  function build(rows) {
    var bySid = {}, order = [];
    (rows || []).forEach(function (r) {
      if (!r || !r.sid) return;
      var s = bySid[r.sid];
      if (!s) {
        s = bySid[r.sid] = {
          sid: r.sid, start: r.at, last: r.at, screens: {}, nScreens: 0,
          dwell: 0, lastScreen: null, device: r.device, os: r.os, qa: false, live: false
        };
        order.push(s);
      }
      var t = Date.parse(r.at) || 0;
      if (t && (!s.start || t < Date.parse(s.start))) s.start = r.at;
      if (t && (!s.last || t > Date.parse(s.last))) s.last = r.at;
      if (r.qa) s.qa = true;
      if (!s.device && r.device) s.device = r.device;
      if (r.kind === 'screen' && r.screen) {
        if (!s.screens[r.screen]) { s.screens[r.screen] = 1; s.nScreens++; }
        s.lastScreen = r.screen;
      }
      if (r.kind === 'screen_end' && typeof r.dwell_ms === 'number') s.dwell += r.dwell_ms;
    });
    var now = Date.now();
    order.forEach(function (s) {
      s.live = !s.qa && (now - (Date.parse(s.last) || 0)) < LIVE_MS;
      if (!s.dwell) s.dwell = Math.max(0, (Date.parse(s.last) || 0) - (Date.parse(s.start) || 0));
    });
    order.sort(function (a, b) { return (Date.parse(b.start) || 0) - (Date.parse(a.start) || 0); });
    var real = order.filter(function (s) { return !s.qa; });
    return {
      all: order,
      real: real,
      today: real.length,
      live: real.filter(function (s) { return s.live; }).length
    };
  }

  /* ---------- الشكل ---------- */
  function style() {
    if (document.getElementById('stats-css')) return;
    var st = document.createElement('style');
    st.id = 'stats-css';
    st.textContent = [
      '.stats-wrap{padding:0 0 90px}',
      '.stats-note{font-size:13px;line-height:1.6;color:#6b5b4a;background:#fff7e8;border:1px solid #f0dcb4;border-radius:14px;padding:10px 12px;margin:10px 0 14px}',
      '.stats-two{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px}',
      '.stats-big{background:#fff;border:1px solid #ecdcc4;border-radius:18px;padding:14px 12px;text-align:center;box-shadow:0 2px 8px rgba(140,110,70,.07)}',
      '.stats-big .sb-k{font-size:13px;color:#7a6a58;margin-bottom:6px}',
      '.stats-big .sb-v{font-size:34px;font-weight:800;line-height:1.1;color:#2f6b4f}',
      '.stats-big.zero .sb-v{font-size:17px;font-weight:700;color:#8a7a68}',
      '.stats-big.live .sb-v{color:#c2452d}',
      '.stats-h{font-size:15px;font-weight:800;margin:16px 0 8px;color:#4a3b2c}',
      '.stats-row{background:#fff;border:1px solid #ecdcc4;border-radius:14px;padding:10px 12px;margin-bottom:8px}',
      '.stats-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:13px;color:#6b5b4a}',
      '.stats-time{font-weight:800;color:#3a2f24;font-size:14px}',
      '.stats-live{margin-inline-start:auto;background:#e6f6ec;color:#1f7a4d;border-radius:999px;padding:2px 9px;font-size:12px;font-weight:700}',
      '.stats-badge{border-radius:999px;padding:2px 9px;font-size:12px;font-weight:700}',
      '.stats-badge.real{background:#eef4ff;color:#2b5aa8}',
      '.stats-badge.qa{background:#f1eeee;color:#8a7a68}',
      '.stats-meta{display:flex;gap:12px;flex-wrap:wrap;font-size:13px;color:#5f5142;margin-top:6px}',
      '.stats-screen{font-size:13px;color:#3a2f24;margin-top:6px;background:#faf6ee;border-radius:10px;padding:6px 9px;word-break:break-word}',
      '.stats-foot{font-size:12px;color:#8a7a68;text-align:center;margin-top:14px}'
    ].join('');
    document.head.appendChild(st);
  }

  function bigCard(k, v, cls) {
    var c = el('div', 'stats-big' + (cls ? ' ' + cls : ''));
    c.appendChild(el('div', 'sb-k', k));
    c.appendChild(el('div', 'sb-v', v));
    return c;
  }

  function sessionRow(s) {
    var r = el('div', 'stats-row');
    var top = el('div', 'stats-top');
    top.appendChild(el('span', 'stats-time', hhmm(new Date(s.start))));
    top.appendChild(el('span', null, devLabel(s.device)));
    top.appendChild(el('span', 'stats-badge ' + (s.qa ? 'qa' : 'real'), s.qa ? 'اختبار' : 'حقيقي'));
    if (s.live) top.appendChild(el('span', 'stats-live', '● داخل الآن'));
    r.appendChild(top);
    var meta = el('div', 'stats-meta');
    meta.appendChild(el('span', null, '🖼 ' + ar(s.nScreens) + ' شاشة'));
    meta.appendChild(el('span', null, '⏱ ' + dur(s.dwell)));
    r.appendChild(meta);
    if (s.lastScreen) r.appendChild(el('div', 'stats-screen', 'آخر شاشة: ' + screenLabel(s.lastScreen)));
    return r;
  }

  function paint(body, state) {
    body.innerHTML = '';
    if (state.error) {
      var n = el('div', 'stats-note');
      n.textContent = state.error === 'no-config'
        ? 'الإحصائيات محتاجة إعداد الاتصال بقاعدة البيانات.'
        : 'مش قادر أقرا الإحصائيات دلوقتي. جرّب تحديث الصفحة بعد شوية.';
      body.appendChild(n);
      if (state.detail) body.appendChild(el('div', 'stats-foot', state.detail));
      return;
    }
    var d = state.data;
    var two = el('div', 'stats-two');
    two.appendChild(d.today ? bigCard('دخلوا النهاردة', ar(d.today)) : bigCard('دخلوا النهاردة', 'لسه محدش دخل', 'zero'));
    two.appendChild(bigCard('داخلين دلوقتي', ar(d.live), d.live ? 'live' : ''));
    body.appendChild(two);

    body.appendChild(el('div', 'stats-h', 'الجلسات النهاردة'));
    if (!d.all.length) {
      body.appendChild(el('div', 'stats-note', 'لسه مفيش جلسات متسجلة النهاردة.'));
    } else {
      d.all.forEach(function (s) { body.appendChild(sessionRow(s)); });
    }
    body.appendChild(el('div', 'stats-foot', 'بيتحدّث لوحده كل دقيقة · آخر تحديث ' + hhmm(new Date())));
  }

  /* ---------- الشاشة ---------- */
  var timer = null;
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }

  App.Screens.stats = function () {
    style();
    stopTimer();
    var s = el('section', 'screen stats-wrap');
    s.appendChild(el('h1', 'page-title', '📊 إحصائيات التطبيق'));
    s.appendChild(el('div', 'stats-note', 'من نفس تسجيل الزوار اللي شغال في التطبيق. بيانات مجهولة: مفيش أسماء ولا إيميلات ولا حسابات.'));
    var body = el('div', 'stats-body');
    body.appendChild(el('div', 'stats-note', 'بجيب الأرقام…'));
    s.appendChild(body);

    var alive = true;
    function load() {
      if (!alive) return;
      fetchRows().then(function (rows) {
        if (!alive) return;
        paint(body, { data: build(rows) });
      }).catch(function (e) {
        if (!alive) return;
        paint(body, { error: (e && e.message) === 'no-config' ? 'no-config' : 'read', detail: e && e.message });
      });
    }
    load();
    timer = setInterval(load, REFRESH_MS);

    var back = el('button', 'btn ghost wide', 'رجوع');
    back.type = 'button';
    back.onclick = function () { stopTimer(); App.go('#/parents'); };
    s.appendChild(back);

    var obs = new MutationObserver(function () {
      if (!document.body.contains(s)) { alive = false; stopTimer(); obs.disconnect(); }
    });
    obs.observe(document.getElementById('app') || document.body, { childList: true });
    return s;
  };

  /* ---------- المدخل المخفي: ٥ ضغطات سريعة على ⚙️ ---------- */
  function wireHiddenEntry() {
    var btn = document.getElementById('btn-parents');
    if (!btn || btn.__statsWired) return;
    btn.__statsWired = true;
    var taps = [], WINDOW_MS = 2500, NEED = 5;
    btn.addEventListener('click', function (ev) {
      var now = Date.now();
      taps = taps.filter(function (t) { return now - t < WINDOW_MS; });
      taps.push(now);
      if (taps.length >= NEED) {
        taps = [];
        ev.preventDefault();
        ev.stopPropagation();
        try { if (window.Sound && Sound.sfx && Sound.sfx.tap) Sound.sfx.tap(); } catch (e) {}
        App.go('#/stats');
      }
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wireHiddenEntry);
  else wireHiddenEntry();

  window.Stats = { build: build };
})();
