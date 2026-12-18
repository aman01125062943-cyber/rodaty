/* عالم حمزة — كتابا القرآن في KG1 وKG2.
   الدروس بتتبني من نفس مصدر النص القرآني (SURAHS) اللي التمهيدي بيستخدمه،
   وكل درس بيعرض الآيات بس — من غير أي صوت، زي ما اتفقنا.
   السور هنا مختلفة عن سور التمهيدي عشان مفيش تكرار. */
(function () {
  'use strict';

  var KG1 = ['المسد', 'النصر', 'الكافرون', 'الماعون', 'قريش', 'الفيل'];
  var KG2 = ['الهمزة', 'التكاثر', 'القارعة', 'العاديات', 'الضحى', 'الشرح', 'التين', 'الشمس'];

  function build(names, prefix, levelName) {
    return names.map(function (nm, i) {
      var data = (window.SURAHS || {})[nm];
      var lines = data ? data.ayahs : ['(النص مش محمّل)'];
      var blocks = [{ t: 'p', x: 'سورة ' + nm + ' — ' + (data ? data.ayahs.length : 0) + ' آيات' + (levelName ? ' · ' + levelName : '') }]
        .concat(lines.map(function (a) { return { t: 'verse', ref: 'سورة ' + nm, x: a }; }))
        .concat([{ t: 'tip', x: 'اقراها مع حد كبير آية آية، وكرّر وراه.' }]);
      return {
        id: prefix + '-' + i,
        kind: 'سورة',
        title: 'سورة ' + nm,
        emoji: '📖',
        color: i % 2 ? 'green' : 'teal',
        blocks: blocks
      };
    });
  }

  function attach() {
    if (typeof CURRICULUM === 'undefined') return;
    var k1 = build(KG1, 'kg1-sur', 'المستوى الأول');
    var k2 = build(KG2, 'kg2-sur', 'المستوى الثاني');
    CURRICULUM.forEach(function (lv) {
      (lv.subjects || []).forEach(function (su) {
        (su.books || []).forEach(function (bk) {
          if (bk.id === 'kg1-quran' && !(bk.lessons || []).length) bk.lessons = k1;
          if (bk.id === 'kg2-quran' && !(bk.lessons || []).length) bk.lessons = k2;
        });
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', attach);
  else attach();
})();
