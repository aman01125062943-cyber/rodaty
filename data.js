/* عالم حمزة — محتوى المنهج
   المصادر (كتب وزارة التربية والتعليم المصرية 2025/2026):
   - اللغة العربية رياض الأطفال مستوى أول ترم 1
     https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026/KG/KG1/Term1/StudentBook/Arabic_KG1_Tr1.pdf
   - اكتشف KG1 ترم 1
     https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026/KG/KG1/Term1/StudentBook/Discovery_AR_KG1_TR1.pdf
   - English KG1 term 1
     https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026/KG/KG1/Term1/StudentBook/English_KG1_Tr1.pdf
*/

const APP_INFO = {
  name: 'عالم حمزة',
  tagline: 'تعلّم والعب',
  version: '1.0',
  stage: 'KG1'
};

/* ---------- حروف العربية — ترتيب كتاب الوزارة KG1 ترم 1 ---------- */
const AR_LETTERS = [
  { ch: 'أ', name: 'ألف', sound: 'أَلِف', unit: 'u2',
    words: [ { w: 'أَسَد', e: '🦁' }, { w: 'أَرْنَب', e: '🐰' }, { w: 'أَنَانَاس', e: '🍍' } ] },
  { ch: 'ب', name: 'باء', sound: 'بَاء', unit: 'u2',
    words: [ { w: 'بَطَّة', e: '🦆' }, { w: 'بَيْت', e: '🏠' }, { w: 'بُرْتُقَال', e: '🍊' } ] },
  { ch: 'م', name: 'ميم', sound: 'مِيم', unit: 'u2',
    words: [ { w: 'مَوْز', e: '🍌' }, { w: 'مَامَا', e: '👩' }, { w: 'مِفْتَاح', e: '🔑' } ] },
  { ch: 'ح', name: 'حاء', sound: 'حَاء', unit: 'u2',
    words: [ { w: 'حِصَان', e: '🐴' }, { w: 'حُوت', e: '🐳' }, { w: 'حَقِيبَة', e: '🎒' } ] },
  { ch: 'ج', name: 'جيم', sound: 'جِيم', unit: 'u2',
    words: [ { w: 'جَمَل', e: '🐪' }, { w: 'جَزَر', e: '🥕' }, { w: 'جَبَل', e: '⛰️' } ] },
  { ch: 'د', name: 'دال', sound: 'دَال', unit: 'u2',
    words: [ { w: 'دَجَاجَة', e: '🐔' }, { w: 'دُبّ', e: '🐻' }, { w: 'دَرَّاجَة', e: '🚲' } ] },
  { ch: 'خ', name: 'خاء', sound: 'خَاء', unit: 'u3',
    words: [ { w: 'خَرُوف', e: '🐑' }, { w: 'خِيَار', e: '🥒' }, { w: 'خُبْز', e: '🍞' } ] },
  { ch: 'ت', name: 'تاء', sound: 'تَاء', unit: 'u3',
    words: [ { w: 'تِمْسَاح', e: '🐊' }, { w: 'تُفَّاح', e: '🍎' }, { w: 'تُوت', e: '🫐' } ] },
  { ch: 'ل', name: 'لام', sound: 'لَام', unit: 'u3',
    words: [ { w: 'لَيْمُون', e: '🍋' }, { w: 'لُعْبَة', e: '🧸' }, { w: 'لِسَان', e: '👅' } ] },
  { ch: 'س', name: 'سين', sound: 'سِين', unit: 'u3',
    words: [ { w: 'سَمَكَة', e: '🐟' }, { w: 'سَاعَة', e: '⌚' }, { w: 'سَيَّارَة', e: '🚗' } ] },
  { ch: 'ن', name: 'نون', sound: 'نُون', unit: 'u3',
    words: [ { w: 'نَجْم', e: '⭐' }, { w: 'نَحْلَة', e: '🐝' }, { w: 'نَمِر', e: '🐯' } ] },
  /* باقي حروف الهجاء — محتوى أساسي، كلها ليها كليب صوت مسجّل letter-* */
  { ch: 'ث', name: 'ثاء', sound: 'ثَاء', unit: 'u4',
    words: [ { w: 'ثَعْلَب', e: '🦊' }, { w: 'ثَوْم', e: '🧄' }, { w: 'ثَلَاثَة', e: '٣' } ] },
  { ch: 'ذ', name: 'ذال', sound: 'ذَال', unit: 'u4',
    words: [ { w: 'ذِئْب', e: '🐺' }, { w: 'ذَهَب', e: '🥇' }, { w: 'ذُرَة', e: '🌽' } ] },
  { ch: 'ر', name: 'راء', sound: 'رَاء', unit: 'u4',
    words: [ { w: 'رَجُل', e: '🧍' }, { w: 'رِيشَة', e: '🪶' }, { w: 'رَمْل', e: '🏖️' } ] },
  { ch: 'ز', name: 'زاي', sound: 'زَاي', unit: 'u4',
    words: [ { w: 'زَرَافَة', e: '🦒' }, { w: 'زَيْتُون', e: '🫒' }, { w: 'زَهْرَة', e: '🌸' } ] },
  { ch: 'ش', name: 'شين', sound: 'شِين', unit: 'u4',
    words: [ { w: 'شَمْس', e: '☀️' }, { w: 'شَجَرَة', e: '🌳' }, { w: 'شَبَكَة', e: '🕸️' } ] },
  { ch: 'ص', name: 'صاد', sound: 'صَاد', unit: 'u4',
    words: [ { w: 'صَقْر', e: '🦅' }, { w: 'صَارُوخ', e: '🚀' }, { w: 'صَابُون', e: '🧼' } ] },
  { ch: 'ض', name: 'ضاد', sound: 'ضَاد', unit: 'u4',
    words: [ { w: 'ضِفْدَع', e: '🐸' }, { w: 'ضِرْس', e: '🦷' }, { w: 'ضَوْء', e: '💡' } ] },
  { ch: 'ط', name: 'طاء', sound: 'طَاء', unit: 'u4',
    words: [ { w: 'طَائِر', e: '🐦' }, { w: 'طَمَاطِم', e: '🍅' }, { w: 'طَبْل', e: '🥁' } ] },
  { ch: 'ظ', name: 'ظاء', sound: 'ظَاء', unit: 'u4',
    words: [ { w: 'ظَرْف', e: '✉️' }, { w: 'ظِلّ', e: '🌗' }, { w: 'ظُفْر', e: '💅' } ] },
  { ch: 'ع', name: 'عين', sound: 'عَيْن', unit: 'u4',
    words: [ { w: 'عَيْن', e: '👁️' }, { w: 'عَسَل', e: '🍯' }, { w: 'عُصْفُور', e: '🐦' } ] },
  { ch: 'غ', name: 'غين', sound: 'غَيْن', unit: 'u4',
    words: [ { w: 'غَزَال', e: '🦌' }, { w: 'غَيْمَة', e: '☁️' }, { w: 'غُرَاب', e: '🐦‍⬛' } ] },
  { ch: 'ف', name: 'فاء', sound: 'فَاء', unit: 'u4',
    words: [ { w: 'فِيل', e: '🐘' }, { w: 'فَرَاشَة', e: '🦋' }, { w: 'فَرَاوِلَة', e: '🍓' } ] },
  { ch: 'ق', name: 'قاف', sound: 'قَاف', unit: 'u4',
    words: [ { w: 'قَمَر', e: '🌙' }, { w: 'قِطَّة', e: '🐈' }, { w: 'قَلَم', e: '✏️' } ] },
  { ch: 'ك', name: 'كاف', sound: 'كَاف', unit: 'u4',
    words: [ { w: 'كِتَاب', e: '📚' }, { w: 'كَلْب', e: '🐕' }, { w: 'كُرَة', e: '⚽' } ] },
  { ch: 'ه', name: 'هاء', sound: 'هَاء', unit: 'u4',
    words: [ { w: 'هِلَال', e: '🌙' }, { w: 'هَدِيَّة', e: '🎁' }, { w: 'هَاتِف', e: '📱' } ] },
  { ch: 'و', name: 'واو', sound: 'وَاو', unit: 'u4',
    words: [ { w: 'وَرْدَة', e: '🌹' }, { w: 'وَلَد', e: '🧒' }, { w: 'وَزَّة', e: '🦢' } ] },
  { ch: 'ي', name: 'ياء', sound: 'يَاء', unit: 'u4',
    words: [ { w: 'يَد', e: '✋' }, { w: 'يَمَامَة', e: '🕊️' }, { w: 'يَاسَمِين', e: '🌼' } ] }
];

