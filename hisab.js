/* عالم حمزة — «حسابي: جمع وطرح»: دروس حسابية بأرقام عربية-هندية
   الجمع كان موجود كلعبة بس، والطرح مكانش موجود خالص. الدروس دي بتشرح الاتنين.
   كل رقم في النص اللي بيظهر للطفل عربي-هندي (٠١٢٣٤٥٦٧٨٩) — مفيش رقم لاتيني. */
(function () {
  'use strict';

  function L(id, title, emoji, color, explain, items, tip) {
    return {
      id: id, kind: 'حساب', title: title, emoji: emoji, color: color,
      blocks: [
        { t: 'p', x: explain },
        { t: 'words', title: 'احسب معايا', items: items, say: items.join('، ') },
        { t: 'tip', x: tip }
      ],
      games: [{ key: 'countTap' }, { key: 'order' }]
    };
  }

  var LESSONS = [
    L('hisab-1', 'الجمع لحد ٥', '➕', 'teal',
      'الجمع معناه نضمّ الأعداد لبعض. واحد وواحد يبقوا اتنين، واتنين وواحد يبقوا تلاتة.',
      ['١ + ١ = ٢', '٢ + ١ = ٣', '٢ + ٢ = ٤', '٣ + ٢ = ٥'],
      'عدّ على صوابعك: خد العدد الأول، وكمّل عليه التاني.'),

    L('hisab-2', 'الطرح لحد ٥', '➖', 'coral',
      'الطرح معناه نشيل من العدد. تلاتة نشيل منهم واحد يفضلوا اتنين.',
      ['٣ − ١ = ٢', '٤ − ٢ = ٢', '٥ − ١ = ٤', '٥ − ٣ = ٢'],
      'خد العدد الكبير في إيدك، واشيل منه بالعدّ لحد ما توصل للناتج.'),

    L('hisab-3', 'الجمع لحد ١٠', '➕', 'sun',
      'لما الأعداد تكبر، بنبدأ من الأكبر ونكمّل عليه. خمسة وثلاثة يبقوا تمانية.',
      ['٥ + ٣ = ٨', '٦ + ٢ = ٨', '٤ + ٤ = ٨', '٧ + ٢ = ٩'],
      'ابدأ بالعدد الأكبر وكمّل عليه التاني واحد واحد.'),

    L('hisab-4', 'الطرح لحد ١٠', '➖', 'blue',
      'الطرح لحد عشرة: تمانية نشيل منهم تلاتة يفضلوا خمسة.',
      ['٨ − ٣ = ٥', '٩ − ٤ = ٥', '١٠ − ٥ = ٥', '١٠ − ٢ = ٨'],
      'عدّ بالعكس من العدد الكبير بعدد اللي بتشيله.')
  ];

  function attach() {
    if (typeof CURRICULUM === 'undefined') return;
    var done = 0;
    CURRICULUM.forEach(function (lv) {
      (lv.subjects || []).forEach(function (su) {
        (su.books || []).forEach(function (bk) {
          if (bk.id === 'hisab') { bk.lessons = LESSONS; done = LESSONS.length; }
        });
      });
    });
    try { window.__hisabAttached = done; } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', attach);
  else attach();
})();
