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
