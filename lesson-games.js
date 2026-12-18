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
            var id = String(ls.id || '');
            if (ls.games && ls.games.length) return;
            if (/^kg[12]-ar-let-\d\d$/.test(id)) { ls.games = [{ key: 'listen' }, { key: 'listenPic' }]; }
            else if (/^kg[12]-ar-num-\d\d$/.test(id)) { ls.games = [{ key: 'countTap' }, { key: 'count' }]; }
            else if (/^pre-let-\d+$/.test(id)) { ls.games = [{ key: 'find' }, { key: 'first' }]; }
            else if (/^pre-num-\d+$/.test(id)) { ls.games = [{ key: 'count' }, { key: 'order' }]; }
            else if (/^pre-col-\d+$/.test(id)) { ls.games = [{ key: 'colors' }, { key: 'shapes' }]; }
            else if (/^pre-shp-\d+$/.test(id)) { ls.games = [{ key: 'shapes' }, { key: 'colors' }]; }
            else if (/^pre-skl-\d+$/.test(id)) { ls.games = [{ key: 'tools' }, { key: 'pairs' }]; }
            else if (/^pre-sur-\d+$/.test(id)) { ls.games = [{ key: 'verse' }, { key: 'memory' }]; }
            else {
              var bid = String(bk.id || '');
              if (/en-letters$/.test(bid)) ls.games = [{ key: 'read' }, { key: 'build' }];
              else if (/en-numbers$/.test(bid)) ls.games = [{ key: 'count' }, { key: 'order' }];
              else if (bid === 'kg1-adab2' || bid === 'kg2-manners') ls.games = [{ key: 'pairs' }, { key: 'memory' }];
              else if (bid === 'tanween') ls.games = [{ key: 'find' }, { key: 'first' }];
              else if (/quran$/.test(bid)) ls.games = [{ key: 'verse' }, { key: 'memory' }];
              else if (bid === 'kg1-manners') ls.games = [{ key: 'pairs' }, { key: 'memory' }];
              else return;
            }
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