/* حروف الهجاء كاملة — للاستكشاف والتتبع (مش منهج الترم الأول) */
const AR_ALPHABET = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('');

/* ---------- الأرقام 0 - 10 (كراس الرياضيات KG1) ---------- */
const NUMBERS = [
  { n: 0, ar: 'صِفْر', en: 'zero' },
  { n: 1, ar: 'وَاحِد', en: 'one' },
  { n: 2, ar: 'اِتْنَيْن', en: 'two' },
  { n: 3, ar: 'تَلَاتَة', en: 'three' },
  { n: 4, ar: 'أَرْبَعَة', en: 'four' },
  { n: 5, ar: 'خَمْسَة', en: 'five' },
  { n: 6, ar: 'سِتَّة', en: 'six' },
  { n: 7, ar: 'سَبْعَة', en: 'seven' },
  { n: 8, ar: 'تَمَانْيَة', en: 'eight' },
  { n: 9, ar: 'تِسْعَة', en: 'nine' },
  { n: 10, ar: 'عَشَرَة', en: 'ten' }
];

/* ---------- الأشكال الهندسية (اكتشف KG1 + كراس الرياضيات) ---------- */
const SHAPES = [
  { id: 'circle',    ar: 'دَائِرَة',  en: 'circle',    emoji: '⭕' },
  { id: 'square',    ar: 'مُرَبَّع',  en: 'square',    emoji: '🟦' },
  { id: 'triangle',  ar: 'مُثَلَّث',  en: 'triangle',  emoji: '🔺' },
  { id: 'rectangle', ar: 'مُسْتَطِيل', en: 'rectangle', emoji: '▬' },
  { id: 'star',      ar: 'نَجْمَة',   en: 'star',      emoji: '⭐' },
  { id: 'heart',     ar: 'قَلْب',     en: 'heart',     emoji: '❤️' }
];

