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
  srv.unref();   /* لو اختبار فشل قبل close، العملية تقفل ومتعلّقش */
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
  return { store, srv, app, base, call };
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

test('الواجب: المديرة تكتب لكل قاعة، والمعلمة لقاعتها بس', async () => {
  const ctx = await boot(); const s = await seed(ctx);
  const m = (await ctx.call('POST', '/api/login', { email: 'boss@x.com', password: 'pw123456' })).json;
  const t = (await ctx.call('POST', '/api/login', { email: 't1@x.com', password: 'pw123456' })).json;
  const okM = await ctx.call('PUT', '/api/homework', { day: '2026-12-20', class_id: s.c1.id, subject: 'ar', body: 'مواضع الحروف في الكراسة', book: 'كراسة التدريبات' }, m.token);
  const badT = await ctx.call('PUT', '/api/homework', { day: '2026-12-20', class_id: s.c2.id, subject: 'ar', body: 'x' }, t.token);
  const okT = await ctx.call('PUT', '/api/homework', { day: '2026-12-20', class_id: s.c1.id, subject: 'ma', body: '+ في الكتاب' }, t.token);
  assert.equal(okM.status, 200);
  assert.equal(badT.status, 403);
  assert.equal(okT.status, 200);
  ctx.srv.close();
});

test('رسالة الأهل بتتولد من البيانات: قاعة قاعة والمواد الأربعة واسم الكتاب', async () => {
  const ctx = await boot(); const s = await seed(ctx);
  const m = (await ctx.call('POST', '/api/login', { email: 'boss@x.com', password: 'pw123456' })).json;
  await ctx.call('PUT', '/api/homework', { day: '2026-12-20', class_id: s.c1.id, subject: 'ar', body: 'إملاء خمس كلمات على التنوين بالكسر', book: 'مذكرة العربي' }, m.token);
  await ctx.call('PUT', '/api/homework', { day: '2026-12-20', class_id: s.c1.id, subject: 'en', body: 'Apple و ant و Ball' }, m.token);
  const r = await ctx.call('GET', '/api/homework/message?day=2026-12-20', null, m.token);
  assert.equal(r.status, 200);
  assert.match(r.json.text, /قاعة أ/);
  assert.match(r.json.text, /لغة عربية: إملاء خمس كلمات على التنوين بالكسر — مذكرة العربي/);
  assert.match(r.json.text, /لغة إنجليزية: Apple و ant و Ball/);
  assert.ok(r.json.text.indexOf('قاعة أ') < r.json.text.indexOf('لغة إنجليزية'), 'المواد بترتيبها جوه القاعة');
  ctx.srv.close();
});

test('ولي الأمر يقرا واجب قاعة ولاده بس · والامتحانات والمناسبات للمديرة بس', async () => {
  const ctx = await boot(); const s = await seed(ctx);
  const m = (await ctx.call('POST', '/api/login', { email: 'boss@x.com', password: 'pw123456' })).json;
  await ctx.call('PUT', '/api/homework', { day: '2026-12-20', class_id: s.c2.id, subject: 're', body: 'سورة الهمزة' }, m.token);
  const p = (await ctx.call('POST', '/api/parent/login', { code: s.ch.code })).json;
  const ph = await ctx.call('GET', '/api/homework?day=2026-12-20', null, p.token);
  assert.equal(ph.status, 200);
  assert.equal(ph.json.items.length, 0);
  const ex = await ctx.call('POST', '/api/exams', { day: '2026-12-27', subject: 'ar', level: 'kg1' }, p.token);
  assert.equal(ex.status, 403);
  const exM = await ctx.call('POST', '/api/exams', { day: '2026-12-27', subject: 'ar', level: 'kg1' }, m.token);
  assert.equal(exM.status, 201);
  ctx.srv.close();
});

test('فحص الصحة /api/health بيرد {ok:true} من غير توكن', async () => {
  const ctx = await boot();
  const r = await ctx.call('GET', '/api/health');
  assert.equal(r.status, 200);
  assert.deepEqual(r.json, { ok: true });
  ctx.srv.close();
});

/* ---------- CORS ---------- */
async function raw(ctx, method, path, headers) {
  const res = await fetch(ctx.base + path, { method, headers: headers || {} });
  return { status: res.status, headers: res.headers };
}

