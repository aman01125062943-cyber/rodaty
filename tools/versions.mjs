/* بيحط ?v=<هاش المحتوى> لكل ملف JS/CSS في index.html، ولكل خط في ملفات CSS.
   الرقم بيتولد من البناء، مش بإيد حد. */
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const idxPath = path.join(root, 'index.html');

function hash(file) {
  const p = path.join(root, file);
  if (!fs.existsSync(p)) return null;
  return crypto.createHash('sha1').update(fs.readFileSync(p)).digest('hex').slice(0, 8);
}

/* ١) الأصول في index.html */
let html = fs.readFileSync(idxPath, 'utf8');
let changed = 0;
html = html.replace(/(src|href)="([^"?]+\.(?:js|css|woff2))(\?v=[^"]*)?"/g, (m, attr, file, _old) => {
  if (/^https?:/.test(file)) return m;
  const h = hash(file);
  if (!h) return m;
  changed++;
  return `${attr}="${file}?v=${h}"`;
});
fs.writeFileSync(idxPath, html);
console.log('versioned', changed, 'assets in index.html');

/* ٢) الخطوط داخل ملفات CSS */
let cssCount = 0;
for (const f of fs.readdirSync(root)) {
  if (!f.endsWith('.css')) continue;
  const p = path.join(root, f);
  const src = fs.readFileSync(p, 'utf8');
  const out = src.replace(/url\((['"]?)(assets\/fonts\/[^'")?]+\.woff2)\1\)/g, (m, q, file) => {
    const h = hash(file);
    if (!h) return m;
    cssCount++;
    return `url(${q}${file}?v=${h}${q})`;
  });
  if (out !== src) fs.writeFileSync(p, out);
}
console.log('versioned', cssCount, 'font urls in css');
