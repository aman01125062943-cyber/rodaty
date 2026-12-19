/* لوحة السوبر أدمن — عالم حمزة
   ------------------------------------------------------------------
   طبقة بيانات واحدة لكل الشاشات (نفس فكرة manager-data.js):
   الشاشات بتكلّم Admin.db بس. تخزين محلي (localStorage) أو سوبابيز.
   مفيش أي تعديل على ملفات التطبيق ولا على لوحة الحضانة.

   القواعد المالية كلها في Admin.rules — مكتوبة مرة واحدة ومتختبرة،
   والشاشات بتعرض نتيجتها مش بتحسبها.
*/
(function () {
  'use strict';
  var M = window.Mgr || (window.Mgr = {});
  var A = window.Admin = window.Admin || {};

  A.VERSION = '1';
  A.KEY = 'rodaty.admin.v1';
  A.SESSION = 'rodaty.admin.session';
  A.DEMO_PIN = '2468';

  /* ================= القواعد ================= */
  var R = A.rules = {
    trial_days: 14,          /* التجربة بتبدأ بتفعيل المديرة */
    grace_days: 5,           /* بعد آخر يوم مدفوع: ٥ أيام سماح */
    launch_slots: 10,        /* أول ١٠ حضانات: سعر الإطلاق مثبّت ١٢ شهر */
    lock_months: 12,
    family_price: 29,
    family_launch_price: 29,
    price: { launch: 199, standard: 250, large: 349 },
    band: { small: 50, medium: 100 },   /* لحد ٥٠ · ٥١–١٠٠ · فوق ١٠٠ */
    referral: {
      nursery: { referrer: { kind: 'free_month', months: 1 }, referred: { kind: 'pct', pct: 20, months: 3 } },
      child:   { referrer: { kind: 'free_month', months: 1 }, referred: { kind: 'pct', pct: 50, months: 1 } }
    }
  };

  /* ---------- تواريخ (كلها نص YYYY-MM-DD بتوقيت القاهرة) ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(s) {
    if (!s) return null;
    var p = String(s).slice(0, 10).split('-');
    if (p.length !== 3) return null;
    return new Date(+p[0], +p[1] - 1, +p[2], 12, 0, 0);
  }
  R.today = function () { return iso(new Date()); };
  R.addDays = function (s, n) { var d = parse(s) || new Date(); d.setDate(d.getDate() + n); return iso(d); };
  R.addMonths = function (s, n) {
    var d = parse(s) || new Date();
    var day = d.getDate();
    d.setDate(1);
    d.setMonth(d.getMonth() + n);
    var last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    d.setDate(Math.min(day, last));
    return iso(d);
  };
  R.daysBetween = function (a, b) {
    var x = parse(a), y = parse(b);
    if (!x || !y) return null;
    return Math.round((y - x) / 86400000);
  };
  R.daysLeft = function (s) { return s ? R.daysBetween(R.today(), s) : null; };

  /* ---------- السعر ----------
     فوق ١٠٠ طفل: عرض خاص (null). ٥١–١٠٠: ٣٤٩.
     لحد ٥٠: سعر الإطلاق ١٩٩ لو فيه مكان في أول ١٠، وإلا ٢٥٠. */
  /* الأسعار بتتقرا من إعداد واحد في اللوحة — تغييرها مش محتاج كود */
  A.prices = function () {
    var st = (A.store && A.store.settings) || {};
    return {
      launch: st.price_launch != null ? +st.price_launch : R.price.launch,
      standard: st.price_standard != null ? +st.price_standard : R.price.standard,
      large: st.price_large != null ? +st.price_large : R.price.large,
      family: st.family_price != null ? +st.family_price : R.family_price
    };
  };
  R.priceFor = function (children, launchUsed) {
    var c = +children || 0, P = A.prices();
    if (c > R.band.medium) return { plan: 'custom', price: null, child_limit: null };
    if (c > R.band.small) return { plan: 'large', price: P.large, child_limit: R.band.medium };
    if (launchUsed < R.launch_slots) return { plan: 'launch', price: P.launch, child_limit: R.band.small };
    return { plan: 'standard', price: P.standard, child_limit: R.band.small };
  };

  /* ---------- الحالة ----------
     محسوبة من التواريخ، مش مخزّنة: pending ← trial ← active ← overdue ← readonly */
  R.statusOf = function (n, today) {
    today = today || R.today();
    if (!n) return 'missing';
    if (n.status === 'suspended') return 'suspended';
    if (n.status === 'cancelled') return 'cancelled';
    if (!n.activated_at) return 'pending';
    if (n.status === 'trial') {
      var t = R.daysLeft(n.trial_ends_at);
      if (t != null && t < 0) return 'readonly';
      return 'trial';
    }
    if (n.paid_until) {
      var d = R.daysLeft(n.paid_until);
      if (d >= 0) return 'active';
      if (d >= -R.grace_days) return 'overdue';
      return 'readonly';
    }
    return 'pending';
  };
  A.STATUS = {
    pending:  { name: 'لسه ما اتفعّلتش', cls: 'miss',   hint: 'مستنية تفعيل المديرة' },
    trial:    { name: 'تجربة',           cls: 'teal',   hint: '١٤ يوم مجانًا' },
    active:   { name: 'مشترك',           cls: 'ok',     hint: 'مدفوع' },
    overdue:  { name: 'متأخر',           cls: 'warn',   hint: 'في فترة السماح' },
    readonly: { name: 'قراءة فقط',        cls: 'bad',    hint: 'البيانات للقراءة والتصدير' },
    suspended:{ name: 'معلّق',           cls: 'bad',    hint: 'موقوف من السوبر أدمن' },
    cancelled:{ name: 'ملغي',            cls: 'miss',   hint: '' }
  };
  R.canUse = function (n) {
    var s = R.statusOf(n);
    return s === 'trial' || s === 'active' || s === 'overdue';
  };

  /* ================= التخزين ================= */
  A.store = null;
  A.mode = null;

  function readLocal() {
    try {
      var d = JSON.parse(localStorage.getItem(A.KEY) || 'null');
      if (d && d.v === 1) return d;
    } catch (e) {}
    return null;
  }
  function writeLocal(d) {
    try { localStorage.setItem(A.KEY, JSON.stringify(d)); } catch (e) {}
  }
  function clone(o) { return o == null ? o : JSON.parse(JSON.stringify(o)); }
  A.clone = clone;

  function log(d, action, target, detail) {
    d.log = d.log || [];
    d.log.unshift({ at: new Date().toISOString(), actor: (A.session && A.session.name) || 'سوبر أدمن', action: action, target: target || '', detail: detail || '' });
    if (d.log.length > 400) d.log.length = 400;
  }
  A.log = log;

  /* ---------- بيانات البداية: ٥ حضانات بتغطي كل الحالات ---------- */
  function seed() {
    var t = R.today();
    var d = {
      v: 1,
      settings: { trial_days: R.trial_days, grace_days: R.grace_days, family_price: R.family_price, pin: A.DEMO_PIN, instapay: 'amin@instapay' },
      nurseries: [], payments: [], referrals: [], grants: [], credits: [],
      families: [], family_payments: [], consents: [], log: []
    };
    function nur(o) { d.nurseries.push(o); return o; }
    nur({ id: 'nur_1', name: 'حضانة عالم حمزة', code: 'HAMZA-2026', city: 'أسيوط', phone: '01000000001',
      manager_name: 'أ. نورا', children_count: 22, created_at: R.addMonths(t, -2),
      activated_at: R.addMonths(t, -2), status: 'trial', trial_ends_at: R.addDays(t, 9),
      plan: 'launch', price: 199, child_limit: 50, price_locked_until: R.addMonths(t, 10),
      referral_code: 'NUR-HMZ1', source: 'device' });
    nur({ id: 'nur_2', name: 'حضانة النجوم الصغيرة', code: 'NOJOM-11', city: 'أسيوط', phone: '01000000002',
      manager_name: 'أ. هالة', children_count: 41, created_at: R.addMonths(t, -5),
      activated_at: R.addMonths(t, -5), status: 'active', paid_until: R.addDays(t, 18),
      plan: 'launch', price: 199, child_limit: 50, price_locked_until: R.addMonths(t, 7),
      referral_code: 'NUR-NJM2', referred_by: null });
    nur({ id: 'nur_3', name: 'حضانة براعم الدير', code: 'BRAM-7', city: 'ديروط', phone: '01000000003',
      manager_name: 'أ. ماجدة', children_count: 64, created_at: R.addMonths(t, -1),
      activated_at: R.addMonths(t, -1), status: 'active', paid_until: R.addDays(t, 4),
      plan: 'large', price: 349, child_limit: 100, referral_code: 'NUR-BRM3' });
    nur({ id: 'nur_4', name: 'حضانة أطفالنا', code: 'ATF-22', city: 'منفلوط', phone: '01000000004',
      manager_name: 'أ. سامية', children_count: 33, created_at: R.addMonths(t, -4),
      activated_at: R.addMonths(t, -4), status: 'active', paid_until: R.addDays(t, -12),
      plan: 'standard', price: 250, child_limit: 50, referral_code: 'NUR-ATF4' });
    nur({ id: 'nur_5', name: 'حضانة الخطوة الأولى', code: 'KHOT-9', city: 'أسيوط', phone: '01000000005',
      manager_name: 'أ. إيمان', children_count: 12, created_at: R.addDays(t, -3),
      status: 'pending', referral_code: 'NUR-KHT5' });

    /* مدفوعات */
    d.payments.push(
      { id: 'pay_1', nursery_id: 'nur_2', gross: 199, pct: 0, discount: 0, credit: 0, net: 199, months: 1,
        method: 'instapay', ref: 'IP-77120', paid_at: R.addMonths(t, -1), period_from: R.addMonths(t, -1), period_to: R.addDays(t, 18) },
      { id: 'pay_2', nursery_id: 'nur_4', gross: 250, pct: 20, discount: 50, credit: 0, net: 200, months: 1,
        method: 'instapay', ref: 'IP-77305', paid_at: R.addMonths(t, -1), period_from: R.addMonths(t, -1), period_to: R.addDays(t, -12) },
      { id: 'pay_3', nursery_id: 'nur_3', gross: 349, pct: 0, discount: 0, credit: 0, net: 349, months: 1,
        method: 'instapay', ref: 'IP-77001', paid_at: R.addMonths(t, -1), period_from: R.addMonths(t, -1), period_to: R.addDays(t, 4) }
    );
    /* كود إحالة متاح لكل حضانة (نفس اللي بيتعمل لما تتضاف من الشاشة) */
    d.nurseries.forEach(function (n) {
      d.referrals.push({ id: 'ref_' + n.id, code: n.referral_code, kind: 'nursery',
        owner_nursery_id: n.id, status: 'open', created_at: n.created_at });
    });
    /* إحالة: حضانة براعم (nur_3) جابت حضانة أطفالنا (nur_4) */
    var r1 = d.referrals.filter(function (x) { return x.code === 'NUR-BRM3'; })[0];
    r1.id = 'ref_1'; r1.used_by_nursery_id = 'nur_4';
    r1.used_at = R.addMonths(t, -1); r1.status = 'used';
    d.grants.push({ id: 'gr_1', nursery_id: 'nur_4', kind: 'pct', pct: 20, months_left: 2, source: 'ref_1' });
    d.credits.push({ id: 'cr_1', nursery_id: 'nur_3', amount: 349, used_payment_id: null, source: 'ref_1' });
    /* إحالة طفل */
    d.families.push(
      { id: 'fam_1', nursery_id: 'nur_1', child_ref: 'kid_1', code: 'KID-HMZ1', price: 29, status: 'active',
        started_at: R.addMonths(t, -1), paid_until: R.addDays(t, 12) },
      { id: 'fam_2', nursery_id: 'nur_1', child_ref: 'kid_2', code: 'KID-HMZ2', price: 29, status: 'active',
        started_at: R.addMonths(t, -1), paid_until: R.addDays(t, 12) }
    );
    d.referrals.push({
      id: 'ref_2', code: 'KID-HMZ1', kind: 'child', owner_nursery_id: 'nur_1', owner_family_id: 'fam_1',
      used_by_family_id: 'fam_2', used_at: R.addDays(t, -20), status: 'used'
    });
    d.family_payments.push(
      { id: 'fp_1', family_id: 'fam_1', gross: 29, pct: 0, discount: 0, credit: 0, net: 29, months: 1, ref: 'IP-78001', paid_at: R.addMonths(t, -1) },
      { id: 'fp_2', family_id: 'fam_2', gross: 29, pct: 50, discount: 14.5, credit: 0, net: 14.5, months: 1, ref: 'IP-78002', paid_at: R.addDays(t, -20) }
    );
    d.credits.push({ id: 'cr_2', nursery_id: 'nur_1', family: true, family_id: 'fam_1', amount: 29, used_payment_id: null, source: 'ref_2' });
    d.consents.push(
      { id: 'cns_1', nursery_id: 'nur_1', child_ref: 'kid_1', at: R.addMonths(t, -2), by: 'أ. نورا', version: 1 },
      { id: 'cns_2', nursery_id: 'nur_1', child_ref: 'kid_2', at: R.addMonths(t, -2), by: 'أ. نورا', version: 1 }
    );
    log(d, 'seed', 'كل الحضانات', 'بيانات تجريبية');
    return d;
  }
  A.seed = seed;

  A.load = function () {
    if (A.mode === 'supabase') return A.store;
    var d = readLocal();
    if (!d) { d = seed(); writeLocal(d); }
    ['payments', 'referrals', 'grants', 'credits', 'families', 'family_payments', 'consents', 'log'].forEach(function (k) {
      if (!d[k]) d[k] = [];
    });
    if (!d.settings) d.settings = { trial_days: R.trial_days, grace_days: R.grace_days, family_price: R.family_price, pin: A.DEMO_PIN };
    A.store = d;
    return d;
  };
  A.save = function () { if (A.mode !== 'supabase') writeLocal(A.store); return A.store; };

  /* ---------- قراءة الجهاز: الحضانة اللي على المتصفح ده ---------- */
  A.deviceNursery = function () {
    try {
      var d = JSON.parse(localStorage.getItem('rodaty.mgr.v1') || 'null');
      if (!d || !d.nursery) return null;
      return {
        name: d.nursery.name, code: d.nursery.code,
        children_count: (d.children || []).length, classes: (d.classes || []).length
      };
    } catch (e) { return null; }
  };

  /* ---------- تزيين الحضانة بأرقام محسوبة ---------- */
  function launchUsed(d, n) {
    return (d.nurseries || []).filter(function (x) {
      return x.id !== (n && n.id) && x.plan === 'launch' && x.price_locked_until && R.daysLeft(x.price_locked_until) >= 0;
    }).length;
  }
  A.launchUsed = launchUsed;

  A.decorate = function (d, n) {
    var st = R.statusOf(n);
    var out = clone(n);
    out.status_now = st;
    out.status_name = (A.STATUS[st] || {}).name || st;
    out.status_cls = (A.STATUS[st] || {}).cls || 'miss';
    out.days_left = n.status === 'trial' ? R.daysLeft(n.trial_ends_at) : (n.paid_until ? R.daysLeft(n.paid_until) : null);
    out.suggest = R.priceFor(n.children_count, launchUsed(d, n));
    out.grants = (d.grants || []).filter(function (g) { return g.nursery_id === n.id && g.months_left > 0; });
    out.credit = (d.credits || []).filter(function (c) { return c.nursery_id === n.id && !c.family && !c.used_payment_id; })
      .reduce(function (s, c) { return s + (+c.amount || 0); }, 0);
    out.families = (d.families || []).filter(function (f) { return f.nursery_id === n.id; });
    out.referrals_in = (d.referrals || []).filter(function (r) { return r.used_by_nursery_id === n.id; }).length;
    out.referrals_out = (d.referrals || []).filter(function (r) { return r.owner_nursery_id === n.id && r.status === 'used'; }).length;
    out.discount_total = (d.payments || []).filter(function (p) { return p.nursery_id === n.id; })
      .reduce(function (s, p) { return s + (+p.discount || 0) + (+p.credit || 0); }, 0);
    out.paid_total = (d.payments || []).filter(function (p) { return p.nursery_id === n.id; })
      .reduce(function (s, p) { return s + (+p.net || 0); }, 0);
    return out;
  };

  /* ================= التخزين المحلي ================= */
  function LocalDB() {
    var db = {};
    var S = function (v) { return Promise.resolve(v); };
    db.kind = 'local';

    db.signIn = function (o) {
      var d = A.load();
      var pin = String((o && o.pin) || '').trim();
      if (!pin) return Promise.reject(M.err('bad_pin', 'اكتب رمز السوبر أدمن'));
      if (pin !== String((d.settings && d.settings.pin) || A.DEMO_PIN)) return Promise.reject(M.err('bad_pin', 'الرمز غلط'));
      var s = { role: 'superadmin', name: 'أمين (سوبر أدمن)', at: Date.now() };
      A.sessionWrite(s);
      return S(s);
    };
    db.signOut = function () { A.sessionWrite(null); return S(true); };
    db.demoPin = function () { return (A.load().settings || {}).pin || A.DEMO_PIN; };

    db.list = function () {
      var d = A.load();
      return S(d.nurseries.map(function (n) { return A.decorate(d, n); }));
    };
    db.get = function (id) {
      var d = A.load();
      var n = d.nurseries.filter(function (x) { return x.id === id; })[0];
      return n ? S(A.decorate(d, n)) : Promise.reject(M.err('missing', 'الحضانة مش موجودة'));
    };
    db.stats = function () {
      var d = A.load();
      var rows = d.nurseries.map(function (n) { return A.decorate(d, n); });
      var by = {};
      rows.forEach(function (r) { by[r.status_now] = (by[r.status_now] || 0) + 1; });
      var mrr = rows.filter(function (r) { return r.status_now === 'active'; })
        .reduce(function (s, r) { return s + (+r.price || 0); }, 0);
      var famMrr = (d.families || []).filter(function (f) { return f.status === 'active'; })
        .reduce(function (s, f) { return s + (+f.price || 0); }, 0);
      var dueSoon = rows.filter(function (r) {
        return (r.status_now === 'active' || r.status_now === 'overdue') && r.days_left != null && r.days_left <= 7;
      }).length;
      var trialsSoon = rows.filter(function (r) { return r.status_now === 'trial' && r.days_left != null && r.days_left <= 3; }).length;
      return S({ total: rows.length, by: by, mrr: mrr, fam_mrr: famMrr, due_soon: dueSoon, trials_soon: trialsSoon,
        families: (d.families || []).length, rows: rows });
    };

    db.createNursery = function (o) {
      var d = A.load();
      var name = String(o.name || '').trim();
      if (!name) return Promise.reject(M.err('bad_name', 'اكتب اسم الحضانة'));
      var code = String(o.code || '').trim().toUpperCase() || ('NUR-' + Math.floor(1000 + Math.random() * 9000));
      if (d.nurseries.some(function (n) { return n.code === code; })) return Promise.reject(M.err('dup', 'الكود ده مستعمل'));
      var n = {
        id: M.uid('nur'), name: name, code: code,
        city: String(o.city || '').trim(), phone: String(o.phone || '').trim(),
        manager_name: String(o.manager_name || '').trim(),
        children_count: +o.children_count || 0,
        created_at: R.today(), status: 'pending',
        plan: null, price: null, child_limit: null,
        referral_code: 'NUR-' + Math.random().toString(36).slice(2, 6).toUpperCase()
      };
      d.nurseries.push(n);
      d.referrals.push({ id: M.uid('ref'), code: n.referral_code, kind: 'nursery', owner_nursery_id: n.id, status: 'open' });
      if (o.referral_code) {
        var r = d.referrals.filter(function (x) {
          return x.code.toUpperCase() === String(o.referral_code).trim().toUpperCase() && x.status === 'open';
        })[0];
        if (r) applyReferral(d, r, { nursery_id: n.id });
      }
      log(d, 'create', n.name, 'حضانة جديدة');
      A.save();
      return S(A.decorate(d, n));
    };
    db.updateNursery = function (id, patch) {
      var d = A.load();
      var n = d.nurseries.filter(function (x) { return x.id === id; })[0];
      if (!n) return Promise.reject(M.err('missing', 'الحضانة مش موجودة'));
      ['name', 'city', 'phone', 'manager_name', 'note'].forEach(function (k) {
        if (patch && patch[k] != null) n[k] = String(patch[k]).trim();
      });
      if (patch && patch.children_count != null) n.children_count = Math.max(0, +patch.children_count || 0);
      log(d, 'update', n.name, 'تعديل بيانات');
      A.save();
      return S(A.decorate(d, n));
    };

    /* تفعيل المديرة: التجربة ١٤ يوم بتبدأ من هنا */
    db.activate = function (id, o) {
      var d = A.load();
      var n = d.nurseries.filter(function (x) { return x.id === id; })[0];
      if (!n) return Promise.reject(M.err('missing', 'الحضانة مش موجودة'));
      if (n.activated_at && n.status !== 'pending') return Promise.reject(M.err('already', 'الحضانة اتفعّلت قبل كده'));
      if (o && o.children_count != null) n.children_count = Math.max(0, +o.children_count || 0);
      var s = R.priceFor(n.children_count, launchUsed(d, n));
      n.plan = s.plan; n.price = s.price; n.child_limit = s.child_limit;
      if (s.plan === 'launch') n.price_locked_until = R.addMonths(R.today(), R.lock_months);
      n.activated_at = R.today();
      n.status = 'trial';
      n.trial_ends_at = R.addDays(R.today(), R.trial_days);
      log(d, 'activate', n.name, 'تجربة ' + R.trial_days + ' يوم · ' + (s.price ? s.price + ' ج' : 'عرض خاص'));
      A.save();
      return S(A.decorate(d, n));
    };

    db.setPlan = function (id, o) {
      var d = A.load();
      var n = d.nurseries.filter(function (x) { return x.id === id; })[0];
      if (!n) return Promise.reject(M.err('missing', 'الحضانة مش موجودة'));
      if (o.plan) n.plan = o.plan;
      if (o.price != null) n.price = +o.price;
      if (o.child_limit != null) n.child_limit = +o.child_limit;
      if (o.price_locked_until) n.price_locked_until = o.price_locked_until;
      log(d, 'plan', n.name, 'خطة ' + n.plan + ' · ' + n.price + ' ج' + (o.note ? ' · ' + o.note : ''));
      A.save();
      return S(A.decorate(d, n));
    };

    /* تسجيل دفعة: الخصم والاعتماد بيتحسبوا هنا أوتوماتيك */
    db.pay = function (id, o) {
      var d = A.load();
      var n = d.nurseries.filter(function (x) { return x.id === id; })[0];
      if (!n) return Promise.reject(M.err('missing', 'الحضانة مش موجودة'));
      o = o || {};
      var months = Math.max(1, +o.months || 1);
      var price = +n.price || 0;
      if (!price) return Promise.reject(M.err('no_price', 'الحضانة دي عرض خاص — حدّد السعر الأول'));
      var gross = price * months;
      var g = (d.grants || []).filter(function (x) { return x.nursery_id === id && !x.family && x.months_left > 0; })[0];
      var pct = g ? +g.pct : 0;
      var discount = Math.round(gross * pct) / 100;
      var credit = 0;
      var c = (d.credits || []).filter(function (x) { return x.nursery_id === id && !x.family && !x.used_payment_id; })[0];
      if (c) credit = Math.min(+c.amount || 0, gross - discount);
      var net = Math.max(0, Math.round((gross - discount - credit) * 100) / 100);
      var from = (n.paid_until && R.daysLeft(n.paid_until) > 0) ? n.paid_until : R.today();
      var to = R.addMonths(from, months);
      var p = {
        id: M.uid('pay'), nursery_id: id, gross: gross, pct: pct, discount: discount, credit: credit, net: net,
        months: months, method: o.method || 'instapay', ref: String(o.ref || '').trim(),
        paid_at: o.paid_at || R.today(), period_from: from, period_to: to
      };
      d.payments.push(p);
      if (g) g.months_left = Math.max(0, g.months_left - months);
      if (c) c.used_payment_id = p.id;
      n.paid_until = to;
      if (n.status !== 'suspended' && n.status !== 'cancelled') n.status = 'active';
      log(d, 'pay', n.name, net + ' ج · ' + months + ' شهر' + (pct ? ' · خصم ' + pct + '%' : '') + (credit ? ' · شهر مجاني' : ''));
      A.save();
      return S({ payment: p, nursery: A.decorate(d, n) });
    };

    db.suspend = function (id, reason) {
      var d = A.load();
      var n = d.nurseries.filter(function (x) { return x.id === id; })[0];
      if (!n) return Promise.reject(M.err('missing', 'الحضانة مش موجودة'));
      n.status = 'suspended';
      n.suspended_reason = String(reason || '').trim() || 'بدون سبب مكتوب';
      n.suspended_at = R.today();
      log(d, 'suspend', n.name, n.suspended_reason);
      A.save();
      return S(A.decorate(d, n));
    };
    db.resume = function (id) {
      var d = A.load();
      var n = d.nurseries.filter(function (x) { return x.id === id; })[0];
      if (!n) return Promise.reject(M.err('missing', 'الحضانة مش موجودة'));
      n.status = (n.paid_until && R.daysLeft(n.paid_until) >= 0) ? 'active' : 'trial';
      delete n.suspended_reason;
      log(d, 'resume', n.name, 'إعادة تفعيل');
      A.save();
      return S(A.decorate(d, n));
    };
    db.cancel = function (id, reason) {
      var d = A.load();
      var n = d.nurseries.filter(function (x) { return x.id === id; })[0];
      if (!n) return Promise.reject(M.err('missing', 'الحضانة مش موجودة'));
      n.status = 'cancelled';
      n.cancelled_reason = String(reason || '').trim();
      log(d, 'cancel', n.name, n.cancelled_reason);
      A.save();
      return S(A.decorate(d, n));
    };

    /* ---------- الإحالات ---------- */
    function applyReferral(d, r, target) {
      var t = R.today();
      if (r.kind === 'nursery') {
        var ref = d.nurseries.filter(function (x) { return x.id === r.owner_nursery_id; })[0];
        var nw = d.nurseries.filter(function (x) { return x.id === target.nursery_id; })[0];
        if (!ref || !nw) return null;
        r.used_by_nursery_id = nw.id; r.used_at = t; r.status = 'used';
        d.grants.push({ id: M.uid('gr'), nursery_id: nw.id, kind: 'pct',
          pct: R.referral.nursery.referred.pct, months_left: R.referral.nursery.referred.months, source: r.id });
        d.credits.push({ id: M.uid('cr'), nursery_id: ref.id, amount: +ref.price || R.price.standard,
          used_payment_id: null, source: r.id });
        log(d, 'referral', nw.name, 'بكود ' + ref.name + ' · ٢٠٪ ٣ شهور للجديدة وشهر مجاني للمُحيلة');
      } else {
        var fam = d.families.filter(function (x) { return x.id === r.owner_family_id; })[0];
        var nf = d.families.filter(function (x) { return x.id === target.family_id; })[0];
        if (!nf) return null;
        r.used_by_family_id = nf.id; r.used_at = t; r.status = 'used';
        d.grants.push({ id: M.uid('gr'), nursery_id: nf.nursery_id, family_id: nf.id, kind: 'pct',
          pct: R.referral.child.referred.pct, months_left: R.referral.child.referred.months, source: r.id });
        if (fam) {
          d.credits.push({ id: M.uid('cr'), nursery_id: fam.nursery_id, family: true, family_id: fam.id,
            amount: +fam.price || R.family_price, used_payment_id: null, source: r.id });
        }
        log(d, 'referral', (nf.child_ref || 'طفل'), 'كود طفل · ٥٠٪ أول شهر + شهر مجاني لصاحب الكود');
      }
      return r;
    }
    A.applyReferral = applyReferral;

    db.referrals = function () {
      var d = A.load();
      return S(clone(d.referrals || []));
    };
    db.useCode = function (code, target) {
      var d = A.load();
      var c = String(code || '').trim().toUpperCase();
      var r = (d.referrals || []).filter(function (x) { return x.code.toUpperCase() === c && x.status === 'open'; })[0];
      if (!r) return Promise.reject(M.err('bad_code', 'الكود مش موجود أو مستعمل'));
      if (r.kind === 'nursery' && !(target && target.nursery_id)) return Promise.reject(M.err('need_target', 'اختار الحضانة'));
      if (r.kind === 'child' && !(target && target.family_id)) return Promise.reject(M.err('need_target', 'اختار الأسرة'));
      applyReferral(d, r, target);
      A.save();
      return S(clone(r));
    };
    db.childCode = function (nurseryId, childRef, familyId) {
      var d = A.load();
      var code = 'KID-' + Math.random().toString(36).slice(2, 6).toUpperCase();
      var fam = (d.families || []).filter(function (f) { return f.id === familyId; })[0];
      if (!fam) {
        fam = { id: M.uid('fam'), nursery_id: nurseryId, child_ref: String(childRef || ''),
          code: code, price: R.family_price, status: 'active', started_at: R.today(), paid_until: R.today() };
        d.families.push(fam);
      }
      var r = { id: M.uid('ref'), code: code, kind: 'child', owner_nursery_id: nurseryId,
        owner_family_id: fam.id, status: 'open', created_at: R.today() };
      d.referrals.push(r);
      log(d, 'code', nurseryId, 'كود طفل ' + code);
      A.save();
      return S(clone(r));
    };

    /* ---------- الأسر ---------- */
    db.families = function () {
      var d = A.load();
      return S((d.families || []).map(function (f) {
        var n = d.nurseries.filter(function (x) { return x.id === f.nursery_id; })[0] || {};
        var out = clone(f);
        out.nursery_name = n.name || '';
        out.days_left = f.paid_until ? R.daysLeft(f.paid_until) : null;
        out.credit = (d.credits || []).filter(function (c) { return c.family_id === f.id && !c.used_payment_id; })
          .reduce(function (s, c) { return s + (+c.amount || 0); }, 0);
        return out;
      }));
    };
    db.familyPay = function (familyId, o) {
      var d = A.load();
      var f = (d.families || []).filter(function (x) { return x.id === familyId; })[0];
      if (!f) return Promise.reject(M.err('missing', 'الأسرة مش موجودة'));
      o = o || {};
      var months = Math.max(1, +o.months || 1);
      var price = +f.price || R.family_price;
      var gross = price * months;
      var g = (d.grants || []).filter(function (x) { return x.family_id === familyId && x.months_left > 0; })[0];
      var pct = g ? +g.pct : 0;
      var discount = Math.round(gross * pct) / 100;
      var credit = 0;
      var c = (d.credits || []).filter(function (x) { return x.family_id === familyId && !x.used_payment_id; })[0];
      if (c) credit = Math.min(+c.amount || 0, gross - discount);
      var net = Math.max(0, Math.round((gross - discount - credit) * 100) / 100);
      var from = (f.paid_until && R.daysLeft(f.paid_until) > 0) ? f.paid_until : R.today();
      var to = R.addMonths(from, months);
      var p = { id: M.uid('fp'), family_id: familyId, nursery_id: f.nursery_id, gross: gross, pct: pct,
        discount: discount, credit: credit, net: net, months: months, ref: String(o.ref || '').trim(),
        paid_at: o.paid_at || R.today(), period_from: from, period_to: to };
      d.family_payments.push(p);
      if (g) g.months_left = Math.max(0, g.months_left - months);
      if (c) c.used_payment_id = p.id;
      f.paid_until = to;
      f.status = 'active';
      A.save();
      return S(p);
    };

    /* ---------- تقرير الخصومات ---------- */
    db.report = function (o) {
      var d = A.load();
      o = o || {};
      var from = o.from || R.addMonths(R.today(), -1);
      var to = o.to || R.today();
      var inRange = function (x) { return x >= from && x <= to; };
      var rows = d.nurseries.map(function (n) {
        var ps = (d.payments || []).filter(function (p) { return p.nursery_id === n.id && inRange(String(p.paid_at || '').slice(0, 10)); });
        var refs = (d.referrals || []).filter(function (r) {
          return r.owner_nursery_id === n.id && r.status === 'used' && inRange(String(r.used_at || '').slice(0, 10));
        });
        var refsIn = (d.referrals || []).filter(function (r) {
          return r.used_by_nursery_id === n.id && inRange(String(r.used_at || '').slice(0, 10));
        });
        return {
          id: n.id, name: n.name, status: A.STATUS[R.statusOf(n)].name,
          payments: ps.length,
          gross: ps.reduce(function (s, p) { return s + (+p.gross || 0); }, 0),
          discount: ps.reduce(function (s, p) { return s + (+p.discount || 0) + (+p.credit || 0); }, 0),
          net: ps.reduce(function (s, p) { return s + (+p.net || 0); }, 0),
          free_months: ps.filter(function (p) { return (+p.credit || 0) > 0; }).length,
          brought: refs.length, came_from: refsIn.length
        };
      }).filter(function (r) { return r.payments || r.brought || r.came_from; });
      var famP = (d.family_payments || []).filter(function (p) { return inRange(String(p.paid_at || '').slice(0, 10)); });
      var tot = rows.reduce(function (a, r) {
        a.gross += r.gross; a.discount += r.discount; a.net += r.net; a.payments += r.payments;
        a.brought += r.brought; a.free_months += r.free_months; return a;
      }, { gross: 0, discount: 0, net: 0, payments: 0, brought: 0, free_months: 0 });
      tot.family_gross = famP.reduce(function (s, p) { return s + (+p.gross || 0); }, 0);
      tot.family_discount = famP.reduce(function (s, p) { return s + (+p.discount || 0) + (+p.credit || 0); }, 0);
      tot.family_net = famP.reduce(function (s, p) { return s + (+p.net || 0); }, 0);
      tot.family_payments = famP.length;
      return S({ from: from, to: to, rows: rows, totals: tot, families: clone(famP) });
    };

    db.consents = function (nurseryId) {
      var d = A.load();
      var rows = (d.consents || []).filter(function (c) { return !nurseryId || c.nursery_id === nurseryId; });
      var byNur = {};
      d.nurseries.forEach(function (n) { byNur[n.id] = n.name; });
      return S(rows.map(function (c) {
        var o = clone(c); o.nursery_name = byNur[c.nursery_id] || ''; return o;
      }).sort(function (a, b) { return String(b.at).localeCompare(String(a.at)); }));
    };
    db.addConsent = function (o) {
      var d = A.load();
      if (!o || !o.nursery_id) return Promise.reject(M.err('bad_nursery', 'اختار حضانة'));
      if (!o.child_ref) return Promise.reject(M.err('bad_child', 'اكتب كود الطفل'));
      var row = { id: M.uid('cns'), nursery_id: o.nursery_id, child_ref: String(o.child_ref).trim(),
        at: o.at || R.today(), by: String(o.by || (A.session && A.session.name) || ''), version: 1 };
      d.consents.push(row);
      log(d, 'consent', row.child_ref, 'موافقة ولي أمر محفوظة');
      A.save();
      return S(clone(row));
    };

    db.log = function () { return S(clone(A.load().log || [])); };
    db.exportAll = function () { return S(clone(A.load())); };
    db.importAll = function (data) {
      if (!data || data.v !== 1 || !data.nurseries) return Promise.reject(M.err('bad_file', 'الملف مش بتاع اللوحة'));
      A.store = data; A.save();
      return S(true);
    };
    db.reset = function () { A.store = seed(); A.save(); return S(true); };
    db.settings = function () { return S(clone(A.load().settings || {})); };
    db.saveSettings = function (patch) {
      var d = A.load();
      d.settings = d.settings || {};
      for (var k in patch) if (patch[k] != null) d.settings[k] = patch[k];
      A.save();
      return S(clone(d.settings));
    };

    return db;
  }
  A.LocalDB = LocalDB;

  /* ================= التخزين على سوبابيز =================
     نفس واجهة LocalDB. بيتفعّل لو admin.html فيه window.MGR_SUPABASE.
     الجداول في admin-schema.sql. الصلاحيات بـ RLS:
     سوبر أدمن = صف في staff بدور 'superadmin' (is_superadmin()).
  */
  function SupaDB(cfg) {
    var URL = String(cfg.url).replace(/\/+$/, '');
    var KEY = cfg.key, TOKEN = null, ME = null;
    var S = function (v) { return Promise.resolve(v); };
    function hdr(extra) {
      var h = { 'apikey': KEY, 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + (TOKEN || KEY) };
      if (extra) for (var k in extra) h[k] = extra[k];
      return h;
    }
    function rest(path, o) {
      o = o || {};
      var h = hdr(o.headers);
      if (o.prefer) h['Prefer'] = o.prefer;
      return fetch(URL + '/rest/v1/' + path, {
        method: o.method || 'GET', headers: h,
        body: o.body ? JSON.stringify(o.body) : undefined, cache: 'no-store'
      }).then(function (r) {
        return r.text().then(function (t) {
          var d = null;
          try { d = t ? JSON.parse(t) : null; } catch (e) { d = t; }
          if (!r.ok) {
            var e2 = M.err('server', (d && (d.message || d.hint)) || ('HTTP ' + r.status));
            e2.status = r.status; throw e2;
          }
          return d;
        });
      });
    }
    function q(v) { return encodeURIComponent(String(v)); }
    var db = {};
    db.kind = 'supabase';

    db.signIn = function (o) {
      o = o || {};
      if (!o.email || !o.password) return Promise.reject(M.err('bad_login', 'اكتب الإيميل وكلمة السر'));
      return fetch(URL + '/auth/v1/token?grant_type=password', {
        method: 'POST', headers: { 'apikey': KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: o.email, password: o.password })
      }).then(function (r) {
        return r.json().then(function (d) {
          if (!r.ok || !d.access_token) throw M.err('bad_login', 'الإيميل أو كلمة السر غلط');
          TOKEN = d.access_token;
          return rest('staff?select=*&user_id=eq.' + q(d.user.id)).then(function (rows) {
            if (!rows || !rows.length || rows[0].role !== 'superadmin') throw M.err('not_admin', 'الحساب ده مش سوبر أدمن');
            ME = rows[0];
            var s = { role: 'superadmin', name: ME.name || 'سوبر أدمن', token: TOKEN, email: o.email };
            A.sessionWrite(s);
            return s;
          });
        });
      });
    };
    db.signOut = function () { A.sessionWrite(null); TOKEN = null; return S(true); };
    db.demoPin = function () { return null; };
    db._restore = function () {
      var s = null;
      try { s = JSON.parse(localStorage.getItem(A.SESSION) || 'null'); } catch (e) {}
      if (s && s.token) { TOKEN = s.token; A.session = s; return s; }
      return null;
    };

    function load() {
      return Promise.all([
        rest('nurseries?select=*&order=created_at.desc'),
        rest('payments?select=*'), rest('referrals?select=*'),
        rest('grants?select=*'), rest('credits?select=*'),
        rest('families?select=*')
      ]).then(function (a) {
        return { v: 1, settings: {}, nurseries: a[0] || [], payments: a[1] || [], referrals: a[2] || [],
          grants: a[3] || [], credits: a[4] || [], families: a[5] || [], family_payments: [], log: [] };
      });
    }
    A._supaLoad = load;

    db.list = function () { return load().then(function (d) { return d.nurseries.map(function (n) { return A.decorate(d, n); }); }); };
    db.get = function (id) {
      return load().then(function (d) {
        var n = d.nurseries.filter(function (x) { return x.id === id; })[0];
        if (!n) throw M.err('missing', 'الحضانة مش موجودة');
        return A.decorate(d, n);
      });
    };
    db.stats = function () {
      return load().then(function (d) {
        var rows = d.nurseries.map(function (n) { return A.decorate(d, n); });
        var by = {}; rows.forEach(function (r) { by[r.status_now] = (by[r.status_now] || 0) + 1; });
        var mrr = rows.filter(function (r) { return r.status_now === 'active'; })
          .reduce(function (s, r) { return s + (+r.price || 0); }, 0);
        var dueSoon = rows.filter(function (r) {
          return (r.status_now === 'active' || r.status_now === 'overdue') && r.days_left != null && r.days_left <= 7; }).length;
        return { total: rows.length, by: by, mrr: mrr, fam_mrr: 0, due_soon: dueSoon,
          trials_soon: 0, families: (d.families || []).length, rows: rows };
      });
    };
    db.createNursery = function (o) {
      var code = String(o.code || '').trim().toUpperCase() || ('NUR-' + Math.floor(1000 + Math.random() * 9000));
      return rest('nurseries', { method: 'POST', prefer: 'return=representation',
        body: { name: String(o.name || '').trim(), code: code, city: o.city || '', phone: o.phone || '',
          manager_name: o.manager_name || '', status: 'pending',
          referral_code: 'NUR-' + Math.random().toString(36).slice(2, 6).toUpperCase() }
      }).then(function (rows) { return db.get(rows[0].id); });
    };
    db.updateNursery = function (id, patch) {
      var body = {};
      ['name', 'city', 'phone', 'manager_name', 'note', 'children_count'].forEach(function (k) {
        if (patch && patch[k] != null) body[k] = patch[k];
      });
      return rest('nurseries?id=eq.' + q(id), { method: 'PATCH', body: body, prefer: 'return=representation' })
        .then(function () { return db.get(id); });
    };
    db.activate = function (id, o) {
      return load().then(function (d) {
        var n = d.nurseries.filter(function (x) { return x.id === id; })[0];
        if (!n) throw M.err('missing', 'الحضانة مش موجودة');
        var children = (o && o.children_count != null) ? +o.children_count : (+n.children_count || 0);
        var s = R.priceFor(children, launchUsed(d, n));
        var body = { status: 'trial', plan: s.plan, price: s.price, child_limit: s.child_limit,
          activated_at: R.today(), trial_ends_at: R.addDays(R.today(), R.trial_days), children_count: children };
        if (s.plan === 'launch') body.price_locked_until = R.addMonths(R.today(), R.lock_months);
        return rest('nurseries?id=eq.' + q(id), { method: 'PATCH', body: body })
          .then(function () { return db.get(id); });
      });
    };
    db.setPlan = function (id, o) {
      var body = {};
      if (o.plan) body.plan = o.plan;
      if (o.price != null) body.price = +o.price;
      if (o.child_limit != null) body.child_limit = +o.child_limit;
      if (o.price_locked_until) body.price_locked_until = o.price_locked_until;
      return rest('nurseries?id=eq.' + q(id), { method: 'PATCH', body: body }).then(function () { return db.get(id); });
    };
    db.pay = function (id, o) {
      return load().then(function (d) {
        var n = d.nurseries.filter(function (x) { return x.id === id; })[0];
        if (!n) throw M.err('missing', 'الحضانة مش موجودة');
        o = o || {};
        var months = Math.max(1, +o.months || 1), price = +n.price || 0;
        if (!price) throw M.err('no_price', 'حدّد السعر الأول');
        var gross = price * months;
        var g = (d.grants || []).filter(function (x) { return x.nursery_id === id && !x.family_id && x.months_left > 0; })[0];
        var pct = g ? +g.pct : 0, discount = Math.round(gross * pct) / 100, credit = 0;
        var c = (d.credits || []).filter(function (x) { return x.nursery_id === id && !x.family_id && !x.used_payment_id; })[0];
        if (c) credit = Math.min(+c.amount || 0, gross - discount);
        var net = Math.max(0, Math.round((gross - discount - credit) * 100) / 100);
        var from = (n.paid_until && R.daysLeft(n.paid_until) > 0) ? n.paid_until : R.today();
        var to = R.addMonths(from, months);
        return rest('payments', { method: 'POST', prefer: 'return=representation',
          body: { nursery_id: id, gross: gross, pct: pct, discount: discount, credit: credit, net: net,
            months: months, method: o.method || 'instapay', ref: o.ref || '', paid_at: o.paid_at || R.today(),
            period_from: from, period_to: to }
        }).then(function () {
          var jobs = [rest('nurseries?id=eq.' + q(id), { method: 'PATCH', body: { paid_until: to, status: 'active' } })];
          if (g) jobs.push(rest('grants?id=eq.' + q(g.id), { method: 'PATCH', body: { months_left: Math.max(0, g.months_left - months) } }));
          if (c) jobs.push(rest('credits?id=eq.' + q(c.id), { method: 'PATCH', body: { used_payment_id: 'used' } }));
          return Promise.all(jobs);
        }).then(function () { return db.get(id); });
      });
    };
    db.suspend = function (id, reason) {
      return rest('nurseries?id=eq.' + q(id), { method: 'PATCH',
        body: { status: 'suspended', suspended_reason: String(reason || '').trim() } }).then(function () { return db.get(id); });
    };
    db.resume = function (id) {
      return rest('nurseries?id=eq.' + q(id), { method: 'PATCH', body: { status: 'active' } }).then(function () { return db.get(id); });
    };
    db.cancel = function (id) {
      return rest('nurseries?id=eq.' + q(id), { method: 'PATCH', body: { status: 'cancelled' } }).then(function () { return db.get(id); });
    };
    db.referrals = function () { return rest('referrals?select=*&order=created_at.desc'); };
    db.useCode = function (code, target) {
      var c = String(code || '').trim().toUpperCase();
      return rest('referrals?select=*&code=eq.' + q(c) + '&status=eq.open').then(function (rows) {
        var r = rows && rows[0];
        if (!r) throw M.err('bad_code', 'الكود مش موجود أو مستعمل');
        return rest('referrals?id=eq.' + q(r.id), { method: 'PATCH', prefer: 'return=representation', body: {
          status: 'used', used_at: R.today(),
          used_by_nursery_id: (target && target.nursery_id) || null,
          used_by_family_id: (target && target.family_id) || null
        } }).then(function (u) {
          var jobs = [];
          if (r.kind === 'nursery') {
            jobs.push(rest('grants', { method: 'POST', body: { nursery_id: target.nursery_id, kind: 'pct', pct: 20, months_left: 3, source: r.id } }));
            jobs.push(rest('credits', { method: 'POST', body: { nursery_id: r.owner_nursery_id, amount: 0, source: r.id } }));
          } else {
            jobs.push(rest('grants', { method: 'POST', body: { nursery_id: null, family_id: target.family_id, kind: 'pct', pct: 50, months_left: 1, source: r.id } }));
          }
          return Promise.all(jobs).then(function () { return u[0]; });
        });
      });
    };
    db.childCode = function (nurseryId, childRef, familyId) {
      var code = 'KID-' + Math.random().toString(36).slice(2, 6).toUpperCase();
      return rest('referrals', { method: 'POST', prefer: 'return=representation',
        body: { code: code, kind: 'child', owner_nursery_id: nurseryId, owner_family_id: familyId || null, status: 'open' }
      }).then(function (r) { return r[0]; });
    };
    db.families = function () {
      return rest('families?select=*').then(function (rows) { return rows || []; });
    };
    db.familyPay = function (familyId, o) {
      o = o || {};
      var months = Math.max(1, +o.months || 1), price = R.family_price, gross = price * months;
      return rest('family_payments', { method: 'POST', prefer: 'return=representation',
        body: { family_id: familyId, gross: gross, pct: 0, discount: 0, credit: 0, net: gross, months: months,
          ref: o.ref || '', paid_at: o.paid_at || R.today() } }).then(function (r) { return r[0]; });
    };
    db.report = function (o) {
      return load().then(function (d) {
        o = o || {};
        var from = o.from || R.addMonths(R.today(), -1), to = o.to || R.today();
        var inR = function (x) { return x >= from && x <= to; };
        var rows = d.nurseries.map(function (n) {
          var ps = (d.payments || []).filter(function (p) { return p.nursery_id === n.id && inR(String(p.paid_at || '').slice(0, 10)); });
          var refs = (d.referrals || []).filter(function (r) { return r.owner_nursery_id === n.id && r.status === 'used' && inR(String(r.used_at || '').slice(0, 10)); });
          return { id: n.id, name: n.name, status: A.STATUS[R.statusOf(n)].name, payments: ps.length,
            gross: ps.reduce(function (s, p) { return s + (+p.gross || 0); }, 0),
            discount: ps.reduce(function (s, p) { return s + (+p.discount || 0) + (+p.credit || 0); }, 0),
            net: ps.reduce(function (s, p) { return s + (+p.net || 0); }, 0),
            free_months: ps.filter(function (p) { return (+p.credit || 0) > 0; }).length,
            brought: refs.length, came_from: 0 };
        }).filter(function (r) { return r.payments || r.brought; });
        var tot = rows.reduce(function (a, r) {
          a.gross += r.gross; a.discount += r.discount; a.net += r.net; a.payments += r.payments;
          a.brought += r.brought; a.free_months += r.free_months; return a;
        }, { gross: 0, discount: 0, net: 0, payments: 0, brought: 0, free_months: 0,
          family_gross: 0, family_discount: 0, family_net: 0, family_payments: 0 });
        return { from: from, to: to, rows: rows, totals: tot, families: [] };
      });
    };
    db.consents = function (nurseryId) {
      var p = 'consents?select=*&order=at.desc' + (nurseryId ? '&nursery_id=eq.' + q(nurseryId) : '');
      return rest(p);
    };
    db.addConsent = function (o) {
      return rest('consents', { method: 'POST', prefer: 'return=representation',
        body: { nursery_id: o.nursery_id, child_ref: o.child_ref, at: o.at || R.today(), by: o.by || '', version: 1 }
      }).then(function (r) { return r[0]; });
    };
    db.log = function () { return rest('admin_log?select=*&order=at.desc&limit=200'); };
    db.exportAll = function () { return load(); };
    db.importAll = function () { return Promise.reject(M.err('no_import', 'الاستيراد في الوضع المحلي بس')); };
    db.reset = function () { return Promise.reject(M.err('no_reset', 'مش متاح على السيرفر')); };
    db.settings = function () { return S({ trial_days: R.trial_days, grace_days: R.grace_days, family_price: R.family_price }); };
    db.saveSettings = function () { return Promise.reject(M.err('no_settings', 'إعدادات السيرفر بتتظبط من SQL')); };
    return db;
  }
  A.SupaDB = SupaDB;

  /* ================= الجلسة والإقلاع ================= */
  A.session = null;
  A.sessionRead = function () {
    try { A.session = JSON.parse(localStorage.getItem(A.SESSION) || 'null'); } catch (e) { A.session = null; }
    return A.session;
  };
  A.sessionWrite = function (s) {
    A.session = s || null;
    try { if (s) localStorage.setItem(A.SESSION, JSON.stringify(s)); else localStorage.removeItem(A.SESSION); } catch (e) {}
  };
  A.init = function () {
    A.sessionRead();
    var cfg = window.MGR_SUPABASE;
    if (cfg && cfg.url && cfg.key) { A.db = SupaDB(cfg); A.mode = 'supabase'; return A.db; }
    var api = window.MGR_API;
    if (api && ('url' in api) && A.ApiDB) { A.db = A.ApiDB(api); A.mode = 'api'; return A.db; }
    A.db = LocalDB(); A.mode = 'local';
    return A.db;
  };
  /* فحص السيرفر: لو مش متاح بنرجع للمحلي وبنقولها في الهيدر — مش بنوهم حد */
  A.probeApi = function () {
    if (A.mode !== 'api' || !A.db || !A.db.probe) return Promise.resolve(A.mode);
    var fallback = function () { A.db = LocalDB(); A.mode = 'local'; return A.mode; };
    try {
      return A.db.probe().then(function (ok) { return ok ? A.mode : fallback(); })
        .catch(fallback);
    } catch (e) { return Promise.resolve(fallback()); }
  };
  A.modeLabel = function () {
    if (A.mode === 'api') return 'متصل بسيرفر الحضانة';
    return A.mode === 'supabase' ? 'متصل بالسيرفر' : 'وضع محلي (بيانات اللوحة على الجهاز ده)';
  };
})();
