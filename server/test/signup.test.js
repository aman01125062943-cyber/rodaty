'use strict';
/* تسجيل الحضانات الجديدة: معاملة واحدة (حضانة + مستخدمة + مديرة + تجربة ١٤ يوم)،
   وكود الإحالة الغلط ما بيفشّلش التسجيل. الاختبار ده على مخزن الذاكرة — مش على الداتابيز. */
const test = require('node:test');
const assert = require('node:assert');
const http = require('http');
const { makeApp } = require('../src/app');
const { memoryStore } = require('../src/store');

async function boot() {
  const store = memoryStore();
  const app = makeApp(store);
  const srv = http.createServer(app);
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  srv.unref();
  const base = 'http://127.0.0.1:' + srv.address().port;
  const call = async (method, path, body, token) => {
    const res = await fetch(base + path, {
      method,
      headers: Object.assign({ 'content-type': 'application/json' }, token ? { authorization: 'Bearer ' + token } : {}),
      body: body ? JSON.stringify(body) : undefined
    });
    let json = null; try { json = await res.json(); } catch (e) {}
    return { status: res.status, json };
  };
  return { store, srv, call };
}
const good = { nursery: 'حضانة النور', manager: 'منى حسن', phone: '01012345678', password: 'secret123' };

test('تسجيل سليم = حضانة + مديرة + تجربة ١٤ يوم', async () => {
  const ctx = await boot();
  const before = ctx.store.db.nurseries.length;
  const r = await ctx.call('POST', '/api/signup', good);
  console.log('CHECK 1 تسجيل سليم [' + r.status + ']');
  assert.strictEqual(r.status, 201, JSON.stringify(r.json));
  assert.ok(r.json.token, 'لازم يرجع توكن للدخول على طول');
  assert.strictEqual(ctx.store.db.nurseries.length, before + 1, 'صف حضانة واحد بس اتضاف');
  const n = ctx.store.db.nurseries.find(x => x.id === r.json.nursery.id);
  assert.ok(n && n.name === 'حضانة النور');
  const staff = ctx.store.db.staff.filter(s => s.nursery_id === n.id);
  assert.strictEqual(staff.length, 1);
  assert.strictEqual(staff[0].role, 'manager');
  const sub = await ctx.call('GET', '/api/billing/me', null, r.json.token);
  console.log('CHECK 2 حالة الاشتراك بعد التسجيل [' + sub.json.subscription.status + '/' + sub.json.subscription.days_left + ']');
  assert.strictEqual(sub.json.subscription.status, 'trial');
  assert.strictEqual(sub.json.subscription.days_left, 14);
});

test('الدخول بالموبايل بعد التسجيل', async () => {
  const ctx = await boot();
  await ctx.call('POST', '/api/signup', good);
  const login = await ctx.call('POST', '/api/login', { email: good.phone, password: good.password });
  console.log('CHECK 3 دخول بالرقم [' + login.status + ']');
  assert.strictEqual(login.status, 200, JSON.stringify(login.json));
  assert.strictEqual(login.json.role, 'manager');
});

test('نفس الرقم تاني = 409 ومفيش حضانة زيادة', async () => {
  const ctx = await boot();
  await ctx.call('POST', '/api/signup', good);
  const before = ctx.store.db.nurseries.length;
  const r = await ctx.call('POST', '/api/signup', good);
  console.log('CHECK 4 رقم مكرر [' + r.status + '] حضانات: ' + ctx.store.db.nurseries.length);
  assert.strictEqual(r.status, 409);
  assert.strictEqual(ctx.store.db.nurseries.length, before);
});

test('بيانات غلط = 400 ومفيش أي صف', async () => {
  const ctx = await boot();
  for (const bad of [
    Object.assign({}, good, { phone: '123' }),
    Object.assign({}, good, { password: '123' }),
    Object.assign({}, good, { nursery: '' }),
    Object.assign({}, good, { manager: '' })
  ]) {
    const r = await ctx.call('POST', '/api/signup', bad);
    assert.strictEqual(r.status, 400, JSON.stringify(bad) + ' → ' + JSON.stringify(r.json));
  }
  console.log('CHECK 5 مدخلات غلط [400×4] حضانات: ' + ctx.store.db.nurseries.length);
  assert.strictEqual(ctx.store.db.nurseries.length, 0);
});

test('كود إحالة غلط ما بيفشّلش التسجيل', async () => {
  const ctx = await boot();
  const r = await ctx.call('POST', '/api/signup', Object.assign({}, good, { ref: 'NUR-ZZZZ' }));
  console.log('CHECK 6 إحالة غلط [' + r.status + '] referral=' + JSON.stringify(r.json.referral));
  assert.strictEqual(r.status, 201);
  assert.strictEqual(r.json.referral, null);
  assert.strictEqual(ctx.store.db.nurseries.length, 1);
});

test('لو خطوة فشلت، مفيش حضانة نص-نص (rollback)', async () => {
  const ctx = await boot();
  const before = ctx.store.db.nurseries.length;
  const real = ctx.store.createUser;
  ctx.store.createUser = async () => { throw new Error('boom'); };
  const r = await ctx.call('POST', '/api/signup', good);
  ctx.store.createUser = real;
  console.log('CHECK 7 فشل نص الطريق [' + r.status + '] حضانات: ' + ctx.store.db.nurseries.length);
  assert.strictEqual(r.status, 500);
  assert.strictEqual(ctx.store.db.nurseries.length, before, 'الحضانة اللي اتعملت لازم تتشال');
  assert.strictEqual(ctx.store.db.users.length, 0);
});

test('السعر من الإعداد مش من الـHTML', async () => {
  const ctx = await boot();
  const r = await ctx.call('GET', '/api/public/price');
  console.log('CHECK 8 السعر [' + r.json.price + ' / ' + r.json.plan + ' / تجربة ' + r.json.trial_days + ' يوم]');
  assert.strictEqual(r.status, 200);
  assert.strictEqual(r.json.price, 199);
  assert.strictEqual(r.json.plan, 'launch');
  assert.strictEqual(r.json.trial_days, 14);
});