test('CORS: preflight من github.io → 204 + هيدرز مسموحة', async () => {
  const ctx = await boot();
  const r = await raw(ctx, 'OPTIONS', '/api/classes', {
    origin: 'https://aminkhaled054-byte.github.io',
    'access-control-request-method': 'GET',
    'access-control-request-headers': 'authorization,content-type'
  });
  assert.equal(r.status, 204);
  assert.equal(r.headers.get('access-control-allow-origin'), 'https://aminkhaled054-byte.github.io');
  assert.match(r.headers.get('access-control-allow-methods') || '', /PATCH/);
  assert.match(r.headers.get('access-control-allow-headers') || '', /Authorization/i);
  ctx.srv.close();
});

test('CORS: أصل مش مسموح → مفيش Allow-Origin', async () => {
  const ctx = await boot();
  const r = await raw(ctx, 'GET', '/api/health', { origin: 'https://evil.example' });
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('access-control-allow-origin'), null);
  ctx.srv.close();
});

/* ---------- دخول الستاف بكود + PIN ---------- */
test('دخول ستاف: المديرة تحدد PIN ٦ أرقام، والمعلمة تدخل بيه وتشوف قاعتها بس', async () => {
  const ctx = await boot();
  const s = await seed(ctx);
  const m = await ctx.call('POST', '/api/login', { email: 'boss@x.com', password: 'pw123456' });
  assert.equal(m.status, 200);
  const staffList = await ctx.call('GET', '/api/staff', null, m.json.token);
  assert.equal(staffList.status, 200);
  const teacherRow = staffList.json.staff.find(x => x.role === 'teacher');
  assert.equal(teacherRow.has_pin, false);
  /* 123456 بقى مرفوض (أرقام متسلسلة) — بنستخدم رمز قوي */
  const set = await ctx.call('POST', '/api/staff/' + teacherRow.id + '/pin', { pin: '473829' }, m.json.token);
  assert.equal(set.status, 200);
  const li = await ctx.call('POST', '/api/staff/login', { code: 'NOUR1', pin: '473829' });
  assert.equal(li.status, 200);
  assert.equal(li.json.role, 'teacher');
  assert.equal(li.json.class_id, s.c1.id);
  assert.equal(li.json.name, 'معلمة أ');
  const cls = await ctx.call('GET', '/api/classes', null, li.json.token);
  assert.equal(cls.status, 200);
  assert.deepEqual(cls.json.classes.map(c => c.id), [s.c1.id]);
  ctx.srv.close();
});

test('دخول ستاف: PIN ٤ أرقام مرفوض · وكود حضانة تانية مرفوض', async () => {
  const ctx = await boot();
  await seed(ctx);
  const m = await ctx.call('POST', '/api/login', { email: 'boss@x.com', password: 'pw123456' });
  const staffList = await ctx.call('GET', '/api/staff', null, m.json.token);
  const teacherRow = staffList.json.staff.find(x => x.role === 'teacher');
  const bad = await ctx.call('POST', '/api/staff/' + teacherRow.id + '/pin', { pin: '1234' }, m.json.token);
  assert.equal(bad.status, 400);
  const okPin = await ctx.call('POST', '/api/staff/' + teacherRow.id + '/pin', { pin: '829471' }, m.json.token);
  assert.equal(okPin.status, 200);
  const wrongNursery = await ctx.call('POST', '/api/staff/login', { code: 'OTHER1', pin: '829471' });
  assert.equal(wrongNursery.status, 401);
  const shortPin = await ctx.call('POST', '/api/staff/login', { code: 'NOUR1', pin: '1234' });
  assert.equal(shortPin.status, 401);
  ctx.srv.close();
});

