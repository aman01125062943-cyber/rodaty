'use strict';
/* الاشتراكات والمدفوعات والإحالات — مسارات مستقلة على نفس الـstore.
   ------------------------------------------------------------------
   القاعدة الحاكمة: كل استعلام بيتفلتر بـ nursery_id جوه السيرفر.
   المديرة مبتشوفش غير حضانتها، ولو بعتت nursery_id لحضانة تانية
   بيرجع 403 other_nursery — نفس نمط الكود الموجود.
   السوبر أدمن (role = superadmin) هو الوحيد اللي بيشوف الكل ويوافق.
*/
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const authLib = require('./auth');
const { hashPassword } = authLib;

const PRICES = {
  launch: +(process.env.PRICE_LAUNCH || 199),
  standard: +(process.env.PRICE_STANDARD || 250),
  large: +(process.env.PRICE_LARGE || 349),
  family: +(process.env.PRICE_FAMILY || 29)
};
const TRIAL_DAYS = +(process.env.TRIAL_DAYS || 14);
const LAUNCH_SLOTS = +(process.env.LAUNCH_SLOTS || 10);
const LOCK_MONTHS = 12;
const REFERRALS_ENABLED = String(process.env.REFERRALS_ENABLED || 'false') === 'true';

function iso(d) {
  const x = d ? new Date(d) : new Date();
  return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
}
function addDays(s, n) { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); }
function addMonths(s, n) {
  const d = new Date(s + 'T12:00:00');
  const day = d.getDate();
  d.setDate(1); d.setMonth(d.getMonth() + n);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return iso(d);
}
function daysLeft(s) {
  if (!s) return null;
  const a = new Date(iso(s) + 'T12:00:00'), b = new Date(iso() + 'T12:00:00');
  return Math.round((a - b) / 86400000);
}
function priceFor(children, launchUsed) {
  const c = +children || 0;
  if (c > 100) return { plan: 'custom', price: null, child_limit: null };
  if (c > 50) return { plan: 'large', price: PRICES.large, child_limit: 100 };
  if (launchUsed < LAUNCH_SLOTS) return { plan: 'launch', price: PRICES.launch, child_limit: 50 };
  return { plan: 'standard', price: PRICES.standard, child_limit: 50 };
}
/* الحالة الفعلية من التواريخ — مش مخزّنة، عشان متبقاش stale */
function stateOf(sub) {
  if (!sub) return 'none';
  if (sub.status === 'suspended') return 'suspended';
  if (sub.status === 'cancelled') return 'cancelled';
  if (!sub.activated_at) return 'pending';
  if (sub.status === 'trial') {
    const d = daysLeft(sub.trial_ends_at);
    return (d != null && d < 0) ? 'readonly' : 'trial';
  }
  if (sub.paid_until) {
    const d = daysLeft(sub.paid_until);
    if (d >= 0) return 'active';
    if (d >= -5) return 'overdue';
    return 'readonly';
  }
  return 'pending';
}

