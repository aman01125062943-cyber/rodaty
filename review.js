/* عالم حمزة — المراجعة المستقلة (١ / ٣ / ٧ أيام)
   الدرس اللي الطفل خلّصه بيرجع له بعد يوم، وبعدها ٣، وبعدها ٧ — بثلاث أسئلة من نفس الدرس.
   النجاح ٢ من ٣ → الفاصل اللي بعده · أقل → يفضل على نفس الفاصل ويتعيد بكرة.
   مفيش أي حاجة بتتقفل لو الطفل غلط. بيشتغل محلي، وبيتزامن لو الطفل داخل بكود الحضانة. */
(function () {
  'use strict';
  var KEY = 'rodaty.review';
  var GAPS = [1, 3, 7];
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function today() { return new Date().toISOString().slice(0, 10); }
  function addDays(d, n) {
    var t = new Date(d + 'T00:00:00Z');
    t.setUTCDate(t.getUTCDate() + n);
    return t.toISOString().slice(0, 10);
  }
  /* R12: مراجعة كل طفل على حدة — المفتاح مربوط بكود الطفل لما يكون داخل بكود */
  function k() { try { return (window.KidHW && KidHW.key) ? KidHW.key(KEY) : KEY; } catch (e) { return KEY; } }
  function all() { try { return JSON.parse(localStorage.getItem(k()) || '{}') || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(k(), JSON.stringify(o || {})); } catch (e) {} }

  /* فهرس أسئلة كل درس من بنك الأسئلة */
  var idx = null;
  function index() {
    if (idx) return idx;
    idx = {};
    try {
      var banks = window.TEST_BANKS || {};
      Object.keys(banks).forEach(function (k) {
        (banks[k].lessons || []).forEach(function (L) {
          if (!L || !L.lesson_id) return;
          var qs = (L.questions || []).filter(function (q) { return q && q.type === 'choice' && (q.options || []).length; });
          if (qs.length) idx[L.lesson_id] = { title: L.lesson_title || L.lesson_id, qs: qs };
        });
      });
    } catch (e) {}
    return idx;
  }

  /* تسجيل إن الدرس خلص — بيتنادى مرة واحدة لكل درس */
  function record(lessonId) {
    if (!lessonId) return;
    var d = all();
    if (d[lessonId] && d[lessonId].due) return;
    d[lessonId] = { stage: 0, due: addDays(today(), GAPS[0]), last: null };
    save(d);
  }

  function dueList() {
    var d = all(), t = today(), out = [];
    Object.keys(d).forEach(function (id) {
      var r = d[id];
      if (!r || r.stage >= GAPS.length) return;
      if (r.due && r.due <= t) out.push({ id: id, stage: r.stage, due: r.due, last: r.last });
    });
    return out;
  }
  function dueCount() { return dueList().length; }

  /* نتيجة المراجعة: ٢ من ٣ صح → الفاصل اللي بعده */
  function finish(lessonId, score, total) {
    var d = all(), r = d[lessonId] || { stage: 0 };
    var pass = score >= 2;
    var stage = pass ? Math.min((r.stage || 0) + 1, GAPS.length) : (r.stage || 0);
    d[lessonId] = { stage: stage, due: addDays(today(), GAPS[Math.min(stage, GAPS.length - 1)]), last: { score: score, total: total, at: today(), pass: pass } };
    save(d);
    return d[lessonId];
  }

  /* ---------- شاشة المراجعة ---------- */
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  function screen() {
    var s = el('section', 'screen');
    s.appendChild(el('h1', 'page-title', '🔁 راجع'));
    var list = dueList();
    if (!list.length) {
      s.appendChild(el('p', 'sub', 'مفيش حاجة للمراجعة النهاردة — ارجع بكرة.'));
      return s;
    }
    s.appendChild(el('p', 'sub', 'راجع ' + ar(list.length) + ' درس — ٣ أسئلة لكل درس.'));
    var wrap = el('div', 'rv-list');
    list.forEach(function (it) {
      var meta = index()[it.id];
      var b = el('button', 'rv-item');
      b.type = 'button';
      b.style.cssText = 'display:block;width:100%;text-align:right;font-family:inherit;background:#FFFDF8;border:1.5px solid #E4D8C3;border-radius:16px;padding:12px;margin:0 0 10px;font-size:16px;font-weight:900;color:#3B3226';
      b.textContent = (meta ? meta.title : it.id) + ' · ' + (it.stage === 0 ? 'مراجعة أولى' : it.stage === 1 ? 'بعد ٣ أيام' : 'بعد أسبوع');
      if (it.last) {
        var l = el('div', null, 'آخر مرة: ' + ar(it.last.score) + ' من ' + ar(it.last.total));
        l.style.cssText = 'font-size:12px;font-weight:700;color:#8A7F6B;margin-top:4px';
        b.appendChild(l);
      }
      b.onclick = function () { location.hash = '#/review/' + encodeURIComponent(it.id); };
      wrap.appendChild(b);
    });
    s.appendChild(wrap);
    return s;
  }

  /* جلسة مراجعة: ٣ أسئلة من نفس الدرس */
  function session(lessonId) {
    var s = el('section', 'screen');
    var meta = index()[lessonId];
    if (!meta) { s.appendChild(el('h1', 'page-title', '🔁 راجع')); s.appendChild(el('p', 'sub', 'مفيش أسئلة للدرس ده.')); return s; }
    var qs = meta.qs.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 3);
    var i = 0, score = 0;
    var head = el('h1', 'page-title', '🔁 ' + meta.title);
    var prog = el('p', 'sub', '');
    var body = el('div', 'rv-body');
    s.appendChild(head); s.appendChild(prog); s.appendChild(body);

    function draw() {
      body.innerHTML = '';
      prog.textContent = 'سؤال ' + ar(i + 1) + ' من ' + ar(qs.length);
      var q = qs[i];
      var p = el('div', null, q.prompt || '');
      p.style.cssText = 'font-size:19px;font-weight:900;color:#3B3226;margin:8px 0 12px;line-height:1.6';
      body.appendChild(p);
      var grid = el('div', 'rv-opts');
      grid.style.cssText = 'display:grid;gap:10px';
      (q.options || []).forEach(function (op, k) {
        var b = el('button', 'btn ghost wide', op);
        b.type = 'button';
        b.style.cssText = 'font-family:inherit;font-size:17px;font-weight:800;background:#FFFDF8;border:1.5px solid #E4D8C3;border-radius:16px;padding:12px;color:#3B3226';
        b.onclick = function () {
          var ok = (k === q.answer_index) || (op === q.answer);
          if (ok) { score++; try { if (window.App && App.addStars) App.addStars(1); } catch (e) {} }
          i++;
          if (i < qs.length) draw(); else done();
        };
        grid.appendChild(b);
      });
      body.appendChild(grid);
    }

    function done() {
      var r = finish(lessonId, score, qs.length);
      body.innerHTML = '';
      prog.textContent = '';
      var box = el('div', null, '');
      box.style.cssText = 'text-align:center;padding:14px;border-radius:16px;background:#FFFDF8;border:1.5px solid #E8C15A';
      box.appendChild(el('div', null, 'نتيجتك: ' + ar(score) + ' من ' + ar(qs.length))).style.cssText = 'font-size:20px;font-weight:900;color:#3B3226';
      var next = el('div', null, r.stage >= GAPS.length ? 'خلصت مراجعة الدرس ده 👏' : 'المراجعة الجاية: ' + r.due);
      next.style.cssText = 'font-size:13px;font-weight:700;color:#8A7F6B;margin:6px 0 10px';
      box.appendChild(next);
      var b = el('button', 'btn teal wide', 'رجوع للرئيسية');
      b.type = 'button';
      b.onclick = function () { App.go('#/home'); };
      box.appendChild(b);
      body.appendChild(box);
    }

    draw();
    return s;
  }

  /* ---------- التسجيل التلقائي لما الطفل يخلّص درس ---------- */
  var lastLesson = null;
  function trackLesson() {
    var m = /^#\/dars\/([a-z0-9-]+)\/(\d+)$/.exec(location.hash || '');
    if (m) { lastLesson = { book: m[1], idx: +m[2] }; return; }
    if (lastLesson && window.App && App.state && App.state.learned) {
      try {
        var pre = (typeof CURRICULUM !== 'undefined') ? CURRICULUM.filter(function (l) { return l.id === 'pre'; })[0] : null;
        var id = null;
        if (pre) (pre.subjects || []).forEach(function (su) { (su.books || []).forEach(function (bk) { if (bk.id === lastLesson.book) { var ls = (bk.lessons || [])[lastLesson.idx]; if (ls) id = ls.id; } }); });
        if (id && App.state.learned['dars_' + id]) record(id);
      } catch (e) {}
      lastLesson = null;
    }
  }

  window.Review = { dueCount: dueCount, dueList: dueList, record: record, finish: finish, all: all, today: today, ar: ar };

  function wire() {
    if (!window.App || !App.Screens) return;
    App.Screens.review = function (id) { return id ? session(decodeURIComponent(id)) : screen(); };
    var prevHome = App.Screens.home;
    App.Screens.home = function () {
      var s = prevHome.apply(App.Screens, arguments);
      try {
        var n = dueCount();
        if (n) {
          var card = el('button', 'rv-home');
          card.type = 'button';
          card.style.cssText = 'display:flex;align-items:center;gap:10px;width:100%;text-align:right;font-family:inherit;background:#FFFDF8;border:1.5px solid #E8C15A;border-radius:16px;padding:10px 12px;margin:0 0 10px;font-weight:900;color:#3B3226';
          card.textContent = '🔁 راجع النهاردة — ' + ar(n) + (n === 1 ? ' درس' : ' دروس');
          card.onclick = function () { App.go('#/review'); };
          s.insertBefore(card, s.firstChild);
        }
      } catch (e) {}
      return s;
    };
    var prevParents = App.Screens.parents;
    App.Screens.parents = function () {
      var s = prevParents.apply(App.Screens, arguments);
      try {
        var n = dueCount();
        var d = all();
        var box = el('div', 'rv-par');
        box.style.cssText = 'background:#FFFDF8;border:1.5px solid #E4D8C3;border-radius:16px;padding:10px 12px;margin:0 0 12px;font-size:14px;font-weight:800;color:#3B3226';
        box.textContent = 'راجع النهاردة: ' + ar(n) + (n === 1 ? ' درس' : ' دروس');
        var lastIds = Object.keys(d).filter(function (k) { return d[k] && d[k].last; }).slice(0, 3);
        lastIds.forEach(function (k) {
          var r = d[k].last;
          var line = el('div', null, (index()[k] ? index()[k].title : k) + ' — ' + ar(r.score) + ' من ' + ar(r.total));
          line.style.cssText = 'font-size:12.5px;font-weight:700;color:#8A7F6B;margin-top:3px';
          box.appendChild(line);
        });
        s.insertBefore(box, s.firstChild);
      } catch (e) {}
      return s;
    };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
  else wire();
  window.addEventListener('hashchange', trackLesson);
})();
