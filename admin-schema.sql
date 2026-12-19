-- لوحة السوبر أدمن — سكيما سوبابيز (الصقها في SQL Editor مرة واحدة)
-- ==================================================================
-- بتكمل manager-schema.sql (نفس الجداول) وبتضيف جداول الاشتراكات
-- والإحالات. آمن تشغيلها أكتر من مرة.
--
-- خطوات التشغيل:
--   ١) نفّذ manager-schema.sql الأول (nurseries / staff / classes / children ...).
--   ٢) نفّذ الملف ده.
--   ٣) اعمل مستخدم في Authentication ← Users لإيميل أمين، وبعدين:
--        update public.staff set role = 'superadmin' where user_id = '<uuid>';
--      أو لو مش مربوط بحضانة:
--        insert into public.staff (user_id, nursery_id, role, name)
--        select '<uuid>', (select id from public.nurseries order by created_at limit 1),
--               'superadmin', 'أمين'
--        where not exists (select 1 from public.staff where user_id = '<uuid>');
--   ٤) حط في admin.html: window.MGR_SUPABASE = { url, key }
--
-- الصلاحيات: السوبر أدمن بيقرا ويكتب كل حاجة. المديرة بتشوف اشتراكها
-- هي بس (قراءة)، ومفيش أي وصول للجداول المالية من أي حد تاني.
-- ==================================================================

create extension if not exists pgcrypto;

-- ١) دور السوبر أدمن
alter table public.staff drop constraint if exists staff_role_check;
alter table public.staff add constraint staff_role_check
  check (role in ('manager','teacher','superadmin'));

-- ٢) أعمدة الاشتراك على الحضانات
alter table public.nurseries add column if not exists city               text;
alter table public.nurseries add column if not exists phone              text;
alter table public.nurseries add column if not exists manager_name       text;
alter table public.nurseries add column if not exists children_count     int  not null default 0;
alter table public.nurseries add column if not exists status             text not null default 'pending';
alter table public.nurseries add column if not exists plan               text;
alter table public.nurseries add column if not exists price              numeric(10,2);
alter table public.nurseries add column if not exists child_limit        int;
alter table public.nurseries add column if not exists activated_at       date;
alter table public.nurseries add column if not exists trial_ends_at      date;
alter table public.nurseries add column if not exists paid_until         date;
alter table public.nurseries add column if not exists price_locked_until date;
alter table public.nurseries add column if not exists referral_code      text;
alter table public.nurseries add column if not exists suspended_reason   text;
alter table public.nurseries add column if not exists note               text;

alter table public.nurseries drop constraint if exists nurseries_status_check;
alter table public.nurseries add constraint nurseries_status_check
  check (status in ('pending','trial','active','suspended','cancelled'));

-- ٣) المدفوعات
create table if not exists public.payments (
  id          uuid primary key default gen_random_uuid(),
  nursery_id  uuid not null references public.nurseries(id) on delete cascade,
  gross       numeric(10,2) not null default 0,
  pct         numeric(5,2)  not null default 0,
  discount    numeric(10,2) not null default 0,
  credit      numeric(10,2) not null default 0,
  net         numeric(10,2) not null default 0,
  months      int not null default 1,
  method      text not null default 'instapay',
  ref         text,
  paid_at     date not null default current_date,
  period_from date,
  period_to   date,
  created_at  timestamptz not null default now()
);
create index if not exists payments_nursery_idx on public.payments(nursery_id, paid_at);

-- ٤) أكواد الإحالة
create table if not exists public.referrals (
  id                  uuid primary key default gen_random_uuid(),
  code                text not null unique,
  kind                text not null check (kind in ('nursery','child')),
  owner_nursery_id    uuid references public.nurseries(id) on delete cascade,
  owner_family_id     uuid,
  used_by_nursery_id  uuid references public.nurseries(id) on delete set null,
  used_by_family_id   uuid,
  status              text not null default 'open' check (status in ('open','used')),
  used_at             date,
  created_at          date not null default current_date
);
create index if not exists referrals_owner_idx on public.referrals(owner_nursery_id, status);

-- ٥) الخصومات السارية (نسبة لعدد شهور)
create table if not exists public.grants (
  id          uuid primary key default gen_random_uuid(),
  nursery_id  uuid references public.nurseries(id) on delete cascade,
  family_id   uuid,
  kind        text not null default 'pct' check (kind in ('pct')),
  pct         numeric(5,2) not null default 0,
  months_left int not null default 0,
  source      uuid,
  created_at  timestamptz not null default now()
);
create index if not exists grants_nursery_idx on public.grants(nursery_id);

-- ٦) الاعتمادات (شهر مجاني)
create table if not exists public.credits (
  id              uuid primary key default gen_random_uuid(),
  nursery_id      uuid references public.nurseries(id) on delete cascade,
  family_id       uuid,
  amount          numeric(10,2) not null default 0,
  used_payment_id uuid,
  source          uuid,
  created_at      timestamptz not null default now()
);
create index if not exists credits_nursery_idx on public.credits(nursery_id);

