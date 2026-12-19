'use strict';
/* «واجب النهاردة» عند الطفل: /api/kid/home بتوكن كود الطفل */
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
  const n = await store.createNursery({ name: 'حضانة', code: 'KID1' });
  const u = await store.createUser({ email: 'm@x.com', password: 'pw123456' });
  await store.addStaff({ user_id: u.id, nursery_id: n.id, role: 'manager', name: 'المديرة' });
  const c = await store.createClass({ nursery_id: n.id, name: 'أ', level: 'kg1' });
  const kid = await store.createChild({ nursery_id: n.id, class_id: c.id, name: 'حمزة', level: 'kg1' });
  const tok = (await call('POST', '/api/login', { email: 'm@x.com', password: 'pw123456' })).json.token;
  return { store, srv, call, tok, n, c, kid };
}

test('كود الطفل بيفتح /api/kid/home ويجيب واجب النهاردة بعنوانه', async () => {
  const ctx = await boot();
  const lesson = await ctx.call('POST', '/api/lessons', { level: 'kg1', subject: 'ar', book: 'ar-b1', idx: 1, title: 'حرف الألف', activity: 'quiz' }, ctx.tok);
  assert.equal(lesson.status, 201);
  const today = new Date().toISOString().slice(0, 10);
  const asg = await ctx.call('POST', '/api/assignments', { lesson_id: lesson.json.lesson.id, class_id: ctx.c.id, due_date: today, activity: 'quiz' }, ctx.tok);
  assert.equal(asg.status, 201);
  const p = (await ctx.call('POST', '/api/parent/login', { code: ctx.kid.code })).json;
  assert.ok(p.token);
  const home = await ctx.call('GET', '/api/kid/home', null, p.token);
  assert.equal(home.status, 200);
  assert.equal(home.json.child.name, 'حمزة');
  assert.equal(home.json.assignments.length, 1);
  assert.equal(home.json.assignments[0].title, 'حرف الألف');
  assert.equal(home.json.assignments[0].activity, 'quiz');
  assert.equal(home.json.assignments[0].done, false);
  ctx.srv.close();
});

test('الطفل يعلّم خلص بدرجة، والدرجة ترجع للمعلمة في «مين خلّص»', async () => {
  const ctx = await boot();
  const lesson = await ctx.call('POST', '/api/lessons', { level: 'kg1', subject: 'ar', book: 'ar-b1', idx: 1, title: 'حرف الباء' }, ctx.tok);
  const today = new Date().toISOString().slice(0, 10);
  const asg = (await ctx.call('POST', '/api/assignments', { lesson_id: lesson.json.lesson.id, class_id: ctx.c.id, due_date: today }, ctx.tok)).json.assignment;
  const p = (await ctx.call('POST', '/api/parent/login', { code: ctx.kid.code })).json;
  const done = await ctx.call('POST', '/api/assignments/' + asg.id + '/done', { score: 4, total: 5 }, p.token);
  assert.equal(done.status, 200);
  const home = await ctx.call('GET', '/api/kid/home', null, p.token);
  assert.equal(home.json.assignments[0].done, true);
  assert.equal(home.json.assignments[0].score, 4);
  assert.equal(home.json.assignments[0].total, 5);
  const who = await ctx.call('GET', '/api/assignments/' + asg.id + '/done', null, ctx.tok);
  const row = who.json.children.find(k => k.id === ctx.kid.id);
  assert.equal(row.done, true);
  assert.equal(row.score, 4);
  assert.equal(row.total, 5);
  ctx.srv.close();
});

test('كود طفل مش موجود → 401، والتوكن الغلط على /api/kid/home → 401', async () => {
  const ctx = await boot();
  const bad = await ctx.call('POST', '/api/parent/login', { code: 'NOPE' });
  assert.equal(bad.status, 401);
  const noTok = await ctx.call('GET', '/api/kid/home');
  assert.equal(noTok.status, 401);
  ctx.srv.close();
});

test('واجب النهاردة اللي المديرة كتبته بيوصل للطفل في /api/kid/home', async () => {
  const ctx = await boot();
  const day = new Date().toISOString().slice(0, 10);
  const put = await ctx.call('PUT', '/api/homework', { class_id: ctx.c.id, day, subject: 'ar', body: 'نراجع حرف الألف' }, ctx.tok);
  assert.equal(put.status, 200);
  const login = await ctx.call('POST', '/api/child/login', { code: ctx.kid.code });
  assert.equal(login.status, 200);
  const home = await ctx.call('GET', '/api/kid/home', null, login.json.token);
  assert.equal(home.status, 200);
  assert.ok(home.json.homework, 'لازم يبقى فيه homework في الرد');
  assert.equal(home.json.homework.items.length, 1);
  assert.equal(home.json.homework.items[0].subject, 'ar');
  assert.match(home.json.homework.items[0].body, /حرف الألف/);
  await ctx.call('PUT', '/api/homework', { class_id: ctx.c.id, day, subject: 'en', body: '   ' }, ctx.tok);
  const home2 = await ctx.call('GET', '/api/kid/home', null, login.json.token);
  assert.equal(home2.json.homework.items.length, 1, 'السطر الفاضي مش بيتعدّ');
  ctx.srv.close();
});

test('إتمام واجب طفل مابينتقلش لطفل تاني في نفس القاعة', async () => {
  const ctx = await boot();
  const day = new Date().toISOString().slice(0, 10);
  /* درس + واجب للقاعة */
  const les = await ctx.store.addLesson({ nursery_id: ctx.n.id, level: 'kg1', subject: 'ar', book: 'kg1-ar-letters', idx: 0, title: 'حرف أ' });
  await ctx.call('POST', '/api/assignments', { class_id: ctx.c.id, lesson_id: les.id, due_date: day }, ctx.tok);
  const kid2 = await ctx.store.createChild({ nursery_id: ctx.n.id, class_id: ctx.c.id, name: 'سلمى', level: 'kg1' });
  const l1 = await ctx.call('POST', '/api/child/login', { code: ctx.kid.code });
  const l2 = await ctx.call('POST', '/api/child/login', { code: kid2.code });
  const h1 = await ctx.call('GET', '/api/kid/home', null, l1.json.token);
  const a1 = h1.json.assignments[0];
  assert.ok(a1, 'لازم يبقى فيه واجب');
  const done = await ctx.call('POST', '/api/assignments/' + a1.id + '/done', { score: 2, total: 3 }, l1.json.token);
  assert.ok(done.status === 200 || done.status === 201, 'تسجيل الإتمام: ' + done.status);
  const h1b = await ctx.call('GET', '/api/kid/home', null, l1.json.token);
  assert.equal(h1b.json.assignments[0].done, true, 'الطفل اللي خلّص لازم يبان مخلّص');
  assert.equal(h1b.json.assignments[0].score, 2);
  const h2 = await ctx.call('GET', '/api/kid/home', null, l2.json.token);
  assert.equal(h2.json.assignments[0].done, false, 'طفل تاني في نفس القاعة مابياخدش إتمام غيره');
  assert.equal(h2.json.assignments[0].score, null);
  ctx.srv.close();
});
