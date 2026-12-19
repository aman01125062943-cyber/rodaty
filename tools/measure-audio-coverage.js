#!/usr/bin/env node
/* قياس «الأسئلة اللي الطفل يقدر يجاوبها من غير ما يقرأ».
   الاستخدام:
     node measure-audio-coverage.js --dir /path/to/repo
     node measure-audio-coverage.js --base https://aminkhaled054-byte.github.io/rodaty
   بيقرا: test-banks.js · word-pics.js · assets/sounds/index.json
   مفيش أي مكتبات خارجية. */

const fs = require('fs');
const path = require('path');
const https = require('https');

function arg(name, def) {
  const i = process.argv.indexOf('--' + name);
  return i >= 0 ? process.argv[i + 1] : def;
}

function get(url) {
  return new Promise(function (res, rej) {
    https.get(url, function (r) {
      if (r.statusCode !== 200) { rej(new Error(url + ' -> ' + r.statusCode)); return; }
      let d = '';
      r.on('data', function (c) { d += c; });
      r.on('end', function () { res(d); });
    }).on('error', rej);
  });
}

async function load() {
  const dir = arg('dir');
  const base = arg('base');
  let banksSrc, picsSrc, indexSrc;
  if (dir) {
    banksSrc = fs.readFileSync(path.join(dir, 'test-banks.js'), 'utf8');
    picsSrc = fs.readFileSync(path.join(dir, 'word-pics.js'), 'utf8');
    indexSrc = fs.readFileSync(path.join(dir, 'assets/sounds/index.json'), 'utf8');
  } else if (base) {
    const b = base.replace(/\/$/, '');
    banksSrc = await get(b + '/test-banks.js');
    picsSrc = await get(b + '/word-pics.js');
    indexSrc = await get(b + '/assets/sounds/index.json');
  } else {
    throw new Error('pass --dir or --base');
  }
  global.window = {};
  new Function(banksSrc)();
  new Function(picsSrc)();
  return { banks: global.window.TEST_BANKS, pics: global.window.WORD_PIC, index: JSON.parse(indexSrc) };
}

const AR2EN = { '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' };
const NUM_WORD = { 'واحد': 1, 'اثنان': 2, 'ثلاثة': 3, 'اربع': 4, 'اربعة': 4, 'خمسة': 5, 'ستة': 6, 'سبعة': 7, 'ثمانية': 8, 'تسعة': 9, 'عشرة': 10, 'تلاتة': 3 };
const LETTER_NAMES = 'أَلِف بَاء تَاء ثَاء جِيم حَاء خَاء دَال ذَال رَاء زَاي سِين شِين صَاد ضَاد طَاء ظَاء عَيْن غَيْن فَاء قَاف كَاف لَام مِيم نُون هَاء وَاو يَاء'.split(' ');
const strip = s => String(s).replace(/[\u064B-\u065F\u0670\u0640]/g, '').trim();
const noHamza = s => strip(s).replace(/[أإآٱ]/g, 'ا');

function numOf(x) {
  const b = noHamza(x);
  if (NUM_WORD[b] != null) return NUM_WORD[b];
  const t = b.replace(/[\u0660-\u0669]/g, c => AR2EN[c]);
  return /^\d+$/.test(t) ? parseInt(t, 10) : null;
}

