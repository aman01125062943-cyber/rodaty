'use strict';
/* أمان دخول المعلمات: كود قصير لكل معلمة + قفل بعد ٥ محاولات + رفض الأرقام الضعيفة */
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
  const call = async (m, p, b, tok) => {
    const r = await fetch(base + p, { method: m,
      headers: Object.assign({ 'content-type': 'application/json' }, tok ? { authorization: 'Bearer ' + tok } : {}),
      body: b ? JSON.stringify(b) : undefined });
    let j = null; try { j = await r.json(); } catch (e) {}
    return { status: r.status, json: j };
  };
  const n = await store.createNursery({ name: 'حضانة', code: 'SEC1' });
  const c = await store.createClass({ nursery_id: n.id, name: 'أ', level: 'kg1' });
  const u = await store.createUser({ email: 'm@x.com', password: 'pw123456' });
  await store.addStaff({ user_id: u.id, nursery_id: n.id, role: 'manager', name: 'المديرة' });
  const tok = (await call('POST', '/api/login', { email: 'm@x.com', password: 'pw123456' })).json.token;
  return { store, srv, call, tok, n, c };
}

test('المعلمة بتاخد كود قصير وبتدخل بيه، والمديرة بتشوفه', async () => {
  const ctx = await boot();
  const add = await ctx.call('POST', '/api/staff', { name: 'أ. منى', role: 'teacher', class_id: ctx.c.id, pin: '473829' }, ctx.tok);
  assert.equal(add.status, 201);
  assert.match(String(add.json.staff.login_code), /^[A-Z0-9]{4,5}$/);
  const list = await ctx.call('GET', '/api/staff', null, ctx.tok);
  const t = list.json.staff.find(x => x.role === 'teacher');
  assert.equal(t.login_code, add.json.staff.login_code);
  const li = await ctx.call('POST', '/api/staff/login', { code: t.login_code.toLowerCase(), pin: '473829' });
  assert.equal(li.status, 200);
  assert.equal(li.json.role, 'teacher');
  assert.equal(li.json.class_id, ctx.c.id);
  ctx.srv.close();
});

test('٥ محاولات غلط على كود المعلمة → قفل 429 حتى بالرمز الصح', async () => {
  const ctx = await boot();
  const add = await ctx.call('POST', '/api/staff', { name: 'أ. نور', role: 'teacher', class_id: ctx.c.id, pin: '473829' }, ctx.tok);
  const code = add.json.staff.login_code;
  for (let i = 0; i < 5; i++) {
    const r = await ctx.call('POST', '/api/staff/login', { code, pin: '918273' });
    assert.equal(r.status, 401, 'محاولة ' + (i + 1));
  }
  const sixth = await ctx.call('POST', '/api/staff/login', { code, pin: '473829' });
  assert.equal(sixth.status, 429);
  assert.equal(sixth.json.error, 'locked');
  /* معلمة تانية في نفس الحضانة مش متأثرة بالقفل */
  const other = await ctx.call('POST', '/api/staff', { name: 'أ. سارة', role: 'teacher', class_id: ctx.c.id, pin: '562847' }, ctx.tok);
  const okOther = await ctx.call('POST', '/api/staff/login', { code: other.json.staff.login_code, pin: '562847' });
  assert.equal(okOther.status, 200);
  ctx.srv.close();
});

test('PIN ضعيف (متكرر أو متسلسل) مرفوض', async () => {
  const ctx = await boot();
  const add = await ctx.call('POST', '/api/staff', { name: 'أ. هدى', role: 'teacher', class_id: ctx.c.id, pin: '473829' }, ctx.tok);
  const id = add.json.staff.id;
  for (const weak of ['111111', '999999', '123456', '654321']) {
    const r = await ctx.call('POST', '/api/staff/' + id + '/pin', { pin: weak }, ctx.tok);
    assert.equal(r.status, 400, 'لازم يترفض: ' + weak);
    assert.equal(r.json.why, 'weak_pin');
  }
  const strong = await ctx.call('POST', '/api/staff/' + id + '/pin', { pin: '473820' }, ctx.tok);
  assert.equal(strong.status, 200);
  ctx.srv.close();
});

test('معلمة قديمة من غير كود: بيتولّد لها كود وتدخل بيه', async () => {
  const ctx = await boot();
  const u2 = await ctx.store.createUser({ email: 'old@x.com', password: 'pw123456' });
  const old = await ctx.store.addStaff({ user_id: u2.id, nursery_id: ctx.n.id, role: 'teacher', class_id: ctx.c.id, name: 'أ. قديمة' });
  const r1 = await ctx.call('POST', '/api/staff/' + old.id + '/pin', { pin: '592641' }, ctx.tok);
  assert.equal(r1.status, 200);
  const l1 = await ctx.call('GET', '/api/staff', null, ctx.tok);
  const row = l1.json.staff.find(x => x.id === old.id);
  assert.match(String(row.login_code), /^[A-Z0-9]{4,5}$/);
  const l2 = await ctx.call('GET', '/api/staff', null, ctx.tok);
  assert.equal(l2.json.staff.find(x => x.id === old.id).login_code, row.login_code, 'الكود ثابت مش بيتغير كل مرة');
  const li = await ctx.call('POST', '/api/staff/login', { code: row.login_code, pin: '592641' });
  assert.equal(li.status, 200);
  ctx.srv.close();
});

test('الـINSERT في نسخة postgres بيكتب login_code (مش بس الـstore بتاع الذاكرة)', async () => {
  const fs = require('node:fs');
  const src = fs.readFileSync(__dirname + '/../src/store.js', 'utf8');
  const i = src.indexOf('addStaff: async (row) =>');
  assert.ok(i > 0, 'لقيت addStaff');
  const block = src.slice(i, i + 1200);
  assert.match(block, /login_code/, 'الـINSERT لازم يمرّر login_code للعمود');
  assert.match(block, /extra\.login_code/, 'login_code لازم يتحط في الأعمدة الإضافية');
});

test('رد الإنشاء نفسه فيه الكود (المديرة مش محتاجة تفتح القايمة)', async () => {
  const ctx = await boot();
  const add = await ctx.call('POST', '/api/staff', { name: 'أ. جديدة', role: 'teacher', class_id: ctx.c.id, pin: '473829' }, ctx.tok);
  assert.equal(add.status, 201);
  assert.match(String(add.json.staff.login_code), /^[A-Z0-9]{4,5}$/);
  const li = await ctx.call('POST', '/api/staff/login', { code: add.json.staff.login_code, pin: '473829' });
  assert.equal(li.status, 200, 'الكود اللي رجع في الإنشاء لازم يشتغل فورًا');
  ctx.srv.close();
});