/* ---------- الألوان ---------- */
const COLORS = [
  { ar: 'أَحْمَر',  en: 'red',    hex: '#E8453C' },
  { ar: 'أَزْرَق',  en: 'blue',   hex: '#3B7DD8' },
  { ar: 'أَصْفَر',  en: 'yellow', hex: '#F5C518' },
  { ar: 'أَخْضَر',  en: 'green',  hex: '#3FA34D' },
  { ar: 'بُرْتُقَالِي', en: 'orange', hex: '#F08A24' },
  { ar: 'بَنَفْسَجِي', en: 'purple', hex: '#8E5BD8' }
];

/* ---------- حروف إنجليزي — ترتيب كتاب الوزارة KG1 ترم 1 ---------- */
const EN_LETTERS = [
  { ch: 'T', lower: 't', word: 'train',   e: '🚂', unit: 'e1' },
  { ch: 'I', lower: 'i', word: 'insect',  e: '🐞', unit: 'e1' },
  { ch: 'S', lower: 's', word: 'sun',     e: '☀️', unit: 'e2' },
  { ch: 'A', lower: 'a', word: 'apple',   e: '🍎', unit: 'e2' },
  { ch: 'N', lower: 'n', word: 'nose',    e: '👃', unit: 'e2' },
  { ch: 'P', lower: 'p', word: 'pencil',  e: '✏️', unit: 'e3' },
  { ch: 'H', lower: 'h', word: 'hands',   e: '🤲', unit: 'e3' },
  { ch: 'D', lower: 'd', word: 'dog',     e: '🐶', unit: 'e3' },
  { ch: 'R', lower: 'r', word: 'robot',   e: '🤖', unit: 'e3' },
  { ch: 'E', lower: 'e', word: 'egg',     e: '🥚', unit: 'e4' },
  { ch: 'C', lower: 'c', word: 'cow',     e: '🐄', unit: 'e4' },
  { ch: 'K', lower: 'k', word: 'kite',    e: '🪁', unit: 'e4' },
  { ch: 'M', lower: 'm', word: 'mum',     e: '👩', unit: 'e4' }
];