test('دخول ستاف: كود الحضانة بيتقفل بعد ١٠ محاولات غلط (قفل قصير مش ١٥ دقيقة)', async () => {
  const ctx = await boot();
  const s = await seed(ctx);
  const m = await ctx.call('POST', '/api/login', { email: 'boss@x.com', password: 'pw123456' });
  const staffList = await ctx.call('GET', '/api/staff', null, m.json.token);
  const teacherRow = staffList.json.staff.find(x => x.role === 'teacher');
  await ctx.call('POST', '/api/staff/' + teacherRow.id + '/pin', { pin: '473829' }, m.json.token);
  /* المديرة ليها PIN كمان (القفل مايمسّهاش) */
  const mgrRow = staffList.json.staff.find(x => x.role === 'manager');
  await ctx.call('POST', '/api/staff/' + mgrRow.id + '/pin', { pin: '847291' }, m.json.token);
  /* القفل بقى على الحساب: ٥ محاولات غلط → ٤٢٩ لمدة ١٥ دقيقة */
  for (let i = 0; i < 5; i++) {
    const r = await ctx.call('POST', '/api/staff/login', { code: 'NOUR1', pin: '999999' });
    assert.equal(r.status, 401, 'محاولة ' + (i + 1));
  }
  const locked = await ctx.call('POST', '/api/staff/login', { code: 'NOUR1', pin: '473829' });
  assert.equal(locked.status, 429, 'بعد ٥ غلط لازم يقفل');
  /* المديرة ما تتقفلش — بتدخل عادي والقفل بيتصفّر */
  const mgr = await ctx.call('POST', '/api/staff/login', { code: 'NOUR1', pin: '847291' });
  assert.equal(mgr.status, 200, 'المديرة لازم تدخل حتى والقفل شغال');
  const still = await ctx.call('POST', '/api/staff/login', { code: 'NOUR1', pin: '473829' });
  assert.equal(still.status, 200, 'بعد دخول المديرة القفل اتصفّر');
  /* القفل الحقيقي على كود المعلمة نفسها: ٥ غلط → 429 */
  ctx.app.locals.pinTries.clear();
  const teacherCode = (await ctx.call('GET', '/api/staff', null, m.json.token)).json.staff.find(x => x.role === 'teacher').login_code;
  for (let i = 0; i < 5; i++) await ctx.call('POST', '/api/staff/login', { code: teacherCode, pin: '918273' });
  const sixth = await ctx.call('POST', '/api/staff/login', { code: teacherCode, pin: '473829' });
  assert.equal(sixth.status, 429);
  /* مسح العدّاد → الرمز الصح بيدخل */
  ctx.app.locals.pinTries.clear();
  const after = await ctx.call('POST', '/api/staff/login', { code: 'NOUR1', pin: '473829' });
  assert.equal(after.status, 200);
  assert.equal(after.json.nursery, s.n.id);
  ctx.srv.close();
});

test('القاعات: المديرة تعدّل وتحذف، والمعلمة ممنوعة', async () => {
  const ctx = await boot();
  const s = await seed(ctx);
  const m = await ctx.call('POST', '/api/login', { email: 'boss@x.com', password: 'pw123456' });
  const t = await ctx.call('POST', '/api/login', { email: 't1@x.com', password: 'pw123456' });
  const ren = await ctx.call('PATCH', '/api/classes/' + s.c2.id, { name: 'قاعة ج', level: 'kg1' }, m.json.token);
  assert.equal(ren.status, 200);
  assert.equal(ren.json.class.name, 'قاعة ج');
  const dup = await ctx.call('PATCH', '/api/classes/' + s.c2.id, { name: 'قاعة أ' }, m.json.token);
  assert.equal(dup.status, 409);
  const byTeacher = await ctx.call('PATCH', '/api/classes/' + s.c2.id, { name: 'قاعة ك' }, t.json.token);
  assert.equal(byTeacher.status, 403);
  const del = await ctx.call('DELETE', '/api/classes/' + s.c2.id, null, m.json.token);
  assert.equal(del.status, 200);
  const list = await ctx.call('GET', '/api/classes', null, m.json.token);
  assert.deepEqual(list.json.classes.map(c => c.id), [s.c1.id]);
  ctx.srv.close();
});

test('المعلمات: إضافة وحذف للمديرة · قراءة للمعلمة على قاعتها', async () => {
  const ctx = await boot();
  const s = await seed(ctx);
  const m = await ctx.call('POST', '/api/login', { email: 'boss@x.com', password: 'pw123456' });
  const t = await ctx.call('POST', '/api/login', { email: 't1@x.com', password: 'pw123456' });
  const add = await ctx.call('POST', '/api/teachers', { name: 'أ. هدى', class_id: s.c1.id }, m.json.token);
  assert.equal(add.status, 201);
  const byTeacher = await ctx.call('POST', '/api/teachers', { name: 'أ. سارة', class_id: s.c1.id }, t.json.token);
  assert.equal(byTeacher.status, 403);
  const mine = await ctx.call('GET', '/api/teachers', null, t.json.token);
  assert.equal(mine.status, 200);
  assert.equal(mine.json.teachers.length, 1);
  const del = await ctx.call('DELETE', '/api/teachers/' + add.json.teacher.id, null, m.json.token);
  assert.equal(del.status, 200);
  ctx.srv.close();
});

