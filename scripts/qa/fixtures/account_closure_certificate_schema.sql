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
