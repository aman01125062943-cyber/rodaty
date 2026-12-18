/* عالم حمزة — «مواضع الحروف»: الحرف في أول الكلمة ووسطها وآخرها
   الحاجات دي الحضانة بتدرسها في الكراسة، وكانت ناقصة من التطبيق.
   الكلمات كلها من كلمات المنهج نفسه، ومفيش أي رقم لاتيني في نص بيظهر للطفل. */
(function () {
  'use strict';

  var D = [
    { ch: 'م', words: [['مَوْز', 'أول'], ['سَمَك', 'وسط'], ['قَلَم', 'آخر']] },
    { ch: 'ب', words: [['بَاب', 'أول'], ['خُبْز', 'وسط'], ['كِتَاب', 'آخر']] },
    { ch: 'ت', words: [['تُفَّاح', 'أول'], ['كِتَاب', 'وسط'], ['بِنْت', 'آخر']] },
    { ch: 'ن', words: [['نَجْمَة', 'أول'], ['عِنَب', 'وسط'], ['لَبَن', 'آخر']] },
    { ch: 'س', words: [['سَمَك', 'أول'], ['أَسَد', 'وسط'], ['شَمْس', 'آخر']] },
    { ch: 'ل', words: [['لَبَن', 'أول'], ['قَلَم', 'وسط'], ['جَمَل', 'آخر']] },
    { ch: 'ر', words: [['رُمَّان', 'أول'], ['قِرْد', 'وسط'], ['نَهْر', 'آخر']] },
    { ch: 'ع', words: [['عَسَل', 'أول'], ['ثَعْلَب', 'وسط'], ['شَمْع', 'آخر']] },
    { ch: 'ف', words: [['فِيل', 'أول'], ['تُفَّاح', 'وسط'], ['خَرُوف', 'آخر']] },
    { ch: 'ك', words: [['كِتَاب', 'أول'], ['سُكَّر', 'وسط'], ['سَمَك', 'آخر']] }
  ];

  var COLORS = ['coral', 'teal', 'purple', 'sun', 'blue', 'green'];
  var NAMES = { 'م': 'الميم', 'ب': 'الباء', 'ت': 'التاء', 'ن': 'النون', 'س': 'السين', 'ل': 'اللام', 'ر': 'الراء', 'ع': 'العين', 'ف': 'الفاء', 'ك': 'الكاف' };

  function lesson(d, i) {
    var w = d.words;
    return {
      id: 'maw-' + (i + 1),
      kind: 'مواضع الحروف',
      title: (NAMES[d.ch] || d.ch) + ' — أول ووسط وآخر',
      emoji: '🔤',
      color: COLORS[i % COLORS.length],
      blocks: [
        { t: 'p', x: 'حرف ' + d.ch + ' بيتغيّر شكله حسب مكانه في الكلمة: في الأول زي «' + w[0][0] + '»، وفي الوسط زي «' + w[1][0] + '»، وفي الآخر زي «' + w[2][0] + '».' },
        { t: 'words', title: 'فين حرف ' + d.ch + '؟', items: [
          'أول الكلمة: ' + w[0][0],
          'وسط الكلمة: ' + w[1][0],
          'آخر الكلمة: ' + w[2][0]
        ], say: w[0][0] + '، ' + w[1][0] + '، ' + w[2][0] },
        { t: 'tip', x: 'قول الكلمات التلاتة بصوت عالي، وحدّد مكان حرف ' + d.ch + ' في كل كلمة.' }
      ],
      games: [{ key: 'find' }, { key: 'first' }]
    };
  }

  function attach() {
    if (typeof CURRICULUM === 'undefined') return;
    var lessons = D.map(lesson);
    var done = 0;
    CURRICULUM.forEach(function (lv) {
      (lv.subjects || []).forEach(function (su) {
        (su.books || []).forEach(function (bk) {
          if (bk.id === 'mawadi') { bk.lessons = lessons; done = lessons.length; }
        });
      });
    });
    try { window.__mawadiAttached = done; } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', attach);
  else attach();
})();
