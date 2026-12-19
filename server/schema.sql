-- قاعدة البيانات للسيرفر — نفس الجداول السبعة في manager-schema.sql
-- الفرق الوحيد: جدول users بدل auth.users بتاع سوبابيز (كلمة السر مخزّنة hashed).
create extension if not exists pgcrypto;

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text,
  salt text not null,
  hash text not null,
  created_at timestamptz not null default now()
);

create table if not exists nurseries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  code text not null unique check (char_length(code) between 4 and 40),
  created_at timestamptz not null default now()
);

create table if not exists classes (
  id uuid primary key default gen_random_uuid(),
  nursery_id uuid not null references nurseries(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  level text not null default 'pre' check (level in ('pre','kg1','kg2')),
  created_at timestamptz not null default now(),
  unique (nursery_id, name)
);

create table if not exists staff (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  nursery_id uuid not null references nurseries(id) on delete cascade,
  role text not null check (role in ('manager','teacher')),
  class_id uuid references classes(id) on delete set null,
  name text,
  created_at timestamptz not null default now(),
  unique (user_id, nursery_id)
);

create table if not exists teachers (
  id uuid primary key default gen_random_uuid(),
  nursery_id uuid not null references nurseries(id) on delete cascade,
  class_id uuid not null references classes(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  phone text,
  created_at timestamptz not null default now()
);

create table if not exists children (
  id uuid primary key default gen_random_uuid(),
  nursery_id uuid not null references nurseries(id) on delete cascade,
  class_id uuid not null references classes(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  level text not null default 'pre' check (level in ('pre','kg1','kg2')),
  code text unique,
  created_at timestamptz not null default now()
);

create table if not exists plan_items (
  id uuid primary key default gen_random_uuid(),
  nursery_id uuid not null references nurseries(id) on delete cascade,
  level text not null check (level in ('pre','kg1','kg2')),
  subject text not null,
  book text not null,
  idx int not null,
  title text,
  position int not null default 0,
  hidden boolean not null default false,
  unique (nursery_id, level, subject, book, idx)
);

create table if not exists results (
  id uuid primary key default gen_random_uuid(),
  nursery_id uuid not null references nurseries(id) on delete cascade,
  class_id uuid not null references classes(id) on delete cascade,
  child_id uuid not null references children(id) on delete cascade,
  subject text not null check (subject in ('ar','ma','en','re')),
  kind text not null default 'exam' check (kind in ('exam','lesson','homework')),
  score int not null default 0 check (score >= 0),
  total int not null default 0 check (total >= 0),
  at timestamptz not null default now()
);
create index if not exists results_class_idx on results(class_id, subject);
create index if not exists children_class_idx on children(class_id);
create index if not exists plan_key_idx on plan_items(nursery_id, level, subject, position);

-- ---------- إضافات من طريقة شغل الحضانة الحقيقية ----------
-- واجب يومي: صف = مادة، عمود = قاعة، ونص حر + اسم الكتاب
create table if not exists homework (
  id uuid primary key default gen_random_uuid(),
  nursery_id uuid not null references nurseries(id) on delete cascade,
  class_id uuid not null references classes(id) on delete cascade,
  day date not null,
  subject text not null check (subject in ('ar','ma','en','re')),
  body text not null default '',
  book text,
  created_at timestamptz not null default now(),
  unique (class_id, day, subject)
);
create index if not exists homework_day_idx on homework(nursery_id, day);

-- جدول الامتحانات: تاريخ + مادة + مرحلة
create table if not exists exams (
  id uuid primary key default gen_random_uuid(),
  nursery_id uuid not null references nurseries(id) on delete cascade,
  day date not null,
  subject text not null check (subject in ('ar','ma','en','re')),
  level text not null check (level in ('pre','kg1','kg2')),
  note text,
  created_at timestamptz not null default now(),
  unique (nursery_id, day, subject, level)
);

-- مناسبات وحفلات
create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  nursery_id uuid not null references nurseries(id) on delete cascade,
  day date not null,
  level text check (level in ('pre','kg1','kg2')),
  title text not null,
  created_at timestamptz not null default now()
);

-- الدروس نفسها كبيانات في السيرفر (المرحلة أ): صف لكل درس.
-- nursery_id فاضي = درس أساسي متاح لكل الحضانات؛ الحضانة تقدر تعمل صفها الخاص
-- بنفس (level,subject,book,idx) فيغلب الأساسي.
create table if not exists lessons (
  id uuid primary key default gen_random_uuid(),
  nursery_id uuid references nurseries(id) on delete cascade,
  level text not null check (level in ('pre','kg1','kg2')),
  subject text not null check (char_length(subject) between 1 and 40),
  book text not null check (char_length(book) between 1 and 40),
  idx int not null check (idx >= 0),
  title text not null default '',
  body jsonb not null default '{}'::jsonb,
  hidden boolean not null default false,
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists lessons_key_idx on lessons(coalesce(nursery_id,'00000000-0000-0000-0000-000000000000'::uuid), level, subject, book, idx);
create index if not exists lessons_level_idx on lessons(level, subject, book, idx);

-- دخول المدرسين بكود الحضانة + PIN ٦ أرقام (المدرسين مش عندهم إيميلات).
-- pin_hash = salt:hash بـscrypt — مفيش PIN صريح في الداتابيز.
alter table if exists staff add column if not exists pin_hash text;

-- الواجبات: درس معيّن على قاعة بتاريخ تسليم
create table if not exists assignments (
  id uuid primary key default gen_random_uuid(),
  nursery_id uuid not null references nurseries(id) on delete cascade,
  lesson_id uuid not null references lessons(id) on delete cascade,
  class_id uuid not null references classes(id) on delete cascade,
  due_date date not null,
  created_by uuid,
  created_at timestamptz not null default now(),
  unique (lesson_id, class_id, due_date)
);
create index if not exists assignments_class_idx on assignments(class_id, due_date);

-- خلص/لسه: صف لكل (واجب، طفل)
create table if not exists assignment_done (
  assignment_id uuid not null references assignments(id) on delete cascade,
  child_id uuid not null references children(id) on delete cascade,
  done_at timestamptz not null default now(),
  primary key (assignment_id, child_id)
);

alter table if exists lessons add column if not exists video_url text;

-- صلاحيات المعلمة (المديرة بتحددها): {"add_lessons":true,"assign":true}
alter table if exists staff add column if not exists permissions jsonb not null default '{}'::jsonb;
-- موبايل المعلمة (اختياري) — بيتعرض في تاب القاعات
-- (نفس السطر بيتنفّذ كمان وقت تشغيل السيرفر من src/migrate.js)
alter table if exists staff add column if not exists phone text;
-- نوع نشاط الدرس والواجب: read (قراءة وترديد) · quiz (قراءة واختبار) · game (مع لعبة)
alter table if exists lessons add column if not exists activity text not null default 'read';
alter table if exists assignments add column if not exists activity text not null default 'read';
-- درجة الطفل في الواجب
alter table if exists assignment_done add column if not exists score int;
alter table if exists assignment_done add column if not exists total int;

-- وضع الإجازة: فترة + شارة، وخيار إن الطفل ياخد المستوى الأعلى
alter table if exists nurseries add column if not exists vacation_from date;
alter table if exists nurseries add column if not exists vacation_to date;
alter table if exists nurseries add column if not exists allow_higher_level boolean not null default false;

-- كود دخول قصير لكل معلمة (بدل ما تدخل بكود الحضانة) + قفل بعد محاولات غلط
alter table if exists staff add column if not exists login_code text;
alter table if exists staff add column if not exists fail_count int not null default 0;
alter table if exists staff add column if not exists locked_until timestamptz;
create unique index if not exists staff_login_code_idx on staff(nursery_id, lower(login_code));
