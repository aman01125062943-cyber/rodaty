/* لوحة الحضانة — طبقة البيانات (واجهة واحدة، أكتر من تخزين)
   ------------------------------------------------------------------
   كل الشاشات بتكلّم Mgr.db بس. لو حبينا نغيّر التخزين (سوبابيز ← محلي
   أو العكس) بنغيّر ملف واحد، ومفيش أي شاشة بتتلمس.

   القواعد (بتتنفّذ هنا، مش بإخفاء زرار):
   - المديرة: كل حاجة جوه حضانتها.
   - المعلمة: قاعتها هي بس — تقرا وتكتب فيها، وممنوع عليها إنشاء/حذف
     قاعات أو تعديل الخطة أو شغل قاعة تانية.
   - الأهل: مالهمش أي وصول للشاشات دي (الصفحة مش بتفتحلهم أصلاً، ولو
     فتحوها بلينك مفيش جلسة — بيسألهم على كود الحضانة).
*/
(function () {
  'use strict';
  var M = window.Mgr = window.Mgr || {};

  M.VERSION = '1';
  M.LEVELS = [
    { id: 'pre', name: 'تمهيدي', short: 'تمهيدي', emoji: '🍼' },
    { id: 'kg1', name: 'KG1', short: 'KG1', emoji: '🎒' },
    { id: 'kg2', name: 'KG2', short: 'KG2', emoji: '🎒' }
  ];
  /* مواد الامتحانات: نفس مفاتيح بنك الأسئلة في التطبيق (tests.js) */
  M.EXAM_SUBJECTS = [
    { id: 'ar', name: 'عربي', emoji: '📖', color: 'coral' },
    { id: 'ma', name: 'حساب', emoji: '🔢', color: 'sun' },
    { id: 'en', name: 'إنجليزي', emoji: '🔤', color: 'purple' },
    { id: 're', name: 'دين', emoji: '🕌', color: 'teal' }
  ];

  /* أرقام عربية-هندية زي باقي التطبيق */
  M.ar = function (n) {
    if (n == null || isNaN(n)) return '';
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  };
  M.pct = function (c, n) {
    if (!n) return 0;
    return Math.round((c / n) * 100);
  };
  M.uid = function (p) {
    return (p || 'id') + '_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
  };
  M.err = function (code, msg) {
    var e = new Error(msg || code);
    e.code = code;
    return e;
  };
  M.today = function () {
    var d = new Date(), m = d.getMonth() + 1, x = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (x < 10 ? '0' : '') + x;
  };

  /* ---------- مكتبة الدروس من المنهج (نفس اللي الواجب بيقرا منه) ---------- */
  function curriculum() {
    if (typeof CURRICULUM !== 'undefined') return CURRICULUM;
    return window.CURRICULUM || [];
  }
  M.curriculum = curriculum;

  M.levels = function () { return M.LEVELS.slice(); };
  M.levelName = function (id) {
    for (var i = 0; i < M.LEVELS.length; i++) if (M.LEVELS[i].id === id) return M.LEVELS[i].name;
    return id || '';
  };
  M.subjectsOf = function (levelId) {
    var out = [];
    curriculum().forEach(function (lv) {
      if (levelId && lv.id !== levelId) return;
      (lv.subjects || []).forEach(function (su) {
        if (su.books && su.books.length) out.push({ id: su.id, name: su.name, emoji: su.emoji || '📘', color: su.color || 'teal', level: lv.id });
      });
    });
    return out;
  };
  /* كل دروس مستوى+مادة: [{level, subject, book, bookName, idx, title, emoji}] */
  M.library = function (levelId, subjectId) {
    var out = [];
    curriculum().forEach(function (lv) {
      if (levelId && lv.id !== levelId) return;
      (lv.subjects || []).forEach(function (su) {
        if (subjectId && su.id !== subjectId) return;
        (su.books || []).forEach(function (bk) {
          (bk.lessons || []).forEach(function (ls, i) {
            if (!ls || !ls.title) return;
            out.push({
              level: lv.id, levelName: lv.short || lv.name,
              subject: su.id, subjectName: su.name,
              book: bk.id, bookName: bk.name, idx: i,
              title: ls.title, emoji: ls.emoji || bk.emoji || '📘'
            });
          });
        });
      });
    });
    return out;
  };
  M.lessonKey = function (o) { return o.level + '|' + o.subject + '|' + o.book + '|' + o.idx; };

  /* ---------- الجلسة ---------- */
  var SS = 'rodaty.mgr.session';
  M.session = null;
  M.sessionRead = function () {
    try { M.session = JSON.parse(localStorage.getItem(SS) || 'null'); } catch (e) { M.session = null; }
    return M.session;
  };
  M.sessionWrite = function (s) {
    M.session = s || null;
    try { if (s) localStorage.setItem(SS, JSON.stringify(s)); else localStorage.removeItem(SS); } catch (e) {}
  };
  M.isManager = function () { return !!(M.session && M.session.role === 'manager'); };
  M.myClass = function () { return M.session && M.session.class_id ? M.session.class_id : null; };

  /* حارس الصلاحيات: بيتنادى جوه كل محوّل قبل أي كتابة */
  M.canWrite = function (classId) {
    var s = M.session;
    if (!s) throw M.err('no_session', 'مفيش جلسة — سجّلي الدخول الأول');
    if (s.role === 'manager') return true;
    if (s.role === 'teacher') {
      if (!classId || classId !== s.class_id) throw M.err('forbidden', 'المعلمة بتكتب لقاعتها هي بس');
      return true;
    }
    throw M.err('forbidden', 'الدور ده مالوش كتابة');
  };
  M.canManage = function () {
    var s = M.session;
    if (!s) throw M.err('no_session', 'مفيش جلسة');
    if (s.role !== 'manager') throw M.err('forbidden', 'ده شغل المديرة');
    return true;
  };

  /* ---------- الإقلاع ---------- */
  M.db = null;
  M.mode = null;
  M.init = function () {
    M.sessionRead();
    var cfg = window.MGR_SUPABASE;
    var api = window.MGR_API;
    /* url فاضي = نفس الأصل (relative) — لازم نتقبلها، مش شرط تكون مليانة */
    if (api && ('url' in api) && window.MgrApi) {
      /* سيرفر حقيقي: بنفحص /api/health الأول. لو مش متاح، اللوحة بتنزل للوضع المحلي
         وبتقول ده بوضوح — مش بنوهم حد إنه متصل. */
      var client = window.MgrApi(api);
      return client.probe().then(function (ok) {
        if (ok) { M.db = client; M.mode = 'api'; M.offline = false; }
        else { M.db = window.MgrLocal(); M.mode = 'local'; M.offline = true; }
        /* جلسة محفوظة من «افتكرني»: بنتأكد من التوكن قبل ما نفتح اللوحة.
           لو انتهى، بنرجع لشاشة الدخول بهدوء من غير أي رسالة خطأ. */
        if (M.mode === 'api' && M.session && M.db.me) {
          return M.db.me().then(function (me) {
            if (!me) { M.sessionWrite(null); M.session = null; M.expired = true; }
            return M.db;
          });
        }
        return M.db;
      });
    }
    if (cfg && cfg.url && cfg.key && window.MgrSupabase) {
      M.db = window.MgrSupabase(cfg);
      M.mode = 'supabase';
    } else {
      M.db = window.MgrLocal();
      M.mode = 'local';
    }
    return M.db;
  };
  M.modeLabel = function () {
    if (M.mode === 'api') return 'متصل بالسيرفر';
    if (M.mode === 'supabase') return 'متصل بالسيرفر';
    return M.offline ? 'وضع محلي (السيرفر مش متاح دلوقتي)' : 'وضع محلي (البيانات على الجهاز ده)';
  };
})();
