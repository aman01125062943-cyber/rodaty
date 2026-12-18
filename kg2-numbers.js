/* عالم حمزة — أرقامي، المستوى الثاني (KG2).
   عشرة دروس أرقام بمحتوى أعلى من KG1: العدّ، اللي قبله واللي بعده،
   والمقارنة. بيتبني على نفس قالب درس الرقم، وكل درس ليه لعبتين
   من محرك الألعاب (عدّ واختار + رتّب الأرقام). */
(function () {
  'use strict';

  var AR = ['', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩', '١٠'];
  var NAME = ['', 'وَاحِد', 'اثْنَان', 'ثَلَاثَة', 'أَرْبَعَة', 'خَمْسَة', 'سِتَّة', 'سَبْعَة', 'ثَمَانِيَة', 'تِسْعَة', 'عَشَرَة'];
  var EMOJI = ['', '☀️', '👀', '⭐', '🚗', '🌸', '🥚', '⭐', '✏️', '🍓', '🖐️'];
  var THING = ['', 'شمس', 'عينين', 'نجوم', 'عربيات', 'وردات', 'بيضات', 'نجوم', 'أقلام', 'فراولة', 'صوابع'];

  function before(n) { return n > 1 ? AR[n - 1] : null; }
  function after(n) { return n < 10 ? AR[n + 1] : null; }

  function build() {
    var out = [];
    for (var n = 1; n <= 10; n++) {
      var d = AR[n];
      var emo = new Array(n + 1).join(EMOJI[n] + ' ');
      var lines = [d, d + ' ' + d + ' ' + d, NAME[n]];
      var blocks = [
        { t: 'p', x: 'الرقم ' + d + ' اسمه ' + NAME[n] + '. عُدّ ' + n + ' ' + THING[n] + ' واحدة واحدة.' },
        { t: 'lines', x: lines },
        { t: 'words', title: 'عُدّ معايا', items: [emo] }
      ];
      var b = before(n), a = after(n);
      if (b && a) blocks.push({ t: 'p', x: 'اللي قبل ' + d + ' هو ' + b + '، واللي بعده هو ' + a + '.' });
      else if (a) blocks.push({ t: 'p', x: 'الرقم ' + d + ' هو أول رقم، واللي بعده هو ' + a + '.' });
      else blocks.push({ t: 'p', x: 'الرقم ' + d + ' هو آخر رقم في العشرة، واللي قبله هو ' + b + '.' });
      if (n > 1 && n <= 5) blocks.push({ t: 'p', x: 'كام واحد زيادة عشان نوصل لـ' + d + '؟ واحد بس.' });
      blocks.push({ t: 'tip', x: 'عُدّ ' + n + ' ' + THING[n] + ' في البيت وقول «' + NAME[n] + '».' });

      out.push({
        id: 'kg2-ar-num-' + (n < 10 ? '0' + n : n),
        kind: 'رقم',
        num: n,
        digit: d,
        title: 'رقم ' + d + ' · ' + NAME[n] + ' — المستوى الثاني',
        emoji: EMOJI[n],
        color: 'sun',
        game: { trace: d },
        blocks: blocks,
        say: {}
      });
    }
    return out;
  }

  function attach() {
    if (typeof CURRICULUM === 'undefined') return;
    var built = build();
    CURRICULUM.forEach(function (lv) {
      (lv.subjects || []).forEach(function (su) {
        (su.books || []).forEach(function (bk) {
          if (bk.id === 'kg2-ar-numbers' && !(bk.lessons || []).length) bk.lessons = built;
        });
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', attach);
  else attach();
})();
