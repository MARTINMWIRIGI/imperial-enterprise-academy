\set ON_ERROR_STOP on
create extension if not exists pgcrypto;
do $roles$ begin
 if not exists(select 1 from pg_roles where rolname='anon') then create role anon nologin; end if;
 if not exists(select 1 from pg_roles where rolname='authenticated') then create role authenticated nologin; end if;
 if not exists(select 1 from pg_roles where rolname='service_role') then create role service_role nologin bypassrls; end if;
end $roles$;
create schema if not exists auth;
grant usage on schema auth to authenticated;
create table auth.users(id uuid primary key);
create or replace function auth.uid() returns uuid language sql stable as $$
 select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
$$;
grant execute on function auth.uid() to authenticated;
create table public.profiles(id uuid primary key references auth.users(id) on delete cascade, full_name text not null, email text);
create table public.courses(id uuid primary key, title text not null);
create table public.certificates(
 id uuid primary key default gen_random_uuid(),
 user_id uuid references auth.users(id) on delete set null,
 retained_subject_id uuid,
 course_id uuid not null references public.courses(id),
 certificate_code text not null unique,
 issued_at timestamptz not null default now(),
 file_path text
);
create table private_retention_marker (
 id uuid primary key, marker text not null
);
insert into auth.users values
 ('a1000000-0000-4000-8000-000000000001'),
 ('a1000000-0000-4000-8000-000000000002');
insert into public.profiles values
 ('a1000000-0000-4000-8000-000000000001','Synthetic Learner Alpha','alpha@example.invalid'),
 ('a1000000-0000-4000-8000-000000000002','Synthetic Learner Beta','beta@example.invalid');
insert into public.courses values
 ('b1000000-0000-4000-8000-000000000001','Synthetic Web Foundations');
insert into public.certificates(user_id,retained_subject_id,course_id,certificate_code,issued_at,file_path)
values ('a1000000-0000-4000-8000-000000000001','c1000000-0000-4000-8000-000000000001','b1000000-0000-4000-8000-000000000001','IEA-SYNTH-2027-0001','2027-01-01T10:00:00Z','private/synthetic-holder-name.pdf');
alter table public.certificates enable row level security;
revoke all on public.certificates from anon,authenticated;
create or replace function public.verify_course_certificate(p_code text)
returns jsonb language plpgsql stable security definer set search_path=''
as $verify$
declare v_result jsonb;
begin
 if p_code is null or length(btrim(p_code)) not between 6 and 80 then
   return jsonb_build_object('valid',false);
 end if;
 select jsonb_build_object(
   'valid',true,
   'certificate_code',c.certificate_code,
   'course_title',co.title,
   'issued_at',c.issued_at
 ) into v_result
 from public.certificates c
 join public.courses co on co.id=c.course_id
 where c.certificate_code=upper(btrim(p_code));
 return coalesce(v_result,jsonb_build_object('valid',false));
end;
$verify$;
revoke all on function public.verify_course_certificate(text) from public;
grant execute on function public.verify_course_certificate(text) to anon,authenticated;

-- Synthetic retained-subject access contract for role regression.
create table public.retained_subjects(
 id uuid primary key,
 auth_user_id uuid unique references auth.users(id) on delete set null,
 state text not null check(state in ('active','closing','closed'))
);
create table public.lesson_progress(
 id uuid primary key default gen_random_uuid(),
 user_id uuid references auth.users(id) on delete set null,
 retained_subject_id uuid not null references public.retained_subjects(id),
 lesson_ref text not null,
 completed_at timestamptz not null default now()
);
insert into public.retained_subjects values
 ('c1000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','active'),
 ('c1000000-0000-4000-8000-000000000002','a1000000-0000-4000-8000-000000000002','active');
insert into public.lesson_progress(user_id,retained_subject_id,lesson_ref) values
 ('a1000000-0000-4000-8000-000000000001','c1000000-0000-4000-8000-000000000001','synthetic-lesson-alpha'),
 ('a1000000-0000-4000-8000-000000000002','c1000000-0000-4000-8000-000000000002','synthetic-lesson-beta');
alter table public.retained_subjects enable row level security;
alter table public.lesson_progress enable row level security;
revoke all on public.retained_subjects,public.lesson_progress from anon,authenticated;
grant select on public.retained_subjects,public.lesson_progress to authenticated;
create policy "Active learner reads own retained subject" on public.retained_subjects
 for select to authenticated using(auth_user_id=auth.uid() and state='active');
create policy "Active learner reads own retained subject progress"
on public.lesson_progress for select to authenticated
using(exists(
 select 1 from public.retained_subjects s
 where s.id=lesson_progress.retained_subject_id
 and s.auth_user_id=auth.uid()
 and s.state='active'
));

-- Synthetic analogue of the live AFTER UPDATE lesson_progress certificate trigger.
-- The proposed closure context must suppress issuance side effects during redaction.
create table public.synthetic_certificate_issue_events(
 id bigserial primary key,
 lesson_ref text not null,
 created_at timestamptz not null default now()
);
create or replace function public.synthetic_issue_certificate_after_progress()
returns trigger language plpgsql as $trigger$
begin
 if current_setting('academy.account_closure',true)='on' then
   return new;
 end if;
 insert into public.synthetic_certificate_issue_events(lesson_ref) values(new.lesson_ref);
 return new;
end;
$trigger$;
create trigger synthetic_progress_certificate_trigger
after update on public.lesson_progress
for each row execute function public.synthetic_issue_certificate_after_progress();
