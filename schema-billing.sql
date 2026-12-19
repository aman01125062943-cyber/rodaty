-- الاشتراكات والمدفوعات والإحالات والموافقات (مشروع السوبر أدمن)
-- ==================================================================
-- ملف مستقل: مش بيلمس أي جدول موجود. بيتطبق مع تشغيل السيرفر
-- (ensureBillingSchema في src/billing.js) أو يدويًا:
--   psql "$DATABASE_URL" -f schema-billing.sql
-- كل جدول فيه nursery_id + مفتاح أجنبي + فهرس، عشان العزل يبقى بالاستعلام
-- نفسه مش بالواجهة.
-- ==================================================================

create extension if not exists pgcrypto;

-- ١) اشتراك كل حضانة (صف واحد لكل حضانة)
create table if not exists subscriptions (
  id                 uuid primary key default gen_random_uuid(),
  nursery_id         uuid not null unique references nurseries(id) on delete cascade,
  status             text not null default 'pending'
                     check (status in ('pending','trial','active','suspended','cancelled')),
  plan               text,
  price              numeric(10,2),
  child_limit        int,
  children_count     int not null default 0,
  trial_days         int not null default 14,
  activated_at       date,
  trial_ends_at      date,
  paid_until         date,
  price_locked_until date,
  suspended_reason   text,
  updated_at         timestamptz not null default now()
);
create index if not exists subscriptions_status_idx on subscriptions(status);
create index if not exists subscriptions_paid_idx on subscriptions(paid_until);

-- ٢) مدفوعات إنستاباي (بتتسجل بإيصال، والسوبر أدمن بيوافق)
create table if not exists payments (
  id            uuid primary key default gen_random_uuid(),
  nursery_id    uuid not null references nurseries(id) on delete cascade,
  amount        numeric(10,2) not null default 0,
  months        int not null default 1,
  ref           text,
  receipt_url   text,
  status        text not null default 'pending'
                check (status in ('pending','approved','rejected')),
  note          text,
  created_by    text,
  approved_by   text,
  approved_at   timestamptz,
  paid_at       date not null default current_date,
  period_from   date,
  period_to     date,
  created_at    timestamptz not null default now()
);
create index if not exists payments_nursery_idx on payments(nursery_id, status);
create index if not exists payments_status_idx on payments(status, created_at);

-- ٣) أكواد الإحالة (معطّلة لحد قرار أمين — الكود موجود والقرار في الإعداد)
create table if not exists referrals (
  id                 uuid primary key default gen_random_uuid(),
  code               text not null unique,
  kind               text not null check (kind in ('nursery','child')),
  owner_nursery_id   uuid not null references nurseries(id) on delete cascade,
  child_ref          text,
  used_by_nursery_id uuid references nurseries(id) on delete set null,
  used_at            timestamptz,
  status             text not null default 'open' check (status in ('open','used','void')),
  created_at         timestamptz not null default now()
);
create index if not exists referrals_owner_idx on referrals(owner_nursery_id, status);
create index if not exists referrals_code_idx on referrals(code);

-- ٤) موافقات (دفعة/تفعيل/إيقاف) — سجل قرار السوبر أدمن
create table if not exists approvals (
  id          uuid primary key default gen_random_uuid(),
  nursery_id  uuid not null references nurseries(id) on delete cascade,
  kind        text not null check (kind in ('payment','activation','suspend','resume')),
  subject_id  uuid,
  status      text not null default 'pending' check (status in ('pending','approved','rejected')),
  decided_by  text,
  note        text,
  created_at  timestamptz not null default now(),
  decided_at  timestamptz
);
create index if not exists approvals_nursery_idx on approvals(nursery_id, status);
create index if not exists approvals_status_idx on approvals(status, created_at);