/* ---------- تخزين: ذاكرة للاختبارات، Postgres للإنتاج ---------- */
function billingStore(store) {
  const mem = store.kind === 'memory';
  if (mem) {
    store.db.subscriptions = store.db.subscriptions || [];
    store.db.payments = store.db.payments || [];
    store.db.referrals = store.db.referrals || [];
    store.db.approvals = store.db.approvals || [];
  }
  const q = mem ? null : store.q;
  const uid = () => require('crypto').randomUUID();
  const api = {};
  api.mem = mem;

  api.getSub = async (nurseryId) => {
    if (mem) return store.db.subscriptions.find(s => s.nursery_id === nurseryId) || null;
    const r = await q('select * from subscriptions where nursery_id = $1', [nurseryId]);
    return r[0] || null;
  };
  api.listSubs = async () => {
    if (mem) {
      return store.db.subscriptions.map(s => {
        const n = store.db.nurseries.find(x => x.id === s.nursery_id) || {};
        return Object.assign({}, s, { nursery_name: n.name, nursery_code: n.code });
      });
    }
    return q('select s.*, n.name as nursery_name, n.code as nursery_code from subscriptions s join nurseries n on n.id = s.nursery_id order by s.updated_at desc');
  };
  api.launchUsed = async (exceptId) => {
    const list = await api.listSubs();
    return list.filter(s => s.nursery_id !== exceptId && s.plan === 'launch' && daysLeft(s.price_locked_until) >= 0).length;
  };
  api.saveSub = async (nurseryId, patch) => {
    const cur = await api.getSub(nurseryId);
    if (mem) {
      if (!cur) {
        const row = Object.assign({ id: uid(), nursery_id: nurseryId, status: 'pending', created_at: new Date().toISOString() }, patch);
        store.db.subscriptions.push(row); return row;
      }
      Object.keys(patch).forEach(k => { if (patch[k] !== undefined) cur[k] = patch[k]; });
      cur.updated_at = new Date().toISOString();
      return cur;
    }
    if (!cur) {
      const cols = ['nursery_id'].concat(Object.keys(patch));
      const vals = [nurseryId].concat(Object.keys(patch).map(k => patch[k]));
      const ph = cols.map((_, i) => '$' + (i + 1)).join(',');
      const r = await q('insert into subscriptions (' + cols.join(',') + ') values (' + ph + ') returning *', vals);
      return r[0];
    }
    const keys = Object.keys(patch);
    const sets = keys.map((k, i) => k + ' = $' + (i + 2)).join(', ');
    const r = await q('update subscriptions set ' + sets + ', updated_at = now() where nursery_id = $1 returning *',
      [nurseryId].concat(keys.map(k => patch[k])));
    return r[0];
  };

  api.addPayment = async (row) => {
    const full = Object.assign({ id: uid(), status: 'pending', paid_at: iso(), created_at: new Date().toISOString() }, row);
    if (mem) { store.db.payments.push(full); return full; }
    const keys = Object.keys(full);
    const ph = keys.map((_, i) => '$' + (i + 1)).join(',');
    const r = await q('insert into payments (' + keys.join(',') + ') values (' + ph + ') returning *', keys.map(k => full[k]));
    return r[0];
  };
  api.listPayments = async (nurseryId) => {
    if (mem) return store.db.payments.filter(p => !nurseryId || p.nursery_id === nurseryId);
    if (nurseryId) return q('select * from payments where nursery_id = $1 order by created_at desc', [nurseryId]);
    return q('select * from payments order by created_at desc');
  };
  api.getPayment = async (id) => {
    if (mem) return store.db.payments.find(p => p.id === id) || null;
    const r = await q('select * from payments where id = $1', [id]);
    return r[0] || null;
  };
  api.savePayment = async (id, patch) => {
    if (mem) {
      const p = store.db.payments.find(x => x.id === id);
      if (!p) return null;
      Object.assign(p, patch); return p;
    }
    const keys = Object.keys(patch);
    const sets = keys.map((k, i) => k + ' = $' + (i + 2)).join(', ');
    const r = await q('update payments set ' + sets + ' where id = $1 returning *',
      [id].concat(keys.map(k => patch[k])));
    return r[0] || null;
  };

  api.addReferral = async (row) => {
    const full = Object.assign({ id: uid(), status: 'open', created_at: new Date().toISOString() }, row);
    if (mem) { store.db.referrals.push(full); return full; }
    const keys = Object.keys(full);
    const ph = keys.map((_, i) => '$' + (i + 1)).join(',');
    const r = await q('insert into referrals (' + keys.join(',') + ') values (' + ph + ') returning *', keys.map(k => full[k]));
    return r[0];
  };
  api.listReferrals = async (nurseryId) => {
    if (mem) return store.db.referrals.filter(r => !nurseryId || r.owner_nursery_id === nurseryId);
    if (nurseryId) return q('select * from referrals where owner_nursery_id = $1 order by created_at desc', [nurseryId]);
    return q('select * from referrals order by created_at desc');
  };
  api.referralByCode = async (code) => {
    const c = String(code || '').trim().toUpperCase();
    if (mem) return store.db.referrals.find(r => String(r.code).toUpperCase() === c) || null;
    const r = await q('select * from referrals where upper(code) = $1', [c]);
    return r[0] || null;
  };
  api.saveReferral = async (id, patch) => {
    if (mem) {
      const r = store.db.referrals.find(x => x.id === id);
      if (!r) return null;
      Object.assign(r, patch); return r;
    }
    const keys = Object.keys(patch);
    const sets = keys.map((k, i) => k + ' = $' + (i + 2)).join(', ');
    const r = await q('update referrals set ' + sets + ' where id = $1 returning *',
      [id].concat(keys.map(k => patch[k])));
    return r[0] || null;
  };

  api.addApproval = async (row) => {
    const full = Object.assign({ id: uid(), status: 'pending', created_at: new Date().toISOString() }, row);
    if (mem) { store.db.approvals.push(full); return full; }
    const keys = Object.keys(full);
    const ph = keys.map((_, i) => '$' + (i + 1)).join(',');
    const r = await q('insert into approvals (' + keys.join(',') + ') values (' + ph + ') returning *', keys.map(k => full[k]));
    return r[0];
  };
  api.listApprovals = async (nurseryId) => {
    if (mem) return store.db.approvals.filter(a => !nurseryId || a.nursery_id === nurseryId);
    if (nurseryId) return q('select * from approvals where nursery_id = $1 order by created_at desc', [nurseryId]);
    return q('select * from approvals order by created_at desc');
  };
  return api;
}


