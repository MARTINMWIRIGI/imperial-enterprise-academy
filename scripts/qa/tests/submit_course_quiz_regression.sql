\set ON_ERROR_STOP on
-- Exercise the exact current production submit_course_quiz implementation.
-- All rows/users are disposable synthetic fixtures.

insert into public.course_quizzes(id,module_id,title,description,passing_score,attempts_allowed,is_published,position)
values
 ('70000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000001','Submission regression limited','Exact RPC regression',70,2,true,10),
 ('70000000-0000-4000-8000-000000000002','20000000-0000-4000-8000-000000000001','Submission regression unlimited','Exact RPC regression',70,0,true,11),
 ('70000000-0000-4000-8000-000000000003','20000000-0000-4000-8000-000000000001','Submission regression empty','Exact RPC regression',70,0,true,12),
 ('70000000-0000-4000-8000-000000000004','20000000-0000-4000-8000-000000000001','Submission regression unpublished','Exact RPC regression',70,0,false,13);

insert into public.quiz_questions(id,quiz_id,prompt,options,position)
values
 ('71000000-0000-4000-8000-000000000001','70000000-0000-4000-8000-000000000001','Q1','["A","B","C"]',1),
 ('71000000-0000-4000-8000-000000000002','70000000-0000-4000-8000-000000000001','Q2','["A","B","C"]',2),
 ('71000000-0000-4000-8000-000000000003','70000000-0000-4000-8000-000000000001','Q3','["A","B","C"]',3),
 ('72000000-0000-4000-8000-000000000001','70000000-0000-4000-8000-000000000002','Q1','["A","B","C"]',1),
 ('72000000-0000-4000-8000-000000000002','70000000-0000-4000-8000-000000000002','Q2','["A","B","C"]',2),
 ('72000000-0000-4000-8000-000000000003','70000000-0000-4000-8000-000000000002','Q3','["A","B","C"]',3);
insert into public.quiz_answer_keys(question_id,correct_option,explanation)
values
 ('71000000-0000-4000-8000-000000000001',0,'key'),
 ('71000000-0000-4000-8000-000000000002',1,'key'),
 ('71000000-0000-4000-8000-000000000003',2,'key'),
 ('72000000-0000-4000-8000-000000000001',0,'key'),
 ('72000000-0000-4000-8000-000000000002',1,'key'),
 ('72000000-0000-4000-8000-000000000003',2,'key');

-- User 2 is enrolled and is the learner for the RPC tests.
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',false);

do $valid_submission$
declare v_result jsonb;
begin
 v_result := public.submit_course_quiz(
   '70000000-0000-4000-8000-000000000001',
   '{"71000000-0000-4000-8000-000000000001":0,"71000000-0000-4000-8000-000000000002":1,"71000000-0000-4000-8000-000000000003":2}'::jsonb
 );
 if (v_result->>'score')::integer <> 100
    or (v_result->>'correct_answers')::integer <> 3
    or (v_result->>'total_questions')::integer <> 3
    or (v_result->>'passed')::boolean is not true
    or (v_result->>'attempts_used')::integer <> 1
    or (v_result->>'attempts_allowed')::integer <> 2
    or nullif(v_result->>'attempt_id','') is null then
   raise exception 'Correct submission returned unexpected result: %',v_result;
 end if;
end $valid_submission$;

-- Missing answer, non-numeric answer and out-of-range answer are safely counted wrong.
do $invalid_payload$
declare v_result jsonb;
begin
 v_result := public.submit_course_quiz(
   '70000000-0000-4000-8000-000000000001',
   '{"71000000-0000-4000-8000-000000000001":"not-a-number","71000000-0000-4000-8000-000000000002":6}'::jsonb
 );
 if (v_result->>'score')::integer <> 0
    or (v_result->>'correct_answers')::integer <> 0
    or (v_result->>'total_questions')::integer <> 3
    or (v_result->>'passed')::boolean is not false
    or (v_result->>'attempts_used')::integer <> 2 then
   raise exception 'Invalid/missing answers returned unexpected result: %',v_result;
 end if;
end $invalid_payload$;

