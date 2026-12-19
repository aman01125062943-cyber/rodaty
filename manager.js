/* لوحة الحضانة — الشل: الدخول، التاب بار، الراوتر، أدوات الواجهة
   ------------------------------------------------------------------
   ملف مستقل تمامًا. مفيش أي سطر هنا بيعدّل ملف من ملفات التطبيق.
   الشاشات الأربعة في ملفات لوحدها: manager-rooms / manager-plan /
   manager-exams / manager-settings، وكلها بتسجّل نفسها في Mgr.screens.
*/
(function () {
  'use strict';
  var M = window.Mgr;
  if (!M) return;
  var ar = M.ar;

  var TABS = [
    { k: 'rooms', t: 'القاعات', e: '🏫', h: '#/rooms' },
    { k: 'plan', t: 'خطة الحضانة', e: '📚', h: '#/plan' },
    { k: 'lessons', t: 'الدروس', e: '📖', h: '#/lessons' },
    { k: 'hw', t: 'الواجبات', e: '📋', h: '#/hw' },
    { k: 'exams', t: 'الامتحانات', e: '📊', h: '#/exams' },
    { k: 'settings', t: 'الإعدادات', e: '⚙️', h: '#/settings' },
    { k: 'pin', t: 'الرمز', e: '🔑', h: '#/pin', noNav: true }
  ];
  M.TABS = TABS;
  M.screens = M.screens || {};
  M.state = { tab: 'rooms', classId: null, level: 'kg1', subject: 'ar-letters', sort: { col: 'name', dir: 1 } };

  /* ---------- أدوات DOM ---------- */
  function h(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function txt(s) { var t = document.createTextNode(s == null ? '' : String(s)); return t; }
  M.h = h;

  function btn(label, cls, onclick, attrs) {
    var b = h('button', 'm-btn ' + (cls || ''), label);
    b.type = 'button';
    if (onclick) b.onclick = onclick;
    if (attrs) for (var k in attrs) b.setAttribute(k, attrs[k]);
    return b;
  }
  M.btn = btn;

  function iconBtn(label, title, cls, onclick) {
    var b = btn(label, 'm-icon ' + (cls || ''), onclick);
    b.title = title || label;
    b.setAttribute('aria-label', title || label);
    return b;
  }
  M.iconBtn = iconBtn;

  var toastT = null;
  function toast(msg, kind) {
    var t = document.getElementById('m-toast');
    if (!t) { t = h('div', 'm-toast'); t.id = 'm-toast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.className = 'm-toast on' + (kind ? ' ' + kind : '');
    clearTimeout(toastT);
    toastT = setTimeout(function () { t.className = 'm-toast'; }, 2600);
  }
  M.toast = function (msg, ms) { try { if (window.Haptic) Haptic.ok(); } catch (e) {} return toast(msg, ms); };

  function confirmBox(msg, onYes, yesLabel) {
    var ov = h('div', 'm-ov');
    var box = h('div', 'm-box');
    box.appendChild(h('div', 'm-box-t', msg));
    var row = h('div', 'm-box-b');
    row.appendChild(btn(yesLabel || 'أيوه، امسحي', 'danger', function () { ov.remove(); onYes(); }));
    row.appendChild(btn('لأ', 'ghost', function () { ov.remove(); }));
    box.appendChild(row);
    ov.appendChild(box);
    ov.onclick = function (e) { if (e.target === ov) ov.remove(); };
    document.body.appendChild(ov);
  }
  M.confirm = confirmBox;

  function errBox(e) {
    var msg = (e && e.message) || 'حصلت مشكلة';
    if (e && e.code === 'forbidden') msg = 'مش مسموح لك بالإجراء ده';
    if (e && e.code === 'no_session') msg = 'الجلسة انتهت — سجّلي الدخول تاني';
    toast(msg, 'bad');
  }
  M.errBox = errBox;

  function field(label, input) {
    var w = h('label', 'm-field');
    w.appendChild(h('span', 'm-label', label));
    w.appendChild(input);
    return w;
  }
  M.field = field;

  function input(attrs) {
    var i = h('input', 'm-input');
    i.type = 'text';
    if (attrs) for (var k in attrs) i.setAttribute(k, attrs[k]);
    return i;
  }
  M.input = input;

  function select(options, value, attrs) {
    var s = h('select', 'm-input');
    options.forEach(function (o) {
      var op = h('option', null, o.name);
      op.value = o.id;
      if (String(o.id) === String(value)) op.selected = true;
      s.appendChild(op);
    });
    if (attrs) for (var k in attrs) s.setAttribute(k, attrs[k]);
    return s;
  }
  M.select = select;

  /* ---------- الهيدر والتاب بار ---------- */
  function chrome() {
    var root = document.getElementById('mgr-root');
    root.innerHTML = '';
    var head = h('header', 'm-head');
    var logo = h('a', 'm-logo');
    logo.href = '#/rooms';
    logo.innerHTML = '<b>عالم حمزة</b><span>لوحة الحضانة</span>';
    head.appendChild(logo);

    var mid = h('div', 'm-head-mid');
    mid.id = 'm-head-mid';
    head.appendChild(mid);

    var left = h('div', 'm-head-left');
    var who = h('div', 'm-who');
    who.id = 'm-who';
    left.appendChild(who);
    left.appendChild(btn('🔑 الرمز', 'ghost sm', function () { M.go('pin'); }));
    left.appendChild(btn('خروج', 'ghost sm', function () {
      M.db.signOut().then(function () { M.sessionWrite(null); boot(); });
    }));
    head.appendChild(left);
    root.appendChild(head);

    var nav = h('nav', 'm-nav');
    nav.id = 'm-nav';
    TABS.forEach(function (t) {
      if (t.noNav) return;
      var a = h('a', 'm-tab');
      a.href = t.h;
      a.dataset.tab = t.k;
      a.innerHTML = '<b>' + t.e + '</b><span>' + t.t + '</span>';
      if (M.session && M.session.role === 'teacher' && (t.k === 'plan' || t.k === 'settings')) a.classList.add('m-tab-off');
      nav.appendChild(a);
    });
    root.appendChild(nav);

    var main = h('main', 'm-main');
    main.id = 'm-main';
    root.appendChild(main);
    paintWho();
  }

  function paintWho() {
    var who = document.getElementById('m-who');
    if (!who) return;
    var s = M.session || {};
    who.innerHTML = '<i>' + (s.role === 'manager' ? '👩‍💼' : '👩‍🏫') + '</i><b>' + (s.name || '') + '</b>';
    var mid = document.getElementById('m-head-mid');
    if (mid) {
      M.db.nursery().then(function (n) {
        mid.innerHTML = '<span class="m-nur">' + n.name + '</span>' +
          '<span class="m-mode' + (M.mode === 'local' ? ' loc' : '') + '">' + M.modeLabel() + '</span>';
      }).catch(function () { mid.innerHTML = ''; });
    }
  }

  /* ---------- الراوتر ---------- */
  function parseTab() {
    var hh = (location.hash || '').replace(/^#\/?/, '').split('/')[0];
    for (var i = 0; i < TABS.length; i++) if (TABS[i].k === hh) return hh;
    return 'rooms';
  }

  function render() {
    if (!M.session) { boot(); return; }
    var tab = parseTab();
    if (M.session.role === 'teacher' && (tab === 'plan' || tab === 'settings')) {
      toast('ده شغل المديرة');
      location.hash = '#/rooms';
      return;
    }
    M.state.tab = tab;
    var nav = document.getElementById('m-nav');
    if (nav) Array.prototype.forEach.call(nav.querySelectorAll('.m-tab'), function (a) {
      a.classList.toggle('on', a.dataset.tab === tab);
    });
    var main = document.getElementById('m-main');
    if (!main) { chrome(); main = document.getElementById('m-main'); }
    main.innerHTML = '';
    main.className = 'm-main m-' + tab;
    var sc = M.screens[tab];
    if (!sc) { main.appendChild(h('div', 'm-card', 'الشاشة دي لسه')); return; }
    try {
      var view = sc(main);
      if (view) main.appendChild(view);
    } catch (e) {
      main.appendChild(h('div', 'm-card', 'حصل خطأ في الشاشة: ' + ((e && e.message) || e)));
    }
    window.scrollTo(0, 0);
  }
  M.render = render;

  M.go = function (tab, opts) {
    if (opts) for (var k in opts) M.state[k] = opts[k];
    if (location.hash === '#/' + tab) render();
    else location.hash = '#/' + tab;
  };

  /* ---------- شاشة الدخول ---------- */
  function signIn() {
    var root = document.getElementById('mgr-root');
    root.innerHTML = '';
    var wrap = h('div', 'm-auth');
    var card = h('div', 'm-auth-card');
    card.appendChild(h('div', 'm-auth-logo', 'عالم حمزة'));
    card.appendChild(h('div', 'm-auth-sub', 'لوحة الحضانة — للمديرة والمعلمات'));
    /* تحذير الوضع المحلي: قبل أي «الرمز غلط» لازم يبان إن مفيش سيرفر */
    if (M.mode !== 'api') {
      var warn = h('div', 'm-auth-warn',
        '⚠️ مفيش اتصال بالسيرفر — ده وضع محلي تجريبي. الكود والرمز هنا غير اللي على السيرفر.');
      card.appendChild(warn);
    }

    var role = 'manager';
    var seg = h('div', 'm-seg');
    var bM = btn('مديرة', 'on', function () { role = 'manager'; paint(); });
    var bT = btn('معلمة', '', function () { role = 'teacher'; paint(); });
    seg.appendChild(bM); seg.appendChild(bT);
    var bA = null;
    if (M.mode === 'api') {
      bA = btn('أدمن', '', function () { role = 'admin'; paint(); });
      seg.appendChild(bA);
    }
    card.appendChild(seg);

    var code = input({ placeholder: 'كود الحضانة', autocomplete: 'off', inputmode: 'text' });
    var who = input({ placeholder: 'اسم المعلمة أو رقمها', autocomplete: 'off' });
    var pin = input({ placeholder: 'الرمز', type: 'password', inputmode: 'numeric' });
    var email = input({ placeholder: 'الإيميل', type: 'email', autocomplete: 'username' });
    var pass = input({ placeholder: 'كلمة السر', type: 'password', autocomplete: 'current-password' });

    var fCode = field('كود الحضانة', code);
    var fWho = field('اسم المعلمة', who);
    var fPin = field('الرمز', pin);
    var fEmail = field('الإيميل', email);
    var fPass = field('كلمة السر', pass);
    var rememberWrap = h('label', 'm-check-row');
    var remember = h('input', 'm-check');
    remember.type = 'checkbox';
    rememberWrap.appendChild(remember);
    rememberWrap.appendChild(h('span', null, 'افتكرني على الجهاز (٣٠ يوم)'));
    card.appendChild(fCode);
    card.appendChild(fWho);
    card.appendChild(fPin);
    card.appendChild(fEmail);
    card.appendChild(fPass);
    card.appendChild(rememberWrap);

    function paint() {
      var remote = M.mode === 'supabase';
      var admin = (M.mode === 'api' && role === 'admin');
      bM.classList.toggle('on', role === 'manager');
      bT.classList.toggle('on', role === 'teacher');
      if (bA) bA.classList.toggle('on', admin);
      fEmail.style.display = (remote || admin) ? '' : 'none';
      fPass.style.display = (remote || admin) ? '' : 'none';
      fCode.style.display = (remote || admin) ? 'none' : '';
      fWho.style.display = (!remote && M.mode !== 'api' && role === 'teacher') ? '' : 'none';
      fPin.style.display = (remote || admin) ? 'none' : '';
      rememberWrap.style.display = (M.mode === 'api') ? '' : 'none';
      if (M.mode === 'api') remember.checked = !!remember.checked;
    }
    paint();

    var msg = h('div', 'm-auth-msg');
    card.appendChild(msg);
    var goBtn = btn('دخول', 'teal wide', function () {
      msg.textContent = '';
      goBtn.disabled = true;
      var o = (M.mode === 'supabase' || (M.mode === 'api' && role === 'admin'))
        ? { role: 'admin', email: email.value, password: pass.value, remember: remember.checked }
        : { role: role, code: code.value, pin: pin.value, who: who.value, remember: remember.checked };
      M.db.signIn(o).then(function (s) {
        M.sessionWrite(s);
        boot();
      }).catch(function (e) {
        var m0 = (e && e.message) || 'مش عارف أدخّلك';
        if (M.mode !== 'api') m0 = 'مفيش اتصال بالسيرفر (وضع محلي) — ' + m0;
        msg.textContent = m0;
        goBtn.disabled = false;
      });
    });
    goBtn.classList.add('m-auth-go');
    card.appendChild(goBtn);

    /* بيانات النسخة التجريبية: بس لو ?demo=1 — مش على صفحة عامة */
    var demoOn = false;
    try { demoOn = /[?&]demo=1\b/.test((location.search || '') + '&' + (location.hash || '')); } catch (e) {}
    if (demoOn && M.mode === 'local' && M.db.demoHint) {
      var hint = M.db.demoHint();
      if (hint) {
        card.appendChild(h('div', 'm-auth-hint',
          'نسخة تجريبية — كود الحضانة <bdi class="m-ltr">' + hint.code + '</bdi> والرمز <bdi class="m-ltr">' + hint.pin + '</bdi><br>' +
          'معلمة: <b>' + hint.teacher + '</b> برمز <bdi class="m-ltr">' + hint.teacherPin + '</bdi>'));
      }
    }
    wrap.appendChild(card);
    root.appendChild(wrap);
    code.focus();
  }

  /* ---------- الإقلاع ---------- */
  function boot() {
    M.sessionRead();
    if (!M.session) { signIn(); return; }
    chrome();
    render();
  }
  M.boot = boot;

  function start() {
    Promise.resolve(M.init()).then(function () {
      if (M.mode === 'supabase' && M.db._restore) M.db._restore();
      window.addEventListener('hashchange', render);
      boot();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