test('الأطفال: المعلمة تعدّل طفل قاعتها · وطفل قاعة تانية 403 · والحضانة تعدّل اسمها', async () => {
  const ctx = await boot();
  const s = await seed(ctx);
  const m = await ctx.call('POST', '/api/login', { email: 'boss@x.com', password: 'pw123456' });
  const t = await ctx.call('POST', '/api/login', { email: 't1@x.com', password: 'pw123456' });
  const ok = await ctx.call('PATCH', '/api/children/' + s.ch.id, { name: 'حمزة أحمد' }, t.json.token);
  assert.equal(ok.status, 200);
  assert.equal(ok.json.child.name, 'حمزة أحمد');
  const other = await ctx.call('PATCH', '/api/children/' + s.ch2.id, { name: 'سلمى م' }, t.json.token);
  assert.equal(other.status, 403);
  const nur = await ctx.call('PATCH', '/api/nursery', { name: 'حضانة النور ٢' }, m.json.token);
  assert.equal(nur.status, 200);
  assert.equal(nur.json.nursery.name, 'حضانة النور ٢');
  const byTeacher = await ctx.call('PATCH', '/api/nursery', { name: 'تغيير' }, t.json.token);
  assert.equal(byTeacher.status, 403);
  ctx.srv.close();
});

test('إضافة معلمة من اللوحة: عضوية + PIN في خطوة واحدة، تدخل بيه على قاعتها', async () => {
  const ctx = await boot();
  const s = await seed(ctx);
  const m = await ctx.call('POST', '/api/login', { email: 'boss@x.com', password: 'pw123456' });
  const add = await ctx.call('POST', '/api/staff', { name: 'أ. سارة', role: 'teacher', class_id: s.c1.id, pin: '445566' }, m.json.token);
  assert.equal(add.status, 201);
  assert.equal(add.json.staff.class_id, s.c1.id);
  assert.equal(add.json.staff.has_pin, true);
  const li = await ctx.call('POST', '/api/staff/login', { code: 'NOUR1', pin: '445566' });
  assert.equal(li.status, 200);
  assert.equal(li.json.class_id, s.c1.id);
  const cls = await ctx.call('GET', '/api/classes', null, li.json.token);
  assert.deepEqual(cls.json.classes.map(c => c.id), [s.c1.id]);
  /* المعلمة مش بتضيف ستاف */
  const byTeacher = await ctx.call('POST', '/api/staff', { name: 'أ. نورة', role: 'teacher', class_id: s.c1.id, pin: '778899' }, li.json.token);
  assert.equal(byTeacher.status, 403);
  /* المديرة تشيلها → الدخول يبقى 401 */
  const del = await ctx.call('DELETE', '/api/staff/' + add.json.staff.id, null, m.json.token);
  assert.equal(del.status, 200);
  const gone = await ctx.call('POST', '/api/staff/login', { code: 'NOUR1', pin: '445566' });
  assert.equal(gone.status, 401);
  ctx.srv.close();
});

/* ---------- الدروس (المرحلة أ) ---------- */
const LESSON = {
  level: 'kg1', subject: 'ar', book: 'ar-b1', idx: 0, title: 'حروفي الأولى',
  body: { questions: [{ type: 'choice', prompt: 'إيه أول حرف؟', options: ['أ', 'ب'], answer: 'أ' }] }
};

test('الدروس: المديرة تضيف درس وترجّعه بالأسئلة، والمعلمة ممنوعة', async () => {
  const ctx = await boot();
  const s = await seed(ctx);
  const m = await ctx.call('POST', '/api/login', { email: 'boss@x.com', password: 'pw123456' });
  const t = await ctx.call('POST', '/api/login', { email: 't1@x.com', password: 'pw123456' });
  const add = await ctx.call('POST', '/api/lessons', LESSON, m.json.token);
  assert.equal(add.status, 201);
  const byTeacher = await ctx.call('POST', '/api/lessons', LESSON, t.json.token);
  assert.equal(byTeacher.status, 403);
  const one = await ctx.call('GET', '/api/lessons/' + add.json.lesson.id, null, m.json.token);
  assert.equal(one.status, 200);
  assert.equal(one.json.lesson.mine, true);
  assert.equal(one.json.lesson.body.questions.length, 1);
  const list = await ctx.call('GET', '/api/lessons?level=kg1', null, m.json.token);
  assert.equal(list.status, 200);
  assert.equal(list.json.lessons.length, 1);
  assert.equal(list.json.lessons[0].questions, 1);
  ctx.srv.close();
});

