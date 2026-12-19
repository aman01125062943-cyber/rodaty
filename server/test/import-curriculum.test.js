'use strict';
/* ترحيل المنهج: ٣١٦ درس كبيانات أساسية، وتشغيل تاني ما يزوّدش ولا يكرّر */
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { memoryStore } = require('../src/store');
const { buildRows, importCurriculum } = require('../tools/import-curriculum');

const FILE = path.resolve(__dirname, '../../test-banks.js');

test('buildRows: ٣١٦ درس و١٠٨٩ سؤال، ومفاتيح (level,subject,book,idx) من غير تكرار', () => {
  const rows = buildRows(FILE);
  assert.equal(rows.length, 316);
  assert.equal(rows.reduce((a, r) => a + (r.body.questions || []).length, 0), 1089);
  const keys = new Set(rows.map(r => [r.level, r.subject, r.book, r.idx].join('|')));
  assert.equal(keys.size, rows.length);
  /* كل صف ليه عنوان ومستوى ومادة وكتاب */
  rows.forEach(r => {
    assert.ok(['pre', 'kg1', 'kg2'].includes(r.level), 'level ' + r.level);
    assert.ok(r.subject && r.book && r.title, 'fields');
  });
});

test('importCurriculum: تشغيل مرتين = ٣١٦ صف أساسي بس، والتاني ما يضيفش', async () => {
  const store = memoryStore();
  const rows = buildRows(FILE);
  const first = await importCurriculum(store, { rows });
  assert.equal(first.created, 316);
  assert.equal(first.updated, 0);
  assert.equal(store.db.lessons.length, 316);
  assert.ok(store.db.lessons.every(l => l.nursery_id === null));
  const second = await importCurriculum(store, { rows });
  assert.equal(second.created, 0);
  assert.equal(second.updated, 0);
  assert.equal(second.unchanged, 316);
  assert.equal(store.db.lessons.length, 316);
});

test('importCurriculum: لو العنوان اتغيّر في الملف بيتحدّث في مكانه من غير صف جديد', async () => {
  const store = memoryStore();
  const rows = buildRows(FILE);
  await importCurriculum(store, { rows });
  const changed = rows.map(r => Object.assign({}, r, { title: r.title + ' ✎' }));
  const res = await importCurriculum(store, { rows: changed });
  assert.equal(res.created, 0);
  assert.equal(res.updated, 316);
  assert.equal(store.db.lessons.length, 316);
  assert.ok(store.db.lessons.every(l => /✎$/.test(l.title)));
});
