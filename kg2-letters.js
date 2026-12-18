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
    /* الحروف ١–١١ مصدرها AR_LESSONS_KG1 (مش LETTER_SPECS) — بنستنسخها بمعرّف kg2 */
    (window.AR_LESSONS_KG1 || []).forEach(function (src) {
      if (!src || !src.letter) return;
      var c = {};
      for (var k in src) if (Object.prototype.hasOwnProperty.call(src, k)) c[k] = src[k];
      var n = src.order || 0;
      if (!n) return;
      c.id = 'kg2-ar-let-' + ('0' + n).slice(-2);
      var L = {};
      for (var k2 in src) if (Object.prototype.hasOwnProperty.call(src, k2)) L[k2] = src[k2];
      L.id = c.id;
      L.title = String(src.title || '').replace(/^حرف\s+/, 'حرف ') + ' — المستوى الثاني';
      L.level = 'kg2';
      if (out.every(function (x) { return x.id !== L.id; })) out.push(L);
    });
    window.LETTER_SPECS.forEach(function (s) {
      if (out.some(function (x) { return (x.order || 0) === (s.order || 0); })) return;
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
    out.sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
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
