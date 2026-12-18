/* عالم حمزة — شاشة إحصائيات المالك (جوه التطبيق).
   المدخل مخفي: ٥ ضغطات سريعة على ⚙️ فوق (أو #/stats في العنوان).
   المصدر: نفس تسجيل الزوار اللي شغال (supabase) — القراءة من rpc/analytics_sessions.
   كل جلسة فيها: الوقت، الجهاز، عدد الشاشات، مدة النشاط، آخر شاشة، وحقيقي/اختبار.
   مجهولة بالكامل: مفيش أسماء ولا إيميلات ولا حسابات. */
(function () {
  if (!window.App || !App.Screens) return;
  var el = App.el;
  var REFRESH_MS = 60 * 1000;
  var LIVE_S = 90;          /* «داخل الآن» = آخر حدث قبل ٩٠ ثانية من وقت السيرفر */

  /* الإعدادات بتتقري وقت الطلب مش وقت التحميل: analytics.js بيتحمّل defer بعدنا */
  function cfg() { return window.APP_ANALYTICS || {}; }
  function base() { return String(cfg().url || '').replace(/\/+$/, ''); }
  function key() { return cfg().key || ''; }
  function appId() { return cfg().app || 'kids'; }

  function ar(n) { return (window.App && App.arNum) ? App.arNum(n) : String(n); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  /* صيغة الجمع الصح: ٠ طالب · ١ طالب · ٢ طالبين · ٣–١٠ طلاب · ١١+ طالب */
  function studentsCount(n) {
    n = Math.round(n || 0);
    if (n === 2) return 'طالبين';
    if (n >= 3 && n <= 10) return ar(n) + ' طلاب';
    return ar(n) + ' طالب';
  }
  function hhmm(d) { return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function mins(sec) {
    sec = Math.round(sec || 0);
    if (sec < 60) return 'أقل من دقيقة';
    var m = Math.round(sec / 60);
    if (m < 60) return ar(m) + ' دقيقة';
    var h = Math.floor(m / 60), r = m % 60;
    return ar(h) + ' س' + (r ? ' ' + ar(r) + ' د' : '');
  }
  function devLabel(d) {
    return d === 'mobile' ? '📱 موبايل' : (d === 'tablet' ? '📲 تابلت' : (d === 'desktop' ? '💻 كمبيوتر' : '❓ مش معروف'));
  }

  /* أسماء الشاشات بالعربي — اللي مش معروف بيتكتب زي ما هو */
  var SCREEN_AR = {
    'home': 'الرئيسية', 'games': 'الألعاب', 'videos': 'الفيديوهات', 'cert': 'شهادتي',
    'parents': 'أهلي', 'privacy': 'الخصوصية', 'terms': 'الشروط', 'board': 'لوحة',
    'roster': 'قايمة الأطفال', 'admin': 'استخدام الأطفال', 'stats': 'الإحصائيات',
    'ar': 'الحروف', 'num': 'الأرقام', 'en': 'إنجليزي', 'level': 'المستوى',
    'subject': 'المادة', 'book': 'الكتاب', 'sura': 'السورة', 'quiz': 'كويز', 'duel': 'مبارزة',
    'game': 'لعبة', 'dars': 'درس', 'lesson': 'درس', 'letter': 'حرف', 'number': 'رقم'
  };
  function screenLabel(s) {
    if (!s) return '—';
    var parts = String(s).split('/');
    var head = parts[0];
    var out = SCREEN_AR[head] || head;
    if (parts.length > 1) out += ' › ' + parts.slice(1).join(' / ');
    return out;
  }

  /* تصنيف الجلسة: حقيقي / اختبار / مش واضح — نفس القاعدة المعتمدة */
  function classify(s) {
    if (s.qa || s.probe) return 'test';
    var med = s.med_gap || 0, dwell = s.max_dwell || 0;
    if (dwell > (s.duration_s || 0) + 60) return 'unclear';
    var machine = (s.events >= 4 && med <= 0.6 && dwell < 5) ||
      (s.screens >= 40 && med < 1 && dwell < 5);
    if (machine) return 'test';
    if (s.device === 'desktop' && med < 1.5) return 'test';
    /* تبويب مفتوح من غير أي لمس: شاشة واحدة، ومفيش غير نبضات (~كل دقيقة)، ومفيش مكوث */
    if (s.screens <= 1 && med >= 30 && dwell < 5) return 'idle';
    /* جلسة قصيرة فيها مكوث حقيقي = حقيقية، حتى لو ١٧ ثانية وحتى لو ديسكتوب */
    if (dwell >= 5 || (med >= 2.5 && s.events >= 3)) return 'real';
    return 'unclear';
  }

  /* ---------- الجلب ---------- */
  function fetchSessions() {
    if (!base() || !key()) return Promise.reject(new Error('no-config'));
    return fetch(base() + '/rest/v1/rpc/analytics_sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': key(), 'Authorization': 'Bearer ' + key() },
      body: JSON.stringify({ p_hours: 24, p_today: true }),
      cache: 'no-store',
      credentials: 'omit'
    }).then(function (r) {
      if (!r.ok) { var e = new Error('http ' + r.status); e.status = r.status; throw e; }
      return r.json();
    });
  }

  function build(res) {
    var gen = Date.parse(res.generated_at) || Date.now();
    var list = (res.sessions || []).filter(function (s) { return s && s.app === appId(); });
    list.forEach(function (s) {
      s.cls = classify(s);
      s.startMs = Date.parse(s.started) || 0;
      s.endMs = Date.parse(s.ended) || s.startMs;
      s.live = s.cls !== 'test' && (gen - s.endMs) <= LIVE_S * 1000;
    });
    list.sort(function (a, b) { return b.startMs - a.startMs; });
    var real = list.filter(function (s) { return s.cls === 'real'; });
    var unclear = list.filter(function (s) { return s.cls === 'unclear'; });
    var idle = list.filter(function (s) { return s.cls === 'idle'; });
    var test = list.filter(function (s) { return s.cls === 'test'; });
    /* «النهاردة» = نفس اليوم المحلي بتاع وقت السيرفر، مش آخر ٢٤ ساعة.
       الاستعلام بيرجّع ٢٤ ساعة، فمن غير الفلتر ده الأرقام كانت بتجمع امبارح مع النهاردة. */
    var gday = new Date(gen).toDateString();
    function isToday(s) { return new Date(s.startMs).toDateString() === gday; }
    var realToday = real.filter(isToday);
    var active = realToday.reduce(function (a, s) { return a + (s.active_s || 0); }, 0);
    var longest = realToday.reduce(function (a, s) { return Math.max(a, s.active_s || 0); }, 0);
    return {
      gen: gen, all: list, real: real, unclear: unclear, idle: idle, test: test,
      today: realToday.length, live: list.filter(function (s) { return s.live; }).length,
      activeSum: active, longest: longest, realToday: realToday,
      avg: realToday.length ? Math.round(active / realToday.length) : 0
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
      '.stats-two{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px}',
      '.stats-big{background:#fff;border:1px solid #ecdcc4;border-radius:18px;padding:14px 10px;text-align:center;box-shadow:0 2px 8px rgba(140,110,70,.07)}',
      '.stats-big .sb-k{font-size:13px;color:#7a6a58;margin-bottom:6px}',
      '.stats-big .sb-v{font-size:34px;font-weight:800;line-height:1.1;color:#2f6b4f}',
      '.stats-big.zero .sb-v{font-size:16px;font-weight:700;color:#8a7a68;line-height:1.35}',
      '.stats-big.live .sb-v{color:#c2452d}',
      '.stats-mini{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:6px}',
      '.stats-m{background:#fbf7ef;border:1px solid #eee0c9;border-radius:14px;padding:9px 11px}',
      '.stats-m .sk{font-size:12px;color:#7a6a58}',
      '.stats-m .sv{font-size:16px;font-weight:800;color:#3a2f24;margin-top:2px}',
      '.stats-h{font-size:15px;font-weight:800;margin:16px 0 8px;color:#4a3b2c;display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
      '.stats-h .cnt{font-size:12px;font-weight:700;color:#8a7a68;background:#f3ece0;border-radius:999px;padding:2px 8px}',
      '.stats-row{background:#fff;border:1px solid #ecdcc4;border-radius:14px;padding:10px 12px;margin-bottom:8px}',
      '.stats-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:13px;color:#6b5b4a}',
      '.stats-time{font-weight:800;color:#3a2f24;font-size:14px}',
      '.stats-live{margin-inline-start:auto;background:#e6f6ec;color:#1f7a4d;border-radius:999px;padding:2px 9px;font-size:12px;font-weight:700}',
      '.stats-badge{border-radius:999px;padding:2px 9px;font-size:12px;font-weight:700}',
      '.stats-badge.real{background:#e6f6ec;color:#1f7a4d}',
      '.stats-badge.unclear{background:#fff3e0;color:#a1660a}',
      '.stats-badge.test{background:#f1eeee;color:#8a7a68}',
      '.stats-meta{display:flex;gap:12px;flex-wrap:wrap;font-size:13px;color:#5f5142;margin-top:6px}',
      '.stats-screen{font-size:13px;color:#3a2f24;margin-top:6px;background:#faf6ee;border-radius:10px;padding:6px 9px;word-break:break-word}',
      '.stats-toggle{width:100%;text-align:center;background:#f3ece0;border:1px solid #e2d3bb;border-radius:12px;padding:10px;font-size:13px;font-weight:700;color:#5f5142;margin-top:4px}',
      '.stats-foot{font-size:12px;color:#8a7a68;text-align:center;margin-top:14px}',
      '.st-tabs{display:flex;gap:8px;margin:6px 0 12px}',
      '.st-tab{flex:1;padding:10px;border-radius:12px;border:1px solid #e2d3bb;background:#fbf7ef;font-size:14px;font-weight:800;color:#7a6a58}',
      '.st-tab.on{background:#c2452d;border-color:#c2452d;color:#fff}',
      '.st-row{display:flex;align-items:center;gap:10px;width:100%;text-align:right;background:#fff;border:1px solid #ecdcc4;border-radius:14px;padding:10px 12px;margin-bottom:8px}',
      '.st-av{width:40px;height:40px;border-radius:50%;background:#f3ece0;display:flex;align-items:center;justify-content:center;overflow:hidden;flex:0 0 auto}',
      '.st-av img{width:100%;height:100%;object-fit:cover}',
      '.st-mid{flex:1;min-width:0}',
      '.st-name{font-size:15px;font-weight:800;color:#3a2f24}',
      '.st-sub{font-size:12px;color:#7a6a58;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.st-right{text-align:center}',
      '.st-n{font-size:18px;font-weight:800;color:#2f6b4f}',
      '.st-k{font-size:11px;color:#8a7a68}',
      '.st-testlink{display:block;margin:6px auto 2px;background:none;border:0;padding:4px 6px;font-size:11px;color:#a89b8a;text-decoration:underline}',
      '.stats-gate{position:fixed;inset:0;background:rgba(40,30,20,.55);display:flex;align-items:center;justify-content:center;padding:18px;z-index:9999}',
      '.sg-box{background:#fff;border-radius:20px;padding:18px 16px;width:100%;max-width:330px;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.25)}',
      '.sg-t{font-size:18px;font-weight:800;color:#3a2f24}',
      '.sg-s{font-size:13px;color:#7a6a58;margin:6px 0 12px}',
      '.sg-in{width:100%;box-sizing:border-box;font-size:22px;letter-spacing:6px;text-align:center;padding:12px;border:2px solid #e2d3bb;border-radius:14px;background:#fdfaf4;color:#3a2f24}',
      '.sg-err{font-size:13px;color:#c2452d;font-weight:700;min-height:18px;margin:8px 0 4px}',
      '.sg-box .btn{margin-top:6px}',
      '.sg-box .stats-toggle{margin-top:8px}'
    ].join('');
    document.head.appendChild(st);
  }

  function bigCard(k, v, cls) {
    var c = el('div', 'stats-big' + (cls ? ' ' + cls : ''));
    c.appendChild(el('div', 'sb-k', k));
    c.appendChild(el('div', 'sb-v', v));
    return c;
  }
  function miniCard(k, v) {
    var c = el('div', 'stats-m');
    c.appendChild(el('div', 'sk', k));
    c.appendChild(el('div', 'sv', v));
    return c;
  }
  var CLS_LABEL = { real: 'حقيقي', unclear: 'مش واضح', test: 'اختبار' };
  function sessionRow(s) {
    var r = el('div', 'stats-row');
    var top = el('div', 'stats-top');
    top.appendChild(el('span', 'stats-time', hhmm(new Date(s.startMs))));
    top.appendChild(el('span', null, devLabel(s.device)));
    top.appendChild(el('span', 'stats-badge ' + s.cls, CLS_LABEL[s.cls]));
    if (s.live) top.appendChild(el('span', 'stats-live', '● داخل الآن'));
    r.appendChild(top);
    var meta = el('div', 'stats-meta');
    meta.appendChild(el('span', null, '🖼 ' + ar(s.distinct_screens || s.screens || 0) + ' شاشة'));
    meta.appendChild(el('span', null, '⏱ ' + mins(s.active_s)));
    if (s.src) meta.appendChild(el('span', null, '🔗 ' + s.src));
    r.appendChild(meta);
    r.appendChild(el('div', 'stats-screen', 'آخر شاشة: ' + screenLabel(s.last_screen)));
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

    var mini = el('div', 'stats-mini');
    mini.appendChild(miniCard('وقت اللعب النهاردة', mins(d.activeSum)));
    mini.appendChild(miniCard('متوسط الجلسة', mins(d.avg)));
    mini.appendChild(miniCard('أطول جلسة', mins(d.longest)));
    mini.appendChild(miniCard('جلسات مش واضحة', ar(d.unclear.length)));
    body.appendChild(mini);

    var head = el('div', 'stats-h', 'الجلسات الحقيقية النهاردة');
    head.appendChild(el('span', 'cnt', ar(d.realToday.length)));
    body.appendChild(head);
    if (!d.realToday.length) body.appendChild(el('div', 'stats-note', 'لسه محدش دخل النهاردة.'));
    d.realToday.forEach(function (s) { body.appendChild(sessionRow(s)); });
    var older = d.real.filter(function (s) { return d.realToday.indexOf(s) < 0; });
    if (older.length) {
      var oh = el('div', 'stats-h', 'جلسات حقيقية في آخر ٢٤ ساعة (مش النهاردة)');
      oh.appendChild(el('span', 'cnt', ar(older.length)));
      body.appendChild(oh);
      older.forEach(function (s) { body.appendChild(sessionRow(s)); });
    }

    if (d.idle.length) {
      var ih = el('div', 'stats-h', 'تبويبات مفتوحة من غير استخدام');
      ih.appendChild(el('span', 'cnt', ar(d.idle.length)));
      body.appendChild(ih);
      d.idle.forEach(function (s) { body.appendChild(sessionRow(s)); });
    }

    if (d.unclear.length) {
      var uh = el('div', 'stats-h', 'جلسات مش واضحة');
      uh.appendChild(el('span', 'cnt', ar(d.unclear.length)));
      body.appendChild(uh);
      d.unclear.forEach(function (s) { body.appendChild(sessionRow(s)); });
    }

    var testBox = null;

    if (d.test.length) {
      var btn = el('button', 'stats-toggle', 'اعرض جلسات الاختبار (' + ar(d.test.length) + ')');
      btn.type = 'button';
      testBox = el('div');
      testBox.style.display = 'none';
      d.test.forEach(function (s) { testBox.appendChild(sessionRow(s)); });
      btn.onclick = function () {
        var on = testBox.style.display === 'none';
        testBox.style.display = on ? '' : 'none';
        btn.textContent = (on ? 'اقفل جلسات الاختبار (' : 'اعرض جلسات الاختبار (') + ar(d.test.length) + ')';
      };
      body.appendChild(btn);
      body.appendChild(testBox);
    }

    body.appendChild(el('div', 'stats-foot', 'بيتحدّث لوحده كل دقيقة · آخر تحديث ' + hhmm(new Date()) +
      ' · بيانات السيرفر ' + hhmm(new Date(d.gen))));
  }

  /* ---------- تاب الطلاب ---------- */
  function statsKey() { try { return sessionStorage.getItem('hamza.stats.key') || ''; } catch (e) { return ''; } }

  function fetchStudents() {
    if (!base() || !key()) return Promise.reject(new Error('no-config'));
    return fetch(base() + '/rest/v1/rpc/analytics_students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': key(), 'Authorization': 'Bearer ' + key() },
      body: JSON.stringify({ p_key: statsKey() }),
      cache: 'no-store', credentials: 'omit'
    }).then(function (r) {
      if (!r.ok) { var e = new Error('http ' + r.status); e.status = r.status; throw e; }
      return r.json();
    });
  }

  function ago(iso) {
    var t = Date.parse(iso);
    if (!t) return '—';
    var m = Math.round((Date.now() - t) / 60000);
    if (m < 1) return 'دلوقتي';
    if (m < 60) return 'من ' + ar(m) + ' دقيقة';
    var h = Math.round(m / 60);
    if (h < 24) return 'من ' + ar(h) + ' ساعة';
    return 'من ' + ar(Math.round(h / 24)) + ' يوم';
  }

  function studentRow(st, onOpen) {
    var r = el('button', 'st-row');
    r.type = 'button';
    var av = el('div', 'st-av');
    if (st.avatar_url) { var im = el('img'); im.src = st.avatar_url; im.alt = ''; av.appendChild(im); }
    else av.textContent = '👤';
    r.appendChild(av);
    var mid = el('div', 'st-mid');
    mid.appendChild(el('div', 'st-name', st.name || 'طالب'));
    mid.appendChild(el('div', 'st-sub', (st.email || '') + (st.last_seen_at ? ' · آخر ظهور ' + ago(st.last_seen_at) : '')));
    r.appendChild(mid);
    var right = el('div', 'st-right');
    right.appendChild(el('div', 'st-n', ar(st.sessions || 0)));
    right.appendChild(el('div', 'st-k', 'جلسة'));
    r.appendChild(right);
    r.onclick = onOpen;
    return r;
  }

  function studentDetail(st, back) {
    var d = el('div', 'st-detail');
    var head = el('div', 'stats-h', st.name || 'طالب');
    d.appendChild(head);
    var mini = el('div', 'stats-mini');
    mini.appendChild(miniCard('جلسات', ar(st.sessions || 0)));
    mini.appendChild(miniCard('إجمالي الوقت', mins(st.active_s)));
    mini.appendChild(miniCard('آخر ظهور', st.last_seen_at ? ago(st.last_seen_at) : '—'));
    mini.appendChild(miniCard('الجهاز', st.device || '—'));
    d.appendChild(mini);

    if ((st.screens || []).length) {
      d.appendChild(el('div', 'stats-h', 'الشاشات اللي فتحها'));
      st.screens.forEach(function (x) {
        var row = el('div', 'stats-line');
        var left = el('div');
        left.appendChild(el('b', null, screenLabel(x.screen)));
        left.appendChild(el('div', 'sl-sub', ar(x.opens) + ' فتحة · ' + mins(x.seconds)));
        row.appendChild(left);
        d.appendChild(row);
      });
    }
    if ((st.last_events || []).length) {
      d.appendChild(el('div', 'stats-h', 'آخر الأحداث'));
      st.last_events.slice(0, 20).forEach(function (e2) {
        var row = el('div', 'stats-line');
        var left = el('div');
        left.appendChild(el('b', null, hhmm(new Date(e2.at))));
        left.appendChild(el('div', 'sl-sub', (e2.kind === 'screen' ? 'فتح ' : e2.kind === 'screen_end' ? 'قفل ' : e2.kind + ' ') + screenLabel(e2.screen || '')));
        row.appendChild(left);
        if (e2.dwell_s) row.appendChild(el('span', null, mins(e2.dwell_s)));
        d.appendChild(row);
      });
    }
    var b = el('button', 'stats-toggle', 'رجوع للقايمة');
    b.type = 'button';
    b.onclick = back;
    d.appendChild(b);
    return d;
  }

  function paintStudents(body, state, ctx) {
    body.innerHTML = '';
    var tabs = el('div', 'st-tabs');
    ['الأرقام', 'الطلاب'].forEach(function (t, i) {
      var b = el('button', 'st-tab' + ((i === 1) ? ' on' : ''), t);
      b.type = 'button';
      b.onclick = function () { ctx.onTab(i); };
      tabs.appendChild(b);
    });
    body.appendChild(tabs);
    if (state.error) {
      body.appendChild(el('div', 'stats-note', 'مش قادر أجيب قايمة الطلاب دلوقتي.'));
      return;
    }
    var list = (state.data && state.data.students) || [];
    if (!list.length) {
      body.appendChild(el('div', 'stats-note', 'لسه مفيش طلاب مسجلين بحساب جوجل. اللي بيلعب كضيف بيظهر في تاب «الأرقام» بس.'));
      return;
    }
    list.forEach(function (st) {
      body.appendChild(studentRow(st, function () { ctx.onOpen(st); }));
    });
  }

  /* ---------- الشاشة ---------- */
  var timer = null;
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }

  App.Screens.stats = function () {
    style();
    stopTimer();
    var s = el('section', 'screen stats-wrap');
    if (!unlocked()) {
      s.appendChild(el('h1', 'page-title', '🔒 الإحصائيات'));
      s.appendChild(el('div', 'stats-note', 'الشاشة مقفولة. اضغط ⚙️ خمس مرات واكتب الباسورد.'));
      setTimeout(openGate, 60);
      var back0 = el('button', 'btn ghost wide', 'رجوع');
      back0.type = 'button';
      back0.onclick = function () { App.go('#/parents'); };
      s.appendChild(back0);
      return s;
    }
    s.appendChild(el('h1', 'page-title', '📊 إحصائيات التطبيق'));
    s.appendChild(el('div', 'stats-note', 'من نفس تسجيل الزوار اللي شغال في التطبيق. بيانات مجهولة: مفيش أسماء ولا إيميلات ولا حسابات.'));
    var tab = 0, alive = true, lastData = null, lastStudents = null, showTests = false;
    var tabs = el('div', 'st-tabs');
    [['الأرقام', 0], ['الطلاب', 1]].forEach(function (pair) {
      var b = el('button', 'st-tab' + (pair[1] === 0 ? ' on' : ''), pair[0]);
      b.type = 'button';
      b.dataset.tab = String(pair[1]);
      b.onclick = function () { tab = pair[1]; paintTabs(); render(); };
      tabs.appendChild(b);
    });
    s.appendChild(tabs);
    var body = el('div', 'stats-body');
    s.appendChild(body);
    function paintTabs() {
      Array.prototype.forEach.call(tabs.children, function (c) {
        c.classList.toggle('on', +c.dataset.tab === tab);
      });
    }

    function render() {
      if (tab === 0) {
        if (lastData) paint(body, { data: lastData });
        else body.innerHTML = '<div class="stats-note">بجيب الأرقام…</div>';
      } else {
        if (lastStudents === null) body.innerHTML = '<div class="stats-note">بجيب الطلاب…</div>';
        else paintStudentsList(lastStudents);
      }
    }

    function paintStudentsList(res) {
      body.innerHTML = '';
      if (res && res.ok === false) {
        body.appendChild(el('div', 'stats-note', 'الباسورد غلط — اقفل الشاشة وافتحها تاني بالباسورد الصح.'));
        return;
      }
      var all = (res && res.students) || [];
      var tests = all.filter(function (x) { return x.is_test; });
      var list = all.filter(function (x) { return !x.is_test; });
      if (showTests) list = all;
      if (!list.length && !tests.length) {
        body.appendChild(el('div', 'stats-note',
          (res && res.ok === true) ? 'مفيش طلبة لسه.'
            : 'لسه مفيش طلاب حقيقيين. اللي بيلعب من غير اسم بيظهر في تاب «الأرقام» بس.'));
        return;
      }
      if (!list.length) {
        body.appendChild(el('div', 'stats-note', 'لسه مفيش طلاب حقيقيين. اللي بيلعب من غير اسم بيظهر في تاب «الأرقام» بس.'));
      }
      list.forEach(function (st) {
        body.appendChild(studentRow(st, function () {
          body.innerHTML = '';
          body.appendChild(studentDetail(st, function () { paintStudentsList(res); }));
        }));
      });
      if (tests.length) {
        var tb = el('button', 'st-testlink', (showTests ? 'اخفي صفوف الاختبار (' : 'اعرض صفوف الاختبار (') + ar(tests.length) + ')');
        tb.type = 'button';
        tb.onclick = function () { showTests = !showTests; paintStudentsList(res); };
        body.appendChild(tb);
      }
      body.appendChild(el('div', 'stats-foot', 'الترتيب بالأحدث ظهورًا · ' + studentsCount(list.length)));
    }

    function loadStudents() {
      fetchStudents().then(function (res) {
        if (!alive) return;
        lastStudents = res;
        if (tab === 1) paintStudentsList(res);
      }).catch(function () {
        if (!alive) return;
        lastStudents = { students: [], failed: true };
        if (tab === 1) body.innerHTML = '<div class="stats-note">حاول تاني بعد شوية — مش قادر أجيب قايمة الطلاب دلوقتي.</div>';
      });
    }

    function load() {
      if (!alive) return;
      fetchSessions().then(function (res) {
        if (!alive) return;
        lastData = build(res);
        if (tab === 0) paint(body, { data: lastData });
      }).catch(function (e) {
        if (!alive) return;
        if (tab === 0) paint(body, { error: (e && e.message) === 'no-config' ? 'no-config' : 'read', detail: e && e.message });
      });
      loadStudents();
    }
    render();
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

  /* ---------- قفل الشاشة: ٥ ضغطات على ⚙️ → باسورد ---------- */
  /* الباسورد مخزّن كـSHA-256 مش نص صريح. اللي يفتح الكود ميشوفش الباسورد. */
  var PASS_SHA = '1bc3201a9f24a2fe48f634f90d406aaf6cbf5e36e292870ecba98d74b065ee1b';
  var SESS_KEY = 'hamza.stats.ok';
  var TRIES_KEY = 'hamza.stats.tries';

  /* القفل في الذاكرة بس: بيتقفل أول ما تسيب الشاشة، ومع كل تحميل صفحة.
     مفيش أي مدخل تاني يفتح الإحصائيات غير ٥ ضغطات على ⚙️ + الباسورد. */
  var gatePassed = false;
  try { sessionStorage.removeItem(SESS_KEY); sessionStorage.removeItem('hamza.stats.key'); } catch (e) {}

  function unlocked() { return gatePassed === true; }
  function setUnlocked() { gatePassed = true; }
  function lockNow() {
    gatePassed = false;
    try { sessionStorage.removeItem(SESS_KEY); sessionStorage.removeItem('hamza.stats.key'); } catch (e) {}
  }
  /* أي خروج من شاشة الإحصائيات = قفل تاني */
  window.addEventListener('hashchange', function () {
    if (!/^#\/stats\b/.test(location.hash || '')) lockNow();
  });
  function tries() { try { return +(sessionStorage.getItem(TRIES_KEY) || 0); } catch (e) { return 0; } }
  function setTries(n) { try { sessionStorage.setItem(TRIES_KEY, String(n)); } catch (e) {} }

  function sha256hex(txt) {
    if (!(window.crypto && crypto.subtle && crypto.subtle.digest)) return Promise.resolve(null);
    var bytes = new TextEncoder().encode(String(txt));
    return crypto.subtle.digest('SHA-256', bytes).then(function (buf) {
      var b = new Uint8Array(buf), out = '';
      for (var i = 0; i < b.length; i++) out += ('0' + b[i].toString(16)).slice(-2);
      return out;
    });
  }

  function closeModal(ov) {
    try { if (ov && ov.parentNode) ov.parentNode.removeChild(ov); } catch (e) {}
  }

  function openGate() {
    if (document.getElementById('stats-gate')) return;
    style();
    var ov = el('div', 'stats-gate');
    ov.id = 'stats-gate';
    var box = el('div', 'sg-box');
    box.appendChild(el('div', 'sg-t', '🔒 الإحصائيات'));
    box.appendChild(el('div', 'sg-s', 'اكتب الباسورد عشان تفتح'));
    var inp = el('input', 'sg-in');
    inp.type = 'password';
    inp.inputMode = 'numeric';
    inp.autocomplete = 'off';
    inp.setAttribute('aria-label', 'الباسورد');
    box.appendChild(inp);
    var err = el('div', 'sg-err', '');
    box.appendChild(err);
    var ok = el('button', 'btn coral wide', 'افتح');
    ok.type = 'button';
    var cancel = el('button', 'stats-toggle', 'إلغاء');
    cancel.type = 'button';
    box.appendChild(ok); box.appendChild(cancel);
    ov.appendChild(box);
    document.body.appendChild(ov);
    try { inp.focus(); } catch (e) {}

    function fail(msg) {
      err.textContent = msg;
      inp.value = '';
      var n = tries() + 1;
      setTries(n);
      if (n >= 3) {
        setTries(0);
        closeModal(ov);
        try { if (window.App && App.toast) App.toast('قفلت. اضغط الترس ٥ مرات تاني'); } catch (e) {}
      }
    }
    function submit() {
      var v = String(inp.value || '').trim();
      if (!v) { err.textContent = 'اكتب الباسورد الأول'; return; }
      sha256hex(v).then(function (h) {
        if (h === null) { err.textContent = 'المتصفح ده مش بيدعم القفل — جرّب متصفح تاني'; return; }
        if (h === PASS_SHA) {
          setUnlocked(); setTries(0);
          try { sessionStorage.setItem('hamza.stats.key', v); } catch (e) {}
          closeModal(ov);
          App.go('#/stats');
        } else {
          fail('الباسورد غلط');
        }
      });
    }
    ok.onclick = submit;
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
    cancel.onclick = function () { closeModal(ov); };
    ov.addEventListener('click', function (e) { if (e.target === ov) closeModal(ov); });
  }

  function wireHiddenEntry() {
    var btn = document.getElementById('btn-parents');
    if (!btn || btn.__statsWired) return;
    btn.__statsWired = true;
    var taps = [], WINDOW_MS = 2500, NEED = 5, before = null;
    btn.addEventListener('click', function (ev) {
      var now = Date.now();
      taps = taps.filter(function (t) { return now - t < WINDOW_MS; });
      if (!taps.length) before = location.hash || '#/home';   /* الشاشة اللي إحنا فيها قبل الضغطات */
      taps.push(now);
      if (taps.length >= NEED) {
        taps = [];
        ev.preventDefault();
        ev.stopPropagation();
        try { if (window.Sound && Sound.sfx && Sound.sfx.tap) Sound.sfx.tap(); } catch (e) {}
        /* الضغطات مش بتعمل حاجة تانية: نرجّع الشاشة اللي كان عليها قبل ما نفتح القفل */
        var back = before;
        setTimeout(function () {
          try { if (back && location.hash !== back) App.go(back); } catch (e) {}
          if (unlocked()) App.go('#/stats'); else openGate();
        }, 0);
      }
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wireHiddenEntry);
  else wireHiddenEntry();

  window.Stats = { build: build, classify: classify, openGate: openGate, unlocked: unlocked };
})();
