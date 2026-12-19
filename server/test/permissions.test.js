'use strict';
/* اختبارات الصلاحيات — بتشتغل من غير داتابيز (ذاكرة) ومن غير مكتبات زيادة. */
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
  const base = 'http://127.0.0.1:' + srv.address().port;
  const call = async (method, path, body, token) => {
    const res = await fetch(base + path, {
      method,
      headers: Object.assign({ 'content-type': 'application/json' }, token ? { authorization: 'Bearer ' + token } : {}),
      body: body ? JSON.stringify(body) : undefined
    });
    let json = null;
    try { json = await res.json(); } catch (e) {}
    return { status: res.status, json };
  };
  return { store, srv, call };
}

async function seed(ctx) {
  const n = await ctx.store.createNursery({ name: 'حضانة النور', code: 'NOUR1' });
  const c1 = await ctx.store.createClass({ nursery_id: n.id, name: 'قاعة أ', level: 'kg1' });
  const c2 = await ctx.store.createClass({ nursery_id: n.id, name: 'قاعة ب', level: 'kg2' });
  const uM = await ctx.store.createUser({ email: 'boss@x.com', password: 'pw123456', name: 'المديرة' });
  const uT = await ctx.store.createUser({ email: 't1@x.com', password: 'pw123456', name: 'معلمة أ' });
  await ctx.store.addStaff({ user_id: uM.id, nursery_id: n.id, role: 'manager', name: 'المديرة' });
  await ctx.store.addStaff({ user_id: uT.id, nursery_id: n.id, role: 'teacher', class_id: c1.id, name: 'معلمة أ' });
  const ch = await ctx.store.createChild({ nursery_id: n.id, class_id: c1.id, name: 'حمزة', level: 'kg1' });
  const ch2 = await ctx.store.createChild({ nursery_id: n.id, class_id: c2.id, name: 'سلمى', level: 'kg2' });
  return { n, c1, c2, ch, ch2, uM, uT };
}

test('المديرة بتشوف كل القاعات، والمعلمة قاعتها بس', async () => {
  const ctx = await boot(); const s = await seed(ctx);
  const m = (await ctx.call('POST', '/api/login', { email: 'boss@x.com', password: 'pw123456' })).json;
  const t = (await ctx.call('POST', '/api/login', { email: 't1@x.com', password: 'pw123456' })).json;
  const mc = await ctx.call('GET', '/api/classes', null, m.token);
  const tc = await ctx.call('GET', '/api/classes', null, t.token);
  assert.equal(mc.json.classes.length, 2);
  assert.equal(tc.json.classes.length, 1);
  assert.equal(tc.json.classes[0].id, s.c1.id);
  ctx.srv.close();
});

test('معلمة تفتح قاعة تانية بالرابط → 403', async () => {
  const ctx = await boot(); const s = await seed(ctx);
  const t = (await ctx.call('POST', '/api/login', { email: 't1@x.com', password: 'pw123456' })).json;
  const own = await ctx.call('GET', '/api/classes/' + s.c1.id, null, t.token);
  const other = await ctx.call('GET', '/api/classes/' + s.c2.id, null, t.token);
  assert.equal(own.status, 200);
  assert.equal(other.status, 403);
  ctx.srv.close();
});

test('معلمة تضيف طفل في قاعة تانية → 403 · وفي قاعتها → 201', async () => {
  const ctx = await boot(); const s = await seed(ctx);
  const t = (await ctx.call('POST', '/api/login', { email: 't1@x.com', password: 'pw123456' })).json;
  const bad = await ctx.call('POST', '/api/children', { class_id: s.c2.id, name: 'طفل' }, t.token);
  const ok = await ctx.call('POST', '/api/children', { class_id: s.c1.id, name: 'طفل' }, t.token);
  assert.equal(bad.status, 403);
  assert.equal(ok.status, 201);
  ctx.srv.close();
});

test('معلمة تقرا نتيجة طفل في قاعة تانية → 403', async () => {
  const ctx = await boot(); const s = await seed(ctx);
  const t = (await ctx.call('POST', '/api/login', { email: 't1@x.com', password: 'pw123456' })).json;
  const r = await ctx.call('GET', '/api/children/' + s.ch2.id, null, t.token);
  assert.equal(r.status, 403);
  ctx.srv.close();
});

test('المعلمة مش بتعدّل خطة الدروس (المديرة بس)', async () => {
  const ctx = await boot(); await seed(ctx);
  const t = (await ctx.call('POST', '/api/login', { email: 't1@x.com', password: 'pw123456' })).json;
  const m = (await ctx.call('POST', '/api/login', { email: 'boss@x.com', password: 'pw123456' })).json;
  const bad = await ctx.call('PUT', '/api/plan', { level: 'kg1', subject: 'ar', book: 'b', idx: 1, title: 'درس' }, t.token);
  const ok = await ctx.call('PUT', '/api/plan', { level: 'kg1', subject: 'ar', book: 'b', idx: 1, title: 'درس' }, m.token);
  assert.equal(bad.status, 403);
  assert.equal(ok.status, 200);
  ctx.srv.close();
});

test('ولي الأمر بكود الطفل: يشوف ولاده بس', async () => {
  const ctx = await boot(); const s = await seed(ctx);
  const p = (await ctx.call('POST', '/api/parent/login', { code: s.ch.code })).json;
  const mine = await ctx.call('GET', '/api/children/' + s.ch.id, null, p.token);
  const other = await ctx.call('GET', '/api/children/' + s.ch2.id, null, p.token);
  assert.equal(mine.status, 200);
  assert.equal(other.status, 403);
  const res = await ctx.call('GET', '/api/results', null, p.token);
  assert.equal(res.status, 200);
  ctx.srv.close();
});

test('من غير توكن → 401', async () => {
  const ctx = await boot();
  const r = await ctx.call('GET', '/api/classes');
  assert.equal(r.status, 401);
  ctx.srv.close();
});