-- ٧) اشتراكات الأسر (٢٩ ج/شهر)
create table if not exists public.families (
  id          uuid primary key default gen_random_uuid(),
  nursery_id  uuid not null references public.nurseries(id) on delete cascade,
  child_ref   text not null,          -- كود الطفل الداخلي — مفيش اسم ولا رقم قومي
  code        text,
  price       numeric(10,2) not null default 29,
  status      text not null default 'active' check (status in ('active','stopped')),
  started_at  date not null default current_date,
  paid_until  date,
  created_at  timestamptz not null default now()
);
create index if not exists families_nursery_idx on public.families(nursery_id);

create table if not exists public.family_payments (
  id         uuid primary key default gen_random_uuid(),
  family_id  uuid not null references public.families(id) on delete cascade,
  gross      numeric(10,2) not null default 0,
  pct        numeric(5,2)  not null default 0,
  discount   numeric(10,2) not null default 0,
  credit     numeric(10,2) not null default 0,
  net        numeric(10,2) not null default 0,
  months     int not null default 1,
  ref        text,
  paid_at    date not null default current_date,
  period_from date,
  period_to   date,
  created_at timestamptz not null default now()
);

-- ٨) سجل الموافقات (بند 6.1) - تاريخ ومين سجل، ومفيش أي بيانات حساسة
create table if not exists public.consents (
  id         uuid primary key default gen_random_uuid(),
  nursery_id uuid not null references public.nurseries(id) on delete cascade,
  child_ref  text not null,
  at         date not null default current_date,
  by         text,
  version    int  not null default 1,
  created_at timestamptz not null default now()
);
create index if not exists consents_nursery_idx on public.consents(nursery_id, at desc);

-- ٩) سجل الحركة
create table if not exists public.admin_log (
  id      uuid primary key default gen_random_uuid(),
  at      timestamptz not null default now(),
  actor   text,
  action  text not null,
  target  text,
  detail  text
);
create index if not exists admin_log_at_idx on public.admin_log(at desc);

-- ==================================================================
-- دوال مساعدة
-- ==================================================================
create or replace function public.is_superadmin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select role = 'superadmin' from public.staff
                   where user_id = auth.uid() limit 1), false)
$$;

-- ==================================================================
-- RLS
-- ==================================================================
alter table public.payments        enable row level security;
alter table public.referrals       enable row level security;
alter table public.grants          enable row level security;
alter table public.credits         enable row level security;
alter table public.families        enable row level security;
alter table public.family_payments enable row level security;
alter table public.admin_log       enable row level security;
alter table public.consents        enable row level security;

-- المدفوعات: السوبر أدمن بس
drop policy if exists pay_admin on public.payments;
create policy pay_admin on public.payments for all
  using (public.is_superadmin()) with check (public.is_superadmin());

-- الإحالات: السوبر أدمن بس (الكود بيتبعت للعميل، مش بيتقرا من الداتابيز)
drop policy if exists ref_admin on public.referrals;
create policy ref_admin on public.referrals for all
  using (public.is_superadmin()) with check (public.is_superadmin());

drop policy if exists gr_admin on public.grants;
create policy gr_admin on public.grants for all
  using (public.is_superadmin()) with check (public.is_superadmin());

drop policy if exists cr_admin on public.credits;
create policy cr_admin on public.credits for all
  using (public.is_superadmin()) with check (public.is_superadmin());

drop policy if exists fam_admin on public.families;
create policy fam_admin on public.families for all
  using (public.is_superadmin()) with check (public.is_superadmin());

drop policy if exists fampay_admin on public.family_payments;
create policy fampay_admin on public.family_payments for all
  using (public.is_superadmin()) with check (public.is_superadmin());

drop policy if exists cons_admin on public.consents;
create policy cons_admin on public.consents for all
  using (public.is_superadmin()) with check (public.is_superadmin());

drop policy if exists log_admin on public.admin_log;
create policy log_admin on public.admin_log for all
  using (public.is_superadmin()) with check (public.is_superadmin());

-- الحضانات: المديرة بتشوف اشتراكها هي بس (قراءة)، والسوبر أدمن كل حاجة
drop policy if exists nur_sub_read on public.nurseries;
create policy nur_sub_read on public.nurseries for select
  using (public.is_superadmin() or id = public.my_nursery());

drop policy if exists nur_admin_write on public.nurseries;
create policy nur_admin_write on public.nurseries for all
  using (public.is_superadmin()) with check (public.is_superadmin());

grant select, insert, update, delete on
  public.payments, public.referrals, public.grants, public.credits,
  public.families, public.family_payments, public.consents, public.admin_log
  to authenticated;

-- ==================================================================
-- ملاحظات
-- ==================================================================
-- * مفيش أي عمود للرقم القومي أو العنوان أو الموقع أو صور الأطفال أو تسجيل الصوت.
-- * الطفل بيتسجّل بكود داخلي (child_ref) في جداول الفلوس، مش باسم.
-- * التجربة 14 يوم من activated_at، وبعدها السوبر أدمن بيحوّلها قراءة فقط
--   (الحالة بتتحسب من التواريخ في اللوحة، مش محتاجة Cron).