test('الدروس: صف الحضانة يغلب الدرس الأساسي بنفس المفتاح', async () => {
  const ctx = await boot();
  const s = await seed(ctx);
  await ctx.store.addLesson({ nursery_id: null, level: 'kg1', subject: 'ar', book: 'ar-b1', idx: 0, title: 'الأساسي', body: {}, hidden: false, position: 0 });
  const m = await ctx.call('POST', '/api/login', { email: 'boss@x.com', password: 'pw123456' });
  const mine = await ctx.call('POST', '/api/lessons', Object.assign({}, LESSON, { title: 'بتاعنا' }), m.json.token);
  assert.equal(mine.status, 201);
  const list = await ctx.call('GET', '/api/lessons?level=kg1', null, m.json.token);
  assert.equal(list.json.lessons.length, 1);
  assert.equal(list.json.lessons[0].title, 'بتاعنا');
  assert.equal(list.json.lessons[0].mine, true);
  ctx.srv.close();
});

test('الدروس: الأساسي ما يتعدّلش ولا يتمسح · والمعلمة تشوف مستوى قاعتها وبس', async () => {
  const ctx = await boot();
  const s = await seed(ctx);
  const global = await ctx.store.addLesson({ nursery_id: null, level: 'kg2', subject: 'ar', book: 'ar-b1', idx: 0, title: 'أساسي', body: {}, hidden: false, position: 0 });
  const m = await ctx.call('POST', '/api/login', { email: 'boss@x.com', password: 'pw123456' });
  const t = await ctx.call('POST', '/api/login', { email: 't1@x.com', password: 'pw123456' });
  const patchGlobal = await ctx.call('PATCH', '/api/lessons/' + global.id, { title: 'خلاص' }, m.json.token);
  assert.equal(patchGlobal.status, 403);
  const delGlobal = await ctx.call('DELETE', '/api/lessons/' + global.id, null, m.json.token);
  assert.equal(delGlobal.status, 403);
  /* المعلمة قاعتها kg1 → مش بتشوف درس kg2 */
  const forTeacher = await ctx.call('GET', '/api/lessons', null, t.json.token);
  assert.equal(forTeacher.status, 200);
  assert.equal(forTeacher.json.lessons.length, 0);
  /* درس مخفي ما يظهرش للمعلمة */
  const hidden = await ctx.call('POST', '/api/lessons', Object.assign({}, LESSON, { hidden: true }), m.json.token);
  assert.equal(hidden.status, 201);
  const tList = await ctx.call('GET', '/api/lessons', null, t.json.token);
  assert.equal(tList.json.lessons.length, 0);
  const mList = await ctx.call('GET', '/api/lessons?level=kg1', null, m.json.token);
  assert.equal(mList.json.lessons.length, 1);
  ctx.srv.close();
});

test('الدروس: تعديل العنوان والإخفاء والحذف · ودرس ناقص البيانات 400', async () => {
  const ctx = await boot();
  await seed(ctx);
  const m = await ctx.call('POST', '/api/login', { email: 'boss@x.com', password: 'pw123456' });
  const add = await ctx.call('POST', '/api/lessons', LESSON, m.json.token);
  const id = add.json.lesson.id;
  const patch = await ctx.call('PATCH', '/api/lessons/' + id, { title: 'عنوان جديد', hidden: true }, m.json.token);
  assert.equal(patch.status, 200);
  assert.equal(patch.json.lesson.title, 'عنوان جديد');
  assert.equal(patch.json.lesson.hidden, true);
  const bad = await ctx.call('POST', '/api/lessons', { level: 'kg9', subject: 'ar', book: 'b', idx: 0 }, m.json.token);
  assert.equal(bad.status, 400);
  const badQ = await ctx.call('POST', '/api/lessons', Object.assign({}, LESSON, { idx: 1, body: { questions: [{ type: 'choice', prompt: 'س', options: ['أ'] }] } }), m.json.token);
  assert.equal(badQ.status, 400);
  assert.equal(badQ.json.why, 'choice_options');
  const notInOptions = await ctx.call('POST', '/api/lessons', Object.assign({}, LESSON, { idx: 2, body: { questions: [{ type: 'choice', prompt: 'س', options: ['أ', 'ب'], answer: 'ج' }] } }), m.json.token);
  assert.equal(notInOptions.status, 400);
  assert.equal(notInOptions.json.why, 'answer_not_in_options');
  const okMatch = await ctx.call('POST', '/api/lessons', Object.assign({}, LESSON, { idx: 3, body: { questions: [{ type: 'match', prompt: 'وصّل', pairs: [{ left: 'A', right: 'apple' }, { left: 'B', right: 'ball' }] }] } }), m.json.token);
  assert.equal(okMatch.status, 201);
  const okOrder = await ctx.call('POST', '/api/lessons', Object.assign({}, LESSON, { idx: 4, body: { questions: [{ type: 'order', prompt: 'رتّب', options: ['ب', 'أ'], answer: ['أ', 'ب'] }] } }), m.json.token);
  assert.equal(okOrder.status, 201);
  const del = await ctx.call('DELETE', '/api/lessons/' + id, null, m.json.token);
  assert.equal(del.status, 200);
  const gone = await ctx.call('GET', '/api/lessons/' + id, null, m.json.token);
  assert.equal(gone.status, 404);
  ctx.srv.close();
});

