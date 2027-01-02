\set ON_ERROR_STOP on
do $baseline$
begin
 if (select count(*) from public.quiz_attempts where quiz_id='30000000-0000-4000-8000-000000000001') <> 2 then
   raise exception 'Legacy attempt baseline changed';
 end if;
 if (select count(*) from public.quiz_attempt_snapshots) <> 0 then
   raise exception 'Legacy attempts must not receive fabricated snapshots';
 end if;
 if (select assessment_family_id from public.course_quizzes where id='30000000-0000-4000-8000-000000000001') <> '30000000-0000-4000-8000-000000000001' then
   raise exception 'Legacy assessment family backfill failed';
 end if;
end $baseline$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
select public.create_assessment_version('30000000-0000-4000-8000-000000000001') as new_quiz_id \gset
select public.publish_assessment_version(:'new_quiz_id');
create temporary table assessment_test_context(new_quiz_id uuid);
insert into assessment_test_context values (:'new_quiz_id');
grant select on assessment_test_context to authenticated;
do $version$
declare v_new uuid;
begin
 select new_quiz_id into v_new from assessment_test_context;
 if not (select is_published from public.course_quizzes where id=v_new) then raise exception 'New version not published'; end if;
 if not (select retired_at is not null and not is_published from public.course_quizzes where id='30000000-0000-4000-8000-000000000001') then raise exception 'Previous version not retired'; end if;
 if (select count(*) from public.quiz_questions where quiz_id=v_new) <> 1 then raise exception 'Question clone missing'; end if;
 if (select count(*) from public.quiz_answer_keys k join public.quiz_questions q on q.id=k.question_id where q.quiz_id=v_new) <> 1 then raise exception 'Answer-key clone missing'; end if;
 if (select id from public.quiz_questions where quiz_id=v_new) = '40000000-0000-4000-8000-000000000001' then raise exception 'Question ID was reused'; end if;
end $version$;
insert into public.quiz_attempts(quiz_id,user_id,answers,score,total_questions,passed)
select new_quiz_id,'00000000-0000-4000-8000-000000000002','{}'::jsonb,100,1,true from assessment_test_context;
do $snapshot$
begin
 if (select count(*) from public.quiz_attempt_snapshots) <> 1 then raise exception 'New attempt snapshot missing'; end if;
 if not exists (select 1 from public.quiz_attempt_snapshots where snapshot @> '{"questions":[{"correct_option":1}]}'::jsonb) then raise exception 'Snapshot does not contain answer key'; end if;
 if (select count(*) from public.quiz_attempts where quiz_id='30000000-0000-4000-8000-000000000001') <> 2 then raise exception 'Legacy attempt rows changed'; end if;
 if not exists (
   select 1 from public.certificate_trigger_audit
   where user_id='00000000-0000-4000-8000-000000000002'
     and course_id='10000000-0000-4000-8000-000000000001'
 ) then raise exception 'Existing quiz-attempt certificate trigger was not invoked with the correct learner/course'; end if;
end $snapshot$;
-- Snapshot table access: learner gets no rows; admin can read the captured answer-bearing snapshot.
select has_table_privilege('anon','public.quiz_attempt_snapshots','SELECT') as anon_can_select \gset
\if :anon_can_select
  \echo 'FAIL: anon unexpectedly has snapshot SELECT privilege'
  \quit 1
\endif
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',false);
do $learner_snapshot$
begin
 if (select count(*) from public.quiz_attempt_snapshots) <> 0 then
   raise exception 'Learner can read an answer-bearing attempt snapshot';
 end if;
end $learner_snapshot$;
reset role;
-- The learner may retrieve only their own submitted attempt feedback through the RPC.
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',false);
do $learner_feedback$
declare v_attempt_id uuid; v_feedback jsonb;
begin
 select a.id into v_attempt_id
 from public.quiz_attempts a
 join assessment_test_context c on c.new_quiz_id = a.quiz_id
 where a.user_id='00000000-0000-4000-8000-000000000002'
 order by a.submitted_at desc limit 1;
 v_feedback := public.get_quiz_attempt_feedback(v_attempt_id);
 if jsonb_array_length(v_feedback -> 'questions') <> 1 then raise exception 'Learner feedback question set is incomplete'; end if;
 if not ((v_feedback -> 'questions' -> 0) ? 'explanation') then raise exception 'Learner feedback explanation missing'; end if;
 if (v_feedback -> 'questions' -> 0 ->> 'correct_option') <> '1' then raise exception 'Learner feedback answer key mismatch'; end if;
end $learner_feedback$;
reset role;
-- A different authenticated learner must not be able to retrieve the attempt.
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
do $cross_learner_feedback$
declare v_attempt_id uuid;
begin
 select a.id into v_attempt_id
 from public.quiz_attempts a
 join assessment_test_context c on c.new_quiz_id = a.quiz_id
 where a.user_id='00000000-0000-4000-8000-000000000002'
 order by a.submitted_at desc limit 1;
 begin
   perform public.get_quiz_attempt_feedback(v_attempt_id);
   raise exception 'Expected cross-learner feedback access rejection';
 exception when others then
   if sqlerrm = 'Expected cross-learner feedback access rejection' then raise; end if;
   if sqlerrm not like 'Submitted attempt not found or access denied%' then raise; end if;
 end;
end $cross_learner_feedback$;
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
do $admin_snapshot$
begin
 if (select count(*) from public.quiz_attempt_snapshots) <> 1 then
   raise exception 'Admin cannot read the attempt snapshot';
 end if;
