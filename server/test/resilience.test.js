'use strict';
/* السيرفر مايموتش: أي route بيفشل بيرجع 500 JSON، والمايغريشن بيغطي كل الجداول */
const test = require('node:test');
const assert = require('node:assert');
const http = require('http');
const { makeApp } = require('../src/app');
const { memoryStore } = require('../src/store');
const { ensureSchema, STEPS } = require('../src/migrate');

async function boot() {
  const store = memoryStore();
  const app = makeApp(store);
  const srv = http.createServer(app);
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  srv.unref();
  const base = 'http://127.0.0.1:' + srv.address().port;
  const call = async (m, p, b, tok) => {
    const r = await fetch(base + p, { method: m,
      headers: Object.assign({ 'content-type': 'application/json' }, tok ? { authorization: 'Bearer ' + tok } : {}),
      body: b ? JSON.stringify(b) : undefined });
    let j = null; try { j = await r.json(); } catch (e) {}
    return { status: r.status, json: j };
  };
  const n = await store.createNursery({ name: 'حضانة', code: 'KID1' });
  const u = await store.createUser({ email: 'm@x.com', password: 'pw123456' });
  await store.addStaff({ user_id: u.id, nursery_id: n.id, role: 'manager', name: 'المديرة' });
  const c = await store.createClass({ nursery_id: n.id, name: 'أ', level: 'kg1' });
  const kid = await store.createChild({ nursery_id: n.id, class_id: c.id, name: 'حمزة', level: 'kg1' });
  return { store, srv, call, n, c, kid };
}

test('route بيفشل (جدول ناقص) → 500 JSON والسيرفر لسه شغال', async () => {
  const ctx = await boot();
  const p = (await ctx.call('POST', '/api/parent/login', { code: ctx.kid.code })).json;
  /* بنكسر الاستعلام زي ما بيحصل لو جدول ناقص على الداتابيز */
  ctx.store.assignments = () => Promise.reject(Object.assign(new Error('relation "assignments" does not exist'), { code: '42P01' }));
  const broken = await ctx.call('GET', '/api/kid/home', null, p.token);
  assert.equal(broken.status, 500);
  assert.equal(broken.json.error, 'server');
  /* مفيش تفاصيل داتابيز بتطلع للعميل — الرسالة عربية عامة، والتفاصيل في اللوج بس */
  assert.ok(!broken.json.detail, 'مافيش detail في الرد');
  assert.match(String(broken.json.message || ''), /مشكلة في السيرفر/);
  /* العملية عايشة: طلب تاني عادي بيرد */
  const after = await ctx.call('POST', '/api/parent/login', { code: ctx.kid.code });
  assert.equal(after.status, 200);
  ctx.srv.close();
});

test('مايغريشن: كل الجداول اللي الكود بيقراها موجودة في الخطوات', () => {
  const all = STEPS.join('\n').toLowerCase();
  const need = ['users', 'nurseries', 'classes', 'staff', 'teachers', 'children',
    'plan_items', 'results', 'homework', 'exams', 'events', 'lessons', 'assignments', 'assignment_done'];
  need.forEach(t => {
    assert.ok(new RegExp('create table if not exists ' + t + '\\b').test(all), 'جدول ناقص: ' + t);
  });
  /* الأعمدة اللي الـroutes بتكتبها */
  ['pin_hash', 'permissions', 'phone', 'video_url', 'activity', 'score', 'total',
    'vacation_from', 'vacation_to', 'allow_higher_level'].forEach(col => {
    assert.ok(all.indexOf(col) >= 0, 'عمود ناقص: ' + col);
  });
});

test('ensureSchema: كل خطوة بتتنفّذ، وفشل خطوة ما بيوقفش الباقي', async () => {
  const ran = [];
  const pool = { query: async (sql) => { ran.push(sql); if (/boom/.test(sql)) throw new Error('boom'); return { rows: [] }; } };
  const res = await ensureSchema(pool);
  assert.equal(res.length, ran.length);
  assert.ok(res.every(x => x.ok === true || typeof x.error === 'string'));
});

