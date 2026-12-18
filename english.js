/* عالم حمزة — إنجليزي: منهج حضانة عام (A–Z + الأصوات + الأرقام ١–٢٠ + كلمات شائعة)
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
  { ch: 'I', snd: '/ɪ/', w: [['insect', '🐝'], ['ice cream', '🍦']] },
  { ch: 'J', snd: '/dʒ/', w: [['jam', "<svg viewBox='0 0 64 64' width='40' height='40' aria-hidden='true' style='vertical-align:middle'><rect x='16' y='20' width='32' height='34' rx='5' fill='#F2B705' stroke='#C98F00' stroke-width='2'/><rect x='20' y='26' width='24' height='16' rx='3' fill='#D8362A'/><text x='32' y='39' font-size='9' font-weight='700' text-anchor='middle' fill='#fff' font-family='sans-serif'>jam</text><rect x='13' y='12' width='38' height='10' rx='4' fill='#C0392B'/><rect x='13' y='12' width='38' height='4' rx='2' fill='#E74C3C'/></svg>"], ['juice', '🧃']] },
  { ch: 'K', snd: '/k/', w: [['kite', '🪁'], ['key', '🔑']] },
  { ch: 'L', snd: '/l/', w: [['lion', '🦁'], ['lemon', '🍋']] },
  { ch: 'M', snd: '/m/', w: [['moon', '🌙'], ['mouse', '🐭']] },
  { ch: 'N', snd: '/n/', w: [['nose', '👃'], ['nest', '🪺']] },
  { ch: 'O', snd: '/ɒ/', w: [['orange', '🍊'], ['owl', '🦉']] },
  { ch: 'P', snd: '/p/', w: [['pencil', '✏️'], ['pizza', '🍕']] },
  { ch: 'Q', snd: '/kw/', w: [['queen', '👑'], ['quilt', "<svg viewBox='0 0 64 64' width='40' height='40' aria-hidden='true' style='vertical-align:middle'><path d='M10 16h44v34a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z' fill='#F26B6B' stroke='#C64B4B' stroke-width='2'/><path d='M10 16l10-6 44 0-10 6z' fill='#FFD3D3' stroke='#C64B4B' stroke-width='2'/><g stroke='#FFE9E9' stroke-width='1.8' stroke-dasharray='4 3'><path d='M10 30h44'/><path d='M10 42h44'/><path d='M24 16v38'/><path d='M40 16v38'/></g><g stroke='#C64B4B' stroke-width='2'><path d='M14 54v4'/><path d='M22 54v4'/><path d='M30 54v4'/><path d='M38 54v4'/><path d='M46 54v4'/><path d='M52 54v4'/></g></svg>"]] },
  { ch: 'R', snd: '/r/', w: [['rabbit', '🐰'], ['robot', '🤖']] },
  { ch: 'S', snd: '/s/', w: [['sun', '☀️'], ['star', '⭐']] },
  { ch: 'T', snd: '/t/', w: [['train', '🚂'], ['tree', '🌳']] },
  { ch: 'U', snd: '/ʌ/', w: [['umbrella', '☂️'], ['uniform', "<svg viewBox='0 0 64 64' width='40' height='40' aria-hidden='true' style='vertical-align:middle'><path d='M20 12l12 6 12-6 12 10-6 8-4-3v27H18V27l-4 3-6-8z' fill='#5B8DEF' stroke='#3D6BC4' stroke-width='2'/><g stroke='#DDE8FF' stroke-width='1.4'><path d='M18 30h28'/><path d='M18 40h28'/><path d='M18 50h28'/><path d='M28 20v30'/><path d='M38 20v30'/></g></svg>"]] },
  { ch: 'V', snd: '/v/', w: [['van', '🚐'], ['violin', '🎻']] },
  { ch: 'W', snd: '/w/', w: [['watch', '⌚'], ['water', '💧']] },
  { ch: 'X', snd: '/ks/', w: [['xylophone', '🎼'], ['box', '📦']] },
  { ch: 'Y', snd: '/j/', w: [['yo-yo', '🪀'], ['yogurt', '🥣']] },
  { ch: 'Z', snd: '/z/', w: [['zebra', '🦓'], ['zipper', "<svg viewBox='0 0 64 64' width='40' height='40' aria-hidden='true' style='vertical-align:middle'><rect x='16' y='8' width='10' height='34' rx='3' fill='#4A6FA5'/><rect x='38' y='8' width='10' height='34' rx='3' fill='#4A6FA5'/><g fill='#C8CCD8'><rect x='25' y='10' width='6' height='5' rx='1'/><rect x='33' y='10' width='6' height='5' rx='1'/><rect x='25' y='18' width='6' height='5' rx='1'/><rect x='33' y='18' width='6' height='5' rx='1'/><rect x='25' y='26' width='6' height='5' rx='1'/><rect x='33' y='26' width='6' height='5' rx='1'/><rect x='25' y='34' width='6' height='5' rx='1'/><rect x='33' y='34' width='6' height='5' rx='1'/></g><rect x='24' y='40' width='16' height='8' rx='3' fill='#3C4354'/><path d='M32 48v6' stroke='#3C4354' stroke-width='4'/><circle cx='32' cy='56' r='4.5' fill='#3C4354'/></svg>"]] }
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
    { t: 'words', title: 'كلمات بحرف ' + L.ch, items: [words[0][1] + ' ' + words[0][0], words[1][1] + ' ' + words[1][0]], say: words[0][0] + '. ' + words[1][0] },
    { t: 'tip', x: 'قول الصوت ' + L.snd + ' وقول الكلمتين بصوت عالي.' }
  ];
  return {
    id: 'en-' + (level === 'kg1' ? 'l1' : 'l2') + '-' + L.ch.toLowerCase(),
    kind: 'حرف إنجليزي',
    title: 'Letter ' + L.ch + ' · ' + L.ch.toLowerCase(),
    emoji: words[0][1],
    color: ['coral', 'teal', 'purple', 'sun', 'blue', 'green'][L.ch.charCodeAt(0) % 6],
    image: EN_IMG[L.ch] || '',
    blocks: blocks
  };
}


const EN_IMG = {
  'A': 'تفاحة حمرا بوش ودود وورقة خضرا',
  'B': 'كرة قدم بيضا وتركواز بوش ودود',
  'C': 'قطة رمادية بوش ودود قاعد',
  'D': 'كلب بني بوش ودود وذيل مرفوع',
  'E': 'بيضة بيضا بوش ودود في عش',
  'F': 'سمكة برتقالي بوش ودود في ميّة فيروزي',
  'G': 'عنزة بيضا بوش ودود في مرج',
  'H': 'قبعة قش بوش ودود بشريطة حمرا',
  'I': 'نحلة صغيرة بوش ودود على زهرة',
  'J': 'برطمان مربى فراولة بوش ودود بغطا قماش',
  'K': 'طيّارة ورقية بوش ودود في سما فاتحة',
  'L': 'شبل أسد بوش ودود',
  'M': 'قمر بوش ودود في سما كحلي',
  'N': 'أنف كرتوني بوش ودود على وش بسيط',
  'O': 'برتقالة بوش ودود وورقة خضرا',
  'P': 'قلم رصاص بوش ودود واقف',
  'Q': 'تاج ملكة ذهبي بوش ودود',
  'R': 'أرنب أبيض بوش ودود بأذن طويلة',
  'S': 'شمس بوش ودود وأشعة قصيرة',
  'T': 'قطر لعبة أحمر بوش ودود',
  'U': 'شمسية تركواز بوش ودود مفتوحة',
  'V': 'عربية فان صفرا بوش ودود',
  'W': 'ساعة يد بوش ودود بسوار بني',
  'X': 'زيلوفون بألوان قوس قزح بوش ودود',
  'Y': 'يويو أحمر بوش ودود على خيط',
  'Z': 'حمار وحشي بوش ودود بخطوط واضحة',
};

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
    image: 'عدد ' + n + ' عنصر كرتوني بوش ودود من نفس النوع على خلفية كريمي.',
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