/* ---------- تركيب المسارات ---------- */
function ensureBillingSchema(pool) {
  const sql = fs.readFileSync(path.join(__dirname, '..', 'schema-billing.sql'), 'utf8');
  return pool.query(sql).then(() => true).catch((e) => { console.error('billing schema: ' + e.message); return false; });
}

function mount(app, ctx) {
  const store = ctx.store, auth = ctx.auth;
  const B = billingStore(store);
  if (!B.mem && store.pool) ensureBillingSchema(store.pool);

  const superOnly = (req, res, next) =>
    (req.me && req.me.role === 'superadmin') ? next() : res.status(403).json({ error: 'forbidden', why: 'superadmin' });
  const otherNursery = (res) => res.status(403).json({ error: 'other_nursery' });

  function target(req, res, wanted) {
    if (req.me.role === 'superadmin') return wanted || req.me.nursery || null;
    if (wanted && wanted !== req.me.nursery) { otherNursery(res); return null; }
    return req.me.nursery;
  }

  async function shape(nurseryId, sub) {
    const s = sub || await B.getSub(nurseryId);
    const st = stateOf(s);
    return {
      nursery_id: nurseryId, status: st,
      plan: s ? s.plan : null, price: s ? s.price : null,
      child_limit: s ? s.child_limit : null, children_count: s ? s.children_count : 0,
      activated_at: s ? s.activated_at : null, trial_ends_at: s ? s.trial_ends_at : null,
      paid_until: s ? s.paid_until : null, price_locked_until: s ? s.price_locked_until : null,
      days_left: st === 'trial' ? daysLeft(s && s.trial_ends_at) : daysLeft(s && s.paid_until),
      referrals_enabled: REFERRALS_ENABLED
    };
  }

  app.get('/api/billing/me', auth, async (req, res) => {
    const nid = target(req, res, req.query.nursery_id);
    if (!nid) return;
    res.json({ subscription: await shape(nid) });
  });

  app.get('/api/billing/subscriptions', auth, superOnly, async (req, res) => {
    const list = await B.listSubs();
    const out = [];
    for (const s of list) out.push(Object.assign(await shape(s.nursery_id, s), { nursery_name: s.nursery_name, nursery_code: s.nursery_code }));
    res.json({ subscriptions: out, prices: PRICES, trial_days: TRIAL_DAYS, launch_slots: LAUNCH_SLOTS });
  });

  app.post('/api/billing/activate', auth, superOnly, async (req, res) => {
    const nid = target(req, res, (req.body || {}).nursery_id);
    if (!nid) return;
    const cur = await B.getSub(nid);
    if (cur && cur.activated_at && cur.status !== 'pending') return res.status(409).json({ error: 'already_activated' });
    const children = +(req.body || {}).children_count || 0;
    const used = await B.launchUsed(nid);
    const p = priceFor(children, used);
    const today = iso();
    const sub = await B.saveSub(nid, {
      status: 'trial', plan: p.plan, price: p.price, child_limit: p.child_limit,
      children_count: children, trial_days: TRIAL_DAYS,
      activated_at: today, trial_ends_at: addDays(today, TRIAL_DAYS),
      price_locked_until: p.plan === 'launch' ? addMonths(today, LOCK_MONTHS) : null
    });
    await B.addApproval({ nursery_id: nid, kind: 'activation', status: 'approved', decided_by: req.me.name || 'superadmin', decided_at: new Date().toISOString() });
    res.json({ subscription: await shape(nid, sub) });
  });

  app.post('/api/billing/suspend', auth, superOnly, async (req, res) => {
    const nid = target(req, res, (req.body || {}).nursery_id);
    if (!nid) return;
    const sub = await B.saveSub(nid, { status: 'suspended', suspended_reason: String((req.body || {}).reason || '').trim() || 'بدون سبب مكتوب' });
    await B.addApproval({ nursery_id: nid, kind: 'suspend', status: 'approved', decided_by: req.me.name || 'superadmin', note: sub.suspended_reason, decided_at: new Date().toISOString() });
    res.json({ subscription: await shape(nid, sub) });
  });

  app.post('/api/billing/resume', auth, superOnly, async (req, res) => {
    const nid = target(req, res, (req.body || {}).nursery_id);
    if (!nid) return;
    const cur = await B.getSub(nid);
    const back = (cur && cur.paid_until && daysLeft(cur.paid_until) >= 0) ? 'active' : 'trial';
    const sub = await B.saveSub(nid, { status: back, suspended_reason: null });
    await B.addApproval({ nursery_id: nid, kind: 'resume', status: 'approved', decided_by: req.me.name || 'superadmin', decided_at: new Date().toISOString() });
    res.json({ subscription: await shape(nid, sub) });
  });

  app.get('/api/billing/payments', auth, async (req, res) => {
    /* السوبر أدمن من غير nursery_id = كل المدفوعات (شاشة السوبر أدمن) */
    if (req.me.role === 'superadmin' && !req.query.nursery_id) {
      return res.json({ payments: await B.listPayments(null) });
    }
    const nid = target(req, res, req.query.nursery_id);
    if (!nid) return;
    res.json({ payments: await B.listPayments(nid) });
  });

  app.post('/api/billing/payments', auth, async (req, res) => {
    const nid = target(req, res, (req.body || {}).nursery_id);
    if (!nid) return;
    const b = req.body || {};
    if (!b.ref && !b.receipt_url) return res.status(400).json({ error: 'need_ref_or_receipt' });
    const pay = await B.addPayment({
      nursery_id: nid, amount: +b.amount || 0, months: Math.max(1, +b.months || 1),
      ref: String(b.ref || '').trim(), receipt_url: String(b.receipt_url || '').trim(),
      note: String(b.note || '').trim(), created_by: req.me.name || ''
    });
    await B.addApproval({ nursery_id: nid, kind: 'payment', subject_id: pay.id, status: 'pending' });
    res.status(201).json({ payment: pay });
  });

  app.post('/api/billing/payments/:id/approve', auth, superOnly, async (req, res) => {
    const pay = await B.getPayment(req.params.id);
    if (!pay) return res.status(404).json({ error: 'not_found' });
    const cur = await B.getSub(pay.nursery_id);
    const from = (cur && cur.paid_until && daysLeft(cur.paid_until) > 0) ? cur.paid_until : iso();
    const to = addMonths(from, pay.months || 1);
    const done = await B.savePayment(pay.id, { status: 'approved', approved_by: req.me.name || 'superadmin', approved_at: new Date().toISOString(), period_from: from, period_to: to });
    await B.saveSub(pay.nursery_id, { status: 'active', paid_until: to });
    await B.addApproval({ nursery_id: pay.nursery_id, kind: 'payment', subject_id: pay.id, status: 'approved', decided_by: req.me.name || 'superadmin', decided_at: new Date().toISOString() });
    res.json({ payment: done, subscription: await shape(pay.nursery_id) });
  });

  app.post('/api/billing/payments/:id/reject', auth, superOnly, async (req, res) => {
    const pay = await B.getPayment(req.params.id);
    if (!pay) return res.status(404).json({ error: 'not_found' });
    const done = await B.savePayment(pay.id, { status: 'rejected', note: String((req.body || {}).note || '').trim(), approved_by: req.me.name || 'superadmin', approved_at: new Date().toISOString() });
    await B.addApproval({ nursery_id: pay.nursery_id, kind: 'payment', subject_id: pay.id, status: 'rejected', decided_by: req.me.name || 'superadmin', note: done.note, decided_at: new Date().toISOString() });
    res.json({ payment: done });
  });

  app.get('/api/billing/referrals', auth, async (req, res) => {
    const nid = target(req, res, req.query.nursery_id);
    if (!nid) return;
    res.json({ referrals: await B.listReferrals(nid), enabled: REFERRALS_ENABLED });
  });

  app.post('/api/billing/referrals', auth, async (req, res) => {
    if (!REFERRALS_ENABLED) return res.status(409).json({ error: 'referrals_disabled' });
    const nid = target(req, res, (req.body || {}).nursery_id);
    if (!nid) return;
    const kind = (req.body || {}).kind === 'child' ? 'child' : 'nursery';
    const code = (kind === 'child' ? 'KID-' : 'NUR-') + Math.random().toString(36).slice(2, 6).toUpperCase();
    const r = await B.addReferral({ code: code, kind: kind, owner_nursery_id: nid, child_ref: String((req.body || {}).child_ref || '') || null });
    res.status(201).json({ referral: r });
  });

  app.post('/api/billing/referrals/use', auth, superOnly, async (req, res) => {
    if (!REFERRALS_ENABLED) return res.status(409).json({ error: 'referrals_disabled' });
    const b = req.body || {};
    const r = await B.referralByCode(b.code);
    if (!r || r.status !== 'open') return res.status(404).json({ error: 'bad_code' });
    const nid = target(req, res, b.nursery_id);
    if (!nid) return;
    if (r.owner_nursery_id === nid) return res.status(400).json({ error: 'same_nursery' });
    const done = await B.saveReferral(r.id, { status: 'used', used_by_nursery_id: nid, used_at: new Date().toISOString() });
    res.json({ referral: done });
  });

  /* ---------- تسجيل حضانة جديدة (بيع ذاتي من صفحة التسجيل) ---------- */
  /* كل حاجة في معاملة واحدة: حضانة + مستخدمة + صف مديرة + اشتراك تجربة.
     لو أي خطوة فشلت → rollback، مفيش حضانة نص-نص.
     كود الإحالة الغلط مش بيفشّل التسجيل — بيتجاهل والتسجيل بيكمل. */
  function newNurseryCode() {
    const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let s = '';
    for (let i = 0; i < 6; i++) s += A[crypto.randomInt(0, A.length)];
    return s;
  }

  /* السعر والتجربة من الإعداد (env) — الصفحة بتقراهم من هنا، مش من الـHTML */
  app.get('/api/public/price', async (req, res) => {
    const used = await B.launchUsed(null);
    const p = priceFor(0, used);
    res.json({
      plan: p.plan, price: p.price, child_limit: p.child_limit,
      prices: PRICES, trial_days: TRIAL_DAYS, launch_slots: LAUNCH_SLOTS,
      launch_left: Math.max(0, LAUNCH_SLOTS - used),
      referrals_enabled: REFERRALS_ENABLED
    });
  });

  app.post('/api/signup', async (req, res) => {
    const b = req.body || {};
    const nurseryName = String(b.nursery || '').trim().slice(0, 80);
    const managerName = String(b.manager || '').trim().slice(0, 60);
    const phone = String(b.phone || '').replace(/[^\d]/g, '');
    const password = String(b.password || '');
    const refCode = String(b.ref || '').trim().toUpperCase().slice(0, 24);

    if (nurseryName.length < 2) return res.status(400).json({ error: 'bad_nursery', message: 'اكتب اسم الحضانة' });
    if (managerName.length < 3) return res.status(400).json({ error: 'bad_manager', message: 'اكتب اسم المديرة' });
    if (!/^01\d{9}$/.test(phone)) return res.status(400).json({ error: 'bad_phone', message: 'رقم الموبايل ١١ رقم ويبدأ بـ01' });
    if (password.length < 8) return res.status(400).json({ error: 'bad_password', message: 'كلمة السر ٨ حروف على الأقل' });

    const taken = await store.findUserByEmail(phone);
    if (taken) return res.status(409).json({ error: 'phone_taken', message: 'الرقم ده متسجل قبل كده — ادخل بيه من صفحة الدخول' });

    let code = newNurseryCode();
    for (let i = 0; i < 6 && (await store.nurseryByCode(code)); i++) code = newNurseryCode();

    const today = iso();
    const trialEnds = addDays(today, TRIAL_DAYS);
    const used = await B.launchUsed(null);
    const p = priceFor(0, used);

    let nursery = null, user = null, sub = null;
    if (store.kind === 'pg' && store.pool) {
      const client = await store.pool.connect();
      try {
        await client.query('begin');
        const n = (await client.query('insert into nurseries(name,code) values($1,$2) returning *', [nurseryName, code])).rows[0];
        const h = hashPassword(password);
        const u = (await client.query('insert into users(email,name,salt,hash) values($1,$2,$3,$4) returning *', [phone, managerName, h.salt, h.hash])).rows[0];
        await client.query('insert into staff(user_id,nursery_id,role,name,phone) values($1,$2,$3,$4,$5)', [u.id, n.id, 'manager', managerName, phone]);
        sub = (await client.query(
          'insert into subscriptions(nursery_id,status,plan,price,child_limit,children_count,trial_days,activated_at,trial_ends_at,price_locked_until) ' +
          'values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) returning *',
          [n.id, 'trial', p.plan, p.price, p.child_limit, 0, TRIAL_DAYS, today, trialEnds, p.plan === 'launch' ? addMonths(today, LOCK_MONTHS) : null]
        )).rows[0];
        await client.query('commit');
        nursery = n; user = u;
      } catch (e) {
        try { await client.query('rollback'); } catch (e2) {}
        return res.status(500).json({ error: 'signup_failed', message: 'التسجيل مكملش — جرّب تاني بعد شوية' });
      } finally { client.release(); }
    } else {
      /* مخزن الذاكرة (الاختبارات) — نفس الترتيب، ولو حاجة فشلت بنشيل اللي اتعمل */
      try {
        nursery = await store.createNursery({ name: nurseryName, code: code });
        user = await store.createUser({ email: phone, password: password, name: managerName });
        await store.addStaff({ user_id: user.id, nursery_id: nursery.id, role: 'manager', name: managerName, phone: phone });
        sub = await B.saveSub(nursery.id, {
          status: 'trial', plan: p.plan, price: p.price, child_limit: p.child_limit,
          children_count: 0, trial_days: TRIAL_DAYS, activated_at: today, trial_ends_at: trialEnds,
          price_locked_until: p.plan === 'launch' ? addMonths(today, LOCK_MONTHS) : null
        });
      } catch (e) {
        try { console.error('signup failed: ' + ((e && e.message) || e)); } catch (e3) {}
        try { if (nursery) store.db.nurseries = store.db.nurseries.filter(x => x.id !== nursery.id); } catch (e2) {}
        try { if (user) store.db.users = store.db.users.filter(x => x.id !== user.id); } catch (e2) {}
        return res.status(500).json({ error: 'signup_failed', message: 'التسجيل مكملش — جرّب تاني بعد شوية' });
      }
    }

    /* كود الإحالة: لو غلط أو الإحالة مقفولة → بيتجاهل، والتسجيل بيكمل عادي */
    let referralUsed = null;
    if (refCode && REFERRALS_ENABLED) {
      try {
        const r = await B.referralByCode(refCode);
        if (r && r.status === 'open') {
          referralUsed = await B.saveReferral(r.id, { status: 'used', used_by_nursery_id: nursery.id, used_at: new Date().toISOString() });
        }
      } catch (e) { /* الإحالة عمرها ما تفشّل التسجيل */ }
    }

    const token = authLib.sign({ sub: user.id, role: 'manager', nursery: nursery.id, class: null, name: managerName, perms: {} });
    return res.status(201).json({
      token: token,
      nursery: { id: nursery.id, name: nursery.name, code: nursery.code },
      manager: { name: managerName, phone: phone },
      subscription: { status: 'trial', trial_ends_at: trialEnds, plan: p.plan, price: p.price, child_limit: p.child_limit, days_left: daysLeft(trialEnds) },
      referral: referralUsed ? { code: referralUsed.code, status: referralUsed.status } : null
    });
  });
}

module.exports = { PRICES
, TRIAL_DAYS, LAUNCH_SLOTS, REFERRALS_ENABLED, priceFor, stateOf, addDays, addMonths, daysLeft, iso, mount };
