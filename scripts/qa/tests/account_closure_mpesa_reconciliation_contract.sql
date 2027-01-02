\set ON_ERROR_STOP on
create extension if not exists pgcrypto;
create schema auth;
create table auth.users(id uuid primary key);
create table public.retained_subjects(id uuid primary key,auth_user_id uuid references auth.users(id) on delete set null,state text not null);
create table public.payments(
 id uuid primary key default gen_random_uuid(),
 user_id uuid references auth.users(id) on delete set null,
 retained_subject_id uuid not null references public.retained_subjects(id),
 course_id uuid not null,
 status text not null,
 mpesa_receipt text,
 amount numeric(12,2) not null,
 phone_number text,
 raw_callback jsonb
);
create table public.course_enrollments(
 id uuid primary key default gen_random_uuid(),
 user_id uuid references auth.users(id) on delete set null,
 retained_subject_id uuid not null references public.retained_subjects(id),
 course_id uuid not null,
 payment_id uuid references public.payments(id) on delete set null,
 unique(retained_subject_id,course_id)
);
insert into auth.users values
 ('d1000000-0000-4000-8000-000000000001'),
 ('d1000000-0000-4000-8000-000000000002'),
 ('d1000000-0000-4000-8000-000000000003'),
 ('d1000000-0000-4000-8000-000000000004');
insert into public.retained_subjects values
 ('e1000000-0000-4000-8000-000000000001','d1000000-0000-4000-8000-000000000001','active'),
 ('e1000000-0000-4000-8000-000000000002','d1000000-0000-4000-8000-000000000002','active'),
 ('e1000000-0000-4000-8000-000000000003','d1000000-0000-4000-8000-000000000003','active'),
 ('e1000000-0000-4000-8000-000000000004','d1000000-0000-4000-8000-000000000004','active');
insert into public.payments(id,user_id,retained_subject_id,course_id,status,mpesa_receipt,amount,phone_number,raw_callback) values
 ('f1000000-0000-4000-8000-000000000001','d1000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','pending',null,2500,'254700000001','{"phone":"254700000001"}'),
 ('f1000000-0000-4000-8000-000000000002','d1000000-0000-4000-8000-000000000002','e1000000-0000-4000-8000-000000000002','a1000000-0000-4000-8000-000000000002','verified','SYNTH002',2500,'254700000002','{"phone":"254700000002"}'),
 ('f1000000-0000-4000-8000-000000000003','d1000000-0000-4000-8000-000000000003','e1000000-0000-4000-8000-000000000003','a1000000-0000-4000-8000-000000000003','disputed','SYNTH003',2500,'254700000003','{"phone":"254700000003"}'),
 ('f1000000-0000-4000-8000-000000000004','d1000000-0000-4000-8000-000000000004','e1000000-0000-4000-8000-000000000004','a1000000-0000-4000-8000-000000000004','verified','SYNTH004',2500,'254700000004','{"phone":"254700000004"}');
insert into public.course_enrollments(user_id,retained_subject_id,course_id,payment_id)
values ('d1000000-0000-4000-8000-000000000004','e1000000-0000-4000-8000-000000000004','a1000000-0000-4000-8000-000000000004','f1000000-0000-4000-8000-000000000004');
create or replace function public.synthetic_payment_closure_gate(p_subject uuid)
returns boolean language sql stable as $$
 select not exists(
  select 1 from public.payments p
  where p.retained_subject_id=p_subject
   and (
    p.status is distinct from 'verified'
    or p.mpesa_receipt is null
    or not exists(
      select 1 from public.course_enrollments e
      where e.retained_subject_id=p.retained_subject_id
       and e.course_id=p.course_id
       and e.payment_id=p.id
    )
   )
 )
$$;
do $checks$
begin
 if public.synthetic_payment_closure_gate('e1000000-0000-4000-8000-000000000001') then raise exception 'Pending M-Pesa payment must block closure'; end if;
 if public.synthetic_payment_closure_gate('e1000000-0000-4000-8000-000000000002') then raise exception 'Verified payment without matching enrolment must block closure'; end if;
 if public.synthetic_payment_closure_gate('e1000000-0000-4000-8000-000000000003') then raise exception 'Disputed payment must block closure'; end if;
 if not public.synthetic_payment_closure_gate('e1000000-0000-4000-8000-000000000004') then raise exception 'Fully reconciled verified payment should pass'; end if;
 -- A callback marked verified but linked to the wrong course/payment is not reconciliation.
 update public.course_enrollments set course_id='a1000000-0000-4000-8000-000000000099'
 where payment_id='f1000000-0000-4000-8000-000000000004';
 if public.synthetic_payment_closure_gate('e1000000-0000-4000-8000-000000000004') then raise exception 'Mismatched enrolment must block closure'; end if;
end $checks$;
select 'PASS: synthetic M-Pesa pending, verified-unenrolled, disputed, reconciled and mismatched cases' as result;
