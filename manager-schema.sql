-- لوحة الحضانة — سكيما سوبابيز (الصقها في SQL Editor مرة واحدة)
-- ------------------------------------------------------------------
-- خطوات التشغيل:
--   ١) مشروع سوبابيز جديد (الخطة المجانية: ٥٠٠ ميجا و٥٠ ألف مستخدم شهري).
--   ٢) Authentication ← Users ← Add user: إيميل المديرة وكلمة سر.
--   ٣) الصق الملف ده كله في SQL Editor واضغط Run.
--   ٤) تحت خليه: سطرين يربطوا المديرة بحضانة (شوف آخر الملف).
--   ٥) حط في manager.html:  window.MGR_SUPABASE = {url, key}
--      الـ key هو الـ publishable/anon key من Settings ← API.
--
-- الصلاحيات بتتنفّذ هنا في الداتابيز (RLS)، مش في الشاشة:
--   المديرة: كل حاجة جوه حضانتها.
--   المعلمة: قاعتها بس.
--   الأهل: مفيش أي وصول لولا الجداول دي.
--
-- آمن تشغيله أكتر من مرة (if not exists / drop policy if exists).
-- ------------------------------------------------------------------

create extension if not exists pgcrypto;

-- ١) الحضانات
create table if not exists public.nurseries (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 80),
  code       text not null unique check (char_length(code) between 4 and 40),
  created_at timestamptz not null default now()
);

-- ٢) الطاقم: يربط حساب الدخول (auth.users) بحضانة ودور وقاعة
create table if not exists public.staff (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  nursery_id uuid not null references public.nurseries(id) on delete cascade,
  role       text not null check (role in ('manager','teacher')),
  class_id   uuid,
  name       text,
  created_at timestamptz not null default now(),
  unique (user_id, nursery_id)
);

-- ٣) القاعات
create table if not exists public.classes (
  id         uuid primary key default gen_random_uuid(),
  nursery_id uuid not null references public.nurseries(id) on delete cascade,
  name       text not null check (char_length(name) between 1 and 40),
  level      text not null default 'pre' check (level in ('pre','kg1','kg2')),
  created_at timestamptz not null default now(),
  unique (nursery_id, name)
);
create index if not exists classes_nursery_idx on public.classes(nursery_id);

-- ٤) المعلمات (صفوف تعريف، مش حسابات دخول)
create table if not exists public.teachers (
  id         uuid primary key default gen_random_uuid(),
  nursery_id uuid not null references public.nurseries(id) on delete cascade,
  class_id   uuid not null references public.classes(id) on delete cascade,
  name       text not null check (char_length(name) between 1 and 60),
  phone      text,
  created_at timestamptz not null default now()
);
create index if not exists teachers_class_idx on public.teachers(class_id);

-- ٥) الأطفال
create table if not exists public.children (
  id         uuid primary key default gen_random_uuid(),
  nursery_id uuid not null references public.nurseries(id) on delete cascade,
  class_id   uuid not null references public.classes(id) on delete cascade,
  name       text not null check (char_length(name) between 1 and 40),
  level      text not null default 'pre' check (level in ('pre','kg1','kg2')),
  created_at timestamptz not null default now()
);
create index if not exists children_class_idx on public.children(class_id);

-- ٦) خطة الحضانة: الدروس اللي بتتدرّس، بترتيبها
create table if not exists public.plan_items (
  id         uuid primary key default gen_random_uuid(),
  nursery_id uuid not null references public.nurseries(id) on delete cascade,
  level      text not null check (level in ('pre','kg1','kg2')),
  subject    text not null,
  book       text not null,
  idx        int  not null,
  title      text,
  position   int  not null default 0,
  hidden     boolean not null default false,
  unique (nursery_id, level, subject, book, idx)
);
create index if not exists plan_items_key_idx on public.plan_items(nursery_id, level, subject, position);

-- ٧) النتائج
create table if not exists public.results (
  id         uuid primary key default gen_random_uuid(),
  nursery_id uuid not null references public.nurseries(id) on delete cascade,
  class_id   uuid not null references public.classes(id) on delete cascade,
  child_id   uuid not null references public.children(id) on delete cascade,
  subject    text not null check (subject in ('ar','ma','en','re')),
  kind       text not null default 'exam' check (kind in ('exam','lesson','homework')),
  score      int  not null default 0 check (score >= 0),
  total      int  not null default 0 check (total >= 0),
  at         timestamptz not null default now()
);
create index if not exists results_class_idx on public.results(class_id, subject);
create index if not exists results_child_idx on public.results(child_id);

-- ------------------------------------------------------------------
-- دوال مساعدة: مين أنا، وأنا في أنهي حضانة، وأنا معلمة أنهي قاعة
-- security definer عشان تقرا staff من غير ما تلف على RLS.
-- ------------------------------------------------------------------
create or replace function public.my_nursery() returns uuid
language sql stable security definer set search_path = public as $$
  select nursery_id from public.staff where user_id = auth.uid() limit 1
