-- Disposable-only fixture for the proposed, course-structure-independent
-- certificate eligibility contract. No production objects are modified.
create extension if not exists pgcrypto;
create schema if not exists auth;
create table auth.users(id uuid primary key);
create or replace function auth.uid() returns uuid language sql stable as $$
 select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
$$;
create table public.courses(id uuid primary key, title text not null);
create table public.course_modules(id uuid primary key,course_id uuid not null references public.courses(id),position int not null);
create table public.course_lessons(id uuid primary key,module_id uuid not null references public.course_modules(id));
create table public.course_enrollments(user_id uuid not null references auth.users(id),course_id uuid not null references public.courses(id),status text not null);
create table public.lesson_progress(user_id uuid not null references auth.users(id),lesson_id uuid not null references public.course_lessons(id),completed_at timestamptz);
create table public.course_quizzes(id uuid primary key,module_id uuid not null references public.course_modules(id),is_published boolean not null);
create table public.quiz_attempts(user_id uuid not null references auth.users(id),quiz_id uuid not null references public.course_quizzes(id),passed boolean not null);
create table public.project_submissions(id uuid primary key,user_id uuid not null references auth.users(id),course_id uuid not null references public.courses(id),submitted_at timestamptz not null, created_at timestamptz not null default now());
create table public.project_reviews(submission_id uuid primary key references public.project_submissions(id),passed boolean not null,safety_score int not null);
-- Contract helper: requires active/completed enrolment, all course lessons
-- complete, every published quiz passed, and the latest capstone review passed
-- with safety_score >= 12. It does not assume a fixed module count or quiz
-- position. This is a proposed policy fixture, not a production function.
create or replace function public.proposed_certificate_eligible(p_user uuid,p_course uuid)
returns boolean language sql stable as $$
 select
  exists(select 1 from public.course_enrollments e where e.user_id=p_user and e.course_id=p_course and e.status in ('active','completed'))
  and exists(select 1 from public.course_lessons l join public.course_modules m on m.id=l.module_id where m.course_id=p_course)
  and not exists(
   select 1 from public.course_lessons l join public.course_modules m on m.id=l.module_id
   where m.course_id=p_course and not exists(select 1 from public.lesson_progress lp where lp.user_id=p_user and lp.lesson_id=l.id and lp.completed_at is not null)
  )
  and not exists(
   select 1 from public.course_quizzes q join public.course_modules m on m.id=q.module_id
   where m.course_id=p_course and q.is_published
   and not exists(select 1 from public.quiz_attempts a where a.user_id=p_user and a.quiz_id=q.id and a.passed)
  )
  and exists(
   select 1 from public.project_submissions s join public.project_reviews r on r.submission_id=s.id
   where s.user_id=p_user and s.course_id=p_course and r.passed and r.safety_score>=12
   and s.id=(select s2.id from public.project_submissions s2 where s2.user_id=p_user and s2.course_id=p_course order by s2.submitted_at desc,s2.created_at desc,s2.id desc limit 1)
  );
$$;


-- Disposable issuance-chain model. The unique key is the final duplicate guard;
-- the transaction advisory lock serializes automatic/manual issuance attempts.
create table public.certificates(
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id),
 course_id uuid not null references public.courses(id),
 issued_at timestamptz not null default now(),
 unique(user_id,course_id)
);
create or replace function public.guard_proposed_certificate_insert()
returns trigger language plpgsql as $$
begin
 if not public.proposed_certificate_eligible(new.user_id,new.course_id) then
  raise exception 'Certificate eligibility requirements are not satisfied';
 end if;
 return new;
end;
$$;
create trigger proposed_certificate_eligibility_guard
before insert on public.certificates
for each row execute function public.guard_proposed_certificate_insert();

create or replace function public.issue_proposed_course_certificate(p_user uuid,p_course uuid)
returns uuid language plpgsql as $$
declare v_id uuid;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_user::text||':'||p_course::text,0));
 if not public.proposed_certificate_eligible(p_user,p_course) then
  return null;
 end if;
 insert into public.certificates(user_id,course_id)
 values(p_user,p_course)
 on conflict(user_id,course_id) do nothing;
 select id into v_id from public.certificates
 where user_id=p_user and course_id=p_course;
 return v_id;
end;
$$;

-- These wrappers represent the two application entry points. Both delegate
-- to the same canonical issuance routine.
create or replace function public.automatic_certificate_path(p_user uuid,p_course uuid)
returns uuid language sql as $$
 select public.issue_proposed_course_certificate(p_user,p_course)
$$;
create or replace function public.manual_certificate_path(p_user uuid,p_course uuid)
returns uuid language sql as $$
 select public.issue_proposed_course_certificate(p_user,p_course)
$$;
