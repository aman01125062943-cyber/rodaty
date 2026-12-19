'use strict';
/* ترحيل المنهج (المرحلة ب): الـ316 درس من ملفات المكتبة → صفوف أساسية في جدول lessons
   (nursery_id = null). المفتاح (level, subject, book, idx) — والـidx هو ترتيب الدرس
   جوه كتابه زي ما التطبيق بيعرضه.

   المصدر: test-banks.js في جذر المستودع (JSON صافي فيه الدروس وأسئلتها).
   آمن يتشغّل أكتر من مرة: بيقارن الموجود ويضيف الناقص ويحدّث اللي اتغيّر بس.

   التشغيل:
     DATABASE_URL=postgres://... node server/tools/import-curriculum.js
     node server/tools/import-curriculum.js --dry     (يعرض الأرقام من غير كتابة)
*/
const fs = require('fs');
const path = require('path');

const SUBJECT = {
  arabic: 'ar', ar: 'ar',
  math: 'ma', maths: 'ma', ma: 'ma',
  english: 'en', en: 'en',
  religion: 're', rel: 're', re: 're',
  quran: 'quran'
};

function readBanks(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const i = raw.indexOf('=');
  const json = raw.slice(i + 1).trim().replace(/;\s*$/, '');
  return JSON.parse(json);
}

/* الدروس من الملفات → صفوف بمفاتيح (level, subject, book, idx) */
function buildRows(file) {
  const banks = readBanks(file);
  const rows = [];
  const seen = new Set();
  const perBook = {};
  Object.keys(banks).forEach(k => {
    const bank = banks[k] || {};
    const meta = bank.meta || {};
    const level = meta.level;
    const subject = SUBJECT[meta.subject] || meta.subject;
    (bank.lessons || []).forEach(L => {
      const book = L.book_id || (meta.book_ids || [])[0];
      if (!level || !subject || !book || !L.lesson_id) return;
      const bk = level + '|' + subject + '|' + book;
      const idx = perBook[bk] == null ? 0 : perBook[bk];
      perBook[bk] = idx + 1;
      const key = [level, subject, book, idx].join('|');
      if (seen.has(key)) return;          /* مفيش تكرار بنفس المفتاح */
      seen.add(key);
      rows.push({
        level: level, subject: subject, book: book, idx: idx,
        title: L.lesson_title || L.lesson_id,
        body: { lesson_id: L.lesson_id, questions: L.questions || [] }
      });
    });
  });
  return rows;
}

function qCount(row) {
  return (row.body && row.body.questions || []).length;
}

/* الترحيل: idempotent */
async function importCurriculum(store, opts) {
  const o = opts || {};
  const rows = o.rows || buildRows(o.file);
  const dry = !!o.dry;
  const out = { total: rows.length, questions: rows.reduce((a, r) => a + qCount(r), 0), created: 0, updated: 0, unchanged: 0, skipped: 0 };

  if (dry) return out;

  const existing = (await store.lessons(null, {})).filter(l => !l.nursery_id);
  const byKey = {};
  existing.forEach(l => { byKey[[l.level, l.subject, l.book, l.idx].join('|')] = l; });

  for (const r of rows) {
    const key = [r.level, r.subject, r.book, r.idx].join('|');
    const cur = byKey[key];
    if (!cur) {
      await store.addLesson({
        nursery_id: null, level: r.level, subject: r.subject, book: r.book, idx: r.idx,
        title: r.title, body: r.body, hidden: false, position: r.idx
      });
      out.created += 1;
      continue;
    }
    const sameTitle = String(cur.title || '') === String(r.title);
    const sameBody = JSON.stringify(cur.body || {}) === JSON.stringify(r.body);
    if (sameTitle && sameBody) { out.unchanged += 1; continue; }
    await store.updateLesson(cur.id, { title: r.title, body: r.body });
    out.updated += 1;
  }
  return out;
}

module.exports = { buildRows, importCurriculum, SUBJECT };

if (require.main === module) {
  const file = path.resolve(__dirname, '../../test-banks.js');
  const dry = process.argv.indexOf('--dry') >= 0;
  if (dry) {
    const rows = buildRows(file);
    const books = {};
    rows.forEach(r => { books[r.level + '|' + r.subject + '|' + r.book] = (books[r.level + '|' + r.subject + '|' + r.book] || 0) + 1; });
    console.log(JSON.stringify({ dry: true, lessons: rows.length, questions: rows.reduce((a, r) => a + qCount(r), 0), books: Object.keys(books).length, perBook: books }, null, 2));
    process.exit(0);
  }
  const url = process.env.DATABASE_URL;
  if (!url) { console.error('محتاج DATABASE_URL (أو --dry)'); process.exit(2); }
  const { Pool } = require('pg');
  const { pgStore } = require('../src/store');
  const pool = new Pool({ connectionString: url });
  importCurriculum(pgStore(pool), { file })
    .then(r => console.log(JSON.stringify(r, null, 2)))
    .catch(e => { console.error('فشل الترحيل:', (e && (e.code || e.message)) || e); process.exitCode = 1; })
    .finally(() => pool.end());
}