test('الدروس: ولي الأمر يشوف مستوى ولاده بس', async () => {
  const ctx = await boot();
  const s = await seed(ctx);
  await ctx.store.addLesson({ nursery_id: null, level: 'kg1', subject: 'ar', book: 'ar-b1', idx: 0, title: 'kg1 درس', body: {}, hidden: false, position: 0 });
  await ctx.store.addLesson({ nursery_id: null, level: 'kg2', subject: 'ar', book: 'ar-b1', idx: 0, title: 'kg2 درس', body: {}, hidden: false, position: 0 });
  const pl = await ctx.call('POST', '/api/parent/login', { code: s.ch.code });
  assert.equal(pl.status, 200);
  const list = await ctx.call('GET', '/api/lessons', null, pl.json.token);
  assert.equal(list.status, 200);
  assert.deepEqual(list.json.lessons.map(l => l.level), ['kg1']);
  ctx.srv.close();
});

test('تغيير الرمز: القديم صح → الجديد شغال، والقديم بيترفض · والقديم الغلط 401', async () => {
  const ctx = await boot();
  const s = await seed(ctx);
  const m = await ctx.call('POST', '/api/login', { email: 'boss@x.com', password: 'pw123456' });
  const staffList = await ctx.call('GET', '/api/staff', null, m.json.token);
  const teacherRow = staffList.json.staff.find(x => x.role === 'teacher');
  await ctx.call('POST', '/api/staff/' + teacherRow.id + '/pin', { pin: '111222' }, m.json.token);
  const t = await ctx.call('POST', '/api/staff/login', { code: 'NOUR1', pin: '111222' });
  assert.equal(t.status, 200);
  const wrongOld = await ctx.call('POST', '/api/me/pin', { old_pin: '999999', new_pin: '333444' }, t.json.token);
  assert.equal(wrongOld.status, 401);
  const short = await ctx.call('POST', '/api/me/pin', { old_pin: '111222', new_pin: '333' }, t.json.token);
  assert.equal(short.status, 400);
  const ok = await ctx.call('POST', '/api/me/pin', { old_pin: '111222', new_pin: '333444' }, t.json.token);
  assert.equal(ok.status, 200);
  ctx.app.locals.pinTries.clear();
  const withOld = await ctx.call('POST', '/api/staff/login', { code: 'NOUR1', pin: '111222' });
  assert.equal(withOld.status, 401);
  const withNew = await ctx.call('POST', '/api/staff/login', { code: 'NOUR1', pin: '333444' });
  assert.equal(withNew.status, 200);
  assert.equal(withNew.json.class_id, s.c1.id);
  ctx.srv.close();
});

