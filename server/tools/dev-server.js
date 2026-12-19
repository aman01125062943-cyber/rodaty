'use strict';
/* سيرفر تطوير: نفس كود السيرفر بس بتخزين في الذاكرة + بيانات حضانة تجريبية.
   التشغيل: node tools/dev-server.js [PORT]
   الحضانة: كود HAMZA-2026 · المديرة PIN 123456 · المعلمة أ. منى PIN 111111
   الأدمن: boss@rodaty.app / Hamza-2026! */
const http = require('http');
const { makeApp } = require('../src/app');
const { memoryStore } = require('../src/store');
const { hashPassword } = require('../src/auth');

const port = +process.argv[2] || +process.env.PORT || 3050;

(async () => {
  const store = memoryStore();
  const nursery = await store.createNursery({ name: 'حضانة عالم حمزة', code: 'HAMZA-2026' });

  const boss = await store.createUser({ email: 'boss@rodaty.app', password: 'Hamza-2026!', name: 'المديرة' });
  const p = hashPassword('123456');
  await store.addStaff({ user_id: boss.id, nursery_id: nursery.id, role: 'manager', name: 'المديرة' });
  const mgr = (await store.staffOf(boss.id))[0];
  await store.setStaffPin(mgr.id, p.salt + ':' + p.hash);

  const levels = ['pre', 'pre', 'kg1', 'kg1', 'kg2'];
  const names = ['أ', 'ب', 'ج', 'د', 'هـ'];
  const classes = [];
  for (let i = 0; i < 5; i++) classes.push(await store.createClass({ nursery_id: nursery.id, name: names[i], level: levels[i] }));

  const teachers = ['أ. منى', 'أ. هدى', 'أ. سارة', 'أ. رانيا', 'أ. نجلاء'];
  for (let i = 0; i < 5; i++) {
    await store.addTeacher({ nursery_id: nursery.id, class_id: classes[i].id, name: teachers[i], phone: '0100000000' + i });
  }

  /* معلمة بإيميل + PIN عشان الاختبار: أ. منى */
  const tu = await store.createUser({ email: 'mona@rodaty.app', password: 'Mona-2026!', name: 'أ. منى' });
  const tp = hashPassword('111111');
  await store.addStaff({ user_id: tu.id, nursery_id: nursery.id, role: 'teacher', class_id: classes[0].id, name: 'أ. منى' });
  const trow = (await store.staffOf(tu.id))[0];
  await store.setStaffPin(trow.id, tp.salt + ':' + tp.hash);
  await store.setStaffPerms(trow.id, { add_lessons: true, assign: true });

  const kids = [
    ['حمزة', 'تسنيم', 'مالك', 'جنى', 'يوسف'],
    ['مريم', 'علي', 'حبيبة', 'عمر'],
    ['سلمى', 'آدم', 'نور', 'زياد', 'ريتاج'],
    ['خالد', 'لينا', 'مصطفى'],
    ['فريدة', 'إياد', 'ملك', 'سيف', 'هنا']
  ];
  for (let ci = 0; ci < 5; ci++) {
    for (const name of kids[ci]) {
      await store.createChild({ nursery_id: nursery.id, class_id: classes[ci].id, name, level: classes[ci].level });
    }
  }

  /* خطة تجريبية + درجات، عشان الشاشات تبقى فيها حاجة حقيقية */
  const subs = ['ar', 'ma', 'en', 're'];
  for (const level of ['pre', 'kg1', 'kg2']) {
    for (const su of subs) {
      for (let i = 0; i < 6; i++) {
        await store.upsertPlanItem({ nursery_id: nursery.id, level, subject: su, book: su + '-b1', idx: i, title: 'درس ' + (i + 1), position: i, hidden: false });
      }
    }
  }
  const all = await store.childrenOfClass(classes[0].id);
  for (const k of all) {
    await store.addResult({ nursery_id: nursery.id, class_id: k.class_id, child_id: k.id, subject: 'ar', kind: 'lesson', score: 8, total: 10 });
    await store.addResult({ nursery_id: nursery.id, class_id: k.class_id, child_id: k.id, subject: 'ma', kind: 'lesson', score: 7, total: 10 });
  }

  const app = makeApp(store);
  const srv = http.createServer(app);
  srv.listen(port, '127.0.0.1', () => {
    console.log('dev nursery api on http://127.0.0.1:' + port + ' · nursery ' + nursery.code);
  });
})().catch((e) => { console.error(e); process.exit(1); });
