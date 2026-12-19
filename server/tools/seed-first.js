'use strict';
/* تأسيس أول حضانة + حساب مديرة — آمن يتشغّل أكتر من مرة (idempotent).
   مفيش تكرار: لو الحضانة موجودة بكودها بتتاخد زي ما هي، ولو الحساب موجود
   بيتاخد زي ما هو، ولو الستاف موجود بيتحدّث الـPIN بتاعه بس لو كان فاضي.

   التشغيل:
     DATABASE_URL=postgres://... node tools/seed-first.js
   أو بقيم صريحة:
     node tools/seed-first.js --code HAMZA-2026 --name "حضانة عالم حمزة" \
       --email boss@example.com --password "..." --pin 123456

   لو ما حددتش الباسورد أو الـPIN، بيتولّدوا عشوائي وبيتطبعوا مرة واحدة هنا. */
const crypto = require('crypto');
const { hashPassword } = require('../src/auth');

function arg(name, fallback) {
  const i = process.argv.indexOf('--' + name);
  if (i >= 0 && process.argv[i + 1]) return process.argv[i + 1];
  return fallback;
}

function sixDigits() {
  return String(crypto.randomInt(100000, 1000000));
}
function strongPassword() {
  return 'Nur-' + crypto.randomBytes(9).toString('base64url');
}


/* الجوهر: بيشتغل على أي store فيه نفس الواجهة (pg أو ذاكرة) — عشان يتّختبر */
async function seedFirst(store, opts) {
  const o = opts || {};
  const code = String(o.code || 'HAMZA-2026').trim().toUpperCase();
  const name = String(o.name || 'حضانة عالم حمزة').trim();
  const email = String(o.email || 'boss@rodaty.app').trim().toLowerCase();
  const password = String(o.password || '');
  const pin = String(o.pin || '');

  if (!/^[A-Za-z0-9-]{4,40}$/.test(code)) throw Object.assign(new Error('bad_code'), { code: 'bad_code' });
  if (pin && !/^\d{6}$/.test(pin)) throw Object.assign(new Error('bad_pin'), { code: 'bad_pin' });

  const out = { created: [], reused: [] };

  let nursery = await store.nurseryByCode(code);
  if (nursery) out.reused.push('حضانة: ' + nursery.name + ' (' + nursery.code + ')');
  else {
    nursery = await store.createNursery({ name, code });
    out.created.push('حضانة: ' + nursery.name + ' (' + nursery.code + ')');
  }

  let user = await store.findUserByEmail(email);
  let usedPassword = null;
  if (user) out.reused.push('حساب: ' + email);
  else {
    usedPassword = password || strongPassword();
    user = await store.createUser({ email, password: usedPassword, name: 'المديرة' });
    out.created.push('حساب: ' + email);
  }

  const staffRows = await store.staffOf(user.id);
  let staff = staffRows.find(s => s.nursery_id === nursery.id);
  if (staff) out.reused.push('ستاف: ' + (staff.name || email));
  else {
    staff = await store.addStaff({ user_id: user.id, nursery_id: nursery.id, role: 'manager', class_id: null, name: 'المديرة' });
    out.created.push('ستاف مديرة في الحضانة');
  }

  let usedPin = null;
  if (pin) {
    const p = hashPassword(pin);
    await store.setStaffPin(staff.id, p.salt + ':' + p.hash);
    usedPin = pin;
    out.created.push('PIN اتحط (اللي إنت بعته)');
  } else if (!staff.pin_hash) {
    usedPin = sixDigits();
    const p = hashPassword(usedPin);
    await store.setStaffPin(staff.id, p.salt + ':' + p.hash);
    out.created.push('PIN اتولّد');
  } else {
    out.reused.push('PIN موجود — ما اتغيّرش');
  }

  return {
    ok: true,
    nursery: { id: nursery.id, code: nursery.code, name: nursery.name },
    manager: { id: user.id, email },
    created: out.created,
    reused: out.reused,
    credentials: {
      code: nursery.code,
      email,
      password: usedPassword || '(زي ما هو — الباسورد مش بيتعرض)',
      pin: usedPin || '(زي ما هو — لو نسيتيه حطّه بـ--pin)'
    }
  };
}

module.exports = { seedFirst };

/* ---------- التشغيل من الكوماند لاين ---------- */
if (require.main === module) {
  const { Pool } = require('pg');
  const { pgStore } = require('../src/store');
  (async () => {
    const url = process.env.DATABASE_URL;
    if (!url) { console.error('محتاج DATABASE_URL'); process.exit(2); }
    const pool = new Pool({ connectionString: url });
    try {
      const res = await seedFirst(pgStore(pool), {
        code: arg('code', process.env.SEED_CODE),
        name: arg('name', process.env.SEED_NAME),
        email: arg('email', process.env.SEED_EMAIL),
        password: arg('password', process.env.SEED_PASSWORD),
        pin: arg('pin', process.env.SEED_PIN)
      });
      console.log(JSON.stringify(res, null, 2));
    } finally {
      await pool.end();
    }
  })().catch((e) => { console.error('فشل التأسيس:', (e && (e.code || e.message)) || e); process.exit(1); });
}