$$;

create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.staff where user_id = auth.uid() limit 1
$$;

create or replace function public.my_class() returns uuid
language sql stable security definer set search_path = public as $$
  select class_id from public.staff where user_id = auth.uid() limit 1
$$;

create or replace function public.is_manager() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select role = 'manager' from public.staff where user_id = auth.uid() limit 1), false)
$$;

-- ------------------------------------------------------------------
-- RLS
-- ------------------------------------------------------------------
alter table public.nurseries  enable row level security;
alter table public.staff      enable row level security;
alter table public.classes    enable row level security;
alter table public.teachers   enable row level security;
alter table public.children   enable row level security;
alter table public.plan_items enable row level security;
alter table public.results    enable row level security;

-- الحضانة: الطاقم بيشوف حضانته، المديرة بس بتعدّلها
drop policy if exists nur_read  on public.nurseries;
drop policy if exists nur_write on public.nurseries;
create policy nur_read  on public.nurseries for select using (id = public.my_nursery());
create policy nur_write on public.nurseries for update using (id = public.my_nursery() and public.is_manager())
  with check (id = public.my_nursery() and public.is_manager());

-- الطاقم: كل واحد بيشوف صفّه، والمديرة بتشوف طاقم حضانتها
drop policy if exists staff_read on public.staff;
create policy staff_read on public.staff for select
  using (user_id = auth.uid() or (nursery_id = public.my_nursery() and public.is_manager()));

-- القاعات: قراءة للطاقم (المعلمة قاعتها بس)، وكتابة للمديرة
drop policy if exists cls_read  on public.classes;
drop policy if exists cls_write on public.classes;
create policy cls_read on public.classes for select
  using (nursery_id = public.my_nursery() and (public.is_manager() or id = public.my_class()));
create policy cls_write on public.classes for all
  using (nursery_id = public.my_nursery() and public.is_manager())
  with check (nursery_id = public.my_nursery() and public.is_manager());

-- المعلمات: نفس قاعدة القاعات
drop policy if exists tea_read  on public.teachers;
drop policy if exists tea_write on public.teachers;
create policy tea_read on public.teachers for select
  using (nursery_id = public.my_nursery() and (public.is_manager() or class_id = public.my_class()));
create policy tea_write on public.teachers for all
  using (nursery_id = public.my_nursery() and public.is_manager())
  with check (nursery_id = public.my_nursery() and public.is_manager());

-- الأطفال: المعلمة بتضيف وتعدّل في قاعتها بس، والمديرة في كل الحضانة
drop policy if exists kid_read  on public.children;
drop policy if exists kid_write on public.children;
create policy kid_read on public.children for select
  using (nursery_id = public.my_nursery() and (public.is_manager() or class_id = public.my_class()));
create policy kid_write on public.children for all
  using (nursery_id = public.my_nursery() and (public.is_manager() or class_id = public.my_class()))
  with check (nursery_id = public.my_nursery() and (public.is_manager() or class_id = public.my_class()));

-- الخطة: قراءة للطاقم، وكتابة للمديرة بس
drop policy if exists plan_read  on public.plan_items;
drop policy if exists plan_write on public.plan_items;
create policy plan_read on public.plan_items for select using (nursery_id = public.my_nursery());
create policy plan_write on public.plan_items for all
  using (nursery_id = public.my_nursery() and public.is_manager())
  with check (nursery_id = public.my_nursery() and public.is_manager());

-- النتائج: قراءة وكتابة جوه القاعة المسموحة
drop policy if exists res_read  on public.results;
drop policy if exists res_write on public.results;
create policy res_read on public.results for select
  using (nursery_id = public.my_nursery() and (public.is_manager() or class_id = public.my_class()));
create policy res_write on public.results for all
  using (nursery_id = public.my_nursery() and (public.is_manager() or class_id = public.my_class()))
  with check (nursery_id = public.my_nursery() and (public.is_manager() or class_id = public.my_class()));

-- ------------------------------------------------------------------
-- الصلاحيات (RLS هي اللي بتحكم، بس الجداول لازم تتصرّح للدور authenticated)
-- ------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on
  public.nurseries, public.staff, public.classes, public.teachers,
  public.children, public.plan_items, public.results
  to authenticated;

-- ------------------------------------------------------------------
-- آخر خطوة: اربط حساب المديرة بالحضانة (بدّل الإيميل والحضانة)
-- ------------------------------------------------------------------
-- insert into public.nurseries (name, code) values ('حضانة عالم حمزة', 'HAMZA-2026');
--
-- insert into public.staff (user_id, nursery_id, role, name)
-- select u.id, n.id, 'manager', 'المديرة'
-- from auth.users u, public.nurseries n
-- where u.email = 'manager@example.com' and n.code = 'HAMZA-2026';
--
-- معلمة: نفس الفكرة، role='teacher' و class_id = id القاعة
