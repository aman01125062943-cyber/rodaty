/* لوحة الحضانة — تخزين محلي (نفس واجهة السيرفر بالحرف)
   كل حاجة في localStorage على الجهاز ده. لما يبقى فيه مشروع سوبابيز
   جاهز، بنحط إعداداته في manager.html وبس — الشاشات ما بتتغيرش. */
(function () {
  'use strict';
  var M = window.Mgr;
  if (!M) return;
  var KEY = 'rodaty.mgr.v1';

  function read() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (d && d.v === 1) return d;
    } catch (e) {}
    return null;
  }
  function write(d) {
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* ---------- بيانات البداية: حضانة فيها ٥ قاعات وأطفال ودرجات ---------- */
  function seed() {
    var d = {
      v: 1,
      nursery: { id: 'nur_1', name: 'حضانة عالم حمزة', code: 'HAMZA-2026', pin: '1234' },
      classes: [
        { id: 'cls_a', name: 'أ', level: 'pre' },
        { id: 'cls_b', name: 'ب', level: 'pre' },
        { id: 'cls_c', name: 'ج', level: 'kg1' },
        { id: 'cls_d', name: 'د', level: 'kg1' },
        { id: 'cls_e', name: 'هـ', level: 'kg2' }
      ],
      teachers: [
        { id: 't_1', class_id: 'cls_a', name: 'أ. منى', phone: '01000000001', pin: '1111' },
        { id: 't_2', class_id: 'cls_b', name: 'أ. هدى', phone: '01000000002', pin: '2222' },
        { id: 't_3', class_id: 'cls_c', name: 'أ. سارة', phone: '01000000003', pin: '3333' },
        { id: 't_4', class_id: 'cls_d', name: 'أ. رانيا', phone: '01000000004', pin: '4444' },
        { id: 't_5', class_id: 'cls_e', name: 'أ. نجلاء', phone: '01000000005', pin: '5555' }
      ],
      children: [],
      plans: {},
      results: []
    };
    var kids = [
      ['cls_a', 'حمزة', 'pre'], ['cls_a', 'تسنيم', 'pre'], ['cls_a', 'مالك', 'pre'], ['cls_a', 'جنى', 'pre'], ['cls_a', 'يوسف', 'pre'],
      ['cls_b', 'مريم', 'pre'], ['cls_b', 'علي', 'pre'], ['cls_b', 'حبيبة', 'pre'], ['cls_b', 'عمر', 'pre'],
      ['cls_c', 'سلمى', 'kg1'], ['cls_c', 'آدم', 'kg1'], ['cls_c', 'نور', 'kg1'], ['cls_c', 'زياد', 'kg1'], ['cls_c', 'ريتاج', 'kg1'],
      ['cls_d', 'خالد', 'kg1'], ['cls_d', 'لينا', 'kg1'], ['cls_d', 'مصطفى', 'kg1'],
      ['cls_e', 'فريدة', 'kg2'], ['cls_e', 'إياد', 'kg2'], ['cls_e', 'ملك', 'kg2'], ['cls_e', 'سيف', 'kg2'], ['cls_e', 'هنا', 'kg2']
    ];
    kids.forEach(function (k, i) {
      d.children.push({ id: 'kid_' + (i + 1), class_id: k[0], name: k[1], level: k[2] });
    });
    /* درجات تجريبية: بعض الأطفال مكملين وبعضهم ناقص، وفيه ضعف واضح في مادة */
    var subs = ['ar', 'ma', 'en', 're'];
    var plan = {
      'cls_a': [9, 10, 8, 9], 'cls_b': [8, 7, 6, 9], 'cls_c': [10, 9, 8, 7], 'cls_d': [7, 5, 6, 8], 'cls_e': [10, 10, 9, 9]
    };
    d.children.forEach(function (c, ci) {
      var base = (plan[c.class_id] || [8, 8, 8, 8]);
      subs.forEach(function (s, si) {
        /* الطفل اللي ترتيبه زوجي ناقصه مادة أو اتنين */
        if (ci % 3 === 0 && si === 2) return;
        if (ci % 5 === 0 && si === 1) return;
        var score = base[si] + ((ci + si) % 3) - 1;
        /* طفل ضعيف في الحساب وواحد ضعيف في الإنجليزي — عشان شاشة الامتحانات تبان بجد */
        if (ci === 3 && si === 1) score = 4;
        if (ci === 9 && si === 2) score = 5;
        if (score < 3) score = 3;
        if (score > 10) score = 10;
        d.results.push({
          id: 'res_' + c.id + '_' + s,
          child_id: c.id, class_id: c.class_id, subject: s,
          kind: 'exam', score: score, total: 10,
          at: '2026-12-18T10:0' + (si + 1) + ':00'
        });
      });
    });
    /* خطة جاهزة لـ KG1 عربي: أول ٨ دروس بس (الباقي مش بيتدرّس) */
    var lib = M.library('kg1', 'ar-letters');
    if (lib.length) {
      d.plans['kg1|ar-letters'] = lib.slice(0, 8).map(function (o, i) {
        return { book: o.book, idx: o.idx, title: o.title, position: i, hidden: false };
      });
    }
    return d;
  }

  function load() {
    var d = read();
    if (!d) { d = seed(); write(d); }
    if (!d.plans) d.plans = {};
    if (!d.results) d.results = [];
    return d;
  }

  window.MgrLocal = function () {
    var db = {};
    var S = function (v) { return Promise.resolve(v); };

    db.kind = 'local';

    /* ---------- دخول ---------- */
    db.signIn = function (o) {
      var d = load();
      o = o || {};
      if (String(o.code || '').trim().toUpperCase() !== String(d.nursery.code).toUpperCase()) {
        return Promise.reject(M.err('bad_code', 'كود الحضانة غلط'));
      }
      if (o.role === 'manager') {
        if (String(o.pin || '') !== String(d.nursery.pin)) return Promise.reject(M.err('bad_pin', 'الرمز غلط'));
        var s = { role: 'manager', nursery_id: d.nursery.id, name: 'المديرة', at: Date.now() };
        M.sessionWrite(s);
        return S(s);
      }
      /* معلمة: بالاسم أو الموبايل + رمزها */
      var q = String(o.who || '').trim();
      var t = d.teachers.filter(function (x) { return x.name === q || x.phone === q; })[0];
      if (!t) return Promise.reject(M.err('no_teacher', 'مفيش معلمة بالاسم ده'));
      if (String(o.pin || '') !== String(t.pin)) return Promise.reject(M.err('bad_pin', 'الرمز غلط'));
      var s2 = { role: 'teacher', nursery_id: d.nursery.id, class_id: t.class_id, teacher_id: t.id, name: t.name, at: Date.now() };
      M.sessionWrite(s2);
      return S(s2);
    };
    db.signOut = function () { M.sessionWrite(null); return S(true); };
    db.me = function () { return S(null); };
    db.remembered = function () { return false; };
    db.changePin = function () { return Promise.reject(M.err('api_only', 'تغيير الرمز محتاج اتصال بالسيرفر')); };
    db.assignments = function () { return S([]); };
    db.assign = function () { return Promise.reject(M.err('api_only', 'تعيين واجب محتاج اتصال بالسيرفر')); };
    db.deleteAssignment = function () { return Promise.reject(M.err('api_only', 'الواجبات محتاجة اتصال بالسيرفر')); };
    db.assignmentDone = function () { return Promise.reject(M.err('api_only', 'الواجبات محتاجة اتصال بالسيرفر')); };
    db.bulkLessons = function () { return Promise.reject(M.err('api_only', 'المدى محتاج اتصال بالسيرفر')); };
    db.setStaffPerms = function () { return Promise.reject(M.err('api_only', 'الصلاحيات محتاجة اتصال بالسيرفر')); };
    db.resetStaffPin = function () { return Promise.reject(M.err('api_only', 'تغيير رمز المعلمة محتاج اتصال بالسيرفر')); };
    db.demoHint = function () {
      var d = load();
      return { code: d.nursery.code, pin: d.nursery.pin, teacher: (d.teachers[0] || {}).name, teacherPin: (d.teachers[0] || {}).pin };
    };

    /* ---------- الحضانة ---------- */
    db.nursery = function () {
      var d = load();
      return S({ id: d.nursery.id, name: d.nursery.name, code: d.nursery.code });
    };
    db.updateNursery = function (patch) {
      try { M.canManage(); } catch (e) { return Promise.reject(e); }
      var d = load();
      if (patch.name != null) d.nursery.name = String(patch.name).trim() || d.nursery.name;
      if (patch.code != null) d.nursery.code = String(patch.code).trim().toUpperCase() || d.nursery.code;
      if (patch.pin != null) d.nursery.pin = String(patch.pin);
      write(d);
      return S({ id: d.nursery.id, name: d.nursery.name, code: d.nursery.code });
    };

    /* ---------- القاعات ---------- */
    function decorate(d, c) {
      var kids = d.children.filter(function (k) { return k.class_id === c.id; });
      var ts = d.teachers.filter(function (t) { return t.class_id === c.id; });
      return {
        id: c.id, name: c.name, level: c.level,
        children_count: kids.length, teachers_count: ts.length,
        teacher: ts.length ? ts[0].name : ''
      };
    }
    db.classes = function () {
      var d = load();
      var s = M.session;
      var list = d.classes.map(function (c) { return decorate(d, c); });
      if (s && s.role === 'teacher') list = list.filter(function (c) { return c.id === s.class_id; });
      return S(list);
    };
    db.createClass = function (o) {
      try { M.canManage(); } catch (e) { return Promise.reject(e); }
      var d = load();
      var name = String(o.name || '').trim();
      if (!name) return Promise.reject(M.err('bad_name', 'اكتبي اسم القاعة'));
      if (d.classes.some(function (c) { return c.name === name; })) return Promise.reject(M.err('dup', 'فيه قاعة بالاسم ده'));
      var c = { id: M.uid('cls'), name: name, level: o.level || 'pre' };
      d.classes.push(c); write(d);
      return S(decorate(d, c));
    };
    db.renameClass = function (id, name) {
      try { M.canManage(); } catch (e) { return Promise.reject(e); }
      var d = load();
      var c = d.classes.filter(function (x) { return x.id === id; })[0];
      if (!c) return Promise.reject(M.err('missing', 'القاعة مش موجودة'));
      name = String(name || '').trim();
      if (!name) return Promise.reject(M.err('bad_name', 'اكتبي اسم القاعة'));
      c.name = name;
      if (arguments.length > 2 && arguments[2]) c.level = arguments[2];
      write(d);
      return S(decorate(d, c));
    };
    db.deleteClass = function (id) {
      try { M.canManage(); } catch (e) { return Promise.reject(e); }
      var d = load();
      d.classes = d.classes.filter(function (c) { return c.id !== id; });
      d.children = d.children.filter(function (k) { return k.class_id !== id; });
      d.teachers = d.teachers.filter(function (t) { return t.class_id !== id; });
      d.results = d.results.filter(function (r) { return r.class_id !== id; });
      write(d);
      return S(true);
    };

    /* ---------- المعلمات ---------- */
    db.teachers = function (classId) {
      var d = load();
      var list = d.teachers.filter(function (t) { return !classId || t.class_id === classId; });
      var s = M.session;
      if (s && s.role === 'teacher') list = list.filter(function (t) { return t.class_id === s.class_id; });
      return S(clone(list));
    };
    db.addTeacher = function (o) {
      try { M.canManage(); } catch (e) { return Promise.reject(e); }
      var d = load();
      var name = String(o.name || '').trim();
      if (!name) return Promise.reject(M.err('bad_name', 'اكتبي اسم المعلمة'));
      if (!o.class_id) return Promise.reject(M.err('bad_class', 'اختاري القاعة'));
      var t = { id: M.uid('t'), class_id: o.class_id, name: name, phone: String(o.phone || '').trim(), pin: String(o.pin || '0000') };
      d.teachers.push(t); write(d);
      return S(clone(t));
    };
    db.removeTeacher = function (id) {
      try { M.canManage(); } catch (e) { return Promise.reject(e); }
      var d = load();
      d.teachers = d.teachers.filter(function (t) { return t.id !== id; });
      write(d);
      return S(true);
    };

    /* ---------- الأطفال ---------- */
    db.children = function (classId) {
      var d = load();
      var s = M.session;
      var cid = classId || (s && s.role === 'teacher' ? s.class_id : null);
      var list = d.children.filter(function (k) { return !cid || k.class_id === cid; });
      return S(clone(list));
    };
    db.addChild = function (o) {
      var d = load();
      var classId = o.class_id || (M.session && M.session.class_id);
      try { M.canWrite(classId); } catch (e) { return Promise.reject(e); }
      var name = String(o.name || '').trim();
      if (!name) return Promise.reject(M.err('bad_name', 'اكتبي اسم الطفل'));
      var c = d.classes.filter(function (x) { return x.id === classId; })[0];
      if (!c) return Promise.reject(M.err('bad_class', 'القاعة مش موجودة'));
      var k = { id: M.uid('kid'), class_id: classId, name: name, level: o.level || c.level || 'pre' };
      d.children.push(k); write(d);
      return S(clone(k));
    };
    db.updateChild = function (id, patch) {
      var d = load();
      var k = d.children.filter(function (x) { return x.id === id; })[0];
      if (!k) return Promise.reject(M.err('missing', 'الطفل مش موجود'));
      try { M.canWrite(k.class_id); M.canWrite(patch && patch.class_id); } catch (e) { return Promise.reject(e); }
      if (patch && patch.name != null) k.name = String(patch.name).trim() || k.name;
      if (patch && patch.class_id) k.class_id = patch.class_id;
      if (patch && patch.level) k.level = patch.level;
      write(d);
      return S(clone(k));
    };
    db.deleteChild = function (id) {
      var d = load();
      var k = d.children.filter(function (x) { return x.id === id; })[0];
      if (!k) return Promise.reject(M.err('missing', 'الطفل مش موجود'));
      try { M.canWrite(k.class_id); } catch (e) { return Promise.reject(e); }
      d.children = d.children.filter(function (x) { return x.id !== id; });
      d.results = d.results.filter(function (r) { return r.child_id !== id; });
      write(d);
      return S(true);
    };

    /* ---------- الخطة ---------- */
    db.plan = function (level, subject) {
      var d = load();
      var key = level + '|' + subject;
      var list = (d.plans[key] || []).slice().sort(function (a, b) { return a.position - b.position; });
      return S(clone(list));
    };
    db.allPlans = function () {
      var d = load();
      return S(clone(d.plans || {}));
    };
    db.savePlan = function (level, subject, items) {
      try { M.canManage(); } catch (e) { return Promise.reject(e); }
      var d = load();
      var key = level + '|' + subject;
      d.plans[key] = (items || []).map(function (it, i) {
        return { book: it.book, idx: it.idx, title: it.title || '', position: i, hidden: !!it.hidden };
      });
      write(d);
      return S(clone(d.plans[key]));
    };

    /* ---------- النتائج ---------- */
    db.results = function (classId) {
      var d = load();
      var s = M.session;
      var cid = classId || (s && s.role === 'teacher' ? s.class_id : null);
      var list = d.results.filter(function (r) { return !cid || r.class_id === cid; });
      return S(clone(list));
    };
    db.pushResult = function (r) {
      var d = load();
      try { M.canWrite(r.class_id); } catch (e) { return Promise.reject(e); }
      var row = {
        id: r.id || M.uid('res'), child_id: r.child_id, class_id: r.class_id,
        subject: r.subject, kind: r.kind || 'exam',
        score: +r.score || 0, total: +r.total || 0, at: r.at || new Date().toISOString()
      };
      d.results.push(row); write(d);
      return S(clone(row));
    };

    /* ---------- الدروس: على السيرفر بس ---------- */
    db.lessons = function () { return S([]); };
    db.lesson = function () { return Promise.reject(M.err('api_only', 'الدروس على السيرفر بس — اللوحة دلوقتي في الوضع المحلي')); };
    db.addLesson = function () { return Promise.reject(M.err('api_only', 'إضافة درس محتاجة اتصال بالسيرفر')); };
    db.updateLesson = function () { return Promise.reject(M.err('api_only', 'تعديل درس محتاج اتصال بالسيرفر')); };
    db.deleteLesson = function () { return Promise.reject(M.err('api_only', 'حذف درس محتاج اتصال بالسيرفر')); };

    /* ---------- نسخة احتياطية ---------- */
    db.exportAll = function () { return S(load()); };
    db.importAll = function (data) {
      try { M.canManage(); } catch (e) { return Promise.reject(e); }
      if (!data || data.v !== 1) return Promise.reject(M.err('bad_file', 'الملف مش بتاع اللوحة'));
      write(data);
      return S(true);
    };
    db.reset = function () { write(seed()); return S(true); };

    return db;
  };
})();