async function main() {
  const { banks, pics, index } = await load();
  const picKeys = new Set(Object.keys(pics || {}));
  const picNorm = new Set([...picKeys].map(k => strip(k).replace(/^ال/, '').trim()));
  const clipSet = new Set((index || []).map(k => strip(String(k).replace(/^word-/, ''))));

  const hasPic = o => picKeys.has(o) || picNorm.has(strip(o).replace(/^ال/, '').trim());
  const letterNames = new Set(LETTER_NAMES.map(noHamza));
  const indexKeys = new Set((index || []).map(String));
  const LETTER_SLUG = { 'ا': 'alef', 'أ': 'alef', 'ب': 'ba', 'ت': 'ta', 'ث': 'tha', 'ج': 'jeem', 'ح': 'hha', 'خ': 'kha', 'د': 'dal', 'ذ': 'thal', 'ر': 'ra', 'ز': 'zay', 'س': 'seen', 'ش': 'sheen', 'ص': 'sad', 'ض': 'dad', 'ط': 'taa', 'ظ': 'zaa', 'ع': 'ain', 'غ': 'ghain', 'ف': 'fa', 'ق': 'qaf', 'ك': 'kaf', 'ل': 'lam', 'م': 'meem', 'ن': 'noon', 'ه': 'ha', 'و': 'waw', 'ي': 'ya' };
  const NAME_TO_LETTER = {};
  'أَلِف:ا بَاء:ب تَاء:ت ثَاء:ث جِيم:ج حَاء:ح خَاء:خ دَال:د ذَال:ذ رَاء:ر زَاي:ز سِين:س شِين:ش صَاد:ص ضَاد:ض طَاء:ط ظَاء:ظ عَيْن:ع غَيْن:غ فَاء:ف قَاف:ق كَاف:ك لَام:ل مِيم:م نُون:ن هَاء:ه وَاو:و يَاء:ي'.split(' ').forEach(function (p) { var a = p.split(':'); NAME_TO_LETTER[noHamza(a[0])] = a[1]; });
  function letterClip(l) {
    var ch = /^[\u0621-\u064A]$/.test(l) ? l : NAME_TO_LETTER[noHamza(l)];
    var slug = ch && LETTER_SLUG[ch];
    return !!(slug && indexKeys.has('letter-' + slug));
  }
  function numClip(n) {
    var k = n === 0 ? 'num-0' : (n >= 1 && n <= 10 ? 'pre-num-' + n : (n >= 11 && n <= 20 ? 'num-' + n : null));
    return !!(k && indexKeys.has(k));
  }

  const STRICT = process.argv.indexOf('--strict') >= 0;
  /* تعريف «مسموع» — واسع: الطفل بيسمع الخيار أو شايفه كشكل (حرف/رقم/رمز)
     --strict: لازم كليب صوتي فعلي (كلمة/حرف/رقم) — الشكل لوحده مايتحسبش */
  function audible(o) {
    const l = String(o);
    if (/^[A-Za-z]$/.test(l)) return !STRICT;                           // حرف إنجليزي: شكله هو المحتوى (ومفيش كليب)
    /* كلمة إنجليزية: مش مسموعة إلا لو ليها كليب أو صورة (الصورة بتتحسب قبل كده) */
    if (/^\u0640?[\u0621-\u064A]\u0640?$/.test(l)) return letterClip(l) || !STRICT;   // حرف عربي: له كليب حرف
    if (letterNames.has(noHamza(l))) return letterClip(l) || !STRICT;   // اسم حرف (له كليب حرف)
    const n = numOf(l);
    if (n != null && n >= 0 && n <= 20) return numClip(n) || !STRICT;   // رقم له كليب رقم
    return clipSet.has(strip(l));                                       // كليب كلمة مسجّل
  }

  function reason(o) {
    const l = String(o);
    if (clipSet.has(strip(l))) return 'word-clip';
    const n = numOf(l);
    if (n != null && n >= 0 && n <= 20 && numClip(n)) return 'number-clip';
    if (letterClip(l) || letterNames.has(noHamza(l))) return 'letter-clip';
    return 'glyph';
  }

  const stats = { total: 0, choice: 0, match: 0, order: 0, withDataPic: 0, textOnlyData: 0, picturedByDict: 0, pictureless: 0, full: 0, partial: 0, silent: 0 };
  const reasonCount = {};
  const byBank = {};
  for (const bk of Object.keys(banks)) {
    for (const les of banks[bk].lessons || []) {
      for (const q of les.questions || []) {
        stats.total++;
        stats[q.type] = (stats[q.type] || 0) + 1;
        if (q.type !== 'choice') continue;
        const opts = (q.options || []).map(String);
        const oi = q.option_images || [];
        if (oi.some(Boolean)) { stats.withDataPic++; continue; }
        stats.textOnlyData++;
        if (opts.every(hasPic)) { stats.picturedByDict++; continue; }
        stats.pictureless++;
        const ok = opts.map(audible);
        const full = ok.every(Boolean), any = ok.some(Boolean);
        if (full) stats.full++; else if (any) stats.partial++; else stats.silent++;
        if (full) {
          /* أضعف سبب بيخلي السؤال مسموع: كليب كلمة < كليب حرف < كليب رقم < شكل */
          const reasons = opts.map(reason);
          const worst = reasons.indexOf('glyph') >= 0 ? 'glyph-only' : reasons.indexOf('letter-clip') >= 0 ? 'letter-clip' : reasons.indexOf('number-clip') >= 0 ? 'number-clip' : 'word-clip';
          reasonCount[worst] = (reasonCount[worst] || 0) + 1;
        }
        byBank[bk] = byBank[bk] || { pictureless: 0, full: 0, partial: 0, silent: 0 };
        byBank[bk].pictureless++;
        byBank[bk][full ? 'full' : any ? 'partial' : 'silent']++;
      }
    }
  }

  console.log('source: ' + (arg('dir') || arg('base')));
  const wordKeys = (index || []).filter(k => /^word-/.test(String(k)));
  console.log('clips in index.json: ' + (index || []).length + '  |  word clips: ' + wordKeys.length);
  console.log('---');
  console.log('total questions            : ' + stats.total);
  console.log('  choice / match / order   : ' + stats.choice + ' / ' + stats.match + ' / ' + stats.order);
  console.log('choice with option_images  : ' + stats.withDataPic);
  console.log('choice text-only in data   : ' + stats.textOnlyData);
  console.log('  of them pictured by WORD_PIC: ' + stats.picturedByDict);
  console.log('PICTURE-LESS (the base)    : ' + stats.pictureless);
  console.log('  fully audible            : ' + stats.full);
  console.log('  partially audible        : ' + stats.partial);
  console.log('  nothing audible          : ' + stats.silent);
  console.log('--- why the fully-audible ones are audible');
  Object.keys(reasonCount).sort().forEach(k => console.log('  ' + k.padEnd(12) + ' ' + reasonCount[k]));
  console.log('--- by bank (picture-less only)');
  Object.keys(byBank).sort().forEach(k => {
    const b = byBank[k];
    console.log('  ' + k.padEnd(12) + ' base=' + String(b.pictureless).padStart(3) + ' full=' + String(b.full).padStart(3) + ' partial=' + String(b.partial).padStart(3) + ' silent=' + String(b.silent).padStart(3));
  });
}

main().catch(e => { console.error('ERROR: ' + e.message); process.exit(1); });
