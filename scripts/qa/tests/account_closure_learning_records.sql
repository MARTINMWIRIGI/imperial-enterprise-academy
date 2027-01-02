\set ON_ERROR_STOP on
-- Active learner A and B can read only their own attempt and challenge history.
set role authenticated;
select set_config('request.jwt.claim.sub','a2000000-0000-4000-8000-000000000001',false);
do $alpha$
begin
 if (select count(*) from public.quiz_attempts)<>1 then raise exception 'A cannot see exactly one own quiz attempt'; end if;
 if (select count(*) from public.ai_challenge_enrollments)<>1 then raise exception 'A cannot see exactly one own AI enrolment'; end if;
 if (select count(*) from public.ai_challenge_daily_work)<>1 then raise exception 'A cannot see exactly one own AI daily record'; end if;
 if (select count(*) from public.ai_challenge_progress)<>1 then raise exception 'A cannot see exactly one own AI progress row'; end if;
 if exists(select 1 from public.quiz_attempts where user_id='a2000000-0000-4000-8000-000000000002') then raise exception 'A can see B quiz history'; end if;
end $alpha$;
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub','a2000000-0000-4000-8000-000000000002',false);
do $beta$
begin
 if (select count(*) from public.quiz_attempts)<>1 then raise exception 'B cannot see exactly one own quiz attempt'; end if;
 if exists(select 1 from public.ai_challenge_daily_work where reflection like '%ALPHA%') then raise exception 'B can see A AI reflection'; end if;
end $beta$;
reset role;

-- Capture immutable academic values before closure, then simulate the approved
-- synthetic closure sequence: redact reflection, close subject, detach Auth FK.
create temporary table retained_baseline as
select a.id,a.score,a.passed,a.answers,a.attempt_snapshot,a.submitted_at
from public.quiz_attempts a
where a.retained_subject_id='b2000000-0000-4000-8000-000000000001';
update public.ai_challenge_daily_work
set reflection=null
where retained_subject_id='b2000000-0000-4000-8000-000000000001';
update public.retained_subjects set state='closed' where id='b2000000-0000-4000-8000-000000000001';
delete from auth.users where id='a2000000-0000-4000-8000-000000000001';

do $retention$
begin
 if not exists(select 1 from public.quiz_attempts a join retained_baseline b using(id)
   where a.user_id is null and a.score=b.score and a.passed=b.passed
   and a.answers=b.answers and a.attempt_snapshot=b.attempt_snapshot and a.submitted_at=b.submitted_at) then
   raise exception 'Quiz attempt, score, answers, timestamp or immutable snapshot was not retained unchanged';
 end if;
 if not exists(select 1 from public.retained_subjects where id='b2000000-0000-4000-8000-000000000001' and auth_user_id is null and state='closed') then
   raise exception 'Retained subject not detached and closed';
 end if;
 if not exists(select 1 from public.ai_challenge_enrollments where retained_subject_id='b2000000-0000-4000-8000-000000000001' and user_id is null) then
   raise exception 'AI challenge enrolment not retained';
 end if;
 if not exists(select 1 from public.ai_challenge_daily_work where retained_subject_id='b2000000-0000-4000-8000-000000000001' and user_id is null and completed and completed_at is not null and reflection is null) then
   raise exception 'AI daily completion metadata not retained or reflection not redacted';
 end if;
 if not exists(select 1 from public.ai_challenge_progress where retained_subject_id='b2000000-0000-4000-8000-000000000001' and user_id is null and current_day=2 and completed_days=1) then
   raise exception 'AI challenge progress not retained';
 end if;
 if exists(select 1 from public.ai_challenge_daily_work where reflection like '%SYNTHETIC_PII_ALPHA%') then
   raise exception 'Synthetic personal reflection marker survived closure';
 end if;
end $retention$;

-- The other active learner must not gain access to the closed subject.
set role authenticated;
select set_config('request.jwt.claim.sub','a2000000-0000-4000-8000-000000000002',false);
do $isolation_after$
begin
 if exists(select 1 from public.quiz_attempts where retained_subject_id='b2000000-0000-4000-8000-000000000001') then raise exception 'B can read A closed quiz history'; end if;
 if exists(select 1 from public.ai_challenge_enrollments where retained_subject_id='b2000000-0000-4000-8000-000000000001') then raise exception 'B can read A closed AI enrolment'; end if;
 if exists(select 1 from public.ai_challenge_daily_work where retained_subject_id='b2000000-0000-4000-8000-000000000001') then raise exception 'B can read A closed AI daily work'; end if;
 if exists(select 1 from public.ai_challenge_progress where retained_subject_id='b2000000-0000-4000-8000-000000000001') then raise exception 'B can read A closed AI progress'; end if;
end $isolation_after$;
reset role;
select 'PASS: synthetic quiz attempts/snapshots and AI challenge history survive Auth deletion with reflection redaction and cross-learner isolation' as result;
