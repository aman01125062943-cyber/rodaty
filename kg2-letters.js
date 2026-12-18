/* عالم حمزة — حروفي الجميلة، المستوى الثاني (KG2).
   بيبني ٢٨ درس حرف من نفس الـspecs اللي بنى بيها KG1 (`window.LETTER_SPECS`)،
   بس بمعرّفات kg2 وبجملة أطول ومستوى أعلى، وكل درس ليه لعبة حقيقية من
   `game-engine.js` (اسمع والمس الهدف) في خطوة رابعة.
   الصور: `assets/img/kg1/kg2-ar-let-NN.webp` — نفس صورة الحرف في KG1. */
(function () {
  'use strict';
  function build() {
    if (!window.buildLetterLesson || !window.LETTER_SPECS) return [];
    var out = [];
    window.LETTER_SPECS.forEach(function (s) {
      var c = {};
      for (var k in s) if (Object.prototype.hasOwnProperty.call(s, k)) c[k] = s[k];
      c.id = 'kg2-ar-let-' + ('0' + s.order).slice(-2);
      c.intro = (s.intro || '') + ' دلوقتي في المستوى الثاني بنقرا الحرف في أول الكلمة ووسطها وآخرها.';
      /* «ع» في KG2 بكلمة عِنَب — لأن صورة العين مش بنفس أسلوب المجموعة */
      if (s.letter === 'ع') {
        c.word = 'عِنَب';
        c.wordEmoji = '🍇';
        c.pos = { first: { w: 'عِنَب' }, middle: { w: 'مَعْلُومَات' }, last: { w: 'شَارِع' } };
      }
      var L = window.buildLetterLesson(c);
      L.title = 'حرف ' + s.name + ' — المستوى الثاني';
      L.level = 'kg2';
      out.push(L);
    });
    return out;
  }

  function attach() {
    var lessons = build();
    window.KG2_AR_LESSONS = lessons;
    try {
      if (typeof CURRICULUM !== 'undefined' && CURRICULUM && CURRICULUM.length) {
        for (var i = 0; i < CURRICULUM.length; i++) {
          var lv = CURRICULUM[i];
          if (!lv || !lv.subjects) continue;
          for (var j = 0; j < lv.subjects.length; j++) {
            var books = lv.subjects[j] && lv.subjects[j].books;
            if (!books) continue;
            for (var b = 0; b < books.length; b++) {
              if (books[b] && books[b].id === 'kg2-ar-letters') books[b].lessons = lessons;
            }
          }
        }
      }
    } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', attach);
  else attach();
})();