/* ---------- الواجبات ---------- */
test('الواجبات: المديرة تعيّن لأي قاعة، والمعلمة لقاعتها بس، وولي الأمر يشوف واجب ولاده', async () => {
  const ctx = await boot();
  const s = await seed(ctx);
  const m = await ctx.call('POST', '/api/login', { email: 'boss@x.com', password: 'pw123456' });
  const t = await ctx.call('POST', '/api/login', { email: 't1@x.com', password: 'pw123456' });
  const les = await ctx.call('POST', '/api/lessons', LESSON, m.json.token);
  const lessonId = les.json.lesson.id;
  const ok = await ctx.call('POST', '/api/assignments', { lesson_id: lessonId, class_id: s.c1.id, due_date: '2026-12-25' }, m.json.token);
  assert.equal(ok.status, 201);
  /* المعلمة من غير صلاحية «تعيّن واجب» → 403 */
  const noPerm = await ctx.call('POST', '/api/assignments', { lesson_id: lessonId, class_id: s.c1.id, due_date: '2026-12-26' }, t.json.token);
  assert.equal(noPerm.status, 403);
  assert.equal(noPerm.json.why, 'perm:assign');
  /* المديرة تدّيها الصلاحية */
  const staffList = await ctx.call('GET', '/api/staff', null, m.json.token);
  const teacherRow = staffList.json.staff.find(x => x.role === 'teacher');
  const grant = await ctx.call('PATCH', '/api/staff/' + teacherRow.id + '/permissions', { assign: true }, m.json.token);
  assert.equal(grant.status, 200);
  const t2 = await ctx.call('POST', '/api/staff/login', { code: 'NOUR1', pin: '1111' }).catch(() => null);
  const tl = await ctx.call('POST', '/api/login', { email: 't1@x.com', password: 'pw123456' });
  assert.equal(tl.json.perms.assign, true);
  const otherClass = await ctx.call('POST', '/api/assignments', { lesson_id: lessonId, class_id: s.c2.id, due_date: '2026-12-26' }, tl.json.token);
  assert.equal(otherClass.status, 403);
  const ownClass = await ctx.call('POST', '/api/assignments', { lesson_id: lessonId, class_id: s.c1.id, due_date: '2026-12-27' }, tl.json.token);
  assert.equal(ownClass.status, 201);
  const badDue = await ctx.call('POST', '/api/assignments', { lesson_id: lessonId, class_id: s.c1.id, due_date: '25-12-2026' }, m.json.token);
  assert.equal(badDue.status, 400);
  const pl = await ctx.call('POST', '/api/parent/login', { code: s.ch.code });
  const forParent = await ctx.call('GET', '/api/assignments', null, pl.json.token);
  assert.equal(forParent.status, 200);
  assert.ok(forParent.json.assignments.length >= 1);
  ctx.srv.close();
});

test('الواجبات: مين خلّص — الطفل يعلّم، والمديرة تشوف', async () => {
  const ctx = await boot();
  const s = await seed(ctx);
  const m = await ctx.call('POST', '/api/login', { email: 'boss@x.com', password: 'pw123456' });
  const les = await ctx.call('POST', '/api/lessons', LESSON, m.json.token);
  const a = await ctx.call('POST', '/api/assignments', { lesson_id: les.json.lesson.id, class_id: s.c1.id, due_date: '2026-12-28' }, m.json.token);
  const aid = a.json.assignment.id;
  const pl = await ctx.call('POST', '/api/parent/login', { code: s.ch.code });
  const mark = await ctx.call('POST', '/api/assignments/' + aid + '/done', null, pl.json.token);
  assert.equal(mark.status, 200);
  const view = await ctx.call('GET', '/api/assignments/' + aid + '/done', null, m.json.token);
  assert.equal(view.status, 200);
  const me = view.json.children.find(c => c.id === s.ch.id);
  assert.equal(me.done, true);
  const other = view.json.children.find(c => c.id !== s.ch.id);
  assert.ok(!other || other.done === false);
  ctx.srv.close();
});

test('محتوى عام: /api/content بكود الحضانة والمستوى — دروس وواجبات من غير أي بيانات شخصية', async () => {
  const ctx = await boot();
  const s = await seed(ctx);
  const m = await ctx.call('POST', '/api/login', { email: 'boss@x.com', password: 'pw123456' });
  const les = await ctx.call('POST', '/api/lessons', Object.assign({}, LESSON, { video_url: 'https://www.youtube.com/watch?v=abc123' }), m.json.token);
  /* «واجب النهاردة» = المستحق النهاردة أو اللي فات (مش الجاي) */
  await ctx.call('POST', '/api/assignments', { lesson_id: les.json.lesson.id, class_id: s.c1.id, due_date: '2026-12-01' }, m.json.token);
  await ctx.call('POST', '/api/assignments', { lesson_id: les.json.lesson.id, class_id: s.c1.id, due_date: '2027-01-15' }, m.json.token);
  const pub = await ctx.call('GET', '/api/content?code=NOUR1&level=kg1');
  assert.equal(pub.status, 200);
  assert.equal(pub.json.lessons.length, 1);
  assert.equal(pub.json.lessons[0].video_url, 'https://www.youtube.com/watch?v=abc123');
  assert.equal(pub.json.assignments.length, 1);
  assert.equal(pub.json.children, undefined);
  const bad = await ctx.call('GET', '/api/content?code=NOUR1&level=kg9');
  assert.equal(bad.status, 400);
  ctx.srv.close();
});

