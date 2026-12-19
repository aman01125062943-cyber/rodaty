'use strict';
/* ترقية قاعدة البيانات وقت التشغيل.
   الهدف: أي قاعدة (فاضية أو فيها بيانات) توصل لنفس الشكل اللي الكود بيقراه،
   من غير ما نلمس أي بيانات موجودة. كل السكربت idempotent:
   create table if not exists / add column if not exists / create index if not exists.

   المصدر الأساسي: schema.sql جنب السيرفر. لو الملف مش موجود (نشر ناقص)،
   بنستخدم القايمة الاحتياطية STEPS تحت. */
const fs = require('fs');
const path = require('path');

const STEPS = [
  'create extension if not exists pgcrypto',
  `create table if not exists users (
    id uuid primary key default gen_random_uuid(), email text not null unique, name text,
    salt text not null, hash text not null, created_at timestamptz not null default now())`,
  `create table if not exists nurseries (
    id uuid primary key default gen_random_uuid(), name text not null, code text not null unique,
    vacation_from date, vacation_to date, allow_higher_level boolean not null default false,
    created_at timestamptz not null default now())`,
  `create table if not exists classes (
    id uuid primary key default gen_random_uuid(),
    nursery_id uuid not null references nurseries(id) on delete cascade,
    name text not null, level text not null default 'pre', created_at timestamptz not null default now(),
    unique (nursery_id, name))`,
  `create table if not exists staff (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references users(id) on delete cascade,
    nursery_id uuid not null references nurseries(id) on delete cascade,
    role text not null, class_id uuid references classes(id) on delete set null, name text,
    pin_hash text, permissions jsonb not null default '{}'::jsonb, phone text,
    login_code text, fail_count int not null default 0, locked_until timestamptz,
    created_at timestamptz not null default now(), unique (user_id, nursery_id))`,
  `create table if not exists teachers (
    id uuid primary key default gen_random_uuid(),
    nursery_id uuid not null references nurseries(id) on delete cascade,
    class_id uuid not null references classes(id) on delete cascade,
    name text not null, phone text, created_at timestamptz not null default now())`,
  `create table if not exists children (
    id uuid primary key default gen_random_uuid(),
    nursery_id uuid not null references nurseries(id) on delete cascade,
    class_id uuid not null references classes(id) on delete cascade,
    name text not null, level text not null default 'pre', code text unique,
    created_at timestamptz not null default now())`,
  `create table if not exists plan_items (
    id uuid primary key default gen_random_uuid(),
    nursery_id uuid not null references nurseries(id) on delete cascade,
    level text not null, subject text not null, book text not null, idx int not null, title text,
    position int not null default 0, hidden boolean not null default false,
    unique (nursery_id, level, subject, book, idx))`,
  `create table if not exists results (
    id uuid primary key default gen_random_uuid(),
    nursery_id uuid not null references nurseries(id) on delete cascade,
    class_id uuid not null references classes(id) on delete cascade,
    child_id uuid not null references children(id) on delete cascade,
    subject text not null, kind text not null default 'exam',
    score int not null default 0, total int not null default 0, at timestamptz not null default now())`,
  `create table if not exists homework (
    id uuid primary key default gen_random_uuid(),
    nursery_id uuid not null references nurseries(id) on delete cascade,
    class_id uuid not null references classes(id) on delete cascade,
    day date not null, subject text not null, body text not null default '', book text,
    created_at timestamptz not null default now(), unique (class_id, day, subject))`,
  `create table if not exists exams (
    id uuid primary key default gen_random_uuid(),
    nursery_id uuid not null references nurseries(id) on delete cascade,
    day date not null, subject text not null, level text not null, note text,
    created_at timestamptz not null default now(), unique (nursery_id, day, subject, level))`,
  `create table if not exists events (
    id uuid primary key default gen_random_uuid(),
    nursery_id uuid not null references nurseries(id) on delete cascade,
    day date not null, level text, title text not null, created_at timestamptz not null default now())`,
  `create table if not exists lessons (
    id uuid primary key default gen_random_uuid(),
    nursery_id uuid references nurseries(id) on delete cascade,
    level text not null, subject text not null, book text not null, idx int not null,
    title text not null default '', body jsonb not null default '{}'::jsonb,
    hidden boolean not null default false, position int not null default 0,
    video_url text, activity text not null default 'read',
    created_at timestamptz not null default now(), updated_at timestamptz not null default now())`,
  `create table if not exists assignments (
    id uuid primary key default gen_random_uuid(),
    nursery_id uuid not null references nurseries(id) on delete cascade,
    lesson_id uuid not null references lessons(id) on delete cascade,
    class_id uuid not null references classes(id) on delete cascade,
    due_date date not null, created_by uuid, activity text not null default 'read',
    created_at timestamptz not null default now(), unique (lesson_id, class_id, due_date))`,
  `create table if not exists assignment_done (
    assignment_id uuid not null references assignments(id) on delete cascade,
    child_id uuid not null references children(id) on delete cascade,
    done_at timestamptz not null default now(), score int, total int,
    primary key (assignment_id, child_id))`,
  'create index if not exists results_class_idx on results(class_id, subject)',
  'create index if not exists children_class_idx on children(class_id)',
  'create index if not exists plan_key_idx on plan_items(nursery_id, level, subject, position)',
  'create index if not exists homework_day_idx on homework(nursery_id, day)',
  'create index if not exists lessons_key_idx on lessons(coalesce(nursery_id,\'00000000-0000-0000-0000-000000000000\'::uuid), level, subject, book, idx)',
  'create index if not exists lessons_level_idx on lessons(level, subject, book, idx)',
  'create index if not exists assignments_class_idx on assignments(class_id, due_date)',
  /* أعمدة اتضافت بعد أول نشر — على جداول موجودة عند العملاء */
  'alter table if exists staff add column if not exists pin_hash text',
  "alter table if exists staff add column if not exists permissions jsonb not null default '{}'::jsonb",
  'alter table if exists staff add column if not exists phone text',
  'alter table if exists lessons add column if not exists video_url text',
  "alter table if exists lessons add column if not exists activity text not null default 'read'",
  "alter table if exists assignments add column if not exists activity text not null default 'read'",
  'alter table if exists assignment_done add column if not exists score int',
  'alter table if exists assignment_done add column if not exists total int',
  'alter table if exists nurseries add column if not exists vacation_from date',
  'alter table if exists nurseries add column if not exists vacation_to date',
  'alter table if exists nurseries add column if not exists allow_higher_level boolean not null default false',
  'alter table if exists staff add column if not exists login_code text',
  'alter table if exists staff add column if not exists fail_count int not null default 0',
  'alter table if exists staff add column if not exists locked_until timestamptz',
  'create unique index if not exists staff_login_code_idx on staff(nursery_id, lower(login_code))'
];

/* بنقرا schema.sql لو موجود — هو المصدر الكامل. تحته fallback. */
function statements() {
  const file = path.join(__dirname, '..', 'schema.sql');
  try {
    const raw = fs.readFileSync(file, 'utf8');
    const clean = raw.split('\n').map(l => l.replace(/--.*$/, '')).join('\n');
    const parts = clean.split(';').map(x => x.trim()).filter(Boolean);
    if (parts.length) return STEPS.concat(parts);
  } catch (e) { /* الملف مش موجود — نكمل بالقايمة */ }
  return STEPS;
}

async function ensureSchema(pool) {
  const results = [];
  for (const sql of statements()) {
    try { await pool.query(sql); results.push({ sql: sql.slice(0, 60), ok: true }); }
    catch (e) { results.push({ sql: sql.slice(0, 60), ok: false, error: (e && e.message) || 'error' }); }
  }
  return results;
}

module.exports = { ensureSchema, STEPS };
