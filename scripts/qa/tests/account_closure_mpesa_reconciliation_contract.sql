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
 raw_callback jsonb,
 learner_note text not null default ''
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
 ('d1000000-0000-4000-8000-000000000004'),
 ('d1000000-0000-4000-8000-000000000005');
insert into public.retained_subjects values
 ('e1000000-0000-4000-8000-000000000001','d1000000-0000-4000-8000-000000000001','active'),
 ('e1000000-0000-4000-8000-000000000002','d1000000-0000-4000-8000-000000000002','active'),
 ('e1000000-0000-4000-8000-000000000003','d1000000-0000-4000-8000-000000000003','active'),
 ('e1000000-0000-4000-8000-000000000004','d1000000-0000-4000-8000-000000000004','active'),
 ('e1000000-0000-4000-8000-000000000005','d1000000-0000-4000-8000-000000000005','active');
insert into public.payments(id,user_id,retained_subject_id,course_id,status,mpesa_receipt,amount,phone_number,raw_callback) values
 ('f1000000-0000-4000-8000-000000000001','d1000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','pending',null,2500,'254700000001','{"phone":"254700000001"}'),
 ('f1000000-0000-4000-8000-000000000002','d1000000-0000-4000-8000-000000000002','e1000000-0000-4000-8000-000000000002','a1000000-0000-4000-8000-000000000002','verified','SYNTH002',2500,'254700000002','{"phone":"254700000002"}'),
 ('f1000000-0000-4000-8000-000000000003','d1000000-0000-4000-8000-000000000003','e1000000-0000-4000-8000-000000000003','a1000000-0000-4000-8000-000000000003','disputed','SYNTH003',2500,'254700000003','{"phone":"254700000003"}'),
 ('f1000000-0000-4000-8000-000000000004','d1000000-0000-4000-8000-000000000004','e1000000-0000-4000-8000-000000000004','a1000000-0000-4000-8000-000000000004','verified','SYNTH004',2500,'254700000004','{"phone":"254700000004"}'),
 ('f1000000-0000-4000-8000-000000000005','d1000000-0000-4000-8000-000000000005','e1000000-0000-4000-8000-000000000005','a1000000-0000-4000-8000-000000000101','verified','SYNTH005',8499,'254700000005','{"phone":"254700000005"}');
update public.payments set learner_note='ACADEMY_ALL_COURSES_BUNDLE_V1' where id='f1000000-0000-4000-8000-000000000005';
insert into public.course_enrollments(user_id,retained_subject_id,course_id,payment_id)
values ('d1000000-0000-4000-8000-000000000004','e1000000-0000-4000-8000-000000000004','a1000000-0000-4000-8000-000000000004','f1000000-0000-4000-8000-000000000004');
create table public.bundle_course_requirements(payment_id uuid not null references public.payments(id),course_id uuid not null,primary key(payment_id,course_id));
insert into public.bundle_course_requirements values
 ('f1000000-0000-4000-8000-000000000005','a1000000-0000-4000-8000-000000000101'),
 ('f1000000-0000-4000-8000-000000000005','a1000000-0000-4000-8000-000000000102'),
 ('f1000000-0000-4000-8000-000000000005','a1000000-0000-4000-8000-000000000103'),
 ('f1000000-0000-4000-8000-000000000005','a1000000-0000-4000-8000-000000000104'),
 ('f1000000-0000-4000-8000-000000000005','a1000000-0000-4000-8000-000000000105'),
 ('f1000000-0000-4000-8000-000000000005','a1000000-0000-4000-8000-000000000106'),
 ('f1000000-0000-4000-8000-000000000005','a1000000-0000-4000-8000-000000000107');
create or replace function public.synthetic_payment_closure_gate(p_subject uuid)
returns boolean language sql stable as $payment_gate$
 select not exists(
  select 1 from public.payments p
  where p.retained_subject_id=p_subject
   and (
    p.status is distinct from 'verified'
    or p.mpesa_receipt is null
    or case when p.learner_note='ACADEMY_ALL_COURSES_BUNDLE_V1' then
      exists(
       select 1 from public.bundle_course_requirements r
       where r.payment_id=p.id
        and not exists(
         select 1 from public.course_enrollments e
         where e.retained_subject_id=p.retained_subject_id
          and e.course_id=r.course_id
          and e.payment_id=p.id
        )
      )
     else not exists(
      select 1 from public.course_enrollments e
      where e.retained_subject_id=p.retained_subject_id
       and e.course_id=p.course_id
       and e.payment_id=p.id
     )
    end
   )
 )
$payment_gate$;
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


