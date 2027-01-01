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

create table public.courses(
 id uuid primary key default gen_random_uuid(),
 title text not null
);
create table public.course_modules(
 id uuid primary key default gen_random_uuid(),
 course_id uuid not null references public.courses(id) on delete cascade,
 title text not null,
 description text not null default '',
 position integer not null default 0,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(course_id,position)
);
create table public.course_enrollments(
 id uuid primary key default gen_random_uuid(),
 course_id uuid not null references public.courses(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 status text not null default 'active'
);
create table public.course_quizzes(
 id uuid primary key default gen_random_uuid(),
 module_id uuid not null references public.course_modules(id) on delete cascade,
 title text not null,
 description text not null default '',
 passing_score integer not null default 70 check (passing_score between 1 and 100),
 attempts_allowed integer not null default 0 check (attempts_allowed >= 0),
 is_published boolean not null default false,
 position integer not null default 1,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.quiz_questions(
 id uuid primary key default gen_random_uuid(),
 quiz_id uuid not null references public.course_quizzes(id) on delete cascade,
 prompt text not null,
 options jsonb not null check (
   jsonb_typeof(options)='array' and jsonb_array_length(options) between 2 and 6
 ),
 position integer not null default 1,
 created_at timestamptz not null default now()
);
create table public.quiz_answer_keys(
 question_id uuid primary key references public.quiz_questions(id) on delete cascade,
 correct_option integer not null check (correct_option between 0 and 5),
 explanation text not null default ''
);
create table public.quiz_attempts(
 id uuid primary key default gen_random_uuid(),
 quiz_id uuid not null references public.course_quizzes(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 answers jsonb not null default '{}'::jsonb,
 score integer not null check (score between 0 and 100),
 total_questions integer not null check (total_questions > 0),
 passed boolean not null,
 submitted_at timestamptz not null default now()
);
create table public.user_roles(
 user_id uuid not null references auth.users(id) on delete cascade,
 role text not null
);

-- Exact current production submit_course_quiz implementation, copied into this
-- disposable fixture for regression testing. Do not simplify its behavior here.
create or replace function public.submit_course_quiz(p_quiz_id uuid,p_answers jsonb)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $submit_body$
declare
  v_user_id uuid := auth.uid();
  v_quiz public.course_quizzes%rowtype;
  v_total integer;
  v_correct integer;
  v_score integer;
  v_passed boolean;
  v_attempt_count integer;
  v_attempt_id uuid;
begin
  if v_user_id is null then raise exception 'You must be signed in to submit a quiz.'; end if;
  select q.* into v_quiz from public.course_quizzes q where q.id=p_quiz_id and q.is_published=true for update;
  if not found then raise exception 'This quiz is not available.'; end if;
  if not exists (select 1 from public.course_modules m join public.course_enrollments e on e.course_id=m.course_id where m.id=v_quiz.module_id and e.user_id=v_user_id and e.status in ('active','completed')) then
    raise exception 'You must be enrolled in this course to take the quiz.';
  end if;
  select count(*) into v_attempt_count from public.quiz_attempts a where a.quiz_id=p_quiz_id and a.user_id=v_user_id;
  if v_quiz.attempts_allowed>0 and v_attempt_count>=v_quiz.attempts_allowed then raise exception 'You have reached the attempt limit for this quiz.'; end if;
  select count(*) into v_total from public.quiz_questions where quiz_id=p_quiz_id;
  if v_total=0 then raise exception 'This quiz has no questions yet.'; end if;
  select count(*) into v_correct
  from public.quiz_questions q join public.quiz_answer_keys k on k.question_id=q.id
  where q.quiz_id=p_quiz_id and (p_answers ->> q.id::text) ~ ('^[0-5]' || chr(36))
    and (p_answers ->> q.id::text)::integer=k.correct_option;
  v_score := round((v_correct::numeric/v_total::numeric)*100)::integer;
  v_passed := v_score>=v_quiz.passing_score;
  insert into public.quiz_attempts(quiz_id,user_id,answers,score,total_questions,passed)
  values(p_quiz_id,v_user_id,coalesce(p_answers,'{}'::jsonb),v_score,v_total,v_passed) returning id into v_attempt_id;
  return jsonb_build_object('attempt_id',v_attempt_id,'score',v_score,'correct_answers',v_correct,'total_questions',v_total,'passed',v_passed,'passing_score',v_quiz.passing_score,'attempts_used',v_attempt_count+1,'attempts_allowed',v_quiz.attempts_allowed);
end;
$submit_body$;

revoke all on function public.submit_course_quiz(uuid,jsonb) from public,anon;
grant execute on function public.submit_course_quiz(uuid,jsonb) to authenticated,service_role;
-- The harness stubs only the final eligibility function and records invocation;
-- it does not pretend to reproduce the complete certificate issuance system.
create table public.certificate_trigger_audit(
 user_id uuid not null,
 course_id uuid not null,
 invoked_at timestamptz not null default now()
);
create or replace function public.issue_course_certificate_if_eligible(p_user_id uuid,p_course_id uuid)
returns void language plpgsql as $$
begin
  insert into public.certificate_trigger_audit(user_id,course_id)
  values (p_user_id,p_course_id);
end;
$$;
create or replace function public.check_course_certificate_eligibility_trigger()
returns trigger language plpgsql security definer set search_path=public as $$
declare v_course_id uuid;
begin
  select m.course_id into v_course_id
  from public.course_quizzes q
  join public.course_modules m on m.id=q.module_id
  where q.id=new.quiz_id;
  perform public.issue_course_certificate_if_eligible(new.user_id,v_course_id);
  return new;
end;
$$;
create trigger issue_certificate_after_quiz_attempt
after insert on public.quiz_attempts
for each row execute function public.check_course_certificate_eligibility_trigger();

alter table public.course_modules enable row level security;
alter table public.course_quizzes enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_answer_keys enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.user_roles enable row level security;

create policy "Users can read own role" on public.user_roles
for select to authenticated using (auth.uid()=user_id);
create policy "Admins manage course quizzes" on public.course_quizzes
for all to authenticated
using (exists(select 1 from public.user_roles r where r.user_id=auth.uid() and r.role='admin'))
with check (exists(select 1 from public.user_roles r where r.user_id=auth.uid() and r.role='admin'));
create policy "Enrolled learners view published quizzes" on public.course_quizzes
for select to authenticated using (
 is_published and exists(
  select 1 from public.course_modules m join public.course_enrollments e on e.course_id=m.course_id
  where m.id=course_quizzes.module_id and e.user_id=auth.uid() and e.status in ('active','completed')
 )
);
create policy "Admins manage quiz questions" on public.quiz_questions
for all to authenticated
using (exists(select 1 from public.user_roles r where r.user_id=auth.uid() and r.role='admin'))
with check (exists(select 1 from public.user_roles r where r.user_id=auth.uid() and r.role='admin'));
create policy "Enrolled learners view published quiz questions" on public.quiz_questions
for select to authenticated using (
 exists(select 1 from public.course_quizzes q
 join public.course_modules m on m.id=q.module_id
 join public.course_enrollments e on e.course_id=m.course_id
 where q.id=quiz_questions.quiz_id and q.is_published
 and e.user_id=auth.uid() and e.status in ('active','completed'))
);
create policy "Admins manage quiz answer keys" on public.quiz_answer_keys
for all to authenticated
using (exists(select 1 from public.user_roles r where r.user_id=auth.uid() and r.role='admin'))
with check (exists(select 1 from public.user_roles r where r.user_id=auth.uid() and r.role='admin'));
create policy "Admins view all quiz attempts" on public.quiz_attempts
for select to authenticated
using (exists(select 1 from public.user_roles r where r.user_id=auth.uid() and r.role='admin'));
create policy "Learners view own quiz attempts" on public.quiz_attempts
for select to authenticated using (user_id=auth.uid());

grant select on public.user_roles to authenticated;
grant select,insert,update,delete on public.course_modules,public.course_quizzes,public.quiz_questions,public.quiz_answer_keys to authenticated;
grant select on public.quiz_attempts to authenticated;
grant select on public.course_quizzes,public.quiz_questions,public.quiz_attempts to anon;

insert into auth.users(id) values
 ('00000000-0000-4000-8000-000000000001'),
 ('00000000-0000-4000-8000-000000000002'),
 ('00000000-0000-4000-8000-000000000003');
insert into public.user_roles(user_id,role)
values ('00000000-0000-4000-8000-000000000001','admin');
insert into public.courses(id,title)
values ('10000000-0000-4000-8000-000000000001','Synthetic test course');
insert into public.course_modules(id,course_id,title,description,position)
values ('20000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','Synthetic module','',1);
insert into public.course_enrollments(course_id,user_id,status)
values ('10000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000002','active');
insert into public.course_quizzes(id,module_id,title,description,passing_score,attempts_allowed,is_published,position)
values ('30000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000001','Legacy assessment','Synthetic baseline',70,2,true,1);
insert into public.quiz_questions(id,quiz_id,prompt,options,position)
values ('40000000-0000-4000-8000-000000000001','30000000-0000-4000-8000-000000000001','Which option is correct?','["A","B","C"]',1);
insert into public.quiz_answer_keys(question_id,correct_option,explanation)
values ('40000000-0000-4000-8000-000000000001',1,'Synthetic explanation');
insert into public.quiz_attempts(id,quiz_id,user_id,answers,score,total_questions,passed,submitted_at) values
 ('60000000-0000-4000-8000-000000000001','30000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000002','{"40000000-0000-4000-8000-000000000001":1}',100,1,true,now()),
 ('60000000-0000-4000-8000-000000000002','30000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000003','{"40000000-0000-4000-8000-000000000001":0}',0,1,false,now());

    and (p_answers ->> q.id::text)::integer = k.correct_option;

  v_score := round((v_correct::numeric / v_total::numeric) * 100)::integer;
  v_passed := v_score >= v_quiz.passing_score;

  insert into public.quiz_attempts(quiz_id,user_id,answers,score,total_questions,passed)
  values (p_quiz_id,v_user_id,coalesce(p_answers,'{}'::jsonb),v_score,v_total,v_passed)
  returning id into v_attempt_id;

  return jsonb_build_object(
    'attempt_id', v_attempt_id,
    'score', v_score,
    'correct_answers', v_correct,
    'total_questions', v_total,
    'passed', v_passed,
    'passing_score', v_quiz.passing_score,
    'attempts_used', v_attempt_count + 1,
    'attempts_allowed', v_quiz.attempts_allowed
  );
end;
$function$;

revoke all on function public.submit_course_quiz(uuid,jsonb) from public,anon;
grant execute on function public.submit_course_quiz(uuid,jsonb) to authenticated,service_role;

-- The production attempt trigger calls the certificate eligibility function.
-- The harness stubs only the final eligibility function and records invocation;
-- it does not pretend to reproduce the complete certificate issuance system.
create table public.certificate_trigger_audit(
 user_id uuid not null,
 course_id uuid not null,
 invoked_at timestamptz not null default now()
);
create or replace function public.issue_course_certificate_if_eligible(p_user_id uuid,p_course_id uuid)
returns void language plpgsql as $$
begin
  insert into public.certificate_trigger_audit(user_id,course_id)
  values (p_user_id,p_course_id);
end;
$$;
create or replace function public.check_course_certificate_eligibility_trigger()
returns trigger language plpgsql security definer set search_path=public as $$
declare v_course_id uuid;
begin
  select m.course_id into v_course_id
  from public.course_quizzes q
  join public.course_modules m on m.id=q.module_id
  where q.id=new.quiz_id;
  perform public.issue_course_certificate_if_eligible(new.user_id,v_course_id);
  return new;
end;
$$;
create trigger issue_certificate_after_quiz_attempt
after insert on public.quiz_attempts
for each row execute function public.check_course_certificate_eligibility_trigger();

alter table public.course_modules enable row level security;
alter table public.course_quizzes enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_answer_keys enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.user_roles enable row level security;

create policy "Users can read own role" on public.user_roles
for select to authenticated using (auth.uid()=user_id);
create policy "Admins manage course quizzes" on public.course_quizzes
for all to authenticated
using (exists(select 1 from public.user_roles r where r.user_id=auth.uid() and r.role='admin'))
with check (exists(select 1 from public.user_roles r where r.user_id=auth.uid() and r.role='admin'));
create policy "Enrolled learners view published quizzes" on public.course_quizzes
for select to authenticated using (
 is_published and exists(
  select 1 from public.course_modules m join public.course_enrollments e on e.course_id=m.course_id
  where m.id=course_quizzes.module_id and e.user_id=auth.uid() and e.status in ('active','completed')
 )
);
create policy "Admins manage quiz questions" on public.quiz_questions
for all to authenticated
using (exists(select 1 from public.user_roles r where r.user_id=auth.uid() and r.role='admin'))
with check (exists(select 1 from public.user_roles r where r.user_id=auth.uid() and r.role='admin'));
create policy "Enrolled learners view published quiz questions" on public.quiz_questions
for select to authenticated using (
 exists(select 1 from public.course_quizzes q
 join public.course_modules m on m.id=q.module_id
 join public.course_enrollments e on e.course_id=m.course_id
 where q.id=quiz_questions.quiz_id and q.is_published
 and e.user_id=auth.uid() and e.status in ('active','completed'))
);
create policy "Admins manage quiz answer keys" on public.quiz_answer_keys
for all to authenticated
using (exists(select 1 from public.user_roles r where r.user_id=auth.uid() and r.role='admin'))
with check (exists(select 1 from public.user_roles r where r.user_id=auth.uid() and r.role='admin'));
create policy "Admins view all quiz attempts" on public.quiz_attempts
for select to authenticated
using (exists(select 1 from public.user_roles r where r.user_id=auth.uid() and r.role='admin'));
create policy "Learners view own quiz attempts" on public.quiz_attempts
for select to authenticated using (user_id=auth.uid());

grant select on public.user_roles to authenticated;
grant select,insert,update,delete on public.course_modules,public.course_quizzes,public.quiz_questions,public.quiz_answer_keys to authenticated;
grant select on public.quiz_attempts to authenticated;
grant select on public.course_quizzes,public.quiz_questions,public.quiz_attempts to anon;

insert into auth.users(id) values
 ('00000000-0000-4000-8000-000000000001'),
 ('00000000-0000-4000-8000-000000000002'),
 ('00000000-0000-4000-8000-000000000003');
insert into public.user_roles(user_id,role)
values ('00000000-0000-4000-8000-000000000001','admin');
insert into public.courses(id,title)
values ('10000000-0000-4000-8000-000000000001','Synthetic test course');
insert into public.course_modules(id,course_id,title,description,position)
values ('20000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','Synthetic module','',1);
insert into public.course_enrollments(course_id,user_id,status)
values ('10000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000002','active');
insert into public.course_quizzes(id,module_id,title,description,passing_score,attempts_allowed,is_published,position)
values ('30000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000001','Legacy assessment','Synthetic baseline',70,2,true,1);
insert into public.quiz_questions(id,quiz_id,prompt,options,position)
values ('40000000-0000-4000-8000-000000000001','30000000-0000-4000-8000-000000000001','Which option is correct?','["A","B","C"]',1);
insert into public.quiz_answer_keys(question_id,correct_option,explanation)
values ('40000000-0000-4000-8000-000000000001',1,'Synthetic explanation');
insert into public.quiz_attempts(id,quiz_id,user_id,answers,score,total_questions,passed,submitted_at) values
 ('60000000-0000-4000-8000-000000000001','30000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000002','{"40000000-0000-4000-8000-000000000001":1}',100,1,true,now()),
 ('60000000-0000-4000-8000-000000000002','30000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000003','{"40000000-0000-4000-8000-000000000001":0}',0,1,false,now());
