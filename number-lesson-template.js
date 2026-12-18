/* عالم حمزة — قالب درس الرقم.
   نفس فكرة قالب الحرف: الدرس كله من object بيانات واحد، والباني بيطلّع
   البلوكات ومفاتيح الصوت. إضافة رقم = object واحد في NUMBER_SPECS. */

(function () {
  var AR = ['', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩', '١٠'];
  var NUM_IMG = {
    1: 'تفاحة حمرا واحدة كبيرة بوش ودود',
    2: 'بطتين صفرا بوش ودود جانب بعض',
    3: 'تلات بالونات (أحمر/تركواز/ذهبي) بوش ودود',
    4: 'أربع عربيات لعب صغيرة بألوان مختلفة',
    5: 'خمس وردات في أصيص واحد',
    6: 'ست بيضات في عش خشب',
    7: 'سبع نجوم صفرا بوش ودود في سما كحلي',
    8: 'تمانية أقلام ملونة واقفة في كوباية',
    9: 'تسع حبات فراولة في سلة',
    10: 'عشر أصابع كرتونية (إيدين) بوش ودود',
  };


  function buildNumberLesson(s) {
    var d = AR[s.n];
    var emo = new Array(s.n + 1).join(s.emoji + ' ');
    var countSeq = [];
    for (var i = 1; i <= s.n; i++) countSeq.push(s.words[i - 1]);
    var say = s.say || {};

    return {
      id: 'kg1-ar-num-' + (s.n < 10 ? '0' + s.n : s.n),
      kind: 'رقم',
      num: s.n,
      title: 'رقم ' + d + ' · ' + s.name,
      emoji: s.emoji,
      color: s.color,
      digit: d,
      image: NUM_IMG[s.n] || '',
      game: { trace: d },
      blocks: [
        { t: 'p', x: 'الرقم ' + d + ' اسمه ' + s.name + '. بنعدّه: ' + s.one + '.' },
        { t: 'lines', x: [d, d + ' ' + d + ' ' + d, s.name] },
        { t: 'words', title: 'عُدّ معايا', items: [emo], say: countSeq.join('. ') + '.' },
        { t: 'p', x: 'كلمة الدرس: ' + s.one },
        { t: 'words', title: 'تدرّب معايا', items: [
          'عُدّ ' + d + ' ' + s.thing + ' قدامك، ولمس كل واحدة بإيدك',
          'اختار الرقم ' + d + ' من الأرقام اللي قدامك',
          'اكتب ' + d + ' بإصبعك في الهوا، وبعدها على الشاشة'
        ] },
        { t: 'tip', x: 'عُدّ ' + d + ' ' + s.thing + ' في البيت وقول «' + s.name + '».' }
      ],
      say: { l: say.l || null, w: say.w || null, p: say.p || null }
    };
  }

  /* بيانات الأرقام من ١ لـ١٠ — كلمات العدّ بالمصري اللي الطفل بيسمعه في البيت */
  var NUMBER_SPECS = [
    { n: 1, name: 'وَاحِد', emoji: '☀️', color: 'sun', thing: 'شمس', one: 'شمس واحدة',
      words: ['وَاحِد'] },
    { n: 2, name: 'اثْنَان', emoji: '👀', color: 'blue', thing: 'عينين', one: 'اتنين عينين',
      words: ['وَاحِد', 'اثْنَان'] },
    { n: 3, name: 'ثَلَاثَة', emoji: '⭐', color: 'teal', thing: 'نجوم', one: 'تلات نجوم',
      words: ['وَاحِد', 'اثْنَان', 'ثَلَاثَة'] },
    { n: 4, name: 'أَرْبَعَة', emoji: '🐱', color: 'coral', thing: 'قطط', one: 'أربع قطط',
      words: ['وَاحِد', 'اثْنَان', 'ثَلَاثَة', 'أَرْبَعَة'] },
    { n: 5, name: 'خَمْسَة', emoji: '🌸', color: 'purple', thing: 'وردات', one: 'خمس وردات',
      words: ['وَاحِد', 'اثْنَان', 'ثَلَاثَة', 'أَرْبَعَة', 'خَمْسَة'] },
    { n: 6, name: 'سِتَّة', emoji: '🥚', color: 'sun', thing: 'بيضات', one: 'ست بيضات',
      words: ['وَاحِد', 'اثْنَان', 'ثَلَاثَة', 'أَرْبَعَة', 'خَمْسَة', 'سِتَّة'] },
    { n: 7, name: 'سَبْعَة', emoji: '🍎', color: 'coral', thing: 'تفاحات', one: 'سبع تفاحات',
      words: ['وَاحِد', 'اثْنَان', 'ثَلَاثَة', 'أَرْبَعَة', 'خَمْسَة', 'سِتَّة', 'سَبْعَة'] },
    { n: 8, name: 'ثَمَانِيَة', emoji: '🐟', color: 'blue', thing: 'سمكات', one: 'تمن سمكات',
      words: ['وَاحِد', 'اثْنَان', 'ثَلَاثَة', 'أَرْبَعَة', 'خَمْسَة', 'سِتَّة', 'سَبْعَة', 'ثَمَانِيَة'] },
    { n: 9, name: 'تِسْعَة', emoji: '🦋', color: 'teal', thing: 'فراشات', one: 'تسع فراشات',
      words: ['وَاحِد', 'اثْنَان', 'ثَلَاثَة', 'أَرْبَعَة', 'خَمْسَة', 'سِتَّة', 'سَبْعَة', 'ثَمَانِيَة', 'تِسْعَة'] },
    { n: 10, name: 'عَشَرَة', emoji: '🎈', color: 'purple', thing: 'بالونات', one: 'عشر بالونات',
      words: ['وَاحِد', 'اثْنَان', 'ثَلَاثَة', 'أَرْبَعَة', 'خَمْسَة', 'سِتَّة', 'سَبْعَة', 'ثَمَانِيَة', 'تِسْعَة', 'عَشَرَة'] }
  ];

  NUMBER_SPECS.forEach(function (s) {
    s.say = { l: 'ar-num-l' + (s.n < 10 ? '0' + s.n : s.n),
              w: 'ar-num-w' + (s.n < 10 ? '0' + s.n : s.n),
              p: 'ar-num-p' + (s.n < 10 ? '0' + s.n : s.n) };
  });

  var built = NUMBER_SPECS.map(buildNumberLesson);

  /* ضم الدروس لكتاب «أرقامي الجميلة — المستوى الأول» */
  try {
    CURRICULUM.forEach(function (lv) {
      (lv.subjects || []).forEach(function (su) {
        (su.books || []).forEach(function (bk) {
          if (bk.id === 'kg1-ar-numbers' && !(bk.lessons || []).length) bk.lessons = built;
        });
      });
    });
  } catch (e) {}

  window.NUMBER_SPECS = NUMBER_SPECS;
  window.buildNumberLesson = buildNumberLesson;
})();
