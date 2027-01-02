\set ON_ERROR_STOP on
do $roles$ begin
 if not exists(select 1 from pg_roles where rolname='anon') then create role anon nologin; end if;
 if not exists(select 1 from pg_roles where rolname='authenticated') then create role authenticated nologin; end if;
end $roles$;
create schema if not exists auth;
create table auth.users(id uuid primary key);
create table public.closure_subjects(
 id uuid primary key,
 auth_user_id uuid unique references auth.users(id) on delete set null,
 state text not null check(state in ('active','closing','closed')),
 closed_at timestamptz
);
create table public.closure_payments(
 id uuid primary key,
 subject_id uuid not null references public.closure_subjects(id),
 status text not null,
 receipt text,
 amount numeric(12,2) not null,
 payer_phone text,
 callback_payload jsonb,
 enrolment_reconciled boolean not null default false
);
insert into auth.users values
 ('c4000000-0000-4000-8000-000000000001'),
 ('c4000000-0000-4000-8000-000000000002'),
 ('c4000000-0000-4000-8000-000000000003'),
 ('c4000000-0000-4000-8000-000000000004'),
 ('c4000000-0000-4000-8000-000000000005');
insert into public.closure_subjects values
 ('d4000000-0000-4000-8000-000000000001','c4000000-0000-4000-8000-000000000001','active',null),
 ('d4000000-0000-4000-8000-000000000002','c4000000-0000-4000-8000-000000000002','active',null),
 ('d4000000-0000-4000-8000-000000000003','c4000000-0000-4000-8000-000000000003','active',null),
 ('d4000000-0000-4000-8000-000000000004','c4000000-0000-4000-8000-000000000004','active',null),
 ('d4000000-0000-4000-8000-000000000005','c4000000-0000-4000-8000-000000000005','active',null);
insert into public.closure_payments values
 ('e4000000-0000-4000-8000-000000000001','d4000000-0000-4000-8000-000000000001','verified','SYNTH-RECEIPT-001',1200.00,'254700000001','{"payer":"SYNTHETIC"}'::jsonb,true),
 ('e4000000-0000-4000-8000-000000000002','d4000000-0000-4000-8000-000000000002','pending',null,500.00,'254700000002','{"payer":"SYNTHETIC"}'::jsonb,false),
 ('e4000000-0000-4000-8000-000000000003','d4000000-0000-4000-8000-000000000003','verified','SYNTH-RECEIPT-003',800.00,'254700000003','{"payer":"SYNTHETIC"}'::jsonb,true);
create table public.closure_roles(user_id uuid primary key references auth.users(id) on delete cascade, role text not null);
create table public.closure_staff_reviews(id uuid primary key, reviewer_id uuid not null references auth.users(id) on delete no action);
insert into public.closure_roles values ('c4000000-0000-4000-8000-000000000005','admin');
insert into public.closure_staff_reviews values ('f4000000-0000-4000-8000-000000000001','c4000000-0000-4000-8000-000000000004');
create or replace function public.synthetic_close_subject(
 p_subject_id uuid,
 p_force_failure boolean default false,
 p_pause boolean default false
) returns text
language plpgsql
as $function$
declare v_auth_user_id uuid; v_state text;
begin
 select auth_user_id,state into v_auth_user_id,v_state
 from public.closure_subjects where id=p_subject_id for update;
 if not found then raise exception 'subject not found'; end if;
 if v_state <> 'active' then raise exception 'subject is not active'; end if;
 if exists(select 1 from public.closure_roles where user_id=v_auth_user_id and role in ('admin','staff','moderator','finance')) then
   raise exception 'staff or privileged role requires separate offboarding';
 end if;
 if exists(select 1 from public.closure_staff_reviews where reviewer_id=v_auth_user_id) then
   raise exception 'staff reviewer attribution blocks closure';
 end if;
 if exists(select 1 from public.closure_payments
   where subject_id=p_subject_id
   and (status<>'verified' or receipt is null or not enrolment_reconciled)) then
   raise exception 'unresolved payment or enrolment blocks closure';
 end if;
 update public.closure_subjects set state='closing' where id=p_subject_id;
 update public.closure_payments set payer_phone=null,callback_payload=null where subject_id=p_subject_id;
 if p_force_failure then raise exception 'synthetic forced failure after redaction'; end if;
 if p_pause then perform pg_sleep(2); end if;
 delete from auth.users where id=v_auth_user_id;
 update public.closure_subjects set state='closed',closed_at=clock_timestamp() where id=p_subject_id;
 return 'closed';
end
$function$;