const EN_WORDS = [
  { w: 'hello',   ar: 'أَهْلًا',      e: '👋' },
  { w: 'boy',     ar: 'وَلَد',        e: '👦' },
  { w: 'girl',    ar: 'بِنْت',        e: '👧' },
  { w: 'teacher', ar: 'مُعَلِّمَة',   e: '🧑‍🏫' },
  { w: 'school',  ar: 'مَدْرَسَة',    e: '🏫' },
  { w: 'chair',   ar: 'كُرْسِي',      e: '🪑' },
  { w: 'table',   ar: 'تَرَابِيزَة',  e: '🪑' },
  { w: 'bag',     ar: 'حَقِيبَة',     e: '🎒' },
  { w: 'face',    ar: 'وَجْه',        e: '🙂' },
  { w: 'hands',   ar: 'إِيدِين',      e: '🤲' },
  { w: 'legs',    ar: 'رِجْلِين',     e: '🦵' },
  { w: 'dog',     ar: 'كَلْب',        e: '🐶' },
  { w: 'egg',     ar: 'بَيْضَة',      e: '🥚' },
  { w: 'cow',     ar: 'بَقَرَة',      e: '🐄' },
  { w: 'juice',   ar: 'عَصِير',       e: '🧃' },
  { w: 'sun',     ar: 'شَمْس',        e: '☀️' },
  { w: 'star',    ar: 'نَجْمَة',      e: '⭐' },
  { w: 'train',   ar: 'قِطَار',       e: '🚂' }
];