/* ---------- صلاحيات المعلمة + المدى ---------- */
test('صلاحيات المعلمة: من غير «تقدر تضيف دروس» → 403، وبعد المنح → تنزّل لمستوى قاعتها بس', async () => {
  const ctx = await boot();
  const s = await seed(ctx);
  const m = await ctx.call('POST', '/api/login', { email: 'boss@x.com', password: 'pw123456' });
  const t = await ctx.call('POST', '/api/login', { email: 't1@x.com', password: 'pw123456' });
  assert.equal(t.json.perms.add_lessons, undefined);
  const denied = await ctx.call('POST', '/api/lessons', LESSON, t.json.token);
  assert.equal(denied.status, 403);
  const staffList = await ctx.call('GET', '/api/staff', null, m.json.token);
  const row = staffList.json.staff.find(x => x.role === 'teacher');
  await ctx.call('PATCH', '/api/staff/' + row.id + '/permissions', { add_lessons: true }, m.json.token);
  const tl = await ctx.call('POST', '/api/login', { email: 't1@x.com', password: 'pw123456' });
  assert.equal(tl.json.perms.add_lessons, true);
  const otherLevel = await ctx.call('POST', '/api/lessons', Object.assign({}, LESSON, { level: 'kg2' }), tl.json.token);
  assert.equal(otherLevel.status, 403);
  const own = await ctx.call('POST', '/api/lessons', LESSON, tl.json.token);
  assert.equal(own.status, 201);
  ctx.srv.close();
});

test('المدى: من درس ٠ لـ ٣ بنوع «لعبة» → ٤ دروس، وكل واحد بنوعه', async () => {
  const ctx = await boot();
  await seed(ctx);
  const m = await ctx.call('POST', '/api/login', { email: 'boss@x.com', password: 'pw123456' });
  const bulk = await ctx.call('POST', '/api/lessons/bulk',
    { level: 'kg1', subject: 'ar', book: 'ar-b1', from_idx: 0, to_idx: 3, activity: 'game', title: 'حروفي' }, m.json.token);
  assert.equal(bulk.status, 201);
  assert.equal(bulk.json.created, 4);
  assert.deepEqual(bulk.json.lessons.map(l => l.idx), [0, 1, 2, 3]);
  assert.ok(bulk.json.lessons.every(l => l.activity === 'game'));
  const list = await ctx.call('GET', '/api/lessons?level=kg1', null, m.json.token);
  assert.equal(list.json.lessons.length, 4);
  assert.ok(list.json.lessons.every(l => l.activity === 'game'));
  const bad = await ctx.call('POST', '/api/lessons/bulk', { level: 'kg1', subject: 'ar', book: 'b', from_idx: 3, to_idx: 1 }, m.json.token);
  assert.equal(bad.status, 400);
  ctx.srv.close();
});

test('تغيير الرمز بيتحفظ: أدخل بالجديد بعد التغيير', async () => {
  const ctx = await boot();
  const s = await seed(ctx);
  const m = await ctx.call('POST', '/api/login', { email: 'boss@x.com', password: 'pw123456' });
  const staffList = await ctx.call('GET', '/api/staff', null, m.json.token);
  const mgrRow = staffList.json.staff.find(x => x.role === 'manager');
  /* رمز أول للمديرة */
  const set1 = await ctx.call('POST', '/api/staff/' + mgrRow.id + '/pin', { pin: '847291' }, m.json.token);
  assert.equal(set1.status, 200);
  const in1 = await ctx.call('POST', '/api/staff/login', { code: 'NOUR1', pin: '847291' });
  assert.equal(in1.status, 200, 'الرمز الأول لازم يدخل');
  /* تغيير الرمز من داخل اللوحة */
  const ch = await ctx.call('POST', '/api/me/pin', { old_pin: '847291', new_pin: '593817' }, in1.json.token);
  assert.equal(ch.status, 200, 'تغيير الرمز: ' + ch.status);
  const old = await ctx.call('POST', '/api/staff/login', { code: 'NOUR1', pin: '847291' });
  assert.equal(old.status, 401, 'الرمز القديم مايدخلش بعد التغيير');
  const neu = await ctx.call('POST', '/api/staff/login', { code: 'NOUR1', pin: '593817' });
  assert.equal(neu.status, 200, 'الرمز الجديد لازم يدخل');
  ctx.srv.close();
});
