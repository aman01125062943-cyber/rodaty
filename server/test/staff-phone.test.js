'use strict';
/* إصلاحات لوحة المديرة: موبايل المعلمة بيتحفظ · أرقام عربية في عناوين الدروس بالمدى */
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

test('موبايل المعلمة بيتحفظ ويرجع في قايمة الستاف', async () => {
  const ctx = await boot();
  const add = await ctx.call('POST', '/api/staff', {
    name: 'أ. سارة', role: 'teacher', class_id: ctx.c.id, pin: '592641', phone: '01000000000',
    permissions: { add_lessons: true }
  }, ctx.token);
  assert.equal(add.status, 201);
  assert.equal(add.json.staff.phone, '01000000000');
  const list = await ctx.call('GET', '/api/staff', null, ctx.token);
  const t = list.json.staff.find(s => s.role === 'teacher');
  assert.equal(t.phone, '01000000000');
  ctx.srv.close();
});

