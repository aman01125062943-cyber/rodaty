/* بيحط ?v=<هاش المحتوى> لكل ملف JS/CSS في index.html — الرقم بيتولد من البناء، مش بإيد حد. */
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const idxPath = path.join(root, 'index.html');
let html = fs.readFileSync(idxPath, 'utf8');

function hash(file) {
  const p = path.join(root, file);
  if (!fs.existsSync(p)) return null;
  return crypto.createHash('sha1').update(fs.readFileSync(p)).digest('hex').slice(0, 8);
}

let changed = 0;
html = html.replace(/(src|href)="([^"?]+\.(?:js|css))(\?v=[^"]*)?"/g, (m, attr, file, _old) => {
  if (/^https?:/.test(file)) return m;
  const h = hash(file);
  if (!h) return m;
  changed++;
  return `${attr}="${file}?v=${h}"`;
});

fs.writeFileSync(idxPath, html);
console.log('versioned', changed, 'files');
