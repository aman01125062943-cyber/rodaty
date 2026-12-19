#!/usr/bin/env node
/* يبني assets/sounds/index.json من الملفات الموجودة فعلًا.
   الفهرس = قايمة مفاتيح مرتّبة، والمفتاح = اسم الملف من غير .mp3.
   التشغيل: node tools/build-sounds-index.js [--dir .] [--check]
   --check: ما بيكتبش، بيقارن بس ويطلع بكود 1 لو فيه فرق. */
const fs = require('fs');
const path = require('path');

function arg(name, def) {
  const i = process.argv.indexOf('--' + name);
  return i >= 0 ? process.argv[i + 1] : def;
}

const root = path.resolve(arg('dir', path.join(__dirname, '..')));
const dir = path.join(root, 'assets', 'sounds');
const outFile = path.join(dir, 'index.json');
const check = process.argv.indexOf('--check') >= 0;

const files = fs.readdirSync(dir)
  .filter(f => f.toLowerCase().endsWith('.mp3'))
  .map(f => f.slice(0, -4))
  .sort();

const uniq = Array.from(new Set(files));
const prev = (() => {
  try { return JSON.parse(fs.readFileSync(outFile, 'utf8')); } catch (e) { return null; }
})();

if (check) {
  const same = prev && prev.length === uniq.length && prev.every((k, i) => k === uniq[i]);
  console.log(JSON.stringify({ files: files.length, keys: uniq.length, duplicates: files.length - uniq.length, matches: !!same }));
  process.exit(same ? 0 : 1);
}

fs.writeFileSync(outFile, JSON.stringify(uniq, null, 0) + '\n');
console.log(JSON.stringify({ files: files.length, keys: uniq.length, duplicates: files.length - uniq.length, written: outFile }));
