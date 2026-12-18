/* لوحة الحضانة — ربط خطة الحضانة بالتطبيق
   ------------------------------------------------------------------
   الملف ده هو «السطر الواحد» اللي بيتضاف في index.html:
       <script defer src="manager-plan-hook.js?v=1"></script>
   بيعمل حاجتين بس، ولو اتشال التطبيق بيرجع زي ما هو:
   ١) يخلّي الواجب والاختبارات يقروا من خطة الحضانة (HW.library) بدل المكتبة كلها.
   ٢) يحطّ لينك «لوحة الحضانة» في شاشة الأهل (ورا بوابة الأهل).
   مفيش أي تعديل على أي ملف تاني.
*/
(function () {
  'use strict';
  var KEY = 'rodaty.mgr.v1';

  function plans() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY) || 'null');
      return (d && d.plans) || {};
    } catch (e) { return {}; }
  }
  /* كتاب → مادة، من المنهج نفسه */
  function bookSubjects() {
    var map = {};
    var C = (typeof CURRICULUM !== 'undefined') ? CURRICULUM : (window.CURRICULUM || []);
    C.forEach(function (lv) {
      (lv.subjects || []).forEach(function (su) {
        (su.books || []).forEach(function (bk) { map[bk.id] = su.id; });
      });
    });
    return map;
  }

  function filterLibrary(out, P, bs) {
    if (!out || !out.length) return out;
    var byKey = {}, any = false;
    Object.keys(P).forEach(function (k) {
      if (P[k] && P[k].length) any = true;
    });
    if (!any) return out;              /* مفيش خطة = كل المكتبة زي الأول */

    Object.keys(P).forEach(function (k) {
      var idx = {};
      (P[k] || []).forEach(function (it) { idx[it.book + '#' + it.idx] = it; });
      byKey[k] = idx;
    });

    var kept = [];
    out.forEach(function (o) {
      var subj = bs[o.book];
      var key = o.level + '|' + subj;
      var plan = byKey[key];
      if (!plan) { kept.push(o); return; }              /* المستوى/المادة دي مش متخططة */
      var it = plan[o.book + '#' + o.idx];
      if (!it || it.hidden) return;                      /* مش بتتدرّس */
      kept.push({ o: o, pos: it.position });
    });
    kept.sort(function (a, b) {
      if (a.pos == null || b.pos == null) return 0;
      return a.pos - b.pos;
    });
    return kept.map(function (x) { return x.o || x; });
  }

  function hookLibrary() {
    if (!window.HW || !window.HW.library || window.HW.__planHook) return;
    var orig = window.HW.library;
    var bs = null;
    window.HW.library = function (rowId) {
      var out = orig.apply(this, arguments);
      try {
        if (!bs) bs = bookSubjects();
        return filterLibrary(out, plans(), bs);
      } catch (e) { return out; }
    };
    window.HW.__planHook = 1;
  }

  /* ---- لينك لوحة الحضانة في شاشة الأهل ---- */
  function addParentLink() {
    try {
      if (!/^#\/parents/.test(location.hash || '')) return;
      var app = document.getElementById('app');
      if (!app || document.getElementById('mgr-link-row')) return;
      var card = app.querySelector('.list-card');
      if (!card) return;
      var row = document.createElement('div');
      row.className = 'row';
      row.id = 'mgr-link-row';
      row.innerHTML =
        '<div class="r-emoji">🏫</div>' +
        '<div class="r-main"><div class="r-title">لوحة الحضانة</div>' +
        '<div class="r-sub">القاعات وخطة الدروس وامتحانات كل قاعة</div></div>' +
        '<a class="btn sm teal" href="manager.html">افتح</a>';
      card.appendChild(row);
    } catch (e) {}
  }

  function start() {
    hookLibrary();
    addParentLink();
    window.addEventListener('hashchange', function () { setTimeout(addParentLink, 60); });
    /* الشاشات بتتبني بعد الرندر، فنستنى أي تغيير في #app */
    try {
      var app = document.getElementById('app');
      if (app && window.MutationObserver) {
        new MutationObserver(function () { addParentLink(); }).observe(app, { childList: true });
      }
    } catch (e) {}
    /* HW ممكن يكون اتحمّل بعدنا (defer) */
    setTimeout(hookLibrary, 300);
    setTimeout(hookLibrary, 1500);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
