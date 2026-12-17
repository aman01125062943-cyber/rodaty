/* عالم حمزة — قالب درس الحرف.
   الدرس كله بيتولّد من object بيانات واحد (spec): الحرف، اسمه، شكله في
   أول/وسط/آخر الكلمة، الكلمة وصورتها، مفاتيح الصوت، وأسئلة الألعاب.
   الباني تحت بيطلّع نفس شكل الدروس الـ١١ اللي في AR_LESSONS_KG1.js بالحرف،
   فإضافة حرف جديد = object واحد في LETTER_SPECS ومفيش أي كود جديد. */

(function () {
  /* ---------------- الباني ---------------- */
  function buildLesson(s) {
    var pos = s.pos || {};
    var first = pos.first || {}, middle = pos.middle || {}, last = pos.last || {};
    var say = s.say || {};
    var L = s.letter, W = s.word;

    var posItems = [
      'في الأول: ' + first.w,
      'في الوسط: ' + middle.w,
      'في الآخر: ' + last.w
    ];
    var posSay = [first.w, middle.w, last.w].join('. ') + '.';

    return {
      id: s.id,
      kind: 'حرف',
      title: 'حرف ' + s.name,
      emoji: s.emoji,
      color: s.color,
      letter: L,
      order: s.order,
      game: {
        trace: L,
        find: { answer: L, choices: (s.findChoices || []).slice(), say_key: say.l || null },
        build: { word: W, emoji: s.wordEmoji, word_key: say.w || null }
      },
      image: s.image || '',
      blocks: [
        { t: 'p', x: s.intro },
        { t: 'lines', x: [L, L + ' ' + L + ' ' + L, s.name] },
        { t: 'words', title: s.name + ' في أول الكلمة ووسطها وآخرها', items: posItems, say: posSay },
        { t: 'p', x: 'كلمة الدرس: ' + W },
        {
          t: 'words', title: 'تدرّب معايا',
          items: [
            'توصيل: وصّل ' + s.name + ' بكلمة ' + W,
            'اختيار: فين ' + L + ' في ' + W + ' — في الأول ولا الوسط ولا الآخر؟',
            'تتبع: اكتب ' + L + ' بإصبعك في الهوا، وبعدها على الشاشة'
          ]
        },
        { t: 'tip', x: 'قول ' + W + ' تلات مرات، وكل مرة دوس على ' + L + ' في أولها.' }
      ]
    };
  }

  /* ---------------- بيانات الحروف ---------------- */
  /* الحروف الـ١١ الأولى (أ ب م ح ج د خ ت ل س ن) بناها مولّد قديم ومسجّلة
     في AR_LESSONS_KG1.js. من الحرف ١٢ (ز) ورايح، كل حرف object هنا. */
  var LETTER_SPECS = [
    {
      id: 'kg1-ar-let-12', letter: 'ز', name: 'زَاي', order: 12,
      emoji: '🦒', color: 'blue', word: 'زَرَافَة', wordEmoji: '🦒',
      pos: { first: { w: 'زَرَافَة' }, middle: { w: 'جَزَر' }, last: { w: 'كَنْز' } },
      findChoices: ['ر', 'ذ', 'د'],
      say: { l: 'ar-kg1-l12', w: 'ar-kg1-w12', p: 'ar-kg1-p12' },
      intro: 'الزَّاي اسمه زَاي، وصوته ز. بنسمعه في زَرَافَة.',
      image: 'زرافة طويلة واقفة في سافانا، رقبتها مرفوعة لورق شجرة، ونقط بني على جسمها.'
    }
  ];

  var built = LETTER_SPECS.map(buildLesson);

  /* ضم الدروس المبنية لكتبها من غير ما نلمس المولّد القديم */
  var target = (typeof AR_LESSONS_KG1 !== 'undefined') ? AR_LESSONS_KG1 : null;
  if (target && target.push) {
    built.forEach(function (ls) {
      var dup = target.some(function (x) { return x && x.id === ls.id; });
      if (!dup) target.push(ls);
    });
    target.sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
  }

  window.LETTER_SPECS = LETTER_SPECS;
  window.buildLetterLesson = buildLesson;
})();
