\set ON_ERROR_STOP on
-- Add a non-preview module to the published course. The existing module has
-- one preview and one non-preview lesson from the fixture seed.
insert into public.course_modules(id,course_id,title,description,position)
values ('20000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000001','Non-preview module','',2);
insert into public.course_lessons(id,module_id,is_preview)
values ('70000000-0000-4000-8000-000000000003','20000000-0000-4000-8000-000000000002',false);

-- An enrolled learner can see all course modules and lessons.
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',false);
do $enrolled$
begin
 if (select count(*) from public.course_modules where course_id='10000000-0000-4000-8000-000000000001') <> 2 then
  raise exception 'Enrolled learner should see both course modules';
 end if;
 if (select count(*) from public.course_lessons) <> 3 then
  raise exception 'Enrolled learner should see all three lessons';
 end if;
end
$enrolled$;
reset role;

-- A non-enrolled learner can see the module with a published preview lesson,
-- but not the module with no preview lesson.
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000003',false);
do $preview$
begin
 if (select count(*) from public.course_modules where course_id='10000000-0000-4000-8000-000000000001') <> 1 then
  raise exception 'Non-enrolled learner should see exactly the preview module';
 end if;
 if not exists(select 1 from public.course_modules where id='20000000-0000-4000-8000-000000000001') then
  raise exception 'Published preview module is not visible';
 end if;
 if exists(select 1 from public.course_modules where id='20000000-0000-4000-8000-000000000002') then
  raise exception 'Non-preview module leaked to non-enrolled learner';
 end if;
 if (select count(*) from public.course_lessons) <> 1 then
  raise exception 'Non-enrolled learner should see only the preview lesson';
 end if;
end
$preview$;
reset role;

-- Admin policy still permits course authoring access.
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
do $admin$
begin
 if (select count(*) from public.course_modules where course_id='10000000-0000-4000-8000-000000000001') <> 2 then
  raise exception 'Admin should see both course modules';
 end if;
 if (select count(*) from public.course_lessons) <> 3 then
  raise exception 'Admin should see all lessons';
 end if;
end
$admin$;
reset role;

select 'PASS: enrolled, preview-only and admin course module/lesson RLS visibility verified' as result;