/* ---------- وحدات KG1 عربي — من كتاب الوزارة (الفهرس) ---------- */
const UNITS_AR = [
  {
    id: 'u1', title: 'التهيئة', sub: 'أستعد وأتعلم', emoji: '🌱',
    chapters: [
      { title: 'آداب قاعة النشاط', emoji: '🤝',
        words: [ { w: 'أُصْغِي', e: '👂' }, { w: 'أُسَاعِد', e: '🤝' }, { w: 'أُنَظِّم', e: '🧺' }, { w: 'أَلْعَب', e: '⚽' } ] },
      { title: 'الوعي البصري', emoji: '👀',
        words: [ { w: 'أَنْظُر', e: '👀' }, { w: 'أُقَارِن', e: '🔍' }, { w: 'أُمَيِّز', e: '🎯' } ] },
      { title: 'الوعي الصوتي', emoji: '🔔',
        words: [ { w: 'أَسْمَع', e: '👂' }, { w: 'صَوْت عَالِي', e: '📢' }, { w: 'صَوْت هَادِي', e: '🤫' } ] },
      { title: 'مهارات الإدراك', emoji: '🧩',
        words: [ { w: 'كَبِير', e: '🐘' }, { w: 'صَغِير', e: '🐜' }, { w: 'طَوِيل', e: '🦒' }, { w: 'قَصِير', e: '🐢' } ] },
      { title: 'الاستعداد للكتابة', emoji: '✏️',
        words: [ { w: 'خَطّ', e: '➖' }, { w: 'دَائِرَة', e: '⭕' }, { w: 'نُقْطَة', e: '⚫' } ] },
      { title: 'مهارة التحدث', emoji: '💬',
        words: [ { w: 'أَتَكَلَّم', e: '💬' }, { w: 'أَحْكِي', e: '📖' }, { w: 'أَسْأَل', e: '❓' } ] }
    ]
  },
  {
    id: 'u2', title: 'أنا وأسرتي', sub: 'أنا وأمي وأبي وبيتي', emoji: '👨‍👩‍👧',
    lessons: [
      { title: 'هذا أنا', emoji: '🙂', letter: 'ا',
        words: [ { w: 'وَجْه', e: '🙂' }, { w: 'عَيْن', e: '👁️' }, { w: 'أَنْف', e: '👃' }, { w: 'يَد', e: '✋' }, { w: 'رِجْل', e: '🦵' } ] },
      { title: 'أمي وأبي', emoji: '👩‍❤️‍👨', letter: 'ب',
        words: [ { w: 'أُمِّي', e: '👩' }, { w: 'أَبِي', e: '👨' }, { w: 'حُبّ', e: '❤️' } ] },
      { title: 'إخوتي وألعابي', emoji: '🧸', letter: 'م',
        words: [ { w: 'أَخ', e: '👦' }, { w: 'أُخْت', e: '👧' }, { w: 'لُعْبَة', e: '🧸' }, { w: 'كُرَة', e: '⚽' } ] },
      { title: 'بيتي الجميل', emoji: '🏠', letter: 'ح',
        words: [ { w: 'بَيْت', e: '🏠' }, { w: 'بَاب', e: '🚪' }, { w: 'سَرِير', e: '🛏️' }, { w: 'كُرْسِي', e: '🪑' } ] },
      { title: 'جدي وجدتي', emoji: '👴', letter: 'ج',
        words: [ { w: 'جَدّ', e: '👴' }, { w: 'جَدَّة', e: '👵' }, { w: 'عَصَا', e: '🦯' } ] }
    ]
  },
  {
    id: 'u3', title: 'الطبيعة من حولي', sub: 'زهور وشمس وبحر', emoji: '🌳',
    lessons: [
      { title: 'الزهور والألوان', emoji: '🌸', letter: 'خ',
        words: [ { w: 'زَهْرَة', e: '🌸' }, { w: 'أَحْمَر', e: '🔴' }, { w: 'أَصْفَر', e: '🟡' }, { w: 'أَزْرَق', e: '🔵' } ] },
      { title: 'أشجار خضراء', emoji: '🌳', letter: 'ت',
        words: [ { w: 'شَجَرَة', e: '🌳' }, { w: 'وَرَقَة', e: '🍃' }, { w: 'تُفَّاح', e: '🍎' } ] },
      { title: 'الشمس والقمر', emoji: '☀️', letter: 'ل',
        words: [ { w: 'شَمْس', e: '☀️' }, { w: 'قَمَر', e: '🌙' }, { w: 'نَجْم', e: '⭐' } ] },
      { title: 'البحر', emoji: '🌊', letter: 'س',
        words: [ { w: 'بَحْر', e: '🌊' }, { w: 'سَمَكَة', e: '🐟' }, { w: 'مَرْكَب', e: '⛵' } ] },
      { title: 'أنا أزرع', emoji: '🌱', letter: 'ن',
        words: [ { w: 'نَبْتَة', e: '🌱' }, { w: 'مَاء', e: '💧' }, { w: 'تُرَاب', e: '🟤' } ] }
    ]
  }
];

/* ---------- وحدات KG1 إنجليزي ---------- */
const UNITS_EN = [
  { id: 'e1', title: 'Meet and Greet!', ar: 'أهلاً وتعرف', emoji: '👋',
    words: [ { w: 'hello', e: '👋' }, { w: 'boy', e: '👦' }, { w: 'girl', e: '👧' }, { w: 'teacher', e: '🧑‍🏫' } ] },
  { id: 'e2', title: 'I Can Find it at School!', ar: 'في المدرسة', emoji: '🏫',
    words: [ { w: 'school', e: '🏫' }, { w: 'chair', e: '🪑' }, { w: 'bag', e: '🎒' }, { w: 'sun', e: '☀️' } ] },
  { id: 'e3', title: 'My Body, My Care!', ar: 'جسمي وعنايتي', emoji: '🙂',
    words: [ { w: 'face', e: '🙂' }, { w: 'hands', e: '🤲' }, { w: 'legs', e: '🦵' }, { w: 'dog', e: '🐶' } ] },
  { id: 'e4', title: 'Unit 4', ar: 'أسرتي وأكلي', emoji: '🥪',
    words: [ { w: 'egg', e: '🥚' }, { w: 'cow', e: '🐄' }, { w: 'juice', e: '🧃' }, { w: 'mum', e: '👩' } ] }
];