do $attempt_limit$
begin
 begin
   perform public.submit_course_quiz('70000000-0000-4000-8000-000000000001','{}'::jsonb);
   raise exception 'Expected attempt-limit rejection';
 exception when others then
   if sqlerrm='Expected attempt-limit rejection' then raise; end if;
   if sqlerrm not like 'You have reached the attempt limit%' then raise; end if;
 end;
 if (select count(*) from public.quiz_attempts
     where quiz_id='70000000-0000-4000-8000-000000000001'
       and user_id='00000000-0000-4000-8000-000000000002') <> 2 then
   raise exception 'Rejected over-limit submission inserted an attempt';
 end if;
end $attempt_limit$;

-- 2/3 correct rounds to 67 and therefore fails a 70% threshold.
do $partial_score$
declare v_result jsonb;
begin
 v_result := public.submit_course_quiz(
   '70000000-0000-4000-8000-000000000002',
   '{"72000000-0000-4000-8000-000000000001":0,"72000000-0000-4000-8000-000000000002":1}'::jsonb
 );
 if (v_result->>'score')::integer <> 67
    or (v_result->>'correct_answers')::integer <> 2
    or (v_result->>'passed')::boolean is not false
    or (v_result->>'attempts_used')::integer <> 1
    or (v_result->>'attempts_allowed')::integer <> 0 then
   raise exception 'Partial score calculation unexpected: %',v_result;
 end if;
end $partial_score$;

-- NULL answer payload is stored as {}, produces zero, and unlimited attempts remain available.
do $null_payload$
declare v_result jsonb;
begin
 v_result := public.submit_course_quiz('70000000-0000-4000-8000-000000000002',null);
 if (v_result->>'score')::integer <> 0
    or (v_result->>'correct_answers')::integer <> 0
    or (v_result->>'attempts_used')::integer <> 2 then
   raise exception 'NULL payload behavior unexpected: %',v_result;
 end if;
 if not exists (
   select 1 from public.quiz_attempts
   where id=(v_result->>'attempt_id')::uuid and answers='{}'::jsonb
 ) then
   raise exception 'NULL answer payload was not normalized to an empty JSON object';
 end if;
end $null_payload$;

-- A non-enrolled authenticated user cannot submit.
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000003',false);
do $not_enrolled$
begin
 begin
   perform public.submit_course_quiz('70000000-0000-4000-8000-000000000001','{}'::jsonb);
   raise exception 'Expected enrollment rejection';
 exception when others then
   if sqlerrm='Expected enrollment rejection' then raise; end if;
   if sqlerrm not like 'You must be enrolled in this course%' then raise; end if;
 end;
 if exists(select 1 from public.quiz_attempts
           where quiz_id='70000000-0000-4000-8000-000000000001'
             and user_id='00000000-0000-4000-8000-000000000003') then
   raise exception 'Non-enrolled user created an attempt';
 end if;
end $not_enrolled$;

-- Enrolled learner cannot submit an unpublished quiz.
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',false);
do $unpublished$
begin
 begin
   perform public.submit_course_quiz('70000000-0000-4000-8000-000000000004','{}'::jsonb);
   raise exception 'Expected unpublished quiz rejection';
 exception when others then
   if sqlerrm='Expected unpublished quiz rejection' then raise; end if;
   if sqlerrm not like 'This quiz is not available%' then raise; end if;
 end;
end $unpublished$;

-- An empty published quiz is rejected without creating an attempt.
do $empty_quiz$
begin
 begin
   perform public.submit_course_quiz('70000000-0000-4000-8000-000000000003','{}'::jsonb);
   raise exception 'Expected empty quiz rejection';
 exception when others then
   if sqlerrm='Expected empty quiz rejection' then raise; end if;
   if sqlerrm not like 'This quiz has no questions yet%' then raise; end if;
 end;
 if exists(select 1 from public.quiz_attempts
           where quiz_id='70000000-0000-4000-8000-000000000003') then
   raise exception 'Empty quiz rejection inserted an attempt';
 end if;
end $empty_quiz$;

reset role;
select 'PASS: exact production submit_course_quiz scoring, malformed/missing/null payloads, pass threshold, attempt limit, enrollment and published/empty quiz guards verified' as result;
