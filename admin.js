/* لوحة السوبر أدمن — الشل والشاشات
   ------------------------------------------------------------------
   ملف مستقل. بيكلّم Admin.db بس (admin-data.js)، ومش بيلمس أي ملف
   من ملفات التطبيق ولا لوحة الحضانة.
*/
(function () {
  'use strict';
  var A = window.Admin, M = window.Mgr;
  if (!A) return;

  /* ================= أدوات الواجهة ================= */
  function h(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function btn(label, cls, fn, attrs) {
    var b = h('button', 'm-btn ' + (cls || ''), label);
    b.type = 'button';
    if (fn) b.onclick = fn;
    if (attrs) for (var k in attrs) b.setAttribute(k, attrs[k]);
    return b;
  }
  function inp(attrs) {
    var i = h('input', 'm-input');
    i.type = 'text';
    if (attrs) for (var k in attrs) i.setAttribute(k, attrs[k]);
    return i;
  }
  function sel(options, value, attrs) {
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
  function field(label, node) {
    var w = h('label', 'm-field');
    w.appendChild(h('span', 'm-label', label));
    w.appendChild(node);
    return w;
  }
  var toastT = null;
  function toast(msg, kind) {
    var t = document.getElementById('m-toast');
    if (!t) { t = h('div', 'm-toast'); t.id = 'm-toast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.className = 'm-toast on' + (kind ? ' ' + kind : '');
    clearTimeout(toastT);
    toastT = setTimeout(function () { t.className = 'm-toast'; }, 2800);
  }
  function confirmBox(msg, onYes, yesLabel) {
    var ov = h('div', 'm-ov');
    var box = h('div', 'm-box');
    box.appendChild(h('div', 'm-box-t', msg));
    var row = h('div', 'm-box-b');
    row.appendChild(btn(yesLabel || 'أيوه', 'danger', function () { ov.remove(); onYes(); }));
    row.appendChild(btn('لأ', 'ghost', function () { ov.remove(); }));
    box.appendChild(row);
    ov.appendChild(box);
    ov.onclick = function (e) { if (e.target === ov) ov.remove(); };
    document.body.appendChild(ov);
  }
  function errBox(e) {
    var msg = (e && e.message) || 'حصلت مشكلة';
    if (e && e.code === 'no_session') msg = 'الجلسة انتهت — ادخل تاني';
    toast(msg, 'bad');
  }
  function money(n) {
    n = +n || 0;
    var s = (Math.round(n * 100) / 100).toFixed(n % 1 ? 2 : 0);
    return s + ' ج';
  }
  function dateShort(s) {
    if (!s) return '—';
    var p = String(s).slice(0, 10).split('-');
    return p.length === 3 ? (p[2] + '/' + p[1] + '/' + p[0].slice(2)) : String(s);
  }
  function tag(n) { return h('span', 'm-tag ' + n.cls, n.name); }
  function statusTag(row) { return tag({ cls: row.status_cls, name: row.status_name }); }
  function daysText(d) {
    if (d == null) return '—';
    if (d > 0) return 'باقي ' + d + ' يوم';
    if (d === 0) return 'آخر يوم النهاردة';
    return 'فات ' + Math.abs(d) + ' يوم';
  }
  function tbl(cols, rows, renderRow, empty) {
    if (!rows.length) return h('div', 'm-empty', empty || 'مفيش حاجة هنا');
    var t = h('table', 'm-table');
    var thead = h('thead');
    var tr = h('tr');
    cols.forEach(function (c) { tr.appendChild(h('th', null, c)); });
    thead.appendChild(tr); t.appendChild(thead);
    var tb = h('tbody');
    rows.forEach(function (r) {
      var row = renderRow(r);
      if (row) tb.appendChild(row);
    });
    t.appendChild(tb);
    return t;
  }
  function td(label, html, cls) {
    var c = h('td' + (cls ? '.' + cls.split(' ').join('.') : ''), null, html == null ? '' : html);
    c.setAttribute('data-l', label || '');
    return c;
  }

  A.ui = { h: h, btn: btn, inp: inp, sel: sel, field: field, toast: toast, confirm: confirmBox,
    errBox: errBox, money: money, dateShort: dateShort, tag: tag, statusTag: statusTag,
    daysText: daysText, tbl: tbl, td: td };

  /* ================= الحالة والراوتر ================= */
  var TABS = [
    { k: 'home', t: 'نظرة عامة', e: '📊' },
    { k: 'nurseries', t: 'الحضانات', e: '🏫' },
    { k: 'subs', t: 'الاشتراكات', e: '📄' },
    { k: 'pay', t: 'حالة الدفع', e: '💳' },
    { k: 'renew', t: 'التجديد', e: '🔁' },
    { k: 'hold', t: 'التعليق', e: '⏸' },
    { k: 'refs', t: 'أكواد الإحالة', e: '🎁' },
    { k: 'report', t: 'تقرير الخصومات', e: '🧾' },
    { k: 'policy', t: 'الخصوصية', e: '🔒' }
  ];
  A.TABS = TABS;
  A.screens = {};
  A.state = { q: '', status: 'all', from: null, to: null };

  function route() {
    var raw = (location.hash || '').replace(/^#\/?/, '');
    var parts = raw.split('/');
    var tab = parts[0] || 'home';
    return { tab: tab, id: parts[1] || null };
  }

  function chrome() {
    var root = document.getElementById('adm-root');
    root.innerHTML = '';
    var head = h('header', 'm-head');
    var logo = h('a', 'm-logo');
    logo.href = '#/home';
    logo.innerHTML = '<b>عالم حمزة</b><span>السوبر أدمن</span>';
    head.appendChild(logo);
    var mid = h('div', 'm-head-mid');
    mid.innerHTML = '<span class="m-nur">لوحة إدارة الاشتراكات والحضانات</span>' +
      '<span class="m-mode' + (A.mode === 'local' ? ' loc' : '') + '">' + A.modeLabel() + '</span>';
    head.appendChild(mid);
    var left = h('div', 'm-head-left');
    var who = h('div', 'm-who');
    who.innerHTML = '<i>🛡</i><b>' + ((A.session && A.session.name) || '') + '</b>';
    left.appendChild(who);
    left.appendChild(btn('خروج', 'ghost sm', function () {
      A.db.signOut().then(function () { A.sessionWrite(null); boot(); });
    }));
    head.appendChild(left);
    root.appendChild(head);

    var nav = h('nav', 'm-nav');
    nav.id = 'adm-nav';
    TABS.forEach(function (t) {
      var a = h('a', 'm-tab');
      a.href = '#/' + t.k;
      a.dataset.tab = t.k;
      a.innerHTML = '<b>' + t.e + '</b><span>' + t.t + '</span>';
      nav.appendChild(a);
    });
    root.appendChild(nav);
    var main = h('main', 'm-main');
    main.id = 'adm-main';
    root.appendChild(main);
  }

  function render() {
    if (!A.session) { signIn(); return; }
    var r = route();
    var nav = document.getElementById('adm-nav');
    if (!nav) { chrome(); nav = document.getElementById('adm-nav'); }
    Array.prototype.forEach.call(nav.querySelectorAll('.m-tab'), function (a) {
      a.classList.toggle('on', a.dataset.tab === r.tab || (r.tab === 'nursery' && a.dataset.tab === 'nurseries'));
    });
    var main = document.getElementById('adm-main');
    main.innerHTML = '';
    main.className = 'm-main adm-' + r.tab;
    var fn = A.screens[r.tab];
    if (!fn) { main.appendChild(h('div', 'm-card', 'الشاشة دي لسه')); return; }
    try {
      var view = fn(main, r.id);
      if (view) main.appendChild(view);
    } catch (e) {
      main.appendChild(h('div', 'm-card', 'حصل خطأ في الشاشة: ' + ((e && e.message) || e)));
    }
    window.scrollTo(0, 0);
  }
  A.render = render;
  A.go = function (tab, id) { location.hash = '#/' + tab + (id ? '/' + id : ''); };

  function signIn() {
    var root = document.getElementById('adm-root');
    root.innerHTML = '';
    var wrap = h('div', 'm-auth');
    var card = h('div', 'm-auth-card');
    card.appendChild(h('div', 'm-auth-logo', 'عالم حمزة'));
    card.appendChild(h('div', 'm-auth-sub', 'السوبر أدمن — اشتراكات الحضانات'));
    var pin = inp({ placeholder: 'رمز السوبر أدمن', type: 'password', inputmode: 'numeric', autocomplete: 'off' });
    var email = inp({ placeholder: 'الإيميل', type: 'email', autocomplete: 'username' });
    var pass = inp({ placeholder: 'كلمة السر', type: 'password', autocomplete: 'current-password' });
    var remote = (A.mode === 'supabase' || A.mode === 'api');
    if (remote) { card.appendChild(field('الإيميل', email)); card.appendChild(field('كلمة السر', pass)); }
    else card.appendChild(field('الرمز', pin));
    var msg = h('div', 'm-auth-msg');
    card.appendChild(msg);
    var go = btn('دخول', 'teal wide', function () {
      msg.textContent = '';
      go.disabled = true;
      var o = remote ? { email: email.value, password: pass.value } : { pin: pin.value };
      A.db.signIn(o).then(function (s) { A.sessionWrite(s); boot(); })
        .catch(function (e) { msg.textContent = (e && e.message) || 'مش عارف أدخّلك'; go.disabled = false; });
    });
    go.classList.add('m-auth-go');
    card.appendChild(go);
    if (!remote) {
      card.appendChild(h('div', 'm-auth-hint', 'نسخة محلية — الرمز <bdi class="m-ltr">' + A.db.demoPin() + '</bdi>'));
    }
    wrap.appendChild(card);
    root.appendChild(wrap);
    if (remote) email.focus(); else pin.focus();
  }

  function boot() {
    A.sessionRead();
    if (!A.session) { signIn(); return; }
    chrome();
    render();
  }
  A.boot = boot;

  function start() {
    A.init();
    A.probeApi().then(function () {
      if (A.db && A.db._restore) A.db._restore();
      window.addEventListener('hashchange', render);
      boot();
    }).catch(function () { window.addEventListener('hashchange', render); boot(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
