/* لوحة السوبر أدمن — نسخة السيرفر (API حقيقي)
   نفس واجهة Admin.db المحلية بالحرف، فالشاشات ما بتتغيرش.
   كل حاجة بتروح على /api/billing بتوكن السوبر أدمن.
   مفيش أي بيانات اشتراكات بتتخزن في المتصفح هنا.
*/
(function () {
  'use strict';
  var A = window.Admin, M = window.Mgr;
  if (!A) return;
  var TOKEN_KEY = 'rodaty.admin.token';

  function iso(d) { var x = d || new Date(); return x.toISOString().slice(0, 10); }
  function addMonths(s, n) {
    var d = new Date(String(s).slice(0, 10) + 'T12:00:00'), day = d.getDate();
    d.setDate(1); d.setMonth(d.getMonth() + n);
    var last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    d.setDate(Math.min(day, last));
    return iso(d);
  }

  A.ApiDB = function (cfg) {
    var base = String((cfg && cfg.url) || '').replace(/\/+$/, '');
    var token = null;
    var db = {};
    db.kind = 'api';

    function readToken() {
      try {
        var raw = localStorage.getItem(TOKEN_KEY);
        if (!raw) return null;
        var o = JSON.parse(raw);
        if (o && o.t && o.exp && o.exp > Date.now()) { token = o.t; return o; }
      } catch (e) {}
      return null;
    }
    function saveToken(t) {
      token = t;
      try {
        if (t) localStorage.setItem(TOKEN_KEY, JSON.stringify({ t: t, exp: Date.now() + 12 * 3600 * 1000 }));
        else localStorage.removeItem(TOKEN_KEY);
      } catch (e) {}
    }
    function call(method, path, body) {
      return fetch(base + path, {
        method: method,
        headers: Object.assign({ 'content-type': 'application/json' },
          token ? { authorization: 'Bearer ' + token } : {}),
        body: body ? JSON.stringify(body) : undefined
      }).then(function (r) {
        return r.text().then(function (t) {
          var d = null;
          try { d = t ? JSON.parse(t) : null; } catch (e) { d = null; }
          if (!r.ok) {
            var code = (d && d.error) || ('http_' + r.status);
            var e2 = M.err(code, ({
              other_nursery: 'الحضانة دي مش بتاعتك',
              forbidden: 'مش مسموح لك بالإجراء ده',
              unauthorized: 'الجلسة انتهت — ادخل تاني',
              bad_credentials: 'الإيميل أو كلمة السر غلط',
              referrals_disabled: 'الإحالة موقوفة لحد ما الأرقام تتقرر',
              already_activated: 'الحضانة متفعلة قبل كده',
              need_ref_or_receipt: 'اكتب رقم مرجع إنستاباي أو ارفع الإيصال'
            })[code] || code);
            e2.code = code; e2.status = r.status;
            throw e2;
          }
          return d;
        });
      });
    }

    db.probe = function () {
      return fetch(base + '/api/health', { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { return !!(j && j.ok); })
        .catch(function () { return false; });
    };
    db._restore = function () { return readToken(); };

    db.signIn = function (o) {
      o = o || {};
      if (!o.email || !o.password) return Promise.reject(M.err('bad_login', 'اكتب الإيميل وكلمة السر'));
      return call('POST', '/api/login', { email: o.email, password: o.password }).then(function (d) {
        if (!d || !d.token) throw M.err('bad_login', 'الإيميل أو كلمة السر غلط');
        saveToken(d.token);
        var me = d.me || {};
        if (me.role !== 'superadmin') { saveToken(null); throw M.err('not_admin', 'الحساب ده مش سوبر أدمن'); }
        var s = { role: 'superadmin', name: me.name || me.email || 'سوبر أدمن', email: o.email, token: d.token };
        A.sessionWrite(s);
        return s;
      });
    };
    db.signOut = function () { saveToken(null); A.sessionWrite(null); return Promise.resolve(true); };
    db.demoPin = function () { return null; };

    db.list = function () {
      return call('GET', '/api/billing/subscriptions').then(function (d) {
        return (d.subscriptions || []).map(function (s) {
          var out = A.clone(s);
          out.id = s.nursery_id;
          out.name = s.nursery_name || s.nursery_id;
          out.code = s.nursery_code || '';
          out.status_now = s.status || 'pending';
          out.status_name = (A.STATUS[out.status_now] || {}).name || out.status_now;
          out.status_cls = (A.STATUS[out.status_now] || {}).cls || 'miss';
          out.children_count = s.children_count || 0;
          out.suggest = { plan: s.plan, price: s.price, child_limit: s.child_limit };
          out.grants = []; out.credit = 0; out.families = [];
          out.referrals_in = 0; out.referrals_out = 0;
          out.paid_total = 0; out.discount_total = 0;
          return out;
        });
      });
    };
    db.get = function (id) {
      return db.list().then(function (rows) {
        var r = rows.filter(function (x) { return x.id === id; })[0];
        if (!r) throw M.err('missing', 'الحضانة مش موجودة');
        return r;
      });
    };
    db.stats = function () {
      return db.list().then(function (rows) {
        var by = {};
        rows.forEach(function (r) { by[r.status_now] = (by[r.status_now] || 0) + 1; });
        var mrr = rows.filter(function (r) { return r.status_now === 'active'; })
          .reduce(function (s, r) { return s + (+r.price || 0); }, 0);
        var due = rows.filter(function (r) {
          return (r.status_now === 'active' || r.status_now === 'overdue') && r.days_left != null && r.days_left <= 7;
        }).length;
        return { total: rows.length, by: by, mrr: mrr, fam_mrr: 0, due_soon: due,
          trials_soon: 0, families: 0, rows: rows };
      });
    };

    db.activate = function (id, o) {
      return call('POST', '/api/billing/activate', { nursery_id: id, children_count: (o && o.children_count) || 0 })
        .then(function () { return db.get(id); });
    };
    db.suspend = function (id, reason) {
      return call('POST', '/api/billing/suspend', { nursery_id: id, reason: reason }).then(function () { return db.get(id); });
    };
    db.resume = function (id) {
      return call('POST', '/api/billing/resume', { nursery_id: id }).then(function () { return db.get(id); });
    };
    db.pay = function (id, o) {
      o = o || {};
      return call('POST', '/api/billing/payments', {
        nursery_id: id, amount: +o.amount || 0, months: +o.months || 1,
        ref: o.ref || '', receipt_url: o.receipt_url || '', note: o.note || ''
      }).then(function (d) {
        return call('POST', '/api/billing/payments/' + d.payment.id + '/approve', {});
      }).then(function (d) {
        return db.get(id).then(function (n) { return { payment: d.payment, nursery: n }; });
      });
    };
    db.setPlan = function () {
      return Promise.reject(M.err('no_endpoint', 'تغيير الخطة من السيرفر لسه مش متاح — بيتم من الإعداد'));
    };
    db.updateNursery = function () {
      return Promise.reject(M.err('no_endpoint', 'بيانات الحضانة بتتعدل من لوحة المديرة'));
    };
    db.createNursery = function () {
      return Promise.reject(M.err('no_endpoint', 'إنشاء حضانة بيتم من مسار التسجيل'));
    };
    db.cancel = function (id) { return db.suspend(id, 'إلغاء'); };

    db.referrals = function () {
      return call('GET', '/api/billing/referrals').then(function (d) { return d.referrals || []; });
    };
    db.useCode = function (code, target) {
      return call('POST', '/api/billing/referrals/use', { code: code, nursery_id: target && target.nursery_id });
    };
    db.childCode = function (nurseryId, childRef) {
      return call('POST', '/api/billing/referrals', { nursery_id: nurseryId, kind: 'child', child_ref: childRef });
    };

    db.report = function (o) {
      return call('GET', '/api/billing/payments').then(function (d) {
        o = o || {};
        var from = o.from || addMonths(iso(), -1), to = o.to || iso();
        var rows = (d.payments || []).filter(function (p) {
          var at = String(p.paid_at || p.created_at || '').slice(0, 10);
          return at >= from && at <= to;
        });
        var by = {};
        rows.forEach(function (p) {
          var k = p.nursery_id;
          by[k] = by[k] || { id: k, name: k, status: '', payments: 0, gross: 0, discount: 0, net: 0, free_months: 0, brought: 0, came_from: 0 };
          by[k].payments += 1;
          by[k].gross += +p.amount || 0;
          if (p.status === 'approved') by[k].net += +p.amount || 0;
        });
        var list = Object.keys(by).map(function (k) { return by[k]; });
        var tot = list.reduce(function (a, r) {
          a.gross += r.gross; a.net += r.net; a.payments += r.payments; return a;
        }, { gross: 0, net: 0, discount: 0, payments: 0, brought: 0, free_months: 0,
             family_gross: 0, family_discount: 0, family_net: 0, family_payments: 0 });
        return { from: from, to: to, rows: list, totals: tot, families: [] };
      });
    };
    db.log = function () { return Promise.resolve([]); };
    db.consents = function () { return Promise.resolve([]); };
    db.addConsent = function () { return Promise.reject(M.err('no_endpoint', 'سجل الموافقات لسه على السيرفر مش متاح')); };
    db.families = function () { return Promise.resolve([]); };
    db.familyPay = function () { return Promise.reject(M.err('no_endpoint', 'اشتراك الأسرة لسه على السيرفر مش متاح')); };
    db.settings = function () { return Promise.resolve({}); };
    db.saveSettings = function () { return Promise.reject(M.err('no_endpoint', 'الأسعار بتتظبط من إعداد السيرفر')); };
    db.exportAll = function () {
      return Promise.all([db.list(), call('GET', '/api/billing/payments'), db.referrals()])
        .then(function (a) { return { v: 1, nurseries: a[0], payments: (a[1].payments || []), referrals: a[2] }; });
    };
    db.importAll = function () { return Promise.reject(M.err('no_import', 'الاستيراد في الوضع المحلي بس')); };
    db.reset = function () { return Promise.reject(M.err('no_reset', 'مش متاح على السيرفر')); };
    return db;
  };
})();
