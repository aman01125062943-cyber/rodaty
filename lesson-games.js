/* عالم حمزة — كل درس حرف في KG1 وKG2 ليه لعبة حقيقية من game-engine.js.
   بيملّي حقل games في الدرس نفسه عشان الغطاء يتقاس بالحقل الصح،
   وبيتحمّل بعد curriculum.js وkg2-letters.js. */
(function () {
  'use strict';
  function attach() {
    if (typeof CURRICULUM === 'undefined') return;
    var n = 0;
    CURRICULUM.forEach(function (lv) {
      (lv.subjects || []).forEach(function (su) {
        (su.books || []).forEach(function (bk) {
          (bk.lessons || []).forEach(function (ls) {
            if (!ls || !/^kg[12]-ar-let-\d\d$/.test(String(ls.id))) return;
            if (ls.games && ls.games.length) return;
            ls.games = [{ key: 'listen', ch: ls.letter || '' }];
            n++;
          });
        });
      });
    });
    try { window.__lessonGamesAttached = n; } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', attach);
  else attach();
})();
