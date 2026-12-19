'use strict';
/* ترقية الجداول وقت التشغيل.
   كل خطوة idempotent (add column if not exists)، ولو خطوة فشلت الباقي بيكمّل
   عشان السيرفر يقوم حتى لو الداتابيز أقدم من الكود. */
const STEPS = [
  "alter table if exists staff add column if not exists pin_hash text",
  "alter table if exists staff add column if not exists permissions jsonb not null default '{}'::jsonb",
  "alter table if exists staff add column if not exists phone text",
  "alter table if exists lessons add column if not exists video_url text",
  "alter table if exists lessons add column if not exists activity text not null default 'read'",
  "alter table if exists assignments add column if not exists activity text not null default 'read'",
  "alter table if exists assignment_done add column if not exists score int",
  "alter table if exists assignment_done add column if not exists total int"
];

async function ensureSchema(pool) {
  const results = [];
  for (const sql of STEPS) {
    try { await pool.query(sql); results.push({ sql, ok: true }); }
    catch (e) { results.push({ sql, ok: false, error: (e && e.message) || 'error' }); }
  }
  return results;
}

module.exports = { ensureSchema, STEPS };
