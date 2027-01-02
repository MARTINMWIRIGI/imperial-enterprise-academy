\set ON_ERROR_STOP on
do $roles$
begin
 if not exists(select 1 from pg_roles where rolname='anon') then create role anon nologin; end if;
 if not exists(select 1 from pg_roles where rolname='authenticated') then create role authenticated nologin; end if;
 if not exists(select 1 from pg_roles where rolname='academy_admin') then create role academy_admin nologin; end if;
 if not exists(select 1 from pg_roles where rolname='finance_reviewer') then create role finance_reviewer nologin; end if;
 if not exists(select 1 from pg_roles where rolname='moderator') then create role moderator nologin; end if;
 if not exists(select 1 from pg_roles where rolname='service_role') then create role service_role nologin bypassrls; end if;
end $roles$;
create schema if not exists auth;
create schema if not exists storage;
create or replace function auth.uid() returns uuid language sql stable as
$$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
grant usage on schema auth to anon,authenticated,academy_admin,finance_reviewer,moderator,service_role;
grant execute on function auth.uid() to anon,authenticated,academy_admin,finance_reviewer,moderator,service_role;

create table public.subjects(
 id uuid primary key,
 auth_user_id uuid unique,
 state text not null check(state in ('active','closed'))
);
create table public.academic_records(
 id uuid primary key,
 subject_id uuid not null references public.subjects(id),
 score integer not null,
 assessment_snapshot text not null
);
create table public.finance_records(
 id uuid primary key,
 subject_id uuid not null references public.subjects(id),
 receipt text not null,
 amount integer not null
);
create table public.community_records(
 id uuid primary key,
 subject_id uuid not null references public.subjects(id),
 body text not null
);
create table storage.objects(
 id uuid primary key,
 bucket_id text not null,
 name text not null,
 subject_id uuid not null references public.subjects(id)
);

insert into public.subjects values
 ('a5000000-0000-4000-8000-000000000001','b5000000-0000-4000-8000-000000000001','active'),
 ('a5000000-0000-4000-8000-000000000002','b5000000-0000-4000-8000-000000000002','active'),
 ('a5000000-0000-4000-8000-000000000003',null,'closed');
insert into public.academic_records values
 ('c5000000-0000-4000-8000-000000000001','a5000000-0000-4000-8000-000000000001',90,'SYNTHETIC-SNAPSHOT-A'),
 ('c5000000-0000-4000-8000-000000000002','a5000000-0000-4000-8000-000000000002',75,'SYNTHETIC-SNAPSHOT-B'),
 ('c5000000-0000-4000-8000-000000000003','a5000000-0000-4000-8000-000000000003',80,'SYNTHETIC-CLOSED-SNAPSHOT');
insert into public.finance_records values
 ('d5000000-0000-4000-8000-000000000001','a5000000-0000-4000-8000-000000000001','SYNTH-RECEIPT-A',1000),
 ('d5000000-0000-4000-8000-000000000002','a5000000-0000-4000-8000-000000000002','SYNTH-RECEIPT-B',1500);
insert into public.community_records values
 ('e5000000-0000-4000-8000-000000000001','a5000000-0000-4000-8000-000000000001','SYNTHETIC COMMUNITY TEXT A'),
 ('e5000000-0000-4000-8000-000000000002','a5000000-0000-4000-8000-000000000002','SYNTHETIC COMMUNITY TEXT B');
insert into storage.objects values
 ('f5000000-0000-4000-8000-000000000001','academy-private','lesson-a/resource.pdf','a5000000-0000-4000-8000-000000000001'),
 ('f5000000-0000-4000-8000-000000000002','academy-private','lesson-b/resource.pdf','a5000000-0000-4000-8000-000000000002'),
 ('f5000000-0000-4000-8000-000000000003','academy-private','lesson-closed/resource.pdf','a5000000-0000-4000-8000-000000000003');

alter table public.subjects enable row level security;
alter table public.academic_records enable row level security;
alter table public.finance_records enable row level security;
alter table public.community_records enable row level security;
alter table storage.objects enable row level security;

create policy subject_self_active on public.subjects for select to authenticated using(auth_user_id=auth.uid() and state='active');
create policy subject_admin on public.subjects for select to academy_admin using(true);
create policy academic_self_active on public.academic_records for select to authenticated using(
 exists(select 1 from public.subjects s where s.id=subject_id and s.auth_user_id=auth.uid() and s.state='active')
);
create policy academic_admin on public.academic_records for select to academy_admin using(true);
create policy finance_reviewer_only on public.finance_records for select to finance_reviewer using(true);
create policy finance_admin on public.finance_records for select to academy_admin using(true);
create policy community_moderator_only on public.community_records for select to moderator using(true);
create policy community_admin on public.community_records for select to academy_admin using(true);
create policy private_storage_subject_only on storage.objects for select to authenticated using(
 bucket_id='academy-private' and exists(
  select 1 from public.subjects s where s.id=subject_id and s.auth_user_id=auth.uid() and s.state='active'
 )
);
create policy private_storage_admin on storage.objects for select to academy_admin using(bucket_id='academy-private');

grant usage on schema public,storage to anon,authenticated,academy_admin,finance_reviewer,moderator,service_role;
grant select on public.subjects,public.academic_records,public.finance_records,public.community_records,storage.objects to anon,authenticated,academy_admin,finance_reviewer,moderator,service_role;
