\set ON_ERROR_STOP on
-- Add an unpublished assessment: learners must not see it.
insert into public.course_quizzes(id,module_id,title,description,passing_score,attempts_allowed,is_published,position)
values ('30000000-0000-4000-8000-000000000002','20000000-0000-4000-8000-000000000001','Draft assessment','Not visible to learners',70,2,false,2);

-- Anonymous visitors can see published course catalogue data, but cannot
-- read protected course structure or write despite broad table grants.
set role anon;
do $anon$
begin
 if (select count(*) from public.courses) <> 1 then
  raise exception 'Anonymous visitor should see the published course';
 end if;
 if (select count(*) from public.course_modules) <> 0 then
  raise exception 'Anonymous visitor must not see course modules';
 end if;
 if (select count(*) from public.course_lessons) <> 0 then
  raise exception 'Anonymous visitor must not see course lessons';
 end if;
 if (select count(*) from public.course_quizzes) <> 0 then
  raise exception 'Anonymous visitor must not see course assessments';
 end if;
 if (select count(*) from public.quiz_questions) <> 0 then
  raise exception 'Anonymous visitor must not see assessment questions';
 end if;
 begin
  insert into public.course_lessons(id,module_id,is_preview)
  values ('70000000-0000-4000-8000-000000000099','20000000-0000-4000-8000-000000000001',false);
  raise exception 'Anonymous lesson insert unexpectedly succeeded';
 exception when insufficient_privilege then
  null;
 end;
end
$anon$;
reset role;

-- Learners can read their own attempt, but not another learner's attempt or
-- answer keys; only published quizzes/questions are visible.
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',false);
do $learner$
begin
 if (select count(*) from public.quiz_attempts) <> 1 then
  raise exception 'Learner should see only their own quiz attempt';
 end if;
 if (select count(*) from public.quiz_answer_keys) <> 0 then
  raise exception 'Learner must not read quiz answer keys';
 end if;
 if (select count(*) from public.course_quizzes) <> 1 then
  raise exception 'Learner should see only the published assessment';
 end if;
 if (select count(*) from public.quiz_questions) <> 1 then
  raise exception 'Learner should see the published assessment question';
 end if;
 begin
  insert into public.quiz_attempts(quiz_id,user_id,answers,score,total_questions,passed)
  values ('30000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000002','{}',0,1,false);
  raise exception 'Direct learner quiz-attempt insert unexpectedly succeeded';
 exception when insufficient_privilege then
  null;
 end;
end
$learner$;
reset role;

-- Administrators can inspect answer keys and all learner attempts.
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
do $admin$
begin
 if (select count(*) from public.quiz_answer_keys) <> 1 then
  raise exception 'Administrator should see quiz answer keys';
 end if;
 if (select count(*) from public.quiz_attempts) <> 2 then
  raise exception 'Administrator should see all learner attempts';
 end if;
end
$admin$;
reset role;

select 'PASS: anonymous, learner and administrator effective RLS access verified' as result;