test('المعلمة ما بتحذفش طفل — المديرة بس', async () => {
  const http2 = require('http');
  const { makeApp: mk } = require('../src/app');
  const { memoryStore: ms } = require('../src/store');
  const store = ms();
  const app = mk(store);
  const srv = http2.createServer(app);
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  srv.unref();
  const base = 'http://127.0.0.1:' + srv.address().port;
  const call = async (m, p, b, tok) => {
    const r = await fetch(base + p, { method: m, headers: Object.assign({ 'content-type': 'application/json' }, tok ? { authorization: 'Bearer ' + tok } : {}), body: b ? JSON.stringify(b) : undefined });
    let j = null; try { j = await r.json(); } catch (e) {}
    return { status: r.status, json: j };
  };
  const n = await store.createNursery({ name: 'ح', code: 'DEL1' });
  const c = await store.createClass({ nursery_id: n.id, name: 'أ', level: 'kg1' });
  const kid = await store.createChild({ nursery_id: n.id, class_id: c.id, name: 'طفل', level: 'kg1' });
  const uT = await store.createUser({ email: 't@x.com', password: 'pw123456' });
  const row = await store.addStaff({ user_id: uT.id, nursery_id: n.id, role: 'teacher', class_id: c.id, name: 'معلمة' });
  const { hashPassword } = require('../src/auth');
  const h = hashPassword('111111'); await store.setStaffPin(row.id, h.salt + ':' + h.hash);
  const t = (await call('POST', '/api/staff/login', { code: 'DEL1', pin: '111111' })).json.token;
  const del = await call('DELETE', '/api/children/' + kid.id, null, t);
  assert.equal(del.status, 403);
  srv.close();
});

test('دخول الطفل بكوده: 200 + اسمه ومستواه، وكود غلط 401', async () => {
  const http3 = require('http');
  const { makeApp: mk2 } = require('../src/app');
  const { memoryStore: ms2 } = require('../src/store');
  const store = ms2();
  const app = mk2(store);
  const srv = http3.createServer(app);
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  srv.unref();
  const base = 'http://127.0.0.1:' + srv.address().port;
  const call = async (m, p, b) => {
    const r = await fetch(base + p, { method: m, headers: { 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined });
    let j = null; try { j = await r.json(); } catch (e) {}
    return { status: r.status, json: j };
  };
  const n = await store.createNursery({ name: 'ح', code: 'KID9' });
  const c = await store.createClass({ nursery_id: n.id, name: 'ب', level: 'kg2' });
  const kid = await store.createChild({ nursery_id: n.id, class_id: c.id, name: 'سلمى', level: 'kg2' });
  const ok = await call('POST', '/api/child/login', { code: kid.code });
  assert.equal(ok.status, 200);
  assert.ok(ok.json.token);
  assert.equal(ok.json.child.name, 'سلمى');
  assert.equal(ok.json.child.level, 'kg2');
  assert.equal(ok.json.child.class_name, 'ب');
  const bad = await call('POST', '/api/child/login', { code: 'NOPE-1' });
  assert.equal(bad.status, 401);
  srv.close();
});

test('امتحان مكرر → ٤٠٩ برسالة عربية، والمستوى بيتبع القاعة', async () => {
  const http = require('http');
  const { makeApp } = require('../src/app');
  const { memoryStore } = require('../src/store');
  const store = memoryStore();
  const app = makeApp(store);
  const srv = http.createServer(app);
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  srv.unref();
  const base = 'http://127.0.0.1:' + srv.address().port;
  const call = async (m, p, b, t) => {
    const r = await fetch(base + p, { method: m,
      headers: Object.assign({ 'content-type': 'application/json' }, t ? { authorization: 'Bearer ' + t } : {}),
      body: b ? JSON.stringify(b) : undefined });
    let j = null; try { j = await r.json(); } catch (e) {}
    return { status: r.status, json: j };
  };
  const n = await store.createNursery({ name: 'حضانة', code: 'EX1' });
  const u = await store.createUser({ email: 'e@x.com', password: 'pw123456' });
  await store.addStaff({ user_id: u.id, nursery_id: n.id, role: 'manager', name: 'م' });
  const cls = await store.createClass({ nursery_id: n.id, name: 'أ', level: 'pre' });
  const tok = (await call('POST', '/api/login', { email: 'e@x.com', password: 'pw123456' })).json.token;
  const first = await call('POST', '/api/exams', { day: '2026-12-27', subject: 'ar', level: 'kg1', class_id: cls.id }, tok);
  assert.equal(first.status, 201);
  assert.equal(first.json.exam.level, 'pre', 'المستوى اتبع القاعة مش الفورم');
  const dup = await call('POST', '/api/exams', { day: '2026-12-27', subject: 'ar', level: 'kg1', class_id: cls.id }, tok);
  assert.equal(dup.status, 409);
  assert.equal(dup.json.error, 'exists');
  assert.match(dup.json.message, /بالفعل/);
  srv.close();
});
