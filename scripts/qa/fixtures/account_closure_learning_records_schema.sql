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

create table public.retained_subjects(
 id uuid primary key,
 auth_user_id uuid unique references auth.users(id) on delete set null,
 state text not null check(state in ('active','closing','closed'))
);
create table public.quiz_attempts(
 id uuid primary key default gen_random_uuid(),
 user_id uuid references auth.users(id) on delete set null,
 retained_subject_id uuid not null references public.retained_subjects(id),
 quiz_ref text not null,
 answers jsonb not null,
 score integer not null check(score between 0 and 100),
 passed boolean not null,
 submitted_at timestamptz not null,
 attempt_snapshot jsonb not null
);
create table public.ai_challenge_enrollments(
 id uuid primary key default gen_random_uuid(),
 user_id uuid references auth.users(id) on delete set null,
 retained_subject_id uuid not null references public.retained_subjects(id),
 challenge_ref text not null,
 enrolled_at timestamptz not null
);
create table public.ai_challenge_daily_work(
 id uuid primary key default gen_random_uuid(),
 user_id uuid references auth.users(id) on delete set null,
 retained_subject_id uuid not null references public.retained_subjects(id),
 challenge_ref text not null,
 day_number integer not null,
 completed boolean not null,
 completed_at timestamptz,
 reflection text,
 unique(retained_subject_id,challenge_ref,day_number)
);
create table public.ai_challenge_progress(
 id uuid primary key default gen_random_uuid(),
 user_id uuid references auth.users(id) on delete set null,
 retained_subject_id uuid not null references public.retained_subjects(id),
 challenge_ref text not null,
 current_day integer not null,
 completed_days integer not null,
 updated_at timestamptz not null
);
insert into auth.users values
 ('a2000000-0000-4000-8000-000000000001'),
 ('a2000000-0000-4000-8000-000000000002');
insert into public.retained_subjects values
 ('b2000000-0000-4000-8000-000000000001','a2000000-0000-4000-8000-000000000001','active'),
 ('b2000000-0000-4000-8000-000000000002','a2000000-0000-4000-8000-000000000002','active');
insert into public.quiz_attempts(user_id,retained_subject_id,quiz_ref,answers,score,passed,submitted_at,attempt_snapshot) values
 ('a2000000-0000-4000-8000-000000000001','b2000000-0000-4000-8000-000000000001','synthetic-quiz-1','{"q1":1}'::jsonb,80,true,'2027-01-01T10:00:00Z','{"version":"v1","questions":[{"prompt":"Synthetic question","options":["A","B"],"correct_option":1,"explanation":"Synthetic explanation"}]}'::jsonb),
 ('a2000000-0000-4000-8000-000000000002','b2000000-0000-4000-8000-000000000002','synthetic-quiz-1','{"q1":0}'::jsonb,40,false,'2027-01-01T11:00:00Z','{"version":"v1","questions":[{"prompt":"Synthetic question","options":["A","B"],"correct_option":1,"explanation":"Synthetic explanation"}]}'::jsonb);
insert into public.ai_challenge_enrollments(user_id,retained_subject_id,challenge_ref,enrolled_at) values
 ('a2000000-0000-4000-8000-000000000001','b2000000-0000-4000-8000-000000000001','synthetic-ai-challenge','2027-01-01T09:00:00Z'),
 ('a2000000-0000-4000-8000-000000000002','b2000000-0000-4000-8000-000000000002','synthetic-ai-challenge','2027-01-01T09:30:00Z');
insert into public.ai_challenge_daily_work(user_id,retained_subject_id,challenge_ref,day_number,completed,completed_at,reflection) values
 ('a2000000-0000-4000-8000-000000000001','b2000000-0000-4000-8000-000000000001','synthetic-ai-challenge',1,true,'2027-01-01T12:00:00Z','SYNTHETIC_PII_ALPHA reflection'),
 ('a2000000-0000-4000-8000-000000000002','b2000000-0000-4000-8000-000000000002','synthetic-ai-challenge',1,true,'2027-01-01T12:30:00Z','SYNTHETIC_PII_BETA reflection');
insert into public.ai_challenge_progress(user_id,retained_subject_id,challenge_ref,current_day,completed_days,updated_at) values
 ('a2000000-0000-4000-8000-000000000001','b2000000-0000-4000-8000-000000000001','synthetic-ai-challenge',2,1,'2027-01-01T12:00:00Z'),
 ('a2000000-0000-4000-8000-000000000002','b2000000-0000-4000-8000-000000000002','synthetic-ai-challenge',2,1,'2027-01-01T12:30:00Z');

alter table public.retained_subjects enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.ai_challenge_enrollments enable row level security;
alter table public.ai_challenge_daily_work enable row level security;
alter table public.ai_challenge_progress enable row level security;
revoke all on public.retained_subjects,public.quiz_attempts,public.ai_challenge_enrollments,public.ai_challenge_daily_work,public.ai_challenge_progress from anon,authenticated;
grant select on public.retained_subjects,public.quiz_attempts,public.ai_challenge_enrollments,public.ai_challenge_daily_work,public.ai_challenge_progress to authenticated;
create policy "Active subject self read" on public.retained_subjects for select to authenticated using(auth_user_id=auth.uid() and state='active');
create policy "Own active quiz attempts" on public.quiz_attempts for select to authenticated using(exists(select 1 from public.retained_subjects s where s.id=retained_subject_id and s.auth_user_id=auth.uid() and s.state='active'));
create policy "Own active AI challenge enrolments" on public.ai_challenge_enrollments for select to authenticated using(exists(select 1 from public.retained_subjects s where s.id=retained_subject_id and s.auth_user_id=auth.uid() and s.state='active'));
create policy "Own active AI daily work" on public.ai_challenge_daily_work for select to authenticated using(exists(select 1 from public.retained_subjects s where s.id=retained_subject_id and s.auth_user_id=auth.uid() and s.state='active'));
create policy "Own active AI progress" on public.ai_challenge_progress for select to authenticated using(exists(select 1 from public.retained_subjects s where s.id=retained_subject_id and s.auth_user_id=auth.uid() and s.state='active'));
