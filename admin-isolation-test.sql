-- اختبار إثبات عزل الحضانات (tenant isolation) — البند: عزل الحضانات
-- ==================================================================
-- بيتنفذ على مشروع سوبابيز بعد manager-schema.sql + admin-schema.sql.
-- الطريقة: بنعمل حضانتين وحسابين، وبنقلّد توكن كل حساب (request.jwt.claims)
-- وبنسأل: هل بيشوف بيانات الحضانة التانية؟ النتيجة المطلوبة صفر صفوف.
--
-- شغّله في SQL Editor. كل سطر نتيجته مكتوبة فوقه: PASS أو FAIL.
-- في الآخر: rollback (مفيش أي أثر على البيانات).
-- ==================================================================
begin;

-- ١) حضانتين
insert into public.nurseries (id, name, code) values
  ('11111111-1111-1111-1111-111111111111', 'حضانة أ', 'ISO-A'),
  ('22222222-2222-2222-2222-222222222222', 'حضانة ب', 'ISO-B');

-- ٢) قاعة + طفل + نتيجة في كل حضانة
insert into public.classes (id, nursery_id, name, level) values
  ('aaaaaaaa-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'أ-1', 'pre'),
  ('bbbbbbbb-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222222', 'ب-1', 'pre');

insert into public.children (id, nursery_id, class_id, name, level) values
  ('aaaaaaaa-0000-0000-0000-0000000000c1', '11111111-1111-1111-1111-111111111111', 'aaaaaaaa-0000-0000-0000-000000000001', 'طفل أ', 'pre'),
  ('bbbbbbbb-0000-0000-0000-0000000000c1', '22222222-2222-2222-2222-222222222222', 'bbbbbbbb-0000-0000-0000-000000000001', 'طفل ب', 'pre');

insert into public.results (nursery_id, class_id, child_id, subject, kind, score, total) values
  ('11111111-1111-1111-1111-111111111111', 'aaaaaaaa-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-0000000000c1', 'ar', 'exam', 9, 10),
  ('22222222-2222-2222-2222-222222222222', 'bbbbbbbb-0000-0000-0000-000000000001', 'bbbbbbbb-0000-0000-0000-0000000000c1', 'ar', 'exam', 3, 10);

-- ٣) حسابات: مديرة أ، مديرة ب، سوبر أدمن
insert into public.staff (user_id, nursery_id, role, name) values
  ('aaaaaaaa-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'manager', 'مديرة أ'),
  ('bbbbbbbb-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'manager', 'مديرة ب'),
  ('cccccccc-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'superadmin', 'سوبر أدمن');

-- ٤) انتحال حساب مديرة أ (زي اللي بيحصل مع توكن الدخول)
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"aaaaaaaa-1111-1111-1111-111111111111","role":"authenticated"}', true);

-- ٤أ) الأطفال: لازم تشوف طفل واحد بس (طفل أ) — PASS لو count = 1
select 'CHECK 1 (مديرة أ تشوف أطفالها بس)' as check_name,
       count(*) as rows_visible,
       case when count(*) = 1 then 'PASS' else 'FAIL' end as verdict
from public.children;

-- ٤ب) النتائج: صف واحد بس — PASS لو count = 1
select 'CHECK 2 (نتائج حضانة أ بس)' as check_name,
       count(*) as rows_visible,
       case when count(*) = 1 then 'PASS' else 'FAIL' end as verdict
from public.results;

-- ٤ج) تقرأ طفل الحضانة التانية بالـid: لازم صفر — PASS لو count = 0
select 'CHECK 3 (طفل الحضانة التانية مش مقروء)' as check_name,
       count(*) as rows_visible,
       case when count(*) = 0 then 'PASS' else 'FAIL' end as verdict
from public.children
where id = 'bbbbbbbb-0000-0000-0000-0000000000c1';

-- ٤د) تحاول تكتب في الحضانة التانية: لازم ترفض (RLS) — PASS لو رجع خطأ أو صفر صفوف
do $$
begin
  begin
    insert into public.children (nursery_id, class_id, name, level)
    values ('22222222-2222-2222-2222-222222222222',
            'bbbbbbbb-0000-0000-0000-000000000001', 'دخيل', 'pre');
    raise notice 'CHECK 4 (كتابة في حضانة تانية): FAIL - اتقبلت';
  exception when insufficient_privilege or check_violation then
    raise notice 'CHECK 4 (كتابة في حضانة تانية): PASS - اترفضت';
  end;
end $$;

-- ٤هـ) المدفوعات والإحالات: المديرة مش بتشوفها خالص — PASS لو count = 0
select 'CHECK 5 (المدفوعات مقفولة على المديرة)' as check_name,
       count(*) as rows_visible,
       case when count(*) = 0 then 'PASS' else 'FAIL' end as verdict
from public.payments;

select 'CHECK 6 (الموافقات مقفولة على المديرة)' as check_name,
       count(*) as rows_visible,
       case when count(*) = 0 then 'PASS' else 'FAIL' end as verdict
from public.consents;

-- ٥) انتحال السوبر أدمن: لازم يشوف كل حاجة — PASS لو children = 2
select set_config('request.jwt.claims',
  '{"sub":"cccccccc-1111-1111-1111-111111111111","role":"authenticated"}', true);

select 'CHECK 7 (السوبر أدمن يشوف الكل)' as check_name,
       count(*) as rows_visible,
       case when count(*) = 2 then 'PASS' else 'FAIL' end as verdict
from public.children;

rollback;
