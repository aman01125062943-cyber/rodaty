#!/usr/bin/env node
/* يستورد كليبات كلمات بصيغة wav (r001.wav …) ويسمّيها word-<الكلمة>.mp3
   بنفس إعدادات الموجودين: mp3 · 44.1kHz · مونو · libmp3lame q4.

   لازم ملف خرائط: r### → الكلمة. CSV/TSV بعمودين (r001,شكرا) أو JSON {"r001":"شكرا"}.

   الاستخدام:
     node tools/import-word-clips.js --src /tmp/batch4 --map mapping.csv
     node tools/import-word-clips.js --src /tmp/batch4 --map mapping.csv --dry
     node tools/import-word-clips.js --src /tmp/batch4 --map mapping.csv --out /tmp/out
   بعد الاستيراد: node tools/build-sounds-index.js
*/
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

function arg(name, def) {
  const i = process.argv.indexOf('--' + name);
  return i >= 0 ? process.argv[i + 1] : def;
}

const root = path.resolve(arg('dir', path.join(__dirname, '..')));
const src = arg('src');
const mapFile = arg('map');
const outDir = arg('out', path.join(root, 'assets', 'sounds'));
const dry = process.argv.indexOf('--dry') >= 0;

if (!src || !mapFile) { console.error('محتاج --src و--map'); process.exit(2); }

function readMap(file) {
  const raw = fs.readFileSync(file, 'utf8').trim();
  const map = {};
  if (raw.startsWith('{')) {
    Object.assign(map, JSON.parse(raw));
  } else {
    raw.split(/\r?\n/).forEach(line => {
      const t = line.split(/\t|,|;/).map(s => s.trim());
      if (!t[0] || t.length < 2) return;
      if (/^(r#|id|file)$/i.test(t[0])) return;      /* سطر العناوين */
      const key = t[0].replace(/\.wav$/i, '');
      map[key] = t.slice(1).join(' ').trim();
    });
  }
  return map;
}

/* نفس قاعدة Voice.wordKey(): نشيل التشكيل والعلامات اللي مش بتنطق */
function stripTashkeel(w) {
  return String(w || '').replace(/[\u064B-\u0652\u0670]/g, '').trim();
}

const map = readMap(mapFile);
const entries = Object.keys(map);
const report = { mapped: entries.length, converted: 0, skipped: 0, missingSrc: [], emptyWord: [], duplicateWord: [], bytes: 0 };
const seen = {};

for (const key of entries) {
  const word = stripTashkeel(map[key]);
  if (!word) { report.emptyWord.push(key); continue; }
  if (seen[word]) { report.duplicateWord.push(key + '→' + word); continue; }
  seen[word] = key;
  const candidates = [key + '.wav', key + '.WAV'].map(f => path.join(src, f));
  const input = candidates.find(f => fs.existsSync(f));
  if (!input) { report.missingSrc.push(key); continue; }
  const out = path.join(outDir, 'word-' + word + '.mp3');
  if (fs.existsSync(out)) { report.skipped++; continue; }
  if (dry) { report.converted++; continue; }
  fs.mkdirSync(outDir, { recursive: true });
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', input,
    '-ac', '1', '-ar', '44100', '-codec:a', 'libmp3lame', '-q:a', '4', out]);
  report.converted++;
  try { report.bytes += fs.statSync(out).size; } catch (e) {}
}

console.log(JSON.stringify(report, null, 2));
