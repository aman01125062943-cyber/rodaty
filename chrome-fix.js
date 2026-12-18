/* الشريط السفلي الثابت كان بيغطي آخر عنصر في الشاشات اللي بتسكرول.
   بنقيس آخر عنصر ظاهر: لو نزل تحت الشريط، نضيف حشوة بقدر الشريط + safe-area. */
(function () {
  if (!window.App) return;
  function navHeight() {
    var t = document.getElementById('mgr-tabs') || document.getElementById('tabs');
    if (!t) return 0;
    var r = t.getBoundingClientRect();
    var vh = window.innerHeight;
    /* لازم يكون ظاهر ومثبّت في القاع فعلاً */
    if (r.height < 20 || r.bottom < vh - 6) return 0;
    return Math.max(0, vh - r.top);
  }
  function fix() {
    try {
      var scr = document.querySelector('.screen');
      if (!scr) return;
      var nav = navHeight();
      if (!nav) return;
      scr.style.paddingBottom = '';
      var limit = window.innerHeight - nav - 4;
      var items = scr.querySelectorAll('button, .row, .hw-row, .ts-q, .rv-day, .dars-card, .blk, p, .list-card');
      var worst = 0;
      for (var i = 0; i < items.length; i++) {
        var x = items[i];
        if (!x.offsetHeight) continue;
        var pos = getComputedStyle(x).position;
        if (pos === 'absolute' || pos === 'fixed') continue;
        var b = x.getBoundingClientRect().bottom;
        if (b > worst) worst = b;
      }
      if (worst > limit) {
        var extra = Math.min(240, Math.ceil(worst - limit + 12));
        scr.style.paddingBottom = extra + 'px';
      }
    } catch (e) {}
  }
  function later() { setTimeout(fix, 120); setTimeout(fix, 420); setTimeout(fix, 800); }
  window.addEventListener('hashchange', later);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', later);
  else later();
  window.__chromeFix = fix;
})();