-- A verified bundle is not reconciled until all seven expected enrolments exist.
do $bundle_gate$
begin
 if public.synthetic_payment_closure_gate('e1000000-0000-4000-8000-000000000005') then
   raise exception 'Verified bundle with missing expected enrolment must block closure';
 end if;
 insert into public.course_enrollments(user_id,retained_subject_id,course_id,payment_id)
 values ('d1000000-0000-4000-8000-000000000005','e1000000-0000-4000-8000-000000000005','a1000000-0000-4000-8000-000000000101','f1000000-0000-4000-8000-000000000005'),
 ('d1000000-0000-4000-8000-000000000005','e1000000-0000-4000-8000-000000000005','a1000000-0000-4000-8000-000000000102','f1000000-0000-4000-8000-000000000005'),
 ('d1000000-0000-4000-8000-000000000005','e1000000-0000-4000-8000-000000000005','a1000000-0000-4000-8000-000000000103','f1000000-0000-4000-8000-000000000005'),
 ('d1000000-0000-4000-8000-000000000005','e1000000-0000-4000-8000-000000000005','a1000000-0000-4000-8000-000000000104','f1000000-0000-4000-8000-000000000005'),
 ('d1000000-0000-4000-8000-000000000005','e1000000-0000-4000-8000-000000000005','a1000000-0000-4000-8000-000000000105','f1000000-0000-4000-8000-000000000005'),
 ('d1000000-0000-4000-8000-000000000005','e1000000-0000-4000-8000-000000000005','a1000000-0000-4000-8000-000000000106','f1000000-0000-4000-8000-000000000005');
 if public.synthetic_payment_closure_gate('e1000000-0000-4000-8000-000000000005') then
   raise exception 'Bundle closure passed with one enrolment missing';
 end if;
 insert into public.course_enrollments(user_id,retained_subject_id,course_id,payment_id)
 values ('d1000000-0000-4000-8000-000000000005','e1000000-0000-4000-8000-000000000005','a1000000-0000-4000-8000-000000000107','f1000000-0000-4000-8000-000000000005');
 if not public.synthetic_payment_closure_gate('e1000000-0000-4000-8000-000000000005') then
   raise exception 'Fully reconciled seven-course bundle should pass closure gate';
 end if;
 -- Simulate a duplicate successful callback: the upsert must not duplicate any of the seven enrolments.
 insert into public.course_enrollments(user_id,retained_subject_id,course_id,payment_id)
 select 'd1000000-0000-4000-8000-000000000005','e1000000-0000-4000-8000-000000000005',r.course_id,'f1000000-0000-4000-8000-000000000005'
 from public.bundle_course_requirements r
 where r.payment_id='f1000000-0000-4000-8000-000000000005'
 on conflict(retained_subject_id,course_id) do update set payment_id=excluded.payment_id;
 if (select count(*) from public.course_enrollments where payment_id='f1000000-0000-4000-8000-000000000005')<>7 then
   raise exception 'Duplicate callback created duplicate bundle enrolments';
 end if;
end $bundle_gate$;

-- Detach the bundle learner only after all seven enrolments reconcile; preserve the transaction-kind marker.
delete from auth.users where id='d1000000-0000-4000-8000-000000000005';
update public.payments set phone_number=null,raw_callback=null where id='f1000000-0000-4000-8000-000000000005';
do $bundle_retention$
begin
 if not exists(select 1 from public.payments where id='f1000000-0000-4000-8000-000000000005'
   and user_id is null and status='verified' and mpesa_receipt='SYNTH005'
   and amount=8499 and learner_note='ACADEMY_ALL_COURSES_BUNDLE_V1'
   and phone_number is null and raw_callback is null) then
   raise exception 'Bundle transaction marker or minimum evidence was not preserved';
 end if;
 if (select count(*) from public.course_enrollments where payment_id='f1000000-0000-4000-8000-000000000005')<>7 then
   raise exception 'Seven-course bundle enrolment history was not retained';
 end if;
end
$bundle_retention$;

-- Synthetic post-settlement minimisation and retained-history contract.
-- Restore the valid enrolment after the deliberate mismatch test above.
update public.course_enrollments
set course_id='a1000000-0000-4000-8000-000000000004'
where payment_id='f1000000-0000-4000-8000-000000000004';

-- Simulate approved identity detachment and remove unnecessary payer/callback fields.
delete from auth.users where id='d1000000-0000-4000-8000-000000000004';
update public.payments
set phone_number=null, raw_callback=null
where id='f1000000-0000-4000-8000-000000000004';

do $redaction$
declare p public.payments%rowtype;
begin
 select * into p from public.payments
 where id='f1000000-0000-4000-8000-000000000004';
 if not found then raise exception 'Settled payment evidence must be retained'; end if;
 if p.user_id is not null then raise exception 'Auth user link must be detached'; end if;
 if p.phone_number is not null or p.raw_callback is not null then
   raise exception 'Payer phone and raw callback payload must be redacted in this synthetic policy';
 end if;
 if p.mpesa_receipt is distinct from 'SYNTH004' or p.amount <> 2500 or p.status <> 'verified' then
   raise exception 'Minimum settled transaction evidence must remain intact';
 end if;
 if not exists(select 1 from public.course_enrollments e
   where e.payment_id=p.id and e.retained_subject_id=p.retained_subject_id
     and e.course_id=p.course_id) then
   raise exception 'Reconciled enrolment history must remain intact';
 end if;
end $redaction$;

select 'PASS: synthetic M-Pesa closure gates, reconciliation, identity detachment and evidence minimisation' as result;
