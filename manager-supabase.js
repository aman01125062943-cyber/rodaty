/* لوحة الحضانة — تخزين سوبابيز (نفس واجهة manager-local بالحرف)
   ------------------------------------------------------------------
   بيتفعّل لو manager.html فيه window.MGR_SUPABASE = {url, key}.
   السكيما كلها في manager-schema.sql (جداول + RLS). الصلاحيات بتتنفّذ
   على السيرفر (RLS) وكمان هنا للرسائل الواضحة.

   الجداول: nurseries, staff, classes, teachers, children, plan_items, results
*/
(function () {
  'use strict';
  var M = window.Mgr;
  if (!M) return;

  window.MgrSupabase = function (cfg) {
    var URL = String(cfg.url).replace(/\/+$/, '');
    var KEY = cfg.key;
    var TOKEN = null;
    var STAFF = null;          /* {nursery_id, role, class_id, name, id} */
    var NURSERY = null;

    var S = function (v) { return Promise.resolve(v); };

    function headers(extra) {
      var h = { 'apikey': KEY, 'Content-Type': 'application/json' };
      h['Authorization'] = 'Bearer ' + (TOKEN || KEY);
      if (extra) for (var k in extra) h[k] = extra[k];
      return h;
    }
    function rest(path, opt) {
      opt = opt || {};
      var h = headers(opt.headers);
      if (opt.prefer) h['Prefer'] = opt.prefer;
      return fetch(URL + '/rest/v1/' + path, {
        method: opt.method || 'GET',
        headers: h,
        body: opt.body ? JSON.stringify(opt.body) : undefined,
        cache: 'no-store'
      }).then(function (r) {
        return r.text().then(function (t) {
          var data = null;
          try { data = t ? JSON.parse(t) : null; } catch (e) { data = t; }
          if (!r.ok) {
            var msg = (data && (data.message || data.hint || data.error_description)) || ('HTTP ' + r.status);
            var err = M.err('server', msg);
            err.status = r.status;
            err.data = data;
            throw err;
          }
          return data;
        });
      });
    }
    function q(v) { return encodeURIComponent(String(v)); }

    /* ---------- الجلسة ---------- */
    function loadSession() {
      try {
        var s = JSON.parse(localStorage.getItem('rodaty.mgr.session') || 'null');
        if (s && s.token && s.role) { TOKEN = s.token; STAFF = s; M.session = s; return s; }
      } catch (e) {}
      return null;
    }
    function saveSession(s) {
      M.sessionWrite(s);
      TOKEN = s ? s.token : null;
      STAFF = s;
    }

    var db = {};
    db.kind = 'supabase';

    db.signIn = function (o) {
      o = o || {};
      var email = String(o.email || '').trim();
      var pass = String(o.password || '');
      if (!email || !pass) return Promise.reject(M.err('bad_login', 'اكتبي الإيميل وكلمة السر'));
      return fetch(URL + '/auth/v1/token?grant_type=password', {
        method: 'POST',
        headers: { 'apikey': KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, password: pass })
      }).then(function (r) {
        return r.json().then(function (d) {
          if (!r.ok || !d.access_token) throw M.err('bad_login', 'الإيميل أو كلمة السر غلط');
          TOKEN = d.access_token;
          return rest('staff?select=*&user_id=eq.' + q(d.user.id)).then(function (rows) {
            if (!rows || !rows.length) throw M.err('no_staff', 'الحساب ده مش مسجّل في حضانة');
            var st = rows[0];
            var s = {
              token: TOKEN, role: st.role, nursery_id: st.nursery_id,
              class_id: st.class_id || null, name: st.name || '', staff_id: st.id, email: email
            };
            saveSession(s);
            return s;
          });
        });
      });
    };
    db.signOut = function () { saveSession(null); STAFF = null; return S(true); };
    db.demoHint = function () { return null; };

    /* ---------- الحضانة ---------- */
    db.nursery = function () {
      var nid = STAFF && STAFF.nursery_id;
      if (!nid) return Promise.reject(M.err('no_session', 'مفيش جلسة'));
      if (NURSERY) return S(NURSERY);
      return rest('nurseries?id=eq.' + q(nid) + '&select=id,name,code').then(function (rows) {
        NURSERY = (rows && rows[0]) || { id: nid, name: 'حضانة', code: '' };
        return NURSERY;
      });
    };
    db.updateNursery = function (patch) {
      try { M.canManage(); } catch (e) { return Promise.reject(e); }
      var body = {};
      if (patch.name != null) body.name = String(patch.name).trim();
      if (patch.code != null) body.code = String(patch.code).trim().toUpperCase();
      return rest('nurseries?id=eq.' + q(STAFF.nursery_id), {
        method: 'PATCH', body: body, prefer: 'return=representation'
      }).then(function (rows) {
        NURSERY = rows && rows[0] ? { id: rows[0].id, name: rows[0].name, code: rows[0].code } : NURSERY;
        return NURSERY;
      });
    };

    /* ---------- القاعات ---------- */
    db.classes = function () {
      var nid = STAFF && STAFF.nursery_id;
      if (!nid) return Promise.reject(M.err('no_session', 'مفيش جلسة'));
      var path = 'classes?nursery_id=eq.' + q(nid) + '&select=id,name,level,children(count),teachers(count)&order=name';
      if (STAFF.role === 'teacher' && STAFF.class_id) path = 'classes?id=eq.' + q(STAFF.class_id) + '&select=id,name,level,children(count),teachers(count)';
      return rest(path).then(function (rows) {
        return (rows || []).map(function (c) {
          return {
            id: c.id, name: c.name, level: c.level,
            children_count: (c.children && c.children[0] && c.children[0].count) || 0,
            teachers_count: (c.teachers && c.teachers[0] && c.teachers[0].count) || 0,
            teacher: ''
          };
        });
      });
    };
    db.createClass = function (o) {
      try { M.canManage(); } catch (e) { return Promise.reject(e); }
      var name = String(o.name || '').trim();
      if (!name) return Promise.reject(M.err('bad_name', 'اكتبي اسم القاعة'));
      return rest('classes', {
        method: 'POST', prefer: 'return=representation',
        body: { nursery_id: STAFF.nursery_id, name: name, level: o.level || 'pre' }
      }).then(function (rows) {
        var c = rows[0];
        return { id: c.id, name: c.name, level: c.level, children_count: 0, teachers_count: 0, teacher: '' };
      });
    };
    db.renameClass = function (id, name, level) {
      try { M.canManage(); } catch (e) { return Promise.reject(e); }
      name = String(name || '').trim();
      if (!name) return Promise.reject(M.err('bad_name', 'اكتبي اسم القاعة'));
      var body = { name: name };
      if (level) body.level = level;
      return rest('classes?id=eq.' + q(id), { method: 'PATCH', body: body, prefer: 'return=representation' })
        .then(function (rows) { var c = rows[0]; return { id: c.id, name: c.name, level: c.level }; });
    };
    db.deleteClass = function (id) {
      try { M.canManage(); } catch (e) { return Promise.reject(e); }
      return rest('classes?id=eq.' + q(id), { method: 'DELETE' }).then(function () { return true; });
    };

    /* ---------- المعلمات ---------- */
    db.teachers = function (classId) {
      var nid = STAFF.nursery_id;
      var path = 'teachers?nursery_id=eq.' + q(nid) + '&select=*&order=name';
      if (classId) path = 'teachers?class_id=eq.' + q(classId) + '&select=*&order=name';
      if (STAFF.role === 'teacher' && STAFF.class_id && !classId) path = 'teachers?class_id=eq.' + q(STAFF.class_id) + '&select=*';
      return rest(path);
    };
    db.addTeacher = function (o) {
      try { M.canManage(); } catch (e) { return Promise.reject(e); }
      if (!o.class_id) return Promise.reject(M.err('bad_class', 'اختاري القاعة'));
      return rest('teachers', {
        method: 'POST', prefer: 'return=representation',
        body: { nursery_id: STAFF.nursery_id, class_id: o.class_id, name: String(o.name || '').trim(), phone: String(o.phone || '') }
      }).then(function (rows) { return rows[0]; });
    };
    db.removeTeacher = function (id) {
      try { M.canManage(); } catch (e) { return Promise.reject(e); }
      return rest('teachers?id=eq.' + q(id), { method: 'DELETE' }).then(function () { return true; });
    };

    /* ---------- الأطفال ---------- */
    db.children = function (classId) {
      var path = 'children?nursery_id=eq.' + q(STAFF.nursery_id) + '&select=*&order=name';
      var cid = classId || (STAFF.role === 'teacher' ? STAFF.class_id : null);
      if (cid) path = 'children?class_id=eq.' + q(cid) + '&select=*&order=name';
      return rest(path);
    };
    db.addChild = function (o) {
      var classId = o.class_id || (M.session && M.session.class_id);
      try { M.canWrite(classId); } catch (e) { return Promise.reject(e); }
      var name = String(o.name || '').trim();
      if (!name) return Promise.reject(M.err('bad_name', 'اكتبي اسم الطفل'));
      return rest('children', {
        method: 'POST', prefer: 'return=representation',
        body: { nursery_id: STAFF.nursery_id, class_id: classId, name: name, level: o.level || 'pre' }
      }).then(function (rows) { return rows[0]; });
    };
    db.updateChild = function (id, patch) {
      try { M.canWrite(patch && patch.class_id); } catch (e) { return Promise.reject(e); }
      var body = {};
      if (patch.name != null) body.name = String(patch.name).trim();
      if (patch.class_id) body.class_id = patch.class_id;
      if (patch.level) body.level = patch.level;
      return rest('children?id=eq.' + q(id), { method: 'PATCH', body: body, prefer: 'return=representation' })
        .then(function (rows) { return rows[0]; });
    };
    db.deleteChild = function (id) {
      return rest('children?id=eq.' + q(id), { method: 'DELETE' }).then(function () { return true; });
    };

    /* ---------- الخطة ---------- */
    db.plan = function (level, subject) {
      return rest('plan_items?nursery_id=eq.' + q(STAFF.nursery_id) +
        '&level=eq.' + q(level) + '&subject=eq.' + q(subject) + '&select=*&order=position');
    };
    db.allPlans = function () {
      return rest('plan_items?nursery_id=eq.' + q(STAFF.nursery_id) + '&select=*&order=position')
        .then(function (rows) {
          var out = {};
          (rows || []).forEach(function (r) {
            var k = r.level + '|' + r.subject;
            (out[k] = out[k] || []).push(r);
          });
          return out;
        });
    };
    db.savePlan = function (level, subject, items) {
      try { M.canManage(); } catch (e) { return Promise.reject(e); }
      var base = 'plan_items?nursery_id=eq.' + q(STAFF.nursery_id) +
        '&level=eq.' + q(level) + '&subject=eq.' + q(subject);
      return rest(base, { method: 'DELETE' }).then(function () {
        if (!items || !items.length) return [];
        var rows = items.map(function (it, i) {
          return {
            nursery_id: STAFF.nursery_id, level: level, subject: subject,
            book: it.book, idx: it.idx, title: it.title || '', position: i, hidden: !!it.hidden
          };
        });
        return rest('plan_items', { method: 'POST', prefer: 'return=representation', body: rows });
      });
    };

    /* ---------- النتائج ---------- */
    db.results = function (classId) {
      var cid = classId || (STAFF.role === 'teacher' ? STAFF.class_id : null);
      var path = 'results?nursery_id=eq.' + q(STAFF.nursery_id) + '&select=*&order=at.desc';
      if (cid) path = 'results?class_id=eq.' + q(cid) + '&select=*&order=at.desc';
      return rest(path);
    };
    db.pushResult = function (r) {
      try { M.canWrite(r.class_id); } catch (e) { return Promise.reject(e); }
      return rest('results', {
        method: 'POST', prefer: 'return=representation',
        body: {
          nursery_id: STAFF.nursery_id, child_id: r.child_id, class_id: r.class_id,
          subject: r.subject, kind: r.kind || 'exam',
          score: +r.score || 0, total: +r.total || 0, at: r.at || new Date().toISOString()
        }
      }).then(function (rows) { return rows[0]; });
    };

    db.exportAll = function () {
      return Promise.all([db.nursery(), db.classes(), db.children(), db.allPlans(), db.results()])
        .then(function (a) {
          return { v: 1, nursery: a[0], classes: a[1], children: a[2], plans: a[3], results: a[4] };
        });
    };
    db.importAll = function () { return Promise.reject(M.err('no_import', 'الاستيراد متاح في الوضع المحلي بس')); };
    db.reset = function () { return Promise.reject(M.err('no_reset', 'مش متاح على السيرفر')); };

    db._restore = function () { return loadSession(); };
    return db;
  };
})();
