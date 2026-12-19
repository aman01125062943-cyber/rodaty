'use strict';
/* اختبار عزل الحضانات على السيرفر نفسه (مش سوبابيز).
   حضانتين + مديرة لكل واحدة + سوبر أدمن، وكل واحدة بتحاول تقرا/تكتب
   في التانية. أي تسريب = FAIL مطبوع. */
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

async function seed(ctx) {
  const a = await ctx.store.createNursery({ name: 'حضانة أ', code: 'ISO-A' });
  const b = await ctx.store.createNursery({ name: 'حضانة ب', code: 'ISO-B' });
  const uA = await ctx.store.createUser({ email: 'a@x.com', password: 'pw123456', name: 'مديرة أ' });
  const uB = await ctx.store.createUser({ email: 'b@x.com', password: 'pw123456', name: 'مديرة ب' });
  const uS = await ctx.store.createUser({ email: 's@x.com', password: 'pw123456', name: 'سوبر أدمن' });
  await ctx.store.addStaff({ user_id: uA.id, nursery_id: a.id, role: 'manager', name: 'مديرة أ' });
  await ctx.store.addStaff({ user_id: uB.id, nursery_id: b.id, role: 'manager', name: 'مديرة ب' });
  await ctx.store.addStaff({ user_id: uS.id, nursery_id: a.id, role: 'superadmin', name: 'سوبر أدمن' });
  const login = async (email) => {
    const r = await ctx.call('POST', '/api/login', { email: email, password: 'pw123456' });
    assert.strictEqual(r.status, 200, 'login ' + email + ' → ' + JSON.stringify(r.json));
    return r.json.token || (r.json.me && r.json.me.token) || r.json.access_token;
  };
  return { a, b, tokA: await login('a@x.com'), tokB: await login('b@x.com'), tokS: await login('s@x.com') };
}

test('عزل الحضانات: كل مديرة بتشوف حضانتها بس', async () => {
  const ctx = await boot();
  const { a, b, tokA, tokB, tokS } = await seed(ctx);
  const say = (n, ok, extra) => console.log((ok ? 'PASS ' : 'FAIL ') + n + (extra ? '  [' + extra + ']' : ''));

  /* ١) حالة اشتراكي: حضانتها */
  let r = await ctx.call('GET', '/api/billing/me', null, tokA);
  say('CHECK 1 مديرة أ تشوف اشتراك حضانتها', r.status === 200 && r.json.subscription.nursery_id === a.id);
  assert.strictEqual(r.json.subscription.nursery_id, a.id);

  /* ٢) محاولة قراءة حضانة تانية بالـid */
  r = await ctx.call('GET', '/api/billing/me?nursery_id=' + b.id, null, tokA);
  say('CHECK 2 قراءة اشتراك حضانة تانية', r.status === 403 && r.json.error === 'other_nursery', r.status);
  assert.strictEqual(r.status, 403);

  /* ٣) محاولة تفعيل حضانة تانية */
  r = await ctx.call('POST', '/api/billing/activate', { nursery_id: b.id, children_count: 10 }, tokA);
  say('CHECK 3 تفعيل حضانة تانية', r.status === 403, r.status);
  assert.strictEqual(r.status, 403);

  /* ٤) محاولة تسجيل دفعة على حضانة تانية */
  r = await ctx.call('POST', '/api/billing/payments', { nursery_id: b.id, ref: 'X', amount: 250 }, tokA);
  say('CHECK 4 دفعة على حضانة تانية', r.status === 403, r.status);
  assert.strictEqual(r.status, 403);

  /* ٥) دفعة على حضانتها: تتقبل وتبقى pending */
  r = await ctx.call('POST', '/api/billing/payments', { ref: 'IP-A-1', amount: 250, months: 1 }, tokA);
  say('CHECK 5 دفعة على حضانتها', r.status === 201 && r.json.payment.nursery_id === a.id && r.json.payment.status === 'pending');
  assert.strictEqual(r.status, 201);
  const payA = r.json.payment.id;

  /* ٦) مديرة ب مش شايفة دفعة أ */
  r = await ctx.call('GET', '/api/billing/payments', null, tokB);
  say('CHECK 6 مديرة ب مش شايفة دفعة أ', r.status === 200 && r.json.payments.length === 0, (r.json.payments || []).length);
  assert.strictEqual(r.json.payments.length, 0);

  /* ٧) المديرة مش سوبر أدمن: مفيش قائمة كل الحضانات */
  r = await ctx.call('GET', '/api/billing/subscriptions', null, tokA);
  say('CHECK 7 قائمة كل الاشتراكات مقفولة على المديرة', r.status === 403, r.status);
  assert.strictEqual(r.status, 403);

  /* ٨) السوبر أدمن بيفعّل أ (تجربة 14 يوم، إطلاق 199) */
  r = await ctx.call('POST', '/api/billing/activate', { nursery_id: a.id, children_count: 20 }, tokS);
  say('CHECK 8 تفعيل أ = تجربة + إطلاق', r.status === 200 && r.json.subscription.status === 'trial' &&
    r.json.subscription.plan === 'launch' && r.json.subscription.days_left === 14, JSON.stringify(r.json.subscription && { s: r.json.subscription.status, p: r.json.subscription.plan, d: r.json.subscription.days_left }));
  assert.strictEqual(r.json.subscription.status, 'trial');

  /* ٩) السوبر أدمن بيفعّل ب (60 طفل → 349) */
  r = await ctx.call('POST', '/api/billing/activate', { nursery_id: b.id, children_count: 60 }, tokS);
  say('CHECK 9 تفعيل ب = 51-100', r.json.subscription.plan === 'large' && +r.json.subscription.price === 349, r.json.subscription.plan + '/' + r.json.subscription.price);

  /* ١٠) موافقة السوبر أدمن على دفعة أ → active + تمديد */
  r = await ctx.call('POST', '/api/billing/payments/' + payA + '/approve', null, tokS);
  say('CHECK 10 موافقة الدفعة = مشترك', r.status === 200 && r.json.subscription.status === 'active' && r.json.payment.status === 'approved', r.json.subscription && r.json.subscription.status);
  assert.strictEqual(r.json.subscription.status, 'active');

  /* ١١) السوبر أدمن بيشوف الاتنين */
  r = await ctx.call('GET', '/api/billing/subscriptions', null, tokS);
  say('CHECK 11 السوبر أدمن يشوف الكل', r.status === 200 && r.json.subscriptions.length === 2, (r.json.subscriptions || []).length);
  assert.strictEqual(r.json.subscriptions.length, 2);

  /* ١٢) مديرة ب مش شايفة اشتراك أ في قايمتها */
  r = await ctx.call('GET', '/api/billing/me', null, tokB);
  say('CHECK 12 مديرة ب تشوف اشتراكها هي', r.json.subscription.nursery_id === b.id && r.json.subscription.plan === 'large');

  /* ١٣) الإحالة معطّلة لحد قرار أمين */
  r = await ctx.call('POST', '/api/billing/referrals', { kind: 'nursery' }, tokA);
  say('CHECK 13 الإحالة معطّلة', r.status === 409 && r.json.error === 'referrals_disabled', r.status);

  ctx.srv.close();
});
