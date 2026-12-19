/* لوحة الحضانة — نسخة السيرفر (API حقيقي).
   نفس واجهة manager-local.js بالحرف (db.signIn · db.classes · db.plan …)،
   فالشاشات ما بتتغيرش. الفرق إن كل حاجة بتروح على /api بـfetch + توكن. */
(function () {
  'use strict';
  var M = window.Mgr;
  if (!M) return;

  var MSG = {
    bad_credentials: 'الكود أو الرمز غلط',
    no_nursery: 'كود الحضانة غلط — اتأكدي من الكود',
    offline: 'السيرفر مش متاح دلوقتي — اتأكدي من النت',
    bad_code: 'كود الحضانة غلط',
    bad_pin: 'الرمز غلط — جرّب تاني',
    pin_format: 'الرمز لازم ٦ أرقام',
    six_digits: 'الرمز لازم ٦ أرقام',
    bad_old_pin: 'الرمز الحالي غلط',
    no_staff: 'الحساب ده مش تابع لحضانة',
    too_many_attempts: 'محاولات كتير — استني ١٥ دقيقة',
    unauthorized: 'الجلسة انتهت — سجّلي الدخول تاني',
    forbidden: 'مش مسموح لك بالإجراء ده',
    role: 'الحساب ده مش مسموح له بالإجراء ده — كلّمي المديرة',
    staff_locked: 'الحساب مقفول ١٥ دقيقة بعد محاولات كتير — استني شوية',
    nursery_locked: 'دخول الحضانة مقفول ١٥ دقيقة بعد محاولات كتير',
    not_found: 'الحاجة دي مش موجودة',
    duplicate_name: 'فيه حاجة بالاسم ده',
    duplicate_code: 'الكود ده مستخدم',
    other_class: 'ده مش قاعتك',
    other_child: 'ده مش طفلك',
    bad_name: 'اكتبي الاسم',
    bad_level: 'المستوى غلط',
    bad_class: 'اختاري القاعة',
    bad_day: 'التاريخ غلط',
    bad_subject: 'المادة غلط',
    no_class: 'القاعة مش موجودة',
    other_nursery: 'ده مش بتاع حضانتك',
    bad_item: 'بيانات الدرس ناقصة'
  };

  window.MgrApi = function (cfg) {
    var base = String((cfg && cfg.url) || '').replace(/\/+$/, '');
    var TOKEN_KEY = 'rodaty.mgr.token';
    var REMEMBER_DAYS = 30;
    var token = null;
    var expiresAt = 0;
    /* التوكن: في sessionStorage افتراضيًا، و«افتكرني» بيحفظه في localStorage ٣٠ يوم */
    function readStored() {
      try {
        var raw = localStorage.getItem(TOKEN_KEY);
        if (raw) {
          var o = JSON.parse(raw);
          if (o && o.t && o.exp && o.exp > Date.now()) return o;
          localStorage.removeItem(TOKEN_KEY);
        }
      } catch (e) {}
      try {
        var s = sessionStorage.getItem(TOKEN_KEY);
        if (s) return { t: s, exp: 0 };
      } catch (e) {}
      return null;
    }
    function setToken(t, remember) {
      token = t || null;
      expiresAt = 0;
      try { sessionStorage.removeItem(TOKEN_KEY); localStorage.removeItem(TOKEN_KEY); } catch (e) {}
      if (!t) return;
      try {
        if (remember) {
          expiresAt = Date.now() + REMEMBER_DAYS * 24 * 60 * 60 * 1000;
          localStorage.setItem(TOKEN_KEY, JSON.stringify({ t: t, exp: expiresAt }));
        } else {
          sessionStorage.setItem(TOKEN_KEY, t);
        }
      } catch (e) {}
    }
    (function () {
      var st = readStored();
      if (st) { token = st.t; expiresAt = st.exp || 0; }
    })();
    function S(v) { return Promise.resolve(v); }
    function fail(code, msg) {
      var c = String(code || '');
      var text = msg || MSG[c];
      if (!text && c.indexOf('role:') === 0) {
        text = 'الحساب ده (' + (c.slice(5) === 'teacher' ? 'معلمة' : c.slice(5)) + ') مش مسموح له بالإجراء ده — المديرة تقدر تعمله';
      }
      return M.err(code, text || 'حصلت مشكلة — جرّبي تاني');
    }

    /* النداء الخام — من غير تحذير */
    function callRaw(method, path, body) {
      var headers = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = 'Bearer ' + token;
      return fetch(base + path, {
        method: method,
        headers: headers,
        body: body === undefined ? undefined : JSON.stringify(body)
      }).then(function (res) {
        return res.text().then(function (txt) {
          var json = null;
          try { json = txt ? JSON.parse(txt) : null; } catch (e) { json = null; }
          if (!res.ok) {
            /* الأخطاء: كود الحضانة غلط / الرمز غلط / السيرفر مش متاح — كل واحدة برسالة */
            var code = (json && (json.why || json.error)) || ('http_' + res.status);
            if (res.status === 401 && token) { setToken(null); M.sessionWrite(null); M.expired = true; }
            throw fail(code);
          }
          /* نجاح = البانر الأحمر يتشال لو كان ظاهر */
          try { if (window.ApiError) window.ApiError.hide(); } catch (e) {}
          return json;
        });
      }, function () {
        throw fail('offline', 'مش قادر أوصل للسيرفر — اتأكدي من النت');
      });
    }

    /* كل نداء بيمر من هنا: أي فشل اتصال/سيرفر بيطلع تحذير أحمر واضح + إعادة محاولة */
    function call(method, path, body) {
      return callRaw(method, path, body).catch(function (e) {
        var code = String((e && e.code) || '');
        var isServer = code === 'offline' || code === 'server' || /^http_5/.test(code) || !code;
        if (isServer && window.ApiError) {
          window.ApiError.show(
            code === 'offline' ? 'مفيش اتصال بالسيرفر — اتأكدي من النت وجرّبي تاني' : 'السيرفر مش متاح دلوقتي — جرّبي تاني',
            function () {
              try { if (M.render) M.render(); else if (M.go && M.state && M.state.tab) M.go(M.state.tab); } catch (e2) {}
              call(method, path, body).catch(function () {});
            }
          );
        } else if (window.Haptic) { Haptic.err(); }
        throw e;
      });
    }

    var db = { kind: 'api', base: base };

    /* ---------- فحص إن السيرفر الجديد شغال ---------- */
    db.probe = function () {
      return fetch(base + '/api/health', { method: 'GET' })
        .then(function (r) { return r.ok; })
        .catch(function () { return false; });
    };

    /* ---------- دخول ---------- */
    db.signIn = function (o) {
      o = o || {};
      var p = (o.role === 'admin')
        ? call('POST', '/api/login', { email: String(o.email || '').trim(), password: String(o.password || '') })
        : call('POST', '/api/staff/login', { code: String(o.code || '').trim().toUpperCase(), pin: String(o.pin || '').trim() });
      return p.then(function (r) {
        setToken(r.token, !!o.remember);
        var s = { role: r.role, nursery_id: r.nursery, class_id: r.class_id || null, name: r.name || '',
          perms: r.perms || {}, at: Date.now() };
        M.sessionWrite(s);
        return s;
      });
    };
    db.signOut = function () { setToken(null); M.sessionWrite(null); return S(true); };
    db.demoHint = null;

    /* التوكن اللي على الجهاز لسه صالح؟ */
    db.me = function () {
      if (!token) return Promise.resolve(null);
      return call('GET', '/api/me').then(function (r) { return r && r.me ? r.me : null; })
        .catch(function () { return null; });
    };
    db.remembered = function () { return !!expiresAt; };

    /* تغيير الرمز بنفسه */
    db.changePin = function (oldPin, newPin) {
      return call('POST', '/api/me/pin', { old_pin: String(oldPin || ''), new_pin: String(newPin || '') })
        .then(function () { return true; });
    };
    /* المديرة تعمل reset لرمز معلمة */
    db.resetStaffPin = function (staffId, pin) {
      return call('POST', '/api/staff/' + encodeURIComponent(staffId) + '/pin', { pin: String(pin || '') })
        .then(function () { return true; });
    };

    /* ---------- الحضانة ---------- */
    db.nursery = function () {
      return call('GET', '/api/nursery').then(function (r) { return r.nursery; });
    };
    db.updateNursery = function (patch) {
      return call('PATCH', '/api/nursery', patch || {}).then(function (r) { return r.nursery; });
    };

    /* ---------- القاعات ---------- */
    db.classes = function () {
      return call('GET', '/api/classes').then(function (r) { return r.classes || []; });
    };
    db.createClass = function (o) {
      var name = String((o && o.name) || '').trim();
      if (!name) return Promise.reject(fail('bad_name'));
      return call('POST', '/api/classes', { name: name, level: (o && o.level) || 'pre' })
        .then(function (r) {
          var c = r.class;
          return { id: c.id, name: c.name, level: c.level, children_count: 0, teachers_count: 0, teacher: '' };
        });
    };
    db.renameClass = function (id, name, level) {
      var body = {};
      if (name != null) body.name = String(name).trim();
      if (level) body.level = level;
      return call('PATCH', '/api/classes/' + encodeURIComponent(id), body).then(function () {
        return db.classes().then(function (list) {
          var hit = list.filter(function (c) { return c.id === id; })[0];
          if (!hit) return Promise.reject(fail('not_found'));
          return hit;
        });
      });
    };
    db.deleteClass = function (id) {
      return call('DELETE', '/api/classes/' + encodeURIComponent(id)).then(function () { return true; });
    };

    /* ---------- المعلمات ---------- */
    /* المعلمة في السيرفر = عضوية ستاف (بدور teacher) — عشان تقدر تدخل بكود + PIN */
    db.teachers = function (classId) {
      return call('GET', '/api/staff').then(function (r) {
        return (r.staff || []).filter(function (t) {
          return t.role === 'teacher' && (!classId || t.class_id === classId);
        });
      }).catch(function () { return []; });
    };
    db.addTeacher = function (o) {
      var name = String((o && o.name) || '').trim();
      var pin = String((o && o.pin) || '').trim();
      if (!name) return Promise.reject(fail('bad_name', 'اكتبي اسم المعلمة'));
      if (!/^\d{6}$/.test(pin)) return Promise.reject(fail('pin_format', 'رمز الدخول لازم ٦ أرقام'));
      return call('POST', '/api/staff', {
        name: name, role: 'teacher', class_id: (o && o.class_id) || null, pin: pin,
        phone: (o && o.phone) ? String(o.phone).trim() : null,
        permissions: (o && o.permissions) || {}
      }).then(function (r) { return r.staff; });
    };
    db.removeTeacher = function (id) {
      return call('DELETE', '/api/staff/' + encodeURIComponent(id)).then(function () { return true; });
    };

    /* ---------- الأطفال ---------- */
    function kidsOfClass(classId) {
      return call('GET', '/api/classes/' + encodeURIComponent(classId))
        .then(function (r) { return r.children || []; });
    }
    db.children = function (classId) {
      if (classId) return kidsOfClass(classId);
      return db.classes().then(function (list) {
        return list.reduce(function (chain, c) {
          return chain.then(function (all) {
            return kidsOfClass(c.id).then(function (kids) { return all.concat(kids); });
          });
        }, S([]));
      });
    };
    db.addChild = function (o) {
      var classId = (o && o.class_id) || (M.session && M.session.class_id);
      if (!classId) return Promise.reject(fail('bad_class'));
      var name = String((o && o.name) || '').trim();
      if (!name) return Promise.reject(fail('bad_name'));
      return call('POST', '/api/children', { class_id: classId, name: name, level: (o && o.level) || undefined })
        .then(function (r) { return r.child; });
    };
    db.updateChild = function (id, patch) {
      return call('PATCH', '/api/children/' + encodeURIComponent(id), patch || {})
        .then(function (r) { return r.child; });
    };
    db.deleteChild = function (id) {
      return call('DELETE', '/api/children/' + encodeURIComponent(id)).then(function () { return true; });
    };

    /* ---------- خطة الدروس ---------- */
    function planItem(row) {
      return { book: row.book, idx: row.idx, title: row.title || '', position: row.position || 0, hidden: !!row.hidden };
    }
    db.plan = function (level, subject) {
      var q = [];
      if (level) q.push('level=' + encodeURIComponent(level));
      if (subject) q.push('subject=' + encodeURIComponent(subject));
      return call('GET', '/api/plan' + (q.length ? '?' + q.join('&') : ''))
        .then(function (r) { return (r.items || []).map(planItem); });
    };
    db.allPlans = function () {
      return call('GET', '/api/plan').then(function (r) {
        var out = {};
        (r.items || []).forEach(function (it) {
          var key = it.level + '|' + it.subject;
          (out[key] = out[key] || []).push(planItem(it));
        });
        return out;
      });
    };
    db.savePlan = function (level, subject, items) {
      var list = (items || []).map(function (it, i) {
        return { level: level, subject: subject, book: it.book, idx: it.idx,
          title: it.title || '', position: i, hidden: !!it.hidden };
      });
      return list.reduce(function (chain, row) {
        return chain.then(function () { return call('PUT', '/api/plan', row); });
      }, S(null)).then(function () {
        return list.map(function (row, i) {
          return { book: row.book, idx: row.idx, title: row.title, position: i, hidden: row.hidden };
        });
      });
    };

    /* ---------- الدروس (المرحلة أ) ---------- */
    db.lessons = function (f) {
      var q = [];
      if (f && f.level) q.push('level=' + encodeURIComponent(f.level));
      if (f && f.subject) q.push('subject=' + encodeURIComponent(f.subject));
      if (f && f.q) q.push('q=' + encodeURIComponent(f.q));
      return call('GET', '/api/lessons' + (q.length ? '?' + q.join('&') : ''))
        .then(function (r) { return r.lessons || []; });
    };
    db.lesson = function (id) {
      return call('GET', '/api/lessons/' + encodeURIComponent(id)).then(function (r) { return r.lesson; });
    };
    db.addLesson = function (o) {
      return call('POST', '/api/lessons', o || {}).then(function (r) { return r.lesson; });
    };
    db.updateLesson = function (id, patch) {
      return call('PATCH', '/api/lessons/' + encodeURIComponent(id), patch || {}).then(function (r) { return r.lesson; });
    };
    db.deleteLesson = function (id) {
      return call('DELETE', '/api/lessons/' + encodeURIComponent(id)).then(function () { return true; });
    };

    /* ---------- الواجبات ---------- */
    db.assignments = function (f) {
      var q = [];
      if (f && f.class_id) q.push('class_id=' + encodeURIComponent(f.class_id));
      if (f && f.from) q.push('from=' + encodeURIComponent(f.from));
      if (f && f.to) q.push('to=' + encodeURIComponent(f.to));
      return call('GET', '/api/assignments' + (q.length ? '?' + q.join('&') : ''))
        .then(function (r) { return r.assignments || []; });
    };
    db.assign = function (o) {
      return call('POST', '/api/assignments', {
        lesson_id: o.lesson_id, class_id: o.class_id, due_date: o.due_date, activity: o.activity || 'read'
      }).then(function (r) { return r.assignment; });
    };
    db.deleteAssignment = function (id) {
      return call('DELETE', '/api/assignments/' + encodeURIComponent(id)).then(function () { return true; });
    };
    db.assignmentDone = function (id) {
      return call('GET', '/api/assignments/' + encodeURIComponent(id) + '/done').then(function (r) { return r; });
    };
    db.bulkLessons = function (o) {
      return call('POST', '/api/lessons/bulk', o || {}).then(function (r) { return r; });
    };
    db.setStaffPerms = function (id, perms) {
      return call('PATCH', '/api/staff/' + encodeURIComponent(id) + '/permissions', perms || {})
        .then(function (r) { return r.staff; });
    };

    /* ---------- النتائج ---------- */
    db.results = function (classId) {
      var q = classId ? ('?class_id=' + encodeURIComponent(classId)) : '';
      return call('GET', '/api/results' + q).then(function (r) { return r.results || []; });
    };
    db.pushResult = function (r) {
      return call('POST', '/api/results', {
        child_id: r.child_id, subject: r.subject, kind: r.kind || 'exam',
        score: +r.score || 0, total: +r.total || 0
      }).then(function (x) { return x.result; });
    };

    /* ---------- نسخة احتياطية ---------- */
    db.exportAll = function () {
      return Promise.all([db.nursery(), db.classes(), db.children(), db.allPlans()])
        .then(function (a) {
          return { v: 1, nursery: a[0], classes: a[1], children: a[2], plans: a[3],
            exported_at: new Date().toISOString(), source: 'api' };
        });
    };
    db.importAll = function () { return Promise.reject(fail('not_in_api', 'الاستيراد من ملف مش متاح في وضع السيرفر')); };
    db.reset = function () { return Promise.reject(fail('not_in_api', 'إعادة التصفير مش متاحة في وضع السيرفر')); };

    /* جلسة محفوظة من قبل → نرجّع التوكن؟ التوكن مش بيتخزن على الجهاز، فبنسجّل دخول تاني */
    db.hasToken = function () { return !!token; };

    /* ---------- الواجب اليومي (جدول homework) ---------- */
    db.homework = function (day, classId) {
      var q = '?day=' + encodeURIComponent(day || '') + (classId ? '&class_id=' + encodeURIComponent(classId) : '');
      return call('GET', '/api/homework' + q).then(function (r) { return r.items || []; });
    };
    db.setHomework = function (o) {
      return call('PUT', '/api/homework', o || {}).then(function (r) { return r.item; });
    };
    db.homeworkMessage = function (day, classId) {
      var q = '?day=' + encodeURIComponent(day || '') + (classId ? '&class_id=' + encodeURIComponent(classId) : '');
      return call('GET', '/api/homework/message' + q).then(function (r) { return r.text || ''; });
    };

    /* ---------- الامتحانات المجدولة ---------- */
    db.exams = function () { return call('GET', '/api/exams').then(function (r) { return r.exams || []; }); };
    db.addExam = function (o) { return call('POST', '/api/exams', o || {}).then(function (r) { return r.exam; }); };

    return db;
  };
})();
