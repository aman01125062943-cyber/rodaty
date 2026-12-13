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
    'games': 'games',
    'game': 'games',
    'videos': 'videos',
    'cert': 'cert',
    'parents': 'parents',
    'privacy': 'parents',
    'terms': 'parents'
  };

  function hit(k) {
    try {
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

  track();
  deviceCounters();
  window.addEventListener('hashchange', track);
})();