/* ---------- KG2 — جاهز لاستقبال صور المنهج من أمين ---------- */
const KG2 = {
  status: 'pending',   // pending | ready
  note: 'محتوى KG2 هيتملأ من صور المنهج',
  units: [],
  letters: [],
  numbers: [],
  english: []
};

/* كل الكلمات مع صورتها — تستخدمها الألعاب */
const ALL_AR_WORDS = [];
AR_LETTERS.forEach(function (L) {
  L.words.forEach(function (w) {
    ALL_AR_WORDS.push({ w: w.w, e: w.e, letter: L.ch });
  });
});

const GAME_LIST = [
  /* ---- ألعاب «أرقامي ٢» — المنهج الرقمي ---- */
  { key: 'arq-order',   group: 'num', name: 'رتّب من الصغير للكبير', desc: 'رتّب الأرقام تصاعدي وتنازلي', emoji: '🔢', color: 'sun' },
  { key: 'arq-before',  group: 'num', name: 'اللي قبله واللي بعده', desc: 'السابق والتالي على خط الأعداد', emoji: '↔️', color: 'teal' },
  { key: 'arq-missing', group: 'num', name: 'كمّل الأعداد الناقصة', desc: 'املا الفراغات في شريط الأعداد', emoji: '🧩', color: 'coral' },
  { key: 'arq-compare', group: 'num', name: 'مين أكبر؟ > < =', desc: 'اختار الإشارة الصح', emoji: '⚖️', color: 'purple' },
  { key: 'arq-addend',  group: 'num', name: 'كام ناقص؟', desc: 'جمع ناقص ووردة البتلات', emoji: '🌸', color: 'coral' },
  { key: 'arq-tens',    group: 'num', name: 'عشرات وآحاد', desc: 'فكّك الأعداد لعشرات وآحاد', emoji: '🔟', color: 'teal' },
  { key: 'arq-bigger',  group: 'num', name: 'الأكبر من', desc: 'دوّر على الأرقام الأكبر أو الأصغر', emoji: '🔍', color: 'sun' },
  { key: 'platform', group: 'num', name: 'اجري واقفز', desc: 'اجمع النجوم والحروف وانت بتجري', emoji: '🏃', color: 'green' },
  /* ---- ألعاب الحروف ---- */
  { key: 'find',   group: 'letters', name: 'اسمع واختار',  desc: 'اسمع الحرف واختار شكله', emoji: '👂', color: 'coral' },
  { key: 'first',  group: 'letters', name: 'أول حرف',      desc: 'إيه أول حرف في الكلمة؟', emoji: '🔤', color: 'teal' },
  { key: 'build',  group: 'letters', name: 'ابني الكلمة',  desc: 'رتّب الحروف وابني الكلمة', emoji: '🧱', color: 'coral' },
  { key: 'read',   group: 'letters', name: 'اقرأ واختار',  desc: 'اقرأ الكلمة واختار صورتها', emoji: '📖', color: 'purple' },
  { key: 'memory', group: 'letters', name: 'الذاكرة',      desc: 'لاقي الأزواج المتشابهة', emoji: '🃏', color: 'teal' },
  { key: 'order',  group: 'letters', name: 'رتّب الحروف',  desc: 'رتّب الأرقام والحروف', emoji: '📶', color: 'sun' },
  { key: 'count',  group: 'letters', name: 'عُدّ واختار',  desc: 'عُدّ الصور واختار الرقم', emoji: '🧮', color: 'purple' },
  { key: 'add',    group: 'letters', name: 'اجمع',         desc: 'كام واحد زائد واحد؟', emoji: '➕', color: 'coral' }
];
