\set ON_ERROR_STOP on
-- Synthetic-only certificate privacy contract.
do $contract$
declare r jsonb;
begin
 r:=public.verify_course_certificate('IEA-SYNTH-2027-0001');
 if not coalesce((r->>'valid')::boolean,false) then raise exception 'Valid synthetic certificate did not verify'; end if;
 if r ? 'learner_name' or r ? 'email' or r ? 'user_id' or r ? 'retained_subject_id' or r ? 'file_path' then
   raise exception 'Public verification exposed a direct or internal identifier: %',r;
 end if;
 if r->>'course_title'<>'Synthetic Web Foundations' then raise exception 'Course title missing from verification'; end if;
 if r->>'issued_at' is null then raise exception 'Issue date missing from verification'; end if;
 if coalesce((public.verify_course_certificate('UNKNOWN-SYNTH-CODE')->>'valid')::boolean,true) then
   raise exception 'Unknown certificate code should return invalid';
 end if;
 if coalesce((public.verify_course_certificate(null)->>'valid')::boolean,true) then
   raise exception 'Null certificate code should return invalid';
 end if;
end $contract$;
-- Anonymous role can use only the narrow verification RPC, not underlying records.
set role anon;
do $anon$
declare r jsonb;
begin
 r:=public.verify_course_certificate('IEA-SYNTH-2027-0001');
 if not coalesce((r->>'valid')::boolean,false) then raise exception 'Anonymous verification failed'; end if;
 if has_table_privilege(current_user,'public.certificates','SELECT') then raise exception 'Anonymous role can select certificate table'; end if;
end $anon$;
reset role;
-- Active-subject isolation and closed-subject retention.
set role authenticated;
select set_config('request.jwt.claim.sub','a1000000-0000-4000-8000-000000000001',false);
do $learner_alpha$
begin
 if (select count(*) from public.lesson_progress)<>1 then raise exception 'Learner A did not see exactly their own active progress'; end if;
 if exists(select 1 from public.lesson_progress where lesson_ref='synthetic-lesson-beta') then raise exception 'Learner A can see learner B progress'; end if;
end $learner_alpha$;
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub','a1000000-0000-4000-8000-000000000002',false);
do $learner_beta$
begin
 if (select count(*) from public.lesson_progress)<>1 then raise exception 'Learner B did not see exactly their own active progress'; end if;
 if exists(select 1 from public.lesson_progress where lesson_ref='synthetic-lesson-alpha') then raise exception 'Learner B can see learner A progress'; end if;
end $learner_beta$;
reset role;
-- Delete synthetic learner A's Auth identity; retained progress survives but becomes inaccessible.
delete from auth.users where id='a1000000-0000-4000-8000-000000000001';
do $retained$
begin
 if not exists(select 1 from public.lesson_progress where lesson_ref='synthetic-lesson-alpha' and user_id is null) then
   raise exception 'Academic progress was not retained and detached from deleted Auth identity';
 end if;
 if not exists(select 1 from public.retained_subjects where id='c1000000-0000-4000-8000-000000000001' and auth_user_id is null) then
   raise exception 'Retained subject still points to deleted Auth identity';
 end if;
end $retained$;
set role authenticated;
select set_config('request.jwt.claim.sub','a1000000-0000-4000-8000-000000000002',false);
do $closed_subject$
begin
 if exists(select 1 from public.lesson_progress where lesson_ref='synthetic-lesson-alpha') then
   raise exception 'Another learner can read closed subject history';
 end if;
end $closed_subject$;
reset role;

-- Simulate account identity/profile removal. Certificate verification must continue.
delete from auth.users where id='a1000000-0000-4000-8000-000000000001';
do $after_delete$
declare r jsonb;
begin
 if exists(select 1 from public.profiles where id='a1000000-0000-4000-8000-000000000001') then raise exception 'Profile was not deleted'; end if;
 if (select user_id from public.certificates where certificate_code='IEA-SYNTH-2027-0001') is not null then raise exception 'Certificate Auth link was not cleared'; end if;
 r:=public.verify_course_certificate('IEA-SYNTH-2027-0001');
 if not coalesce((r->>'valid')::boolean,false) then raise exception 'Certificate verification broke after profile/Auth deletion'; end if;
 if r ? 'learner_name' then raise exception 'Holder identity leaked after closure'; end if;
end $after_delete$;
select 'PASS: synthetic certificate verification remains valid after profile/Auth deletion and discloses no learner identity' as result;

-- Closure redaction runs under an explicit transaction-local guard and must not invoke auto-issuance.
do $closure_trigger_guard$
declare before_count integer;
begin
 select count(*) into before_count from public.synthetic_certificate_issue_events;
 perform set_config('academy.account_closure','on',true);
 update public.lesson_progress
 set lesson_ref='[redacted]'
 where retained_subject_id='c1000000-0000-4000-8000-000000000001';
 if (select count(*) from public.synthetic_certificate_issue_events)<>before_count then
   raise exception 'Closure redaction unexpectedly invoked automatic certificate issuance';
 end if;
 perform set_config('academy.account_closure','off',true);
end
$closure_trigger_guard$;
