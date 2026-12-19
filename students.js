/* عالم حمزة — تعريف الطالب من غير كلمة سر ومن غير تسجيل إجباري.
   الاسم (إجباري) + رقم الموبايل (اختياري) + «كمّل كضيف».
   الجلسة بتتربط بمعرّف عشوائي على الجهاز (localStorage)، والأحداث بتتبعت بيه. */
(function () {
  if (!window.App) return;
  var ID_KEY = 'hamza.student.id';
  var NAME_KEY = 'hamza.student.name';
  var PHONE_KEY = 'hamza.student.phone';
  var ASKED_KEY = 'hamza.student.asked';

  function uuid() {
    try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (e) {}
    var b = new Uint8Array(16);
    try { (window.crypto || {}).getRandomValues(b); } catch (e) { for (var i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256); }
    b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
    var h = []; for (var j = 0; j < 16; j++) h.push((b[j] + 0x100).toString(16).slice(1));
    return h.slice(0, 4).join('') + '-' + h.slice(4, 6).join('') + '-' + h.slice(6, 8).join('') + '-' + h.slice(8, 10).join('') + '-' + h.slice(10).join('');
  }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  function id() {
    var v = get(ID_KEY);
    if (!v) { v = uuid(); set(ID_KEY, v); }
    return v;
  }
  function name() { return get(NAME_KEY) || ''; }
  function phone() { return get(PHONE_KEY) || ''; }

  function dev() {
    var UA = String(navigator.userAgent || '');
    var device = /iPad|Tablet|PlayBook|Silk/i.test(UA) || (/Android/i.test(UA) && !/Mobile/i.test(UA)) ? 'tablet'
      : (/Mobi|iPhone|iPod|Android|Windows Phone/i.test(UA) ? 'mobile' : 'desktop');
    var os = /iPhone|iPad|iPod/i.test(UA) ? 'ios' : (/Android/i.test(UA) ? 'android' : (/Windows/i.test(UA) ? 'windows'
      : (/Mac OS X|Macintosh/i.test(UA) ? 'macos' : (/CrOS/i.test(UA) ? 'chromeos' : (/Linux/i.test(UA) ? 'linux' : 'other')))));
    var browser = /Edg\//i.test(UA) ? 'edge' : (/OPR\/|Opera/i.test(UA) ? 'opera' : (/SamsungBrowser/i.test(UA) ? 'samsung'
      : (/Firefox\/|FxiOS/i.test(UA) ? 'firefox' : (/CriOS|Chrome\//i.test(UA) ? 'chrome' : (/Safari\//i.test(UA) ? 'safari' : 'other')))));
    return { device: device, os: os, browser: browser, screen: (screen.width || 0) + 'x' + (screen.height || 0) };
  }

  /* ?qa=1 = زيارة فحص من عندنا — صف الطالب بيتعلّم «اختبار» ومبيتحسبش في الأرقام */
  function isTest() {
    try {
      if (/[?&]qa=1\b/.test(location.search) || /[?&]qa=1\b/.test(location.hash)) return true;
      if (sessionStorage.getItem('an_qa') === '1') return true;
      /* فتحة تحقق داخلية: مايتعملش ليها صف طالب ولا تنعدّ جهاز */
      if (/[?&#](?:instinct_verify=1|src=instinct_verify)\b/.test((location.search || '') + '&' + (location.hash || ''))) return true;
      if (sessionStorage.getItem('an_verify') === '1') return true;
      /* جهاز آلي (هيدلس/بوت/لينكس مكتبي) = مش طفل حقيقي */
      var ua = String(navigator.userAgent || '');
      if (/HeadlessChrome|headless|PhantomJS|puppeteer|playwright|Lighthouse|bot\b|crawl|spider|slurp|curl|wget/i.test(ua)) return true;
      if (/X11;\s*Linux/i.test(ua) && !/Android|Mobile/i.test(ua)) return true;
      if (navigator.webdriver === true) return true;
    } catch (e) {}
    return false;
  }

  function cfg() { return window.APP_ANALYTICS || {}; }
  function touch() {
    var c = cfg();
    if (!c.url || !c.key) return;
    /* فحص/تحقق/جهاز آلي: مفيش صف طالب ومفيش تحديث آخر ظهور */
    if (isTest()) return;
    var d = dev();
    fetch(String(c.url).replace(/\/+$/, '') + '/rest/v1/rpc/student_touch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': c.key, 'Authorization': 'Bearer ' + c.key },
      body: JSON.stringify({ p_id: id(), p_name: name(), p_phone: phone(), p_device: d.device, p_os: d.os, p_browser: d.browser, p_screen: d.screen, p_test: isTest() }),
      cache: 'no-store', credentials: 'omit', keepalive: true
    }).catch(function () {});
  }

  function style() {
    if (document.getElementById('stu-css')) return;
    var st = document.createElement('style');
    st.id = 'stu-css';
    st.textContent = [
      '.stu-ov{position:fixed;inset:0;background:rgba(40,30,20,.5);display:flex;align-items:center;justify-content:center;padding:16px;z-index:9000}',
      '.stu-box{background:#fff;border-radius:22px;padding:18px 16px;width:100%;max-width:340px;box-shadow:0 12px 34px rgba(0,0,0,.22)}',
      '.stu-t{font-size:20px;font-weight:800;color:#3a2f24;text-align:center}',
      '.stu-s{font-size:13px;color:#7a6a58;text-align:center;margin:6px 0 14px;line-height:1.5}',
      '.stu-l{font-size:13px;font-weight:700;color:#5f5142;margin:10px 0 4px}',
      '.stu-in{width:100%;box-sizing:border-box;font-size:17px;padding:12px;border:2px solid #e2d3bb;border-radius:14px;background:#fdfaf4;color:#3a2f24}',
      '.stu-err{font-size:13px;color:#c2452d;font-weight:700;min-height:16px;margin:6px 0 2px;text-align:center}',
      '.stu-go{width:100%;margin-top:8px}',
      '.stu-guest{width:100%;margin-top:10px;background:none;border:0;color:#8a7a68;font-size:14px;font-weight:700;padding:10px;text-decoration:underline}'
    ].join('');
    document.head.appendChild(st);
  }

  function ask(force) {
    if (!force && (name() || get(ASKED_KEY) === '1')) return;
    /* طفل متسجل على الجهاز: اسمه في البروفايل — مفيش سؤال تاني عن الاسم */
    try {
      if (!force && window.App && App.profiles) {
        var list = App.profiles() || [];
        if (list.length) {
          var cur = list.filter(function (p) { return p.id === (App.currentProfileId && App.currentProfileId()); })[0] || list[0];
          if (cur && cur.name) { set(NAME_KEY, cur.name); set(ASKED_KEY, '1'); return; }
        }
      }
    } catch (e) {}
    style();
    if (document.getElementById('stu-ov')) return;
    var ov = document.createElement('div');
    ov.className = 'stu-ov'; ov.id = 'stu-ov';
    var box = document.createElement('div'); box.className = 'stu-box';
    var h = document.createElement('div'); h.className = 'stu-t'; h.textContent = 'أهلاً 👋';
    var s = document.createElement('div'); s.className = 'stu-s'; s.textContent = 'اكتب اسمك عشان نعرف مين بيلعب. رقم الموبايل اختياري — لو حبيت نتواصل معاك.';
    box.appendChild(h); box.appendChild(s);

    var l1 = document.createElement('div'); l1.className = 'stu-l'; l1.textContent = 'اسمك';
    var n = document.createElement('input'); n.className = 'stu-in'; n.type = 'text'; n.setAttribute('aria-label', 'اسمك');
    box.appendChild(l1); box.appendChild(n);

    var l2 = document.createElement('div'); l2.className = 'stu-l'; l2.textContent = 'رقم الموبايل (اختياري)';
    var ph = document.createElement('input'); ph.className = 'stu-in'; ph.type = 'tel'; ph.inputMode = 'tel'; ph.setAttribute('aria-label', 'رقم الموبايل اختياري');
    if (phone()) ph.value = phone();
    box.appendChild(l2); box.appendChild(ph);

    var err = document.createElement('div'); err.className = 'stu-err'; box.appendChild(err);
    var go = document.createElement('button'); go.className = 'btn coral wide stu-go'; go.type = 'button'; go.textContent = 'يلا نبدأ';
    var guest = document.createElement('button'); guest.className = 'stu-guest'; guest.type = 'button'; guest.textContent = 'كمّل كضيف';
    box.appendChild(go); box.appendChild(guest);
    ov.appendChild(box);
    document.body.appendChild(ov);
    try { n.focus(); } catch (e) {}

    function close() { try { ov.parentNode.removeChild(ov); } catch (e) {} }
    go.onclick = function () {
      var v = String(n.value || '').trim();
      if (v.length < 2) { err.textContent = 'اكتب اسمك الأول'; return; }
      set(NAME_KEY, v.slice(0, 40));
      set(PHONE_KEY, String(ph.value || '').trim().slice(0, 20));
      set(ASKED_KEY, '1');
      close();
      touch();
      if (window.App && App.toast) App.toast('أهلاً يا ' + v.split(' ')[0] + ' 👋');
    };
    guest.onclick = function () { set(ASKED_KEY, '1'); close(); touch(); };
  }

  window.Student = { id: id, name: name, phone: phone, touch: touch, ask: ask };

  /* أول ما التطبيق يجهز: حدّث آخر ظهور، واسأل لو لسه معرّفش نفسه */
  /* اللي بدأ بـ«يلا نلعب» كضيف مش بنسأله اسمه دلوقتي — يقدر يكتبه وقت ما يحب */
  window.Students = window.Students || {};
  window.Students.skipAsk = function () {
    set(ASKED_KEY, '1');
    var ov = document.getElementById('stu-ov');
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
  };

  function boot() {
    try {
      if (!App.currentProfileId || !App.currentProfileId()) { setTimeout(boot, 200); return; }
      touch();
      setTimeout(function () { ask(false); }, 900);
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); });
  else setTimeout(boot, 0);
})();
