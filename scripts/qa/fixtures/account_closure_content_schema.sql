\set ON_ERROR_STOP on
create extension if not exists pgcrypto;
do $roles$ begin
 if not exists(select 1 from pg_roles where rolname='anon') then create role anon nologin; end if;
 if not exists(select 1 from pg_roles where rolname='authenticated') then create role authenticated nologin; end if;
end $roles$;
create schema if not exists auth;
create table auth.users(id uuid primary key);
create or replace function auth.uid() returns uuid language sql stable as $$
 select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
$$;
grant usage on schema auth to authenticated;
grant execute on function auth.uid() to authenticated;
insert into auth.users values
 ('a3000000-0000-4000-8000-000000000001'),
 ('a3000000-0000-4000-8000-000000000002'),
 ('a3000000-0000-4000-8000-000000000003');
create table public.retained_subjects(
 id uuid primary key,
 auth_user_id uuid unique references auth.users(id) on delete set null,
 state text not null check(state in ('active','closing','closed'))
);
insert into public.retained_subjects values
 ('b3000000-0000-4000-8000-000000000001','a3000000-0000-4000-8000-000000000001','active'),
 ('b3000000-0000-4000-8000-000000000002','a3000000-0000-4000-8000-000000000002','active');
create table public.learner_reader_data(
 retained_subject_id uuid primary key references public.retained_subjects(id),
 user_id uuid references auth.users(id) on delete set null,
 reader_state jsonb not null
);
create table public.learner_weekly_missions(
 retained_subject_id uuid not null references public.retained_subjects(id),
 user_id uuid references auth.users(id) on delete set null,
 week_start date not null,
 completed_count integer not null,
 completed_at timestamptz,
 primary key(retained_subject_id,week_start)
);
create table public.learner_portfolio_items(
 id uuid primary key default gen_random_uuid(),
 retained_subject_id uuid not null references public.retained_subjects(id),
 user_id uuid references auth.users(id) on delete set null,
 title text,
 skill text,
 outcome text,
 completed_at timestamptz not null
);
create table public.project_submissions(
 id uuid primary key default gen_random_uuid(),
 retained_subject_id uuid not null references public.retained_subjects(id),
 user_id uuid references auth.users(id) on delete set null,
 course_ref text not null,
 submitted_at timestamptz not null,
 problem_statement text,
 prompt_text text,
 output_description text,
 output_link text,
 fact_check_notes text,
 reflection text,
 status text not null
);
create table public.project_reviews(
 submission_id uuid primary key references public.project_submissions(id),
 reviewer_id uuid not null references auth.users(id) on delete restrict,
 score integer not null check(score between 0 and 100),
 feedback text,
 reviewed_at timestamptz not null
);
create table public.academy_community_posts(
 id uuid primary key default gen_random_uuid(),
 retained_subject_id uuid not null references public.retained_subjects(id),
 user_id uuid references auth.users(id) on delete set null,
 body text,
 moderation_status text not null,
 created_at timestamptz not null
);
create table public.academy_community_replies(
 id uuid primary key default gen_random_uuid(),
 post_id uuid not null references public.academy_community_posts(id),
 retained_subject_id uuid not null references public.retained_subjects(id),
 user_id uuid references auth.users(id) on delete set null,
 body text,
 created_at timestamptz not null
);
create table public.academy_community_reports(
 id uuid primary key default gen_random_uuid(),
 retained_subject_id uuid not null references public.retained_subjects(id),
 reporter_id uuid references auth.users(id) on delete set null,
 details text,
 moderation_status text not null,
 created_at timestamptz not null
);
insert into public.learner_reader_data values
 ('b3000000-0000-4000-8000-000000000001','a3000000-0000-4000-8000-000000000001','{"lesson_progress":{"lesson-1":true},"preferences":{"font_size":"large"},"notes":["SYNTHETIC_PII_ALPHA"],"bookmarks":[{"url":"https://example.invalid/private-alpha","label":"SYNTHETIC_PII_ALPHA"}]}'::jsonb),
 ('b3000000-0000-4000-8000-000000000002','a3000000-0000-4000-8000-000000000002','{"lesson_progress":{"lesson-1":true},"preferences":{"font_size":"medium"},"notes":["SYNTHETIC_PII_BETA"]}'::jsonb);
insert into public.learner_weekly_missions values
 ('b3000000-0000-4000-8000-000000000001','a3000000-0000-4000-8000-000000000001','2026-12-28',3,'2027-01-01T08:00:00Z'),
 ('b3000000-0000-4000-8000-000000000002','a3000000-0000-4000-8000-000000000002','2026-12-28',2,'2027-01-01T08:30:00Z');