end $admin_snapshot$;
reset role;
-- Cross-family replacement is rejected by the normal same-family publication RPC,
-- then succeeds atomically through the dedicated replacement RPC.
insert into public.course_quizzes(module_id,title,description,passing_score,attempts_allowed,is_published,position)
values ('20000000-0000-4000-8000-000000000001','Replacement family draft','Synthetic replacement',70,2,false,2)
returning id as replacement_quiz_id \gset
insert into public.quiz_questions(quiz_id,prompt,options,position)
values (:'replacement_quiz_id','Replacement question?','["Yes","No"]',1)
returning id as replacement_question_id \gset
insert into public.quiz_answer_keys(question_id,correct_option,explanation)
values (:'replacement_question_id',0,'Synthetic replacement key');
do $cross_family_guard$
declare v_replacement uuid;
begin
 select id into v_replacement from public.course_quizzes where title='Replacement family draft';
 begin
   perform public.publish_assessment_version(v_replacement);
   raise exception 'Expected cross-family publication guard';
 exception when others then
   if sqlerrm = 'Expected cross-family publication guard' then raise; end if;
   if sqlerrm not like 'Another assessment family is already published%' then raise; end if;
 end;
end $cross_family_guard$;
select id as current_active_quiz_id from public.course_quizzes where module_id='20000000-0000-4000-8000-000000000001' and is_published \gset
select id as replacement_quiz_id from public.course_quizzes where title='Replacement family draft' \gset
select public.replace_published_assessment_family(:'replacement_quiz_id',:'current_active_quiz_id');
do $cross_family_result$
declare v_replacement uuid; v_previous uuid;
begin
 select id into v_replacement from public.course_quizzes where title='Replacement family draft';
 select id into v_previous from public.course_quizzes where id <> v_replacement and module_id='20000000-0000-4000-8000-000000000001' and retired_at is not null order by retired_at desc limit 1;
 if not (select is_published and published_at is not null and retired_at is null from public.course_quizzes where id=v_replacement) then
   raise exception 'Cross-family replacement was not published';
 end if;
 if v_previous is null or not (select not is_published and retired_at is not null from public.course_quizzes where id=v_previous) then
   raise exception 'Previous family was not retired';
 end if;
 if (select count(*) from public.course_quizzes where module_id='20000000-0000-4000-8000-000000000001' and is_published) <> 1 then
   raise exception 'Module must have exactly one active published assessment after replacement';
 end if;
 if (select count(*) from public.quiz_attempts where quiz_id=v_previous) <> 1 then
   raise exception 'Historical attempt was not retained on the replaced quiz';
 end if;
end $cross_family_result$;
do $immutability$
begin
 begin
   update public.quiz_questions set prompt='tampered' where quiz_id='30000000-0000-4000-8000-000000000001';
   raise exception 'Expected legacy question update rejection';
 exception when others then
   if sqlerrm = 'Expected legacy question update rejection' then raise; end if;
 end;
 begin
   delete from public.course_modules where id='20000000-0000-4000-8000-000000000001';
   raise exception 'Expected protected module deletion rejection';
 exception when others then
   if sqlerrm = 'Expected protected module deletion rejection' then raise; end if;
 end;
 begin
   update public.quiz_attempts set score=0 where id='60000000-0000-4000-8000-000000000001';
   raise exception 'Expected attempt update rejection';
 exception when others then
   if sqlerrm = 'Expected attempt update rejection' then raise; end if;
 end;
end $immutability$;
do $account_delete$
declare v_attempt_count integer; v_score integer; v_anonymized timestamptz; v_feedback jsonb;
begin
 delete from auth.users where id='00000000-0000-4000-8000-000000000002';
 if exists (select 1 from auth.users where id='00000000-0000-4000-8000-000000000002') then
   raise exception 'Account deletion did not remove the auth user';
 end if;
 select count(*),max(score),max(anonymized_at)
 into v_attempt_count,v_score,v_anonymized
 from public.quiz_attempts a
 join assessment_test_context c on c.new_quiz_id=a.quiz_id
 where a.user_id is null;
 if v_attempt_count <> 1 then raise exception 'Assessment history was not retained as one anonymised attempt'; end if;
 if v_score <> 100 or v_anonymized is null then raise exception 'Anonymised attempt did not preserve score or anonymization timestamp'; end if;
 if (select count(*) from public.quiz_attempt_snapshots) <> 1 then
   raise exception 'Answer-bearing snapshot was lost during account deletion';
 end if;
 begin
   select public.get_quiz_attempt_feedback(id) into v_feedback
   from public.quiz_attempts a join assessment_test_context c on c.new_quiz_id=a.quiz_id
   where a.user_id is null;
   raise exception 'Expected deleted-account feedback access rejection';
 exception when others then
   if sqlerrm = 'Expected deleted-account feedback access rejection' then raise; end if;
   if sqlerrm not like 'Submitted attempt not found or access denied%' then raise; end if;
 end;
 begin
   update public.quiz_attempts set score=0
   where quiz_id=(select new_quiz_id from assessment_test_context);
   raise exception 'Expected anonymised attempt immutability guard';
 exception when others then
   if sqlerrm = 'Expected anonymised attempt immutability guard' then raise; end if;
   if sqlerrm not like 'Quiz attempt records are immutable%' then raise; end if;
 end;
end $account_delete$;
select 'PASS: versioning, immutable snapshots, protected feedback, anonymised account-deletion history retention and certificate-trigger invocation verified' as result;
