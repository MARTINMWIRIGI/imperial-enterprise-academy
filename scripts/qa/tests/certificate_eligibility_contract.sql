\set ON_ERROR_STOP on
-- Exercise the proposed contract on 7-, 9- and 10-module course structures.
do $tests$
declare
 u uuid:='90000000-0000-4000-8000-000000000001';
 c uuid; m uuid; l uuid; q uuid; s uuid;
 n int; i int; j int;
begin
 insert into auth.users values(u);
 foreach n in array array[7,9,10] loop
  c:=gen_random_uuid();
  insert into public.courses values(c,'fixture '||n||' modules');
  insert into public.course_enrollments values(u,c,'active');
  for i in 1..n loop
   m:=gen_random_uuid();
   insert into public.course_modules values(m,c,i);
   l:=gen_random_uuid();
   insert into public.course_lessons values(l,m);
   insert into public.lesson_progress values(u,l,now());
   q:=gen_random_uuid();
   insert into public.course_quizzes values(q,m,true);
   insert into public.quiz_attempts values(u,q,true);
  end loop;
  s:=gen_random_uuid();
  insert into public.project_submissions(id,user_id,course_id,submitted_at) values(s,u,c,now());
  insert into public.project_reviews values(s,true,12);
  if not public.proposed_certificate_eligible(u,c) then
   raise exception 'Eligible % module course incorrectly rejected',n;
  end if;
  -- A lesson progress row without completed_at must not count as complete.
  update public.lesson_progress set completed_at=null where user_id=u and lesson_id=l;
  if public.proposed_certificate_eligible(u,c) then
   raise exception 'Incomplete lesson progress incorrectly passed for % module course',n;
  end if;
  update public.lesson_progress set completed_at=now() where user_id=u and lesson_id=l;
  -- A newly published quiz without a passing attempt must block eligibility.
  insert into public.course_quizzes values(gen_random_uuid(),m,true);
  if public.proposed_certificate_eligible(u,c) then
   raise exception 'Unpassed published assessment did not block % module course',n;
  end if;
  -- A failed latest capstone review must block eligibility.
  delete from public.course_quizzes where module_id=m and is_published and id not in
    (select quiz_id from public.quiz_attempts where passed);
  -- Restore the published assessment to keep the test's later state explicit.
  insert into public.course_quizzes values(gen_random_uuid(),m,true);
  -- The preceding unpassed quiz remains; remove all quizzes without a pass to isolate capstone.
  delete from public.course_quizzes qx where qx.module_id=m and not exists
    (select 1 from public.quiz_attempts a where a.quiz_id=qx.id and a.user_id=u and a.passed);
  if not public.proposed_certificate_eligible(u,c) then
   raise exception 'Passing course became ineligible after removing unpassed test quiz';
  end if;
  insert into public.project_submissions(id,user_id,course_id,submitted_at) values(gen_random_uuid(),u,c,now()+interval '1 second') returning id into s;
  insert into public.project_reviews values(s,false,20);
  if public.proposed_certificate_eligible(u,c) then
   raise exception 'Failed latest capstone review did not block % module course',n;
  end if;
  update public.course_enrollments set status='cancelled' where user_id=u and course_id=c;
  if public.proposed_certificate_eligible(u,c) then
   raise exception 'Cancelled enrolment incorrectly passed for % module course',n;
  end if;
  update public.course_enrollments set status='active' where user_id=u and course_id=c;
 end loop;
end
$tests$;
select 'PASS: proposed certificate eligibility is independent of 7/9/10 module counts and enforces completed lessons, active enrolment, published-quiz passes and latest-capstone review' as result;
