\set ON_ERROR_STOP on
create extension if not exists pgcrypto;
do $roles$ begin
 if not exists(select 1 from pg_roles where rolname='anon') then create role anon nologin; end if;
 if not exists(select 1 from pg_roles where rolname='authenticated') then create role authenticated nologin; end if;
 if not exists(select 1 from pg_roles where rolname='service_role') then create role service_role nologin bypassrls; end if;
end $roles$;
create schema if not exists auth;
create table auth.users(id uuid primary key);
create or replace function auth.uid() returns uuid language sql stable as $$
 select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
$$;
create table public.courses(id uuid primary key default gen_random_uuid(),title text not null);
create table public.course_modules(id uuid primary key default gen_random_uuid(),course_id uuid not null references public.courses(id),title text not null,description text not null default '',position integer not null default 0,created_at timestamptz not null default now(),updated_at timestamptz not null default now());
create table public.course_lessons(id uuid primary key default gen_random_uuid(),module_id uuid not null references public.course_modules(id),title text not null default 'Lesson',content text not null default '',video_url text,resource_path text,duration_minutes integer not null default 0,position integer not null default 0,is_preview boolean not null default false,created_at timestamptz not null default now(),updated_at timestamptz not null default now());
create table public.course_enrollments(id uuid primary key default gen_random_uuid(),course_id uuid not null references public.courses(id),user_id uuid not null references auth.users(id),status text not null default 'active',enrolled_at timestamptz not null default now());
create table public.lesson_progress(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id),lesson_id uuid not null references public.course_lessons(id),completed_at timestamptz not null default now(),created_at timestamptz not null default now());
create table public.course_quizzes(id uuid primary key default gen_random_uuid(),module_id uuid not null references public.course_modules(id),title text not null default 'Quiz',description text not null default '',passing_score integer not null default 70,attempts_allowed integer not null default 0,is_published boolean not null default false,position integer not null default 1,created_at timestamptz not null default now(),updated_at timestamptz not null default now());
create table public.quiz_attempts(id uuid primary key default gen_random_uuid(),quiz_id uuid not null references public.course_quizzes(id),user_id uuid not null references auth.users(id),answers jsonb not null default '{}',score integer not null default 100,total_questions integer not null default 1,passed boolean not null,submitted_at timestamptz not null default now());
create table public.project_submissions(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id),course_id uuid not null references public.courses(id),problem_statement text not null default '',prompts_used text not null default '',output_description text not null default '',output_link text,fact_checking_notes text not null default '',reflection text not null default '',submitted_at timestamptz not null default now(),created_at timestamptz not null default now());
create table public.project_reviews(submission_id uuid primary key references public.project_submissions(id),reviewer_id uuid not null references auth.users(id),problem_score integer not null default 0,prompt_score integer not null default 0,usefulness_score integer not null default 0,safety_score integer not null default 0,reflection_score integer not null default 0,total_score integer,feedback text not null default '',passed boolean,reviewed_at timestamptz not null default now());
create table public.user_roles(user_id uuid not null references auth.users(id),role text not null);
create table public.certificates(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id),course_id uuid not null references public.courses(id),certificate_code text not null unique,issued_at timestamptz not null default now(),file_path text,created_at timestamptz not null default now(),unique(user_id,course_id));
