'use strict';
/* تأسيس أول حضانة: لازم يشتغل مرتين من غير تكرار */
const test = require('node:test');
const assert = require('node:assert');
const { memoryStore } = require('../src/store');
const { seedFirst } = require('../tools/seed-first');

test('seed-first: تشغيل مرتين = حضانة واحدة وحساب واحد وستاف واحد، والـPIN ما يتغيّرش', async () => {
  const store = memoryStore();
  const first = await seedFirst(store, { code: 'NOUR-1', email: 'boss@x.com', pin: '123456' });
  assert.equal(first.created.length, 4);
  const pinBefore = (await store.staffOfNursery(first.nursery.id))[0].pin_hash;
  assert.ok(pinBefore && pinBefore.indexOf(':') > 0);

  const second = await seedFirst(store, { code: 'NOUR-1', email: 'boss@x.com' });
  assert.equal(second.created.length, 0);
  assert.equal(second.nursery.id, first.nursery.id);
  assert.equal(store.db.nurseries.length, 1);
  assert.equal(store.db.users.length, 1);
  assert.equal(store.db.staff.length, 1);
  assert.equal((await store.staffOfNursery(first.nursery.id))[0].pin_hash, pinBefore);
  assert.match(second.credentials.pin, /^\(زي ما هو/);
});

test('seed-first: --pin صريح بيحدّث الـPIN، والرمز الغلط بيترفض', async () => {
  const store = memoryStore();
  const first = await seedFirst(store, { code: 'NOUR-1', email: 'boss@x.com', pin: '123456' });
  const again = await seedFirst(store, { code: 'NOUR-1', email: 'boss@x.com', pin: '654321' });
  assert.equal(again.nursery.id, first.nursery.id);
  assert.equal(again.credentials.pin, '654321');
  await assert.rejects(() => seedFirst(store, { code: 'NOUR-1', email: 'boss@x.com', pin: '1234' }), /bad_pin/);
  await assert.rejects(() => seedFirst(store, { code: 'X', email: 'boss@x.com' }), /bad_code/);
});
