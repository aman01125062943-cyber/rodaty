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
            if (!ls) return;
            var isLet = /^kg[12]-ar-let-\d\d$/.test(String(ls.id));
            var isNum = /^kg1-ar-num-\d\d$/.test(String(ls.id));
            if (!isLet && !isNum) return;
            if (ls.games && ls.games.length) return;
            ls.games = isLet ? [{ key: 'listen', ch: ls.letter || '' }] : [{ key: 'count', n: ls.num || 0 }];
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
