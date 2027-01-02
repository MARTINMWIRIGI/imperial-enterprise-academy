\set ON_ERROR_STOP on
set role authenticated;
select set_config('request.jwt.claim.sub','a3000000-0000-4000-8000-000000000001',false);
do $alpha$
begin
 if (select count(*) from public.learner_reader_data)<>1 then raise exception 'A reader-data isolation failed'; end if;
 if (select count(*) from public.learner_weekly_missions)<>1 then raise exception 'A weekly-mission isolation failed'; end if;
 if (select count(*) from public.project_submissions)<>1 then raise exception 'A project-submission isolation failed'; end if;
 if exists(select 1 from public.academy_community_posts where body like '%BETA%') then raise exception 'A can see B community content'; end if;
end $alpha$;
reset role;

-- Synthetic policy simulation: remove learner-authored free text and direct links,
-- preserve non-identifying progress, scores, workflow states and staff attribution.
update public.learner_reader_data
set reader_state=jsonb_set(
  jsonb_set(
    jsonb_set(reader_state,'{notes}','[]'::jsonb,true),
    '{bookmarks}','[]'::jsonb,true),
  '{preferences}',coalesce(reader_state->'preferences','{}'::jsonb),true)
where retained_subject_id='b3000000-0000-4000-8000-000000000001';
update public.learner_portfolio_items set title=null,skill=null,outcome=null where retained_subject_id='b3000000-0000-4000-8000-000000000001';
update public.project_submissions set problem_statement=null,prompt_text=null,output_description=null,output_link=null,fact_check_notes=null,reflection=null where retained_subject_id='b3000000-0000-4000-8000-000000000001';
update public.project_reviews set feedback=null where submission_id in (select id from public.project_submissions where retained_subject_id='b3000000-0000-4000-8000-000000000001');
update public.academy_community_posts set body=null where retained_subject_id='b3000000-0000-4000-8000-000000000001';
update public.academy_community_replies set body=null where retained_subject_id='b3000000-0000-4000-8000-000000000001';
update public.academy_community_reports set details=null where retained_subject_id='b3000000-0000-4000-8000-000000000001';
update public.retained_subjects set state='closed' where id='b3000000-0000-4000-8000-000000000001';
delete from auth.users where id='a3000000-0000-4000-8000-000000000001';

do $redaction$
begin
 if not exists(select 1 from public.learner_reader_data where retained_subject_id='b3000000-0000-4000-8000-000000000001' and user_id is null and reader_state->'lesson_progress'->>'lesson-1'='true' and reader_state->'notes'='[]'::jsonb and reader_state->'bookmarks'='[]'::jsonb) then raise exception 'Reader progress not retained or reader notes/bookmarks not redacted'; end if;
 if not exists(select 1 from public.learner_weekly_missions where retained_subject_id='b3000000-0000-4000-8000-000000000001' and user_id is null and completed_count=3 and completed_at is not null) then raise exception 'Weekly mission history not retained'; end if;
 if not exists(select 1 from public.learner_portfolio_items where retained_subject_id='b3000000-0000-4000-8000-000000000001' and user_id is null and completed_at is not null and title is null and skill is null and outcome is null) then raise exception 'Portfolio metadata not retained or free text not redacted'; end if;
 if not exists(select 1 from public.project_submissions where retained_subject_id='b3000000-0000-4000-8000-000000000001' and user_id is null and status='reviewed' and submitted_at is not null and output_link is null and reflection is null) then raise exception 'Project metadata not retained or personal content not redacted'; end if;
 if not exists(select 1 from public.project_reviews r join public.project_submissions s on s.id=r.submission_id where s.retained_subject_id='b3000000-0000-4000-8000-000000000001' and r.score=88 and r.feedback is null and r.reviewer_id='a3000000-0000-4000-8000-000000000004') then raise exception 'Review score or separate staff attribution not preserved'; end if;
 if not exists(select 1 from public.academy_community_posts where retained_subject_id='b3000000-0000-4000-8000-000000000001' and user_id is null and body is null and moderation_status='approved') then raise exception 'Community moderation state not retained or author content not redacted'; end if;
 if not exists(select 1 from public.academy_community_replies where retained_subject_id='b3000000-0000-4000-8000-000000000001' and user_id is null and body is null) then raise exception 'Community reply metadata not retained or content not redacted'; end if;
 if not exists(select 1 from public.academy_community_reports where retained_subject_id='b3000000-0000-4000-8000-000000000001' and reporter_id is null and details is null and moderation_status='resolved') then raise exception 'Moderation report state not retained or reporter details not redacted'; end if;
 if exists(select 1 from public.learner_reader_data::text where false) then raise exception 'unreachable'; end if;
 if position('SYNTHETIC_PII_ALPHA' in (
   coalesce((select reader_state::text from public.learner_reader_data where retained_subject_id='b3000000-0000-4000-8000-000000000001'),'')||
   coalesce((select title||skill||outcome from public.learner_portfolio_items where retained_subject_id='b3000000-0000-4000-8000-000000000001'),'')||
   coalesce((select problem_statement||prompt_text||output_description||output_link||fact_check_notes||reflection from public.project_submissions where retained_subject_id='b3000000-0000-4000-8000-000000000001'),'')||
   coalesce((select feedback from public.project_reviews r join public.project_submissions s on s.id=r.submission_id where s.retained_subject_id='b3000000-0000-4000-8000-000000000001'),'')||
   coalesce((select body from public.academy_community_posts where retained_subject_id='b3000000-0000-4000-8000-000000000001'),'')||
   coalesce((select body from public.academy_community_replies where retained_subject_id='b3000000-0000-4000-8000-000000000001'),'')||
   coalesce((select details from public.academy_community_reports where retained_subject_id='b3000000-0000-4000-8000-000000000001'),'')
 ) )>0 then raise exception 'Synthetic PII marker survived in retained content'; end if;
end $redaction$;
-- A closed learner's rows are not visible to the other active learner.
set role authenticated;
select set_config('request.jwt.claim.sub','a3000000-0000-4000-8000-000000000002',false);
do $closed_isolation$
begin
 if exists(select 1 from public.learner_reader_data where retained_subject_id='b3000000-0000-4000-8000-000000000001') then raise exception 'B can see closed reader data'; end if;
 if exists(select 1 from public.project_submissions where retained_subject_id='b3000000-0000-4000-8000-000000000001') then raise exception 'B can see closed project history'; end if;
 if exists(select 1 from public.academy_community_posts where retained_subject_id='b3000000-0000-4000-8000-000000000001') then raise exception 'B can see closed community content'; end if;
end $closed_isolation$;
reset role;
-- Staff identity is a separate FK and blocks its own deletion while reviewer attribution exists.
do $staff_guard$
begin
 begin
  delete from auth.users where id='a3000000-0000-4000-8000-000000000004';
  raise exception 'Expected staff reviewer FK to block staff deletion';
 exception when foreign_key_violation then null;
 end;
end $staff_guard$;
select 'PASS: synthetic reader, missions, portfolio, project, community and staff attribution retention/redaction' as result;
