\set ON_ERROR_STOP on
create extension if not exists pgcrypto;
do $roles$ begin
  if not exists (select 1 from pg_roles where rolname='anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname='authenticated') then create role authenticated nologin; end if;
  if not exists (select 1 from pg_roles where rolname='service_role') then create role service_role nologin bypassrls; end if;
end $roles$;
create schema if not exists auth;
create table auth.users(id uuid primary key);
create or replace function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid
$$;
create table public.courses(id uuid primary key default gen_random_uuid(), title text not null);
create table public.course_modules(
 id uuid primary key default gen_random_uuid(),
 course_id uuid not null references public.courses(id) on delete cascade,
 title text not null
);
create table public.course_quizzes(
 id uuid primary key default gen_random_uuid(),
 module_id uuid not null references public.course_modules(id) on delete cascade,
 title text not null,
 description text,
 passing_score integer not null default 70,
 attempts_allowed integer not null default 2,
 is_published boolean not null default false,
 position integer not null default 1,
 updated_at timestamptz not null default now()
);
create table public.quiz_questions(
 id uuid primary key default gen_random_uuid(),
 quiz_id uuid not null references public.course_quizzes(id) on delete cascade,
 prompt text not null,
 options jsonb not null,
 position integer not null
);
create table public.quiz_answer_keys(
 id uuid primary key default gen_random_uuid(),
 question_id uuid not null references public.quiz_questions(id) on delete cascade,
 correct_option integer not null,
 explanation text
);
create table public.quiz_attempts(
 id uuid primary key default gen_random_uuid(),
 quiz_id uuid not null references public.course_quizzes(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 score integer not null default 0,
 created_at timestamptz not null default now()
);
create table public.user_roles(user_id uuid not null references auth.users(id) on delete cascade, role text not null);
insert into auth.users(id) values
 ('00000000-0000-4000-8000-000000000001'),
 ('00000000-0000-4000-8000-000000000002'),
 ('00000000-0000-4000-8000-000000000003');
grant select on public.user_roles to authenticated;
insert into public.user_roles(user_id,role) values ('00000000-0000-4000-8000-000000000001','admin');
insert into public.courses(id,title) values ('10000000-0000-4000-8000-000000000001','Synthetic test course');
insert into public.course_modules(id,course_id,title) values ('20000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','Synthetic module');
insert into public.course_quizzes(id,module_id,title,description,passing_score,attempts_allowed,is_published,position)
values ('30000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000001','Legacy assessment','Synthetic baseline',70,2,true,1);
insert into public.quiz_questions(id,quiz_id,prompt,options,position) values
 ('40000000-0000-4000-8000-000000000001','30000000-0000-4000-8000-000000000001','Which option is correct?','["A","B","C"]',1);
insert into public.quiz_answer_keys(id,question_id,correct_option,explanation)
values ('50000000-0000-4000-8000-000000000001','40000000-0000-4000-8000-000000000001',1,'Synthetic explanation');
insert into public.quiz_attempts(id,quiz_id,user_id,score) values
 ('60000000-0000-4000-8000-000000000001','30000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000002',100),
 ('60000000-0000-4000-8000-000000000002','30000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000003',67);