insert into public.learner_portfolio_items(retained_subject_id,user_id,title,skill,outcome,completed_at) values
 ('b3000000-0000-4000-8000-000000000001','a3000000-0000-4000-8000-000000000001','SYNTHETIC_PII_ALPHA portfolio','Web design','Built private client site','2027-01-01T09:00:00Z');
insert into public.project_submissions(retained_subject_id,user_id,course_ref,submitted_at,problem_statement,prompt_text,output_description,output_link,fact_check_notes,reflection,status)
values ('b3000000-0000-4000-8000-000000000001','a3000000-0000-4000-8000-000000000001','synthetic-course','2027-01-01T10:00:00Z','SYNTHETIC_PII_ALPHA problem','SYNTHETIC_PII_ALPHA prompt','SYNTHETIC_PII_ALPHA output','https://example.invalid/private-alpha','SYNTHETIC_PII_ALPHA factcheck','SYNTHETIC_PII_ALPHA reflection','reviewed')
returning id as submission_id \gset
insert into auth.users values ('a3000000-0000-4000-8000-000000000004');
insert into public.project_reviews values (:'submission_id','a3000000-0000-4000-8000-000000000004',88,'SYNTHETIC_PII_ALPHA reviewer feedback','2027-01-01T11:00:00Z');
insert into public.academy_community_posts(retained_subject_id,user_id,body,moderation_status,created_at)
values ('b3000000-0000-4000-8000-000000000001','a3000000-0000-4000-8000-000000000001','SYNTHETIC_PII_ALPHA community post','approved','2027-01-01T12:00:00Z')
returning id as post_id \gset
insert into public.academy_community_replies(post_id,retained_subject_id,user_id,body,created_at)
values (:'post_id','b3000000-0000-4000-8000-000000000001','a3000000-0000-4000-8000-000000000001','SYNTHETIC_PII_ALPHA reply','2027-01-01T12:30:00Z');
insert into public.academy_community_reports(retained_subject_id,reporter_id,details,moderation_status,created_at)
values ('b3000000-0000-4000-8000-000000000001','a3000000-0000-4000-8000-000000000001','SYNTHETIC_PII_ALPHA report details','resolved','2027-01-01T13:00:00Z');

alter table public.retained_subjects enable row level security;
alter table public.learner_reader_data enable row level security;
alter table public.learner_weekly_missions enable row level security;
alter table public.learner_portfolio_items enable row level security;
alter table public.project_submissions enable row level security;
alter table public.academy_community_posts enable row level security;
alter table public.academy_community_replies enable row level security;
alter table public.academy_community_reports enable row level security;
revoke all on public.retained_subjects,public.learner_reader_data,public.learner_weekly_missions,public.learner_portfolio_items,public.project_submissions,public.academy_community_posts,public.academy_community_replies,public.academy_community_reports from anon,authenticated;
grant select on public.retained_subjects,public.learner_reader_data,public.learner_weekly_missions,public.learner_portfolio_items,public.project_submissions,public.academy_community_posts,public.academy_community_replies,public.academy_community_reports to authenticated;
create policy "Active learner subject self read" on public.retained_subjects for select to authenticated using(auth_user_id=auth.uid() and state='active');
create policy "Active learner reader data" on public.learner_reader_data for select to authenticated using(exists(select 1 from public.retained_subjects s where s.id=retained_subject_id and s.auth_user_id=auth.uid() and s.state='active'));
create policy "Active learner weekly missions" on public.learner_weekly_missions for select to authenticated using(exists(select 1 from public.retained_subjects s where s.id=retained_subject_id and s.auth_user_id=auth.uid() and s.state='active'));
create policy "Active learner portfolio" on public.learner_portfolio_items for select to authenticated using(exists(select 1 from public.retained_subjects s where s.id=retained_subject_id and s.auth_user_id=auth.uid() and s.state='active'));
create policy "Active learner submissions" on public.project_submissions for select to authenticated using(exists(select 1 from public.retained_subjects s where s.id=retained_subject_id and s.auth_user_id=auth.uid() and s.state='active'));
create policy "Active learner posts" on public.academy_community_posts for select to authenticated using(exists(select 1 from public.retained_subjects s where s.id=retained_subject_id and s.auth_user_id=auth.uid() and s.state='active'));
create policy "Active learner replies" on public.academy_community_replies for select to authenticated using(exists(select 1 from public.retained_subjects s where s.id=retained_subject_id and s.auth_user_id=auth.uid() and s.state='active'));
create policy "Active learner reports" on public.academy_community_reports for select to authenticated using(exists(select 1 from public.retained_subjects s where s.id=retained_subject_id and s.auth_user_id=auth.uid() and s.state='active'));
