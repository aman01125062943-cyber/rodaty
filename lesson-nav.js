/* جوه الدرس (درس/كتابة/لعبة) شريط التنقل السفلي بيختفي،
   عشان الزرار الأساسي («التالي» / «اختبر نفسك») ما يقعش تحته ويتغطى. */
(function () {
  'use strict';
  function sync() {
    try {
      var h = location.hash || '';
      var inLesson = /^#\/(dars|write|lesson)\//.test(h) || /^#\/game\//.test(h);
      document.body.classList.toggle('in-lesson', inLesson);
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync);
  else sync();
  window.addEventListener('hashchange', sync);
  setTimeout(sync, 600);
})();
