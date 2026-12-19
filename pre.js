/* عالم حمزة — تمهيدي (٣–٤ سنين): حروف، أرقام ١–١٠، ألوان وأشكال، مهارات يد، سور قصار
   محتوى بنيناه بنفسنا، مناسب لسن ٣–٤: جملة واحدة قصيرة + نشاط بسيط لكل درس. */

const PRE_LETTERS = [
  ['أ', 'أَلِف زي الأَلِف في «أَسَد»', '🦁'],
  ['ب', 'بَاء زي «بَطَّة»', '🦆'],
  ['م', 'مِيم زي «مَوْز»', '🍌'],
  ['ت', 'تَاء زي «تُفَّاح»', '🍎'],
  ['س', 'سِين زي «سَمَكَة»', '🐟'],
  ['ن', 'نُون زي «نَجْم»', '⭐'],
  ['د', 'دَال زي «دَجَاجَة»', '🐔'],
  ['ر', 'رَاء زي «رُمَّان»', "<svg viewBox='0 0 64 64' width='40' height='40' aria-hidden='true' style='vertical-align:middle'><circle cx='32' cy='37' r='20' fill='#D8362A'/><circle cx='32' cy='37' r='20' fill='none' stroke='#A8241B' stroke-width='3'/><path d='M26 15h12l-3 8h-6z' fill='#5E8C31'/><path d='M32 15c2-5 7-6 9-4-2 4-5 5-9 4z' fill='#6FA93C'/><g fill='#FFD9D3'><circle cx='25' cy='32' r='2.6'/><circle cx='33' cy='29' r='2.6'/><circle cx='40' cy='34' r='2.6'/><circle cx='29' cy='41' r='2.6'/><circle cx='37' cy='44' r='2.6'/><circle cx='23' cy='45' r='2.6'/></g></svg>"]
];

const PRE_LESSONS_LETTERS = PRE_LETTERS.map(function (L, i) {
  return {
    id: 'pre-let-' + i, kind: 'حرف', title: 'حرف ' + L[0], emoji: L[2],
    color: ['coral', 'teal', 'sun', 'purple'][i % 4],
    blocks: [
      { t: 'p', x: 'ده حرف ' + L[0] + ' — ' + L[1] },
      { t: 'lines', x: [L[0], L[0] + ' ' + L[0] + ' ' + L[0]] },
      { t: 'tip', x: 'دوس على الحرف بإصبعك في الهوا وانت بتقوله.' }
    ]
  };
});

