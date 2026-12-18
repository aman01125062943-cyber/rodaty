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
      id: 'kg1-ar-let-12', letter: 'ز', name: 'زَاي', order: 15,
      emoji: '🦒', color: 'blue', word: 'زَرَافَة', wordEmoji: '🦒',
      pos: { first: { w: 'زَرَافَة' }, middle: { w: 'جَزَر' }, last: { w: 'كَنْز' } },
      findChoices: ['ر', 'ذ', 'د'],
      say: { l: 'ar-kg1-l12', w: 'ar-kg1-w12', p: 'ar-kg1-p12' },
      intro: 'الزَّاي اسمه زَاي، وصوته ز. بنسمعه في زَرَافَة.',
      image: 'زرافة طويلة واقفة في سافانا، رقبتها مرفوعة لورق شجرة، ونقط بني على جسمها.'
    },
    {
      id: 'kg1-ar-let-13', letter: 'ث', name: 'ثَاء', order: 12,
      emoji: '🦊', color: 'purple', word: 'ثَعْلَب', wordEmoji: '🦊',
      pos: { first: { w: 'ثَعْلَب' }, middle: { w: 'أَثَر' }, last: { w: 'حَدِيث' } },
      findChoices: ['ت', 'ن', 'ب'],
      say: { l: 'ar-kg1-l13', w: 'ar-kg1-w13', p: 'ar-kg1-p13' },
      intro: 'الثَاء اسمه ثَاء، وصوته ث. بنسمعه في ثَعْلَب.',
      image: 'ثعلب برتقالي بوش ودود وذيل كثيف، واقف على عشب أخضر خفيف'
    },
    {
      id: 'kg1-ar-let-14', letter: 'ذ', name: 'ذَال', order: 13,
      emoji: '🐺', color: 'blue', word: 'ذِئْب', wordEmoji: '🐺',
      pos: { first: { w: 'ذِئْب' }, middle: { w: 'غَذَاء' }, last: { w: 'أُسْتَاذ' } },
      findChoices: ['د', 'ر', 'ز'],
      say: { l: 'ar-kg1-l14', w: 'ar-kg1-w14', p: 'ar-kg1-p14' },
      intro: 'الذَال اسمه ذَال، وصوته ذ. بنسمعه في ذِئْب.',
      image: 'ذئب رمادي بوش ودود واقف في غابة خفيفة، عينيه كبيرة وودودة مش مخيفة'
    },
    {
      id: 'kg1-ar-let-15', letter: 'ر', name: 'رَاء', order: 14,
      emoji: '🍎', color: 'coral', word: 'رُمَّان', wordEmoji: '🍎',
      pos: { first: { w: 'رُمَّان' }, middle: { w: 'قِرْد' }, last: { w: 'بَحْر' } },
      findChoices: ['ز', 'د', 'و'],
      say: { l: 'ar-kg1-l15', w: 'ar-kg1-w15', p: 'ar-kg1-p15' },
      intro: 'الرَاء اسمه رَاء، وصوته ر. بنسمعه في رُمَّان.',
      image: 'رُمّانة حمرا مفتوحة نصين بوش ودود، حبوب حمرا لامعة، على طبق خشب'
    },
    {
      id: 'kg1-ar-let-16', letter: 'ش', name: 'شِين', order: 16,
      emoji: '☀️', color: 'sun', word: 'شَمْس', wordEmoji: '☀️',
      pos: { first: { w: 'شَمْس' }, middle: { w: 'مِشْمِش' }, last: { w: 'رِيش' } },
      findChoices: ['س', 'ص', 'ث'],
      say: { l: 'ar-kg1-l16', w: 'ar-kg1-w16', p: 'ar-kg1-p16' },
      intro: 'الشِين اسمه شِين، وصوته ش. بنسمعه في شَمْس.',
      image: 'شمس كبيرة بوش ودود وأشعة قصيرة، في سما فاتحة فيها سحابة صغيرة'
    },
    {
      id: 'kg1-ar-let-17', letter: 'ص', name: 'صَاد', order: 17,
      emoji: '🦅', color: 'teal', word: 'صَقْر', wordEmoji: '🦅',
      pos: { first: { w: 'صَقْر' }, middle: { w: 'عُصْفُور' }, last: { w: 'قَمِيص' } },
      findChoices: ['ض', 'س', 'ط'],
      say: { l: 'ar-kg1-l17', w: 'ar-kg1-w17', p: 'ar-kg1-p17' },
      intro: 'الصَاد اسمه صَاد، وصوته ص. بنسمعه في صَقْر.',
      image: 'صقر بني بوش ودود واقف على غصن، ريشه مرسوم بخطوط ناعمة'
    },
    {
      id: 'kg1-ar-let-18', letter: 'ض', name: 'ضَاد', order: 18,
      emoji: '🐸', color: 'green', word: 'ضِفْدَع', wordEmoji: '🐸',
      pos: { first: { w: 'ضِفْدَع' }, middle: { w: 'بَيْضَة' }, last: { w: 'أَرْض' } },
      findChoices: ['ص', 'ط', 'د'],
      say: { l: 'ar-kg1-l18', w: 'ar-kg1-w18', p: 'ar-kg1-p18' },
      intro: 'الضَاد اسمه ضَاد، وصوته ض. بنسمعه في ضِفْدَع.',
      image: 'ضفدع أخضر بوش ودود قاعد على ورقة نعناع عايمة على ميّة'
    },
    {
      id: 'kg1-ar-let-19', letter: 'ط', name: 'طَاء', order: 19,
      emoji: '🐦', color: 'coral', word: 'طَائِر', wordEmoji: '🐦',
      pos: { first: { w: 'طَائِر' }, middle: { w: 'قِطَار' }, last: { w: 'قِطّ' } },
      findChoices: ['ظ', 'ت', 'ض'],
      say: { l: 'ar-kg1-l19', w: 'ar-kg1-w19', p: 'ar-kg1-p19' },
      intro: 'الطَاء اسمه طَاء، وصوته ط. بنسمعه في طَائِر.',
      image: 'عصفور أزرق صغير بوش ودود على غصن، جناحيه مفتوحين شوية'
    },
    {
      id: 'kg1-ar-let-20', letter: 'ظ', name: 'ظَاء', order: 20,
      emoji: '✉️', color: 'blue', word: 'ظَرْف', wordEmoji: '✉️',
      pos: { first: { w: 'ظَرْف' }, middle: { w: 'نَظَّارَة' }, last: { w: 'حَظّ' } },
      findChoices: ['ط', 'ض', 'ز'],
      say: { l: 'ar-kg1-l20', w: 'ar-kg1-w20', p: 'ar-kg1-p20' },
      intro: 'الظَاء اسمه ظَاء، وصوته ظ. بنسمعه في ظَرْف.',
      image: 'ظرف جواب أبيض بوش ودود وختم أحمر صغير، على خلفية كريمي'
    },
    {
      id: 'kg1-ar-let-21', letter: 'ع', name: 'عَيْن', order: 21,
      emoji: '👁️', color: 'teal', word: 'عَيْن', wordEmoji: '👁️',
      pos: { first: { w: 'عَيْن' }, middle: { w: 'نَعْل' }, last: { w: 'شَمْع' } },
      findChoices: ['غ', 'ح', 'أ'],
      say: { l: 'ar-kg1-l21', w: 'ar-kg1-w21', p: 'ar-kg1-p21' },
      intro: 'العَيْن اسمه عَيْن، وصوته ع. بنسمعه في عَيْن.',
      image: 'عين كبيرة كرتونية بوش ودود، رموش واضحة، على خلفية كريمي'
    },
    {
      id: 'kg1-ar-let-22', letter: 'غ', name: 'غَيْن', order: 22,
      emoji: '🦌', color: 'purple', word: 'غَزَال', wordEmoji: '🦌',
      pos: { first: { w: 'غَزَال' }, middle: { w: 'أُغْنِيَة' }, last: { w: 'دِمَاغ' } },
      findChoices: ['ع', 'ف', 'ق'],
      say: { l: 'ar-kg1-l22', w: 'ar-kg1-w22', p: 'ar-kg1-p22' },
      intro: 'الغَيْن اسمه غَيْن، وصوته غ. بنسمعه في غَزَال.',
      image: 'غزال بني صغير بوش ودود وقرنين صغيرين، في مرج أخضر هادي'
    },
    {
      id: 'kg1-ar-let-23', letter: 'ف', name: 'فَاء', order: 23,
      emoji: '🐘', color: 'sun', word: 'فِيل', wordEmoji: '🐘',
      pos: { first: { w: 'فِيل' }, middle: { w: 'مِفْتَاح' }, last: { w: 'خَرُوف' } },
      findChoices: ['ق', 'غ', 'ب'],
      say: { l: 'ar-kg1-l23', w: 'ar-kg1-w23', p: 'ar-kg1-p23' },
      intro: 'الفَاء اسمه فَاء، وصوته ف. بنسمعه في فِيل.',
      image: 'فيل رمادي صغير بوش ودود وأذن كبيرة، خرطومه مرفوع، في مرج'
    },
    {
      id: 'kg1-ar-let-24', letter: 'ق', name: 'قَاف', order: 24,
      emoji: '🌕', color: 'blue', word: 'قَمَر', wordEmoji: '🌕',
      pos: { first: { w: 'قَمَر' }, middle: { w: 'بَقَرَة' }, last: { w: 'وَرَق' } },
      findChoices: ['ف', 'ك', 'ع'],
      say: { l: 'ar-kg1-l24', w: 'ar-kg1-w24', p: 'ar-kg1-p24' },
      intro: 'القَاف اسمه قَاف، وصوته ق. بنسمعه في قَمَر.',
      image: 'قمر بدر بوش ودود في سما كحلي، ونجوم صغيرة حواليه'
    },
    {
      id: 'kg1-ar-let-25', letter: 'ك', name: 'كَاف', order: 25,
      emoji: '📖', color: 'coral', word: 'كِتَاب', wordEmoji: '📖',
      pos: { first: { w: 'كِتَاب' }, middle: { w: 'سُكَّر' }, last: { w: 'دِيك' } },
      findChoices: ['ق', 'ل', 'م'],
      say: { l: 'ar-kg1-l25', w: 'ar-kg1-w25', p: 'ar-kg1-p25' },
      intro: 'الكَاف اسمه كَاف، وصوته ك. بنسمعه في كِتَاب.',
      image: 'كتاب مفتوح بوش ودود على غلافه، صفحاته بيضا، على طربيزة خشب'
    },
    {
      id: 'kg1-ar-let-26', letter: 'ه', name: 'هَاء', order: 26,
      emoji: '🌙', color: 'green', word: 'هِلَال', wordEmoji: '🌙',
      pos: { first: { w: 'هِلَال' }, middle: { w: 'زَهْرَة' }, last: { w: 'وَجْه' } },
      findChoices: ['ة', 'و', 'ح'],
      say: { l: 'ar-kg1-l26', w: 'ar-kg1-w26', p: 'ar-kg1-p26' },
      intro: 'الهَاء اسمه هَاء، وصوته ه. بنسمعه في هِلَال.',
      image: 'هلال بوش ودود في سما غروب برتقالي، ونجمة صغيرة جنبه'
    },
    {
      id: 'kg1-ar-let-27', letter: 'و', name: 'وَاو', order: 27,
      emoji: '🌹', color: 'purple', word: 'وَرْدَة', wordEmoji: '🌹',
      pos: { first: { w: 'وَرْدَة' }, middle: { w: 'حَوْض' }, last: { w: 'دَلْو' } },
      findChoices: ['ي', 'ه', 'ر'],
      say: { l: 'ar-kg1-l27', w: 'ar-kg1-w27', p: 'ar-kg1-p27' },
      intro: 'الوَاو اسمه وَاو، وصوته و. بنسمعه في وَرْدَة.',
      image: 'وردة حمرا بوش ودود في أصيص تراكاز، أوراق خضرا، خلفية كريمي'
    },
    {
      id: 'kg1-ar-let-28', letter: 'ي', name: 'يَاء', order: 28,
      emoji: '✋', color: 'teal', word: 'يَد', wordEmoji: '✋',
      pos: { first: { w: 'يَد' }, middle: { w: 'بَيْت' }, last: { w: 'كُرْسِي' } },
      findChoices: ['و', 'ب', 'ن'],
      say: { l: 'ar-kg1-l28', w: 'ar-kg1-w28', p: 'ar-kg1-p28' },
      intro: 'اليَاء اسمه يَاء، وصوته ي. بنسمعه في يَد.',
      image: 'كف إيد كرتوني مفتوح بوش ودود على الرسغ، خلفية كريمي'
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
