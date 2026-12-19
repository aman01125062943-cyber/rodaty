'use strict';
/* درس بمدى: العناوين بأرقام عربية-هندية، مفيش رقم لاتيني بيظهر للطفل */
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
  const n = await store.createNursery({ name: 'حضانة النور', code: 'NOUR1' });
  const c = await store.createClass({ nursery_id: n.id, name: 'أ', level: 'kg1' });
  const u = await store.createUser({ email: 'boss@x.com', password: 'pw123456', name: 'المديرة' });
  await store.addStaff({ user_id: u.id, nursery_id: n.id, role: 'manager', name: 'المديرة' });
  const login = (await call('POST', '/api/login', { email: 'boss@x.com', password: 'pw123456' })).json;
  return { store, srv, call, token: login.token, n, c };
}

test('درس بمدى: العناوين بأرقام عربية من غير أي رقم لاتيني', async () => {
  const ctx = await boot();
  const r = await ctx.call('POST', '/api/lessons/bulk', {
    level: 'kg1', subject: 'ar', book: 'ar-b1', from_idx: 1, to_idx: 3, activity: 'quiz', title: 'درس تجربة'
  }, ctx.token);
  assert.equal(r.status, 201);
  assert.equal(r.json.created, 3);
  const titles = r.json.lessons.map(l => l.title);
  assert.deepEqual(titles, ['درس تجربة — ١', 'درس تجربة — ٢', 'درس تجربة — ٣']);
  for (const t of titles) assert.ok(!/[0-9]/.test(t), 'رقم لاتيني في: ' + t);
  ctx.srv.close();
});

test('درس بمدى من غير اسم: العنوان «ar · درس ٤» بأرقام عربية', async () => {
  const ctx = await boot();
  const r = await ctx.call('POST', '/api/lessons/bulk', {
    level: 'kg1', subject: 'ar', book: 'ar-b1', from_idx: 3, to_idx: 4, activity: 'read'
  }, ctx.token);
  const titles = r.json.lessons.map(l => l.title);
  assert.deepEqual(titles, ['ar · درس ٤', 'ar · درس ٥']);
  ctx.srv.close();
});
