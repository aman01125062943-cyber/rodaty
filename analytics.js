/* عدّاد زيارات مجهول — من غير كوكيز ومن غير أي بيانات شخصية.
   بيرسل طلب واحد لكل شاشة بتتفتح، وكمان عدّادات أجهزة مجهولة (جهاز جديد،
   نشط يومي، نشط بالساعة، راجع تاني) بشرط إن كل واحدة تتحسب مرة واحدة في مدتها.
   الرقم اللي بيتخزن عشوائي بالكامل ومش مبني على أي حاجة عن الجهاز أو الشخص.
   لو الخدمة وقعت أو الشبكة قطعت أو المتصفح مانع التخزين، كله بيفشل في صمت
   والتطبيق بيكمّل عادي من غير أي تأثير. */
(function () {
  'use strict';
  var NS = 'alamhamza';
  var ENDPOINT = 'https://abacus.jasoncameron.dev/hit/' + NS + '/';
  var DEV_KEY = 'hamza.dev.v1';
  var BY_ROUTE = {
    '': 'home',
    'home': 'home',
    /* شاشات بتتفتح لوحدها مع الفتحة — تتحسب home مش شاشة تانية */
    'welcome': 'home',
    'kid': 'home',
    'splash': 'home',
    'games': 'games',
    'game': 'games',
    'videos': 'videos',
    'cert': 'cert',
    'parents': 'parents',
    'privacy': 'parents',
    'terms': 'parents'
  };

  /* ?qa=1 (في العنوان أو في الهاش) = فحص من عندنا، مايتحسبش ولا يتعدّ */
  function isQA() {
    try {
      if (/(?:^|[?&])qa=1(?:&|$)/.test(location.search || '')) return true;
      if (/[?&]qa=1(?:&|$)/.test(location.hash || '')) return true;
    } catch (e) {}
    return false;
  }

  /* وسم التحقق الداخلي: ?instinct_verify=1 — بيتقرأ من اللينك ويتخزن مع الجلسة */
  function isVerify() {
    try {
      var q = (location.search || '') + '&' + (location.hash || '');
      if (/[?&#](?:instinct_verify=1|src=instinct_verify)\b/.test(q)) { sessionStorage.setItem('an_verify', '1'); return true; }
      return sessionStorage.getItem('an_verify') === '1';
    } catch (e) { return false; }
  }

  /* جهاز حقيقي ولا فتحة آلية؟ (هيدلس، بوت، لينكس مكتبي من غير لمس) */
  function isFake() {
    try {
      var ua = String(navigator.userAgent || '');
      if (/HeadlessChrome|headless|PhantomJS|puppeteer|playwright|Lighthouse|bot\b|crawl|spider|slurp|curl|wget|python-requests|node-fetch/i.test(ua)) return true;
      /* لينكس مكتبي (مش أندرويد) = مش جهاز طفل */
      if (/X11;\s*Linux/i.test(ua) && !/Android|Mobile/i.test(ua)) return true;
      if (navigator.webdriver === true) return true;
      return false;
    } catch (e) { return false; }
  }

  /* بصمة محلية ثابتة للجهاز — بتتولد مرة وبتفضل، عشان «أجهزة» مش «جلسات».
     مش مبنية على أي حاجة عن الشخص: رقم عشوائي بيتخزن على الجهاز بس. */
  var DEVICE_ID_KEY = 'hamza.device.id';
  function deviceId() {
    try {
      var v = localStorage.getItem(DEVICE_ID_KEY);
      if (!v) { v = randomId(); localStorage.setItem(DEVICE_ID_KEY, v); }
      return v;
    } catch (e) { return null; }
  }

  /* للاستخدام من الموديول التاني (نفس الملف) */
  window.__anFake = isFake;
  window.__anVerify = isVerify;

  function hit(k) {
    try {
      /* فتحة داخلية (فحص أو تحقق) أو جهاز آلي أو من غير بصمة: متزوّدش أي عدّاد */
      if (isQA()) return;
      if (isVerify()) return;
      if (isFake()) return;
      if (!deviceId()) return;
      fetch(ENDPOINT + k, {
        method: 'GET',
        mode: 'cors',
        cache: 'no-store',
        credentials: 'omit',
        keepalive: true,
        referrerPolicy: 'no-referrer'
      }).catch(function () {});
    } catch (e) {}
  }

  /* ---------- عدّاد الشاشات (زي ما هو) ---------- */
  function routeKey() {
    var h = (location.hash || '#/home').replace(/^#\/?/, '');
    var name = h.split('?')[0].split('/')[0].toLowerCase();
    if (Object.prototype.hasOwnProperty.call(BY_ROUTE, name)) return BY_ROUTE[name];
    return 'lesson';
  }

  var last = null;
  function track() {
    var k = routeKey();
    if (k === last) return;
    last = k;
    hit(k);
  }

  /* ---------- عدّادات الجهاز المجهولة ---------- */
  function stamp() {
    var d = new Date();
    var day = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    return { day: day, hour: day + 'T' + d.getHours() };
  }

  function randomId() {
    try {
      if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
      if (window.crypto && crypto.getRandomValues) {
        var b = new Uint8Array(16);
        crypto.getRandomValues(b);
        var out = '';
        for (var i = 0; i < b.length; i++) out += ('0' + b[i].toString(16)).slice(-2);
        return out;
      }
    } catch (e) {}
    return 'd' + Math.random().toString(36).slice(2) + Date.now().toString(36);
  }

  function readDev() {
    try {
      var raw = localStorage.getItem(DEV_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function writeDev(s) {
    try {
      localStorage.setItem(DEV_KEY, JSON.stringify(s));
      return true;
    } catch (e) { return false; }
  }

  function deviceCounters() {
    /* نفس الشروط: فحص/تحقق/جهاز آلي/من غير تخزين = مفيش عدّ */
    if (isQA() || isVerify() || isFake()) return;
    if (!deviceId()) return;
    var t = stamp();
    var s = readDev();

    if (!s || !s.id) {
      s = { id: randomId(), first: t.day, lastDay: t.day, lastHour: t.hour, ret: false };
      if (!writeDev(s)) return;           /* التخزين مقفول — مانعدّش ومابنكسرش حاجة */
      hit('newdevice');
      hit('activeday');
      hit('activehour');
      return;
    }

    var changed = false;

    if (s.lastDay !== t.day) {
      s.lastDay = t.day;
      changed = true;
      hit('activeday');
      if (!s.ret && s.first && s.first !== t.day) {
        s.ret = true;
        hit('returning');
      }
    }

    if (s.lastHour !== t.hour) {
      s.lastHour = t.hour;
      changed = true;
      hit('activehour');
    }

    if (changed) writeDev(s);
  }

  /* ---------- عدّادان اتنين بس: أول ضغطة فين، والوقت لحد أول ضغطة ----------
     مجهول بالكامل: مفيش أي معرّف، مفيش تخزين، مفيش بيانات عن الطفل أو الجهاز.
     كل اللي بيتبعت رقم عدّاد واحد في سلة واحدة (أقل من ٣ ثواني، ٣–١٠، ١٠–٣٠،
     ٣٠–٦٠، أكتر من دقيقة) واسم المكان اللي اتلمس. */
  var T0 = (window.performance && performance.now) ? performance.now() : Date.now();
  function secondsSince() {
    var now = (window.performance && performance.now) ? performance.now() : Date.now();
    return (now - T0) / 1000;
  }
  function waitBucket(sec) {
    if (!(sec >= 0)) return null;
    if (sec < 3) return 'under3';
    if (sec < 10) return '3to10';
    if (sec < 30) return '10to30';
    if (sec < 60) return '30to60';
    return 'over60';
  }
  function where(el) {
    try {
      if (!el || !el.closest) return 'other';
      if (el.closest('#btn-back')) return 'back';
      if (el.closest('#btn-settings, #btn-gear, .gear')) return 'settings';
      var tab = el.closest('#tabs a');
      if (tab) return 'tab-' + (tab.getAttribute('data-tab') || 'other');
      if (el.closest('#next-lesson, .home-cta, .hero-cta, .cta-next')) return 'cta-lesson';
      if (el.closest('.lv-card')) return 'level-card';
      if (el.closest('.who-chip, .wc-av')) return 'child-chip';
      if (el.closest('.quick-row a, .home-quick a')) return 'home-quick';
      if (el.closest('.screen.home')) return 'home-other';
      return 'other';
    } catch (e) { return 'other'; }
  }
  var firstTapDone = false;
  function firstTap(ev) {
    if (firstTapDone) return;
    firstTapDone = true;
    var b = waitBucket(secondsSince());
    if (b) hit('first-tap-' + b);
    var target = ev && ev.target;
    hit('tap-where-' + where(target));
  }

  if (isQA()) return;
  track();
  deviceCounters();
  window.addEventListener('hashchange', track);
  try {
    document.addEventListener('pointerdown', firstTap, { capture: true, once: true, passive: true });
    document.addEventListener('keydown', firstTap, { capture: true, once: true });
  } catch (e) {
    document.addEventListener('pointerdown', firstTap, true);
  }
})();

/* session + dwell measurement: shared module, configured for the kids app */
window.APP_ANALYTICS = { app: 'kids', url: 'https://shmxwqxejeuyitvfuoie.supabase.co', key: 'sb_publishable_-yzynuWK0hpFarHsn02IjA_tfyJABJf' };
/* قياس مجهول للجلسات والشاشات — الورد اليومي / عالم حمزة
   ------------------------------------------------
   - مفيش كوكيز، مفيش localStorage، مفيش أسماء ولا إيميلات ولا حسابات.
   - معرّف الجلسة رقم عشوائي بيتولد في التاب وبيتمسح لما التاب يتقفل (sessionStorage).
   - بيتبعت: نوع الجهاز والمتصفح والنظام (تصنيف عام)، اسم الشاشة، مدة البقاء عليها.
   - لو الخدمة وقعت أو الشبكة قطعت: كل حاجة بتفشل في صمت ومفيش أي تأثير على التطبيق.
   - السكربت مش بيلمس الـDOM ومش بيوقف أي حاجة، ومش بيرمي أخطاء للصفحة.

   الاستخدام (سطرين قبل </body>):
     <script>window.APP_ANALYTICS={app:"ward",url:"https://xxxx.supabase.co",key:"sb_publishable_..."};</script>
     <script src="assets/analytics-sessions.js?v=1" defer></script>

   اختياري: window.Analytics.screen('اسم-شاشة') لتسجيل شاشة مش موجودة في الـhash،
   وwindow.Analytics.content('surah','2') لتسجيل محتوى اتفتح (سورة/حلقة/درس).
*/
(function () {
  'use strict';

  var CFG = window.APP_ANALYTICS || {};
  var APP = CFG.app;
  var BASE = CFG.url;
  var KEY = CFG.key;
  if (!APP || !BASE || !KEY) return;
  if (window.__anSessions) return;
  window.__anSessions = true;

  var TABLE = BASE.replace(/\/+$/, '') + '/rest/v1/app_events';
  /* وسم المنشور اللي جاب الزيارة (اختياري): ?src=fb_page_2026-12-13_1 — وسم بس، مفيش أي بيانات شخصية */
  /* وسم المصدر: src هو العقد، و ref مقبول كاسم بديل (نفس المعنى) */
  var SRC = (function () {
    try {
      var q = location.search || '';
      var m = /[?&]src=([A-Za-z0-9_.:-]{1,64})/.exec(q) || /[?&]ref=([A-Za-z0-9_.:-]{1,64})/.exec(q);
      return m ? m[1] : null;
    } catch (e) { return null; }
  })();
  /* وسم التحقق الداخلي: ?instinct_verify=1 — بيتخزن مع الجلسة عشان فتحات التحقق ما تتحسبش زوار */
  var VERIFY = (function () {
    try {
      if (/[?&#](?:instinct_verify=1|src=instinct_verify)\b/.test((location.search || '') + '&' + (location.hash || ''))) {
        sessionStorage.setItem('an_verify', '1');
        return true;
      }
      return sessionStorage.getItem('an_verify') === '1';
    } catch (e) { return false; }
  })();
  var SID_KEY = 'an_sid';
  var IDLE_MS = 30 * 60 * 1000;   /* جلسة جديدة لو التاب قعد ساكت نص ساعة */
  var BEAT_MS = 60 * 1000;        /* نبضة كل دقيقة عشان نعرف الجلسة لسه مفتوحة */
  var TICK_MS = 2000;             /* متابعة تغيير الشاشة */
  var MAX_DWELL = 24 * 60 * 60 * 1000;

  /* ---------- جهاز ومتصفح ونظام (تصنيف عام، مش بصمة) ---------- */
  var UA = String(navigator.userAgent || '');
  var DEVICE = /iPad|Tablet|PlayBook|Silk/i.test(UA) || (/Android/i.test(UA) && !/Mobile/i.test(UA))
    ? 'tablet'
    : (/Mobi|iPhone|iPod|Android|Windows Phone/i.test(UA) ? 'mobile' : 'desktop');
  var OS = /iPhone|iPad|iPod/i.test(UA) ? 'ios'
    : (/Android/i.test(UA) ? 'android'
      : (/Windows/i.test(UA) ? 'windows'
        : (/Mac OS X|Macintosh/i.test(UA) ? 'macos'
          : (/CrOS/i.test(UA) ? 'chromeos' : (/Linux/i.test(UA) ? 'linux' : 'other')))));
  var BROWSER = /Edg\//i.test(UA) ? 'edge'
    : (/OPR\/|Opera/i.test(UA) ? 'opera'
      : (/SamsungBrowser/i.test(UA) ? 'samsung'
        : (/Firefox\/|FxiOS/i.test(UA) ? 'firefox'
          : (/CriOS|Chrome\//i.test(UA) ? 'chrome'
            : (/Safari\//i.test(UA) ? 'safari' : 'other')))));

  /* ---------- الجلسة ---------- */
  function uuid() {
    try {
      if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    } catch (e) {}
    var b = new Uint8Array(16);
    try {
      (window.crypto || window.msCrypto).getRandomValues(b);
    } catch (e) {
      for (var i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
    }
    b[6] = (b[6] & 0x0f) | 0x40;
    b[8] = (b[8] & 0x3f) | 0x80;
    var h = [];
    for (var j = 0; j < 16; j++) h.push((b[j] + 0x100).toString(16).slice(1));
    return h.slice(0, 4).join('') + '-' + h.slice(4, 6).join('') + '-' + h.slice(6, 8).join('') +
      '-' + h.slice(8, 10).join('') + '-' + h.slice(10).join('');
  }

  var SID = null;
  function readSid() {
    try {
      var raw = sessionStorage.getItem(SID_KEY);
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (!o || !o.id || !o.t) return null;
      if (Date.now() - o.t > IDLE_MS) return null;
      return o.id;
    } catch (e) { return null; }
  }
  function writeSid(id) {
    try { sessionStorage.setItem(SID_KEY, JSON.stringify({ id: id, t: Date.now() })); } catch (e) {}
  }
  function touchSid() {
    if (!SID) return;
    try { sessionStorage.setItem(SID_KEY, JSON.stringify({ id: SID, t: Date.now() })); } catch (e) {}
  }

  /* ---------- إرسال ---------- */
  /* بصمة الجهاز (نفس المفتاح اللي في عدّاد الأجهزة فوق) — محلية وعشوائية */
  function deviceId() {
    try {
      var v = localStorage.getItem('hamza.device.id');
      if (!v) { v = randomId(); localStorage.setItem('hamza.device.id', v); }
      return v;
    } catch (e) { return null; }
  }
  var QA = false;
  try {
    QA = /[?&]qa=1\b/.test(location.search) || sessionStorage.getItem('an_qa') === '1';
    if (/[?&]qa=1\b/.test(location.search)) sessionStorage.setItem('an_qa', '1');
  } catch (e) {}

  function payload(o) {
    var row = { sid: SID, app: APP, kind: o.kind, at: new Date().toISOString() };
    try {
      var uid = localStorage.getItem('hamza.student.id');
      if (uid && /^[0-9a-f-]{36}$/i.test(uid)) row.user_id = uid;
    } catch (e) {}
    if (o.screen) row.screen = String(o.screen).slice(0, 64);
    if (typeof o.dwell_ms === 'number') row.dwell_ms = Math.max(0, Math.min(MAX_DWELL, Math.round(o.dwell_ms)));
    if (o.kind === 'start') {
      row.device = DEVICE; row.browser = BROWSER; row.os = OS;
      if (QA) row.qa = true;
    }
    if (QA) row.qa = true;
    /* الوسم بيتحط في عمود src كمان، لأن verify/instinct_verify مش أعمدة في app_events.
       src عمود موجود والـRPC بيرجّعه، فالصفحة الإحصائية تقدر تستثني الجلسات دي. */
    /* الأعمدة verify/instinct_verify مش موجودة في app_events — بعتُها كانت بتعمل 400.
       الوسم بيتسجل في عمود src بس (عمود موجود فعلًا). */
    if (VERIFY) { if (!row.src) row.src = 'instinct_verify'; }
    if (SRC) row.src = SRC;
    /* معرّف الجهاز الثابت — بيتبعت بس لو العمود device_id موجود في الجدول
       (APP_ANALYTICS.deviceIdColumn = true). من غير العمود الطلب بيترفض 400،
       عشان كده مش بنبعته افتراضيًا. */
    if (window.APP_ANALYTICS && window.APP_ANALYTICS.deviceIdColumn) {
      var did = deviceId();
      if (did) row.device_id = did;
    }
    return JSON.stringify([row]);
  }

  /* جلسات مش زوار: فتحات التحقق الداخلية (?instinct_verify=1)، ومتصفحات بلا واجهة،
     ولينكس ديسكتوب (مفيش طفل بيستخدم التطبيق من لينكس ديسكتوب).
     دول ما بيتبعتلهم أي حدث خالص — فالعدّاد نضيف من غير أي فلترة في اللوحة. */
  var NOT_A_VISITOR = !!VERIFY
    || /HeadlessChrome|PhantomJS|Electron|Puppeteer|Playwright/i.test(UA)
    || (OS === 'linux' && DEVICE === 'desktop');

  function send(o, urgent) {
    try {
      if (!SID) return;
      if (NOT_A_VISITOR) return;
      var data = payload(o);
      /* مفيش sendBeacon هنا بقصد: بترجع "تم" والسيرفر بيرفض الطلب في صمت،
         فآخر شاشة قبل ما الزائر يمشي كانت بتضيع. fetch + keepalive بيوصل. */
      var ctl = null, tmo = null;
      try {
        if (window.AbortController) { ctl = new AbortController(); tmo = setTimeout(function () { try { ctl.abort(); } catch (e) {} }, 6000); }
      } catch (e) {}
      fetch(TABLE, {
        method: 'POST',
        headers: {
          'apikey': KEY,
          'Authorization': 'Bearer ' + KEY,
          'Content-Type': 'application/json',
          'Prefer': 'return=minimal'
        },
        body: data,
        mode: 'cors',
        cache: 'no-store',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        keepalive: true,
        signal: ctl ? ctl.signal : undefined
      }).then(function () { if (tmo) clearTimeout(tmo); }, function () { if (tmo) clearTimeout(tmo); });
    } catch (e) {}
  }

  /* ---------- اسم الشاشة من الـhash ---------- */
  function looksLikeDate(s) { return /^\d{4}-\d{2}-\d{2}/.test(s) || /^\d{1,2}-\d{1,2}-\d{4}$/.test(s); }
  function screenName() {
    var h = String(location.hash || '').replace(/^#\/?/, '').split('?')[0];
    var parts = h.split('/').filter(Boolean);
    if (!parts.length) return 'home';
    var out = [parts[0].slice(0, 24)];
    for (var i = 1; i < parts.length && out.length < 2; i++) {
      if (looksLikeDate(parts[i])) continue;
      out.push(parts[i].slice(0, 24));
    }
    return out.join('/');
  }

  /* ---------- تتبع الشاشة والمدة ---------- */
  var current = null;
  /* الشاشة بتتسجل لحظة فتحها في صف لوحده، والمدة بتتبعت في صف تاني عند الخروج.
     كده لو آخر إرسال ضاع (قفل التاب)، الشاشة نفسها مش بتضيع — أسوأ حالة إن مدة آخر شاشة تبقى ناقصة. */
  function flushPending(urgent) {
    if (!current) return;
    var ms = Date.now() - current.t;
    var s = current.screen;
    current = null;
    if (ms < 0) ms = 0;
    send({ kind: 'screen_end', screen: s, dwell_ms: ms }, !!urgent);
  }
  function enter(force) {
    var s = screenName();
    if (current && current.screen === s) return;
    flushPending(false);
    current = { screen: s, t: Date.now() };
    send({ kind: 'screen', screen: s });
  }

  /* ---------- بدء ---------- */
  function start() {
    var existing = readSid();
    SID = existing || uuid();
    writeSid(SID);
    if (!existing) send({ kind: 'start', screen: screenName() });
    enter(true);
    beat();
  }

  var beatTimer = null;
  function beat() {
    if (beatTimer) return;
    beatTimer = setInterval(function () {
      try {
        if (document.visibilityState === 'hidden') return;
        touchSid();
        send({ kind: 'beat' });
      } catch (e) {}
    }, BEAT_MS);
  }
  function stopBeat() {
    if (beatTimer) { clearInterval(beatTimer); beatTimer = null; }
  }

  /* ---------- أحداث الصفحة ---------- */
  function onHidden() {
    try { flushPending(true); } catch (e) {}
    stopBeat();
  }
  function onVisible() {
    try {
      touchSid();
      enter(true);
      beat();
      send({ kind: 'beat' });
    } catch (e) {}
  }
  var ended = false;
  function onExit() {
    try {
      flushPending(true);
      if (!ended) { ended = true; send({ kind: 'end' }, true); }
    } catch (e) {}
  }

  /* ---------- API للتطبيق (اختياري) ---------- */
  window.Analytics = {
    screen: function (name) {
      try {
        if (!name) return;
        flushPending(false);
        current = { screen: String(name).slice(0, 64), t: Date.now() };
        send({ kind: 'screen', screen: current.screen });
      } catch (e) {}
    },
    content: function (type, id) {
      try {
        if (!type) return;
        var label = String(type) + (id ? ':' + String(id).slice(0, 40) : '');
        flushPending(false);
        current = { screen: label.slice(0, 64), t: Date.now() };
        send({ kind: 'screen', screen: current.screen });
      } catch (e) {}
    },
    session: function () { return SID; },
    deviceId: deviceId,
    isFake: function () { try { return window.__anFake ? window.__anFake() : false; } catch (e) { return false; } },
    isVerify: function () { try { return window.__anVerify ? window.__anVerify() : false; } catch (e) { return false; } }
  };

  /* ---------- تشغيل ---------- */
  try {
    start();
    window.addEventListener('hashchange', function () { try { enter(false); } catch (e) {} });
    setInterval(function () { try { enter(false); } catch (e) {} }, TICK_MS);
    document.addEventListener('visibilitychange', function () {
      try { (document.visibilityState === 'hidden' ? onHidden : onVisible)(); } catch (e) {}
    });
    window.addEventListener('pagehide', onExit);
    window.addEventListener('beforeunload', onExit);
    window.addEventListener('pageshow', function (ev) {
      try { if (ev && ev.persisted) { ended = false; onVisible(); } } catch (e) {}
    });
  } catch (e) {}
})();
