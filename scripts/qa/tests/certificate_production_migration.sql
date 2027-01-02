\set ON_ERROR_STOP on
-- Apply the review-only migration to a production-shaped disposable schema.

create or replace function public.check_course_certificate_eligibility_trigger()
returns trigger language plpgsql security definer set search_path=public as $$
declare v_user uuid; v_course uuid;
begin
 if tg_table_name='lesson_progress' then
  v_user:=new.user_id;
  select m.course_id into v_course from public.course_lessons l join public.course_modules m on m.id=l.module_id where l.id=new.lesson_id;
 elsif tg_table_name='quiz_attempts' then
  v_user:=new.user_id;
  select m.course_id into v_course from public.course_quizzes q join public.course_modules m on m.id=q.module_id where q.id=new.quiz_id;
 elsif tg_table_name='project_submissions' then
  v_user:=new.user_id; v_course:=new.course_id;
 elsif tg_table_name='project_reviews' then
  select s.user_id,s.course_id into v_user,v_course from public.project_submissions s where s.id=new.submission_id;
 end if;
 perform public.issue_course_certificate_if_eligible(v_user,v_course);
 return new;
end $$;
create trigger issue_certificate_after_lesson_progress after insert or update on public.lesson_progress for each row execute function public.check_course_certificate_eligibility_trigger();
create trigger issue_certificate_after_project_review after insert or update on public.project_reviews for each row execute function public.check_course_certificate_eligibility_trigger();
create trigger issue_certificate_after_project_submission after insert on public.project_submissions for each row execute function public.check_course_certificate_eligibility_trigger();
create trigger issue_certificate_after_quiz_attempt after insert on public.quiz_attempts for each row execute function public.check_course_certificate_eligibility_trigger();
create trigger enforce_course_certificate_eligibility before insert on public.certificates for each row execute function public.enforce_course_certificate_eligibility();

do $test$
declare
 learner uuid:='a1000000-0000-4000-8000-000000000001';
 admin_user uuid:='a2000000-0000-4000-8000-000000000002';
 c uuid; m uuid; l uuid; q uuid; s uuid;
 n int; i int; eligibility jsonb; manual_result jsonb; count_rows int;
begin
 if not has_function_privilege('authenticated','public.get_certificate_eligibility(uuid,uuid)','EXECUTE') then raise exception 'Authenticated role lost eligibility read RPC access'; end if;
 if has_function_privilege('anon','public.get_certificate_eligibility(uuid,uuid)','EXECUTE') then raise exception 'Anonymous role unexpectedly has eligibility read RPC access'; end if;
 if not has_function_privilege('authenticated','public.issue_course_certificate(uuid,uuid)','EXECUTE') then raise exception 'Authenticated role lost admin-gated manual RPC access'; end if;
 if has_function_privilege('anon','public.issue_course_certificate(uuid,uuid)','EXECUTE') then raise exception 'Anonymous role unexpectedly has manual RPC access'; end if;
 if has_function_privilege('authenticated','public._course_certificate_eligibility(uuid,uuid)','EXECUTE') then raise exception 'Authenticated role can call private eligibility helper'; end if;
 if has_function_privilege('authenticated','public._issue_course_certificate_shared(uuid,uuid)','EXECUTE') then raise exception 'Authenticated role can call private issuance helper'; end if;
 if has_function_privilege('authenticated','public.issue_course_certificate_if_eligible(uuid,uuid)','EXECUTE') then raise exception 'Authenticated role can call automatic certificate issuer directly'; end if;
 insert into auth.users(id) values(learner),(admin_user);
 insert into public.user_roles(user_id,role) values(admin_user,'admin');

 foreach n in array array[7,9,10] loop
  c:=gen_random_uuid();
  insert into public.courses(id,title) values(c,'Production-shaped '||n||' module course');
  insert into public.course_enrollments(user_id,course_id,status) values(learner,c,'active');

  for i in 1..n loop
   m:=gen_random_uuid();
   insert into public.course_modules(id,course_id,title,position) values(m,c,'Module '||i,i);
   l:=gen_random_uuid();
   insert into public.course_lessons(id,module_id,title,position) values(l,m,'Lesson '||i,1);
   insert into public.lesson_progress(user_id,lesson_id,completed_at) values(learner,l,now());
   q:=gen_random_uuid();
   insert into public.course_quizzes(id,module_id,title,is_published) values(q,m,'Quiz '||i,true);
   insert into public.quiz_attempts(user_id,quiz_id,passed) values(learner,q,true);
  end loop;

  s:=gen_random_uuid();
  insert into public.project_submissions(id,user_id,course_id) values(s,learner,c);
  insert into public.project_reviews(submission_id,reviewer_id,problem_score,prompt_score,usefulness_score,safety_score,reflection_score,feedback,passed)
   values(s,admin_user,20,20,20,15,20,'Passed QA fixture',true);

  select count(*) into count_rows from public.certificates where user_id=learner and course_id=c;
  if count_rows<>1 then raise exception 'Automatic trigger did not issue exactly one certificate for % modules (count=%)',n,count_rows; end if;

  perform set_config('request.jwt.claim.sub',admin_user::text,true);
  manual_result:=public.issue_course_certificate(c,learner);
  if manual_result->>'status'<>'already_issued' then raise exception 'Manual RPC did not return already_issued for % modules: %',n,manual_result; end if;

  perform set_config('request.jwt.claim.sub',learner::text,true);
  eligibility:=public.get_certificate_eligibility(c,learner);
  if not coalesce((eligibility->>'eligible')::boolean,false) then raise exception 'Learner read RPC says eligible learner is ineligible for % modules: %',n,eligibility; end if;

  -- A failed latest submission must block future eligibility, even if an older
  -- submission passed. The already-issued certificate is intentionally retained.
  s:=gen_random_uuid();
  insert into public.project_submissions(id,user_id,course_id,submitted_at,created_at)
   values(s,learner,c,now()+interval '1 minute',now()+interval '1 minute');
  insert into public.project_reviews(submission_id,reviewer_id,problem_score,prompt_score,usefulness_score,safety_score,reflection_score,feedback,passed)
   values(s,admin_user,20,20,20,20,20,'Latest review failed',false);
  eligibility:=public.get_certificate_eligibility(c,learner);
  if coalesce((eligibility->>'eligible')::boolean,true) then raise exception 'Latest failed capstone did not block eligibility for % modules',n; end if;
 end loop;

 -- Verify the insert guard rejects an enrolled learner with incomplete lessons.
 c:=gen_random_uuid();
 insert into public.courses(id,title) values(c,'Incomplete learner fixture');
 insert into public.course_enrollments(user_id,course_id,status) values(learner,c,'active');
 m:=gen_random_uuid();
 insert into public.course_modules(id,course_id,title,position) values(m,c,'Incomplete module',1);
 insert into public.course_lessons(id,module_id,title,position) values(gen_random_uuid(),m,'Not completed',1);
 perform set_config('request.jwt.claim.sub',admin_user::text,true);
 begin
  insert into public.certificates(user_id,course_id,certificate_code)
  values(learner,c,'IEA-TEST-INVALID-'||replace(gen_random_uuid()::text,'-',''));
  raise exception 'Insert guard unexpectedly allowed an ineligible certificate';
 exception when others then
  if sqlerrm like 'Insert guard unexpectedly%' then raise; end if;
  if sqlerrm not like 'Certificate cannot be issued:%' then raise; end if;
 end;
end
$test$;

select 'PASS: production-shaped migration, 7/9/10 module automatic trigger issuance, manual idempotency, learner eligibility RPC, latest-capstone policy and insert guard' as result;
