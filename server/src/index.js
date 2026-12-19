'use strict';
const { Pool } = require('pg');
const { makeApp } = require('./app');
const { pgStore } = require('./store');
const { ensureSchema } = require('./migrate');

const port = +process.env.PORT || 8080;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
/* حماية العملية: خطأ غير متلقط يتسجل، مش يوقّع السيرفر */
process.on('unhandledRejection', (e) => console.error('unhandledRejection: ' + ((e && e.stack) || e)));
process.on('uncaughtException', (e) => console.error('uncaughtException: ' + ((e && e.stack) || e)));

const app = makeApp(pgStore(pool));
/* ترقية الأعمدة الجديدة قبل ما نستقبل طلبات — من غير ما نمنع القيام لو فشلت */
ensureSchema(pool).then((r) => {
  const bad = r.filter(x => !x.ok);
  if (bad.length) console.error('schema steps failed: ' + bad.map(x => x.error).join(' | '));
  else console.log('schema ok (' + r.length + ' steps)');
}).catch((e) => console.error('schema check failed: ' + ((e && e.message) || e)))
  .then(() => app.listen(port, () => console.log('nursery api on ' + port)));