function preAr(n){ return String(n).replace(/[0-9]/g, function(d){ return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }

const PRE_NUMS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  /* الجمع الصح بعد العدد: ٣–١٠ جمع، وفوق العشرة مفرد */
  function preThing(n) {
    if (n === 1) return 'لعبة واحدة';
    if (n === 2) return 'لعبتين';
    if (n >= 3 && n <= 10) return 'ألعاب';
    return 'لعبة';
  }
  const PRE_NUM_WORDS = ['وَاحِد', 'اثْنَان', 'ثَلَاثَة', 'أَرْبَعَة', 'خَمْسَة', 'سِتَّة', 'سَبْعَة', 'ثَمَانِيَة', 'تِسْعَة', 'عَشَرَة'];

const PRE_LESSONS_NUMS = PRE_NUMS.map(function (n, i) {
  return {
    id: 'pre-num-' + n, kind: 'رقم', title: 'رقم ' + preAr(n) + ' · ' + PRE_NUM_WORDS[i],
    emoji: '🔢', color: ['sun', 'blue', 'teal', 'coral'][i % 4],
    blocks: [
      { t: 'p', x: 'الرقم ' + preAr(n) + ' اسمه ' + PRE_NUM_WORDS[i] },
      { t: 'words', title: 'عُدّ معايا', items: [new Array(n + 1).join('• ')] },
      { t: 'tip', x: 'عُدّ ' + preAr(n) + ' ' + preThing(n) + ' قدامك وقول ' + PRE_NUM_WORDS[i] + '.' }
    ]
  };
});

const PRE_COLORS = [['أَحْمَر', '🍎', 'coral'], ['أَزْرَق', '💧', 'blue'], ['أَصْفَر', '🌻', 'sun'],
  ['أَخْضَر', '🌳', 'green'], ['أَبْيَض', '🤍', 'teal'], ['أَسْوَد', '🖤', 'purple']];
const PRE_SHAPES = [['دَايْرَة', '⭕'], ['مُرَبَّع', '🟥'], ['مُثَلَّث', '🔺'], ['نَجْمَة', '⭐']];

const PRE_LESSONS_COLORS = PRE_COLORS.map(function (c, i) {
  return {
    id: 'pre-col-' + i, kind: 'لون', title: 'لون ' + c[0], emoji: c[1], color: c[2],
    blocks: [
      { t: 'p', x: 'اللون ' + c[0] + ' زي ' + c[1] },
      { t: 'tip', x: 'دوّر في الأوضة على حاجة لونها ' + c[0] + '.' }
    ]
  };
}).concat(PRE_SHAPES.map(function (s, i) {
  return {
    id: 'pre-shp-' + i, kind: 'شكل', title: 'شكل ' + s[0], emoji: s[1],
    color: ['teal', 'coral', 'sun', 'purple'][i % 4],
    blocks: [
      { t: 'p', x: 'ده شكل ' + s[0] },
      { t: 'tip', x: 'ارسم ' + s[0] + ' بإصبعك في الهوا.' }
    ]
  };
}));

const PRE_SKILLS = [
  ['إمساك القلم', '✏️', 'امسك القلم بتلات صوابع وقعد عدل.'],
  ['الخط المستقيم', '📏', 'ارسم خط من فوق لتحت.'],
  ['الخط المايل', '↗️', 'ارسم خط مايل زي الشرايط.'],
  ['الدواير', '⭕', 'لف إيدك في الهوا وعمل دايرة.'],
  ['القص بالمقص', '✂️', 'قص على الخط — خلي مامّا جنبك.'],
  ['اللزق والتلوين', '🖍️', 'لوّن جوه الخط ومتطلعش برة.']
];
const PRE_LESSONS_SKILLS = PRE_SKILLS.map(function (s, i) {
  return {
    id: 'pre-skl-' + i, kind: 'مهارة يد', title: s[0], emoji: s[1],
    color: ['sun', 'teal', 'coral', 'purple', 'green', 'blue'][i % 6],
    blocks: [{ t: 'p', x: s[2] }, { t: 'tip', x: 'اعملها مع حد كبير في البيت.' }]
  };
});

/* سور قصار — النص بيتجاب من SURAHS (نفس المصدر المصحفي)، والدرس بيوريك السورة */
/* الكوثر والعصر اتنقلوا لـKG1 — التمهيدي سماع وترديد لسور قصار، مش أرقام وترتيب مصحف */
const PRE_SURAH_NAMES = ['الفاتحة', 'الإخلاص', 'الفلق', 'الناس'];
const PRE_LESSONS_SURAHS = PRE_SURAH_NAMES.map(function (nm, i) {
  var data = (window.SURAHS || {})[nm];
  var lines = data ? data.ayahs : ['(النص مش محمّل)'];
  return {
    id: 'pre-sur-' + i, kind: 'سورة', title: 'سورة ' + nm, emoji: '📖',
    color: ['teal', 'green', 'teal', 'green', 'teal', 'green'][i % 2],
    blocks: [{ t: 'p', x: 'سورة ' + nm + ' — ' + (data ? data.ayahs.length : 0) + ' آيات' }]
      .concat(lines.map(function (a) { return { t: 'verse', ref: 'سورة ' + nm, x: a }; }))
      .concat([{ t: 'tip', x: 'اسمعها من حد كبير وكرّر وراه آية آية.' }])
  };
});

window.PRE_LESSONS_LETTERS = PRE_LESSONS_LETTERS;
window.PRE_LESSONS_NUMS = PRE_LESSONS_NUMS;
window.PRE_LESSONS_COLORS = PRE_LESSONS_COLORS;
window.PRE_LESSONS_SKILLS = PRE_LESSONS_SKILLS;
window.PRE_LESSONS_SURAHS = PRE_LESSONS_SURAHS;
