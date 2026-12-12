/* روضتي — إنجليزي: منهج حضانة عام (A–Z + الأصوات + الأرقام ١–٢٠ + كلمات شائعة)
   مبني بتصميمنا وإحنا اللي اخترنا الكلمات والصور — مفيش أي كتاب محمي مستخدم. */

const EN_ALPHABET = [
  { ch: 'A', snd: '/æ/', w: [['apple', '🍎'], ['ant', '🐜']] },
  { ch: 'B', snd: '/b/', w: [['ball', '⚽'], ['bear', '🐻']] },
  { ch: 'C', snd: '/k/', w: [['cat', '🐱'], ['cow', '🐄']] },
  { ch: 'D', snd: '/d/', w: [['dog', '🐶'], ['duck', '🦆']] },
  { ch: 'E', snd: '/e/', w: [['egg', '🥚'], ['elephant', '🐘']] },
  { ch: 'F', snd: '/f/', w: [['fish', '🐟'], ['frog', '🐸']] },
  { ch: 'G', snd: '/g/', w: [['goat', '🐐'], ['grapes', '🍇']] },
  { ch: 'H', snd: '/h/', w: [['hat', '👒'], ['horse', '🐴']] },
  { ch: 'I', snd: '/ɪ/', w: [['insect', '🐞'], ['ice cream', '🍦']] },
  { ch: 'J', snd: '/dʒ/', w: [['jam', '🍯'], ['juice', '🧃']] },
  { ch: 'K', snd: '/k/', w: [['kite', '🪁'], ['key', '🔑']] },
  { ch: 'L', snd: '/l/', w: [['lion', '🦁'], ['lemon', '🍋']] },
  { ch: 'M', snd: '/m/', w: [['moon', '🌙'], ['milk', '🥛']] },
  { ch: 'N', snd: '/n/', w: [['nose', '👃'], ['nest', '🪹']] },
  { ch: 'O', snd: '/ɒ/', w: [['orange', '🍊'], ['owl', '🦉']] },
  { ch: 'P', snd: '/p/', w: [['pencil', '✏️'], ['pizza', '🍕']] },
  { ch: 'Q', snd: '/kw/', w: [['queen', '👑'], ['quilt', '🛏️']] },
  { ch: 'R', snd: '/r/', w: [['rabbit', '🐰'], ['robot', '🤖']] },
  { ch: 'S', snd: '/s/', w: [['sun', '☀️'], ['star', '⭐']] },
  { ch: 'T', snd: '/t/', w: [['train', '🚂'], ['tree', '🌳']] },
  { ch: 'U', snd: '/ʌ/', w: [['umbrella', '☂️'], ['uniform', '👕']] },
  { ch: 'V', snd: '/v/', w: [['van', '🚐'], ['violin', '🎻']] },
  { ch: 'W', snd: '/w/', w: [['watch', '⌚'], ['water', '💧']] },
  { ch: 'X', snd: '/ks/', w: [['box', '📦'], ['six', '6️⃣']] },
  { ch: 'Y', snd: '/j/', w: [['yo-yo', '🪀'], ['yogurt', '🥣']] },
  { ch: 'Z', snd: '/z/', w: [['zebra', '🦓'], ['zipper', '🤐']] }
];

const EN_NUM_WORDS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];

const EN_NUM_EMOJI = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];

const EN_SIGHT_WORDS = [['I', 'أنا'], ['you', 'إنت'], ['we', 'إحنا'], ['my', 'بتاعي'],
  ['big', 'كبير'], ['small', 'صغير'], ['up', 'فوق'], ['down', 'تحت'], ['yes', 'أيوة'], ['no', 'لأ']];

/* درس لكل حرف: الحرف الكبير والصغير + صوته + كلمتين وصورهم */
function enLetterLesson(L, which, level) {
  var words = L.w[which];
  var blocks = [
    { t: 'p', x: 'حرف ' + L.ch + ' (' + L.ch.toLowerCase() + ') — صوته ' + L.snd },
    { t: 'words', title: 'كلمات بحرف ' + L.ch, items: [words[0][1] + ' ' + words[0][0], words[1][1] + ' ' + words[1][0]] },
    { t: 'tip', x: 'قول الصوت ' + L.snd + ' وقول الكلمتين بصوت عالي.' }
  ];
  return {
    id: 'en-' + (level === 'kg1' ? 'l1' : 'l2') + '-' + L.ch.toLowerCase(),
    kind: 'حرف إنجليزي',
    title: 'Letter ' + L.ch + ' · ' + L.ch.toLowerCase(),
    emoji: words[0][1],
    color: ['coral', 'teal', 'purple', 'sun', 'blue', 'green'][L.ch.charCodeAt(0) % 6],
    blocks: blocks
  };
}

const EN_LESSONS_KG1 = EN_ALPHABET.map(function (L) { return enLetterLesson(L, 0, 'kg1'); });
const EN_LESSONS_KG2 = EN_ALPHABET.map(function (L) { return enLetterLesson(L, 1, 'kg2'); });

/* أرقام إنجليزي: ١–١٠ للمستوى الأول، ١١–٢٠ للمستوى التاني */
function enNumberLesson(n, level) {
  var w = EN_NUM_WORDS[n - 1];
  return {
    id: 'en-num-' + n,
    kind: 'رقم إنجليزي',
    title: 'Number ' + n + ' · ' + w,
    emoji: n <= 10 ? EN_NUM_EMOJI[n - 1] : '🔢',
    color: ['sun', 'blue', 'teal', 'coral'][n % 4],
    blocks: [
      { t: 'p', x: 'الرقم ' + n + ' بالإنجليزي: ' + w },
      { t: 'words', title: 'عُدّ معايا', items: [new Array(n + 1).join('• '), w] },
      { t: 'tip', x: 'عُدّ ' + n + ' حاجة حواليك وقول ' + w + '.' }
    ]
  };
}

const EN_NUMS_KG1 = [];
for (var _n = 1; _n <= 10; _n++) EN_NUMS_KG1.push(enNumberLesson(_n, 'kg1'));
const EN_NUMS_KG2 = [];
for (var _m = 11; _m <= 20; _m++) EN_NUMS_KG2.push(enNumberLesson(_m, 'kg2'));

/* كلمات شائعة — دروس قصيرة للمستوى التاني */
const EN_WORDS_KG2 = EN_SIGHT_WORDS.map(function (p, i) {
  return {
    id: 'en-word-kg2-' + i,
    kind: 'كلمة شائعة',
    title: p[0] + ' · ' + p[1],
    emoji: '💬',
    color: ['purple', 'teal', 'sun', 'coral'][i % 4],
    blocks: [
      { t: 'p', x: 'كلمة ' + p[0] + ' معناها «' + p[1] + '»' },
      { t: 'lines', x: [p[0], 'I can read: ' + p[0]] },
      { t: 'tip', x: 'قول الكلمة تلات مرات.' }
    ]
  };
});

window.EN_LESSONS_KG1 = EN_LESSONS_KG1;
window.EN_LESSONS_KG2 = EN_LESSONS_KG2;
window.EN_NUMS_KG1 = EN_NUMS_KG1;
window.EN_NUMS_KG2 = EN_NUMS_KG2;
window.EN_WORDS_KG2 = EN_WORDS_KG2;
