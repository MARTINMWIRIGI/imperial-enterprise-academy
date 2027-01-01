-- REVIEW-ONLY DRAFT — DO NOT RUN AGAINST PRODUCTION.
-- Imperial Enterprise Academy assessment versioning / historical-record protection.
-- Target: Supabase project rnhhvgckyqqpukbljarj
-- Generated from read-only schema inspection on 2027-01-01.
--
-- IMPORTANT APP COMPATIBILITY GATE:
-- The current branch AssessmentManager calls create_assessment_question,
-- create_assessment_version and publish_assessment_version. The frontend and
-- database draft must be tested together against the actual production schema
-- in an isolated environment before either is released.
--
-- Preconditions before staging execution:
-- 1. Re-run the preflight queries in the companion design/audit.
-- 2. Confirm the user_roles schema and admin policy remain unchanged.
-- 3. Confirm application callers of submit_course_quiz and current execute grants.
-- 4. Use a disposable staging clone with representative enrolments and attempts.
-- 5. Run the complete test matrix before any production migration.
--
-- Important: published_at is a first-observed immutability marker for legacy
-- published/attempted quizzes, NOT a claim about their original publication date.
-- Existing attempt snapshots are intentionally NOT fabricated.

begin;

-- A. Add version identity while preserving every existing quiz UUID.
alter table public.course_quizzes
  add column if not exists assessment_family_id uuid,
  add column if not exists version_number integer not null default 1,
  add column if not exists supersedes_quiz_id uuid,
  add column if not exists published_at timestamptz,
  add column if not exists retired_at timestamptz;

update public.course_quizzes
set assessment_family_id = id
where assessment_family_id is null;

-- Mark legacy published or attempted assessments as immutable from migration time.
update public.course_quizzes q
set published_at = now()
where q.published_at is null
  and (
    q.is_published
    or exists (select 1 from public.quiz_attempts a where a.quiz_id = q.id)
  );

alter table public.course_quizzes
  alter column assessment_family_id set not null,
  alter column assessment_family_id set default gen_random_uuid();

alter table public.course_quizzes
  add constraint course_quizzes_version_number_positive
    check (version_number >= 1),
  add constraint course_quizzes_family_version_unique
    unique (assessment_family_id, version_number),
  add constraint course_quizzes_supersedes_fk
    foreign key (supersedes_quiz_id)
    references public.course_quizzes(id)
    on delete restrict;

create index if not exists course_quizzes_family_idx
  on public.course_quizzes(assessment_family_id);

create unique index if not exists course_quizzes_one_published_per_family
  on public.course_quizzes(assessment_family_id)
  where is_published = true;

-- B. Private transaction context: only SECURITY DEFINER RPCs owned by postgres
-- can insert rows. Triggers use this to distinguish a controlled version
-- publication from direct table updates. Clients receive no schema/table rights.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to postgres;

create table if not exists private.assessment_write_context (
  transaction_id bigint not null,
  actor_id uuid not null,
  operation text not null check (operation in ('publish_version')),
  created_at timestamptz not null default now(),
  primary key (transaction_id, actor_id, operation)
);
revoke all on private.assessment_write_context from public, anon, authenticated, service_role;

-- C. Answer-bearing snapshots are separate from learner-readable quiz_attempts.
create table public.quiz_attempt_snapshots (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null unique
    references public.quiz_attempts(id) on delete restrict,
  snapshot jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.quiz_attempt_snapshots enable row level security;
revoke all on public.quiz_attempt_snapshots from public, anon, authenticated, service_role;
grant select on public.quiz_attempt_snapshots to authenticated;

create policy "Admins view quiz attempt snapshots"
on public.quiz_attempt_snapshots
for select
to authenticated
using (
  exists (
    select 1
    from public.user_roles ur
    where ur.user_id = (select auth.uid())
      and ur.role = 'admin'
  )
);

-- Snapshot rows are append-only. No direct client insert/update/delete grants.
create or replace function private.reject_snapshot_mutation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  raise exception 'Assessment snapshots are immutable.';
end;
$$;

create trigger quiz_attempt_snapshots_immutable
before update or delete on public.quiz_attempt_snapshots
for each row execute function private.reject_snapshot_mutation();

-- D. Common protection predicates and immutable-record triggers.
create or replace function private.quiz_is_protected(p_quiz_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.course_quizzes q
    where q.id = p_quiz_id
      and (
        q.published_at is not null
        or q.is_published
        or exists (
          select 1 from public.quiz_attempts a where a.quiz_id = q.id
        )
      )
  );
$$;

create or replace function private.protect_course_quiz()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_controlled boolean := exists (
    select 1
    from private.assessment_write_context c
    where c.transaction_id = txid_current()
      and c.actor_id = auth.uid()
      and c.operation = 'publish_version'
  );
begin
  if tg_op = 'DELETE' then
    if old.published_at is not null
       or old.is_published
       or exists (select 1 from public.quiz_attempts a where a.quiz_id = old.id) then
      raise exception 'Published or attempted assessments cannot be deleted. Retire them instead.';
    end if;
    return old;
  end if;

  if tg_op = 'INSERT' then
    if new.is_published or new.published_at is not null or new.retired_at is not null then
      raise exception 'New assessments must be created as unpublished drafts.';
    end if;
    return new;
  end if;

  if (new.is_published is distinct from old.is_published
      or new.published_at is distinct from old.published_at
      or new.retired_at is distinct from old.retired_at)
     and not v_controlled then
    raise exception 'Publish or retire assessments through the version publication workflow.';
  end if;

  if (old.published_at is not null
      or old.is_published
      or exists (select 1 from public.quiz_attempts a where a.quiz_id = old.id))
     and not v_controlled
     and to_jsonb(new) - array['is_published','published_at','retired_at','updated_at']
         is distinct from
         to_jsonb(old) - array['is_published','published_at','retired_at','updated_at'] then
    raise exception 'Published or attempted assessment content is immutable. Create a new version.';
  end if;

  if (old.published_at is not null or old.is_published
      or exists (select 1 from public.quiz_attempts a where a.quiz_id = old.id))
     and (new.is_published is distinct from old.is_published
       or new.retired_at is distinct from old.retired_at)
     and not v_controlled then
    raise exception 'Use the version publication workflow to retire or replace an assessment.';
  end if;

  if new.is_published and new.published_at is null then
    new.published_at := coalesce(old.published_at, now());
  else
    new.published_at := coalesce(old.published_at, new.published_at);
  end if;

  return new;
end;
$$;

create trigger course_quizzes_history_guard
before insert or update or delete on public.course_quizzes
for each row execute function private.protect_course_quiz();

-- Enforce lineage consistency independently of the admin UI.
create or replace function private.validate_assessment_lineage()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_parent public.course_quizzes%rowtype;
begin
  if tg_op = 'INSERT' and new.supersedes_quiz_id is null and new.version_number = 1 then
    -- A new root quiz starts its own family; UUID defaults are independent.
    new.assessment_family_id := new.id;
  end if;

  if new.supersedes_quiz_id is null then
    if new.version_number <> 1 or new.assessment_family_id <> new.id then
      raise exception 'A root assessment must be version 1 with its own ID as family ID.';
    end if;
  else
    select * into v_parent
    from public.course_quizzes
    where id = new.supersedes_quiz_id;
    if not found
       or v_parent.assessment_family_id <> new.assessment_family_id
       or v_parent.version_number >= new.version_number then
      raise exception 'Assessment predecessor must be an earlier version in the same family.';
    end if;
  end if;
  return new;
end;
$$;

create trigger course_quizzes_lineage_guard
before insert or update of assessment_family_id,version_number,supersedes_quiz_id
on public.course_quizzes
for each row execute function private.validate_assessment_lineage();

create or replace function private.protect_quiz_question()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op in ('UPDATE','DELETE')
     and private.quiz_is_protected(old.quiz_id) then
    raise exception 'Questions in published or attempted assessments are immutable.';
  end if;
  if tg_op in ('INSERT','UPDATE')
     and private.quiz_is_protected(new.quiz_id) then
    raise exception 'Questions cannot be added to published or attempted assessments.';
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

create trigger quiz_questions_history_guard
before insert or update or delete on public.quiz_questions
for each row execute function private.protect_quiz_question();

create or replace function private.protect_quiz_answer_key()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old_quiz_id uuid;
  v_new_quiz_id uuid;
begin
  if tg_op in ('UPDATE','DELETE') then
    select q.quiz_id into v_old_quiz_id
    from public.quiz_questions q where q.id = old.question_id;
    if v_old_quiz_id is not null and private.quiz_is_protected(v_old_quiz_id) then
      raise exception 'Answer keys in published or attempted assessments are immutable.';
    end if;
  end if;

  if tg_op in ('INSERT','UPDATE') then
    select q.quiz_id into v_new_quiz_id
    from public.quiz_questions q where q.id = new.question_id;
    if v_new_quiz_id is not null and private.quiz_is_protected(v_new_quiz_id) then
      raise exception 'Answer keys cannot be added to published or attempted assessments.';
    end if;
  end if;

  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

create trigger quiz_answer_keys_history_guard
before insert or update or delete on public.quiz_answer_keys
for each row execute function private.protect_quiz_answer_key();

-- Protect the parent path too: deleting a module/course must not cascade into
-- published quizzes or learner attempts. The module trigger catches course
-- deletion cascades; the quiz trigger independently catches direct quiz deletes.
create or replace function private.protect_course_module_delete()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (
    select 1
    from public.course_quizzes q
    where q.module_id = old.id
      and (
        q.is_published
        or q.published_at is not null
        or exists (select 1 from public.quiz_attempts a where a.quiz_id = q.id)
      )
  ) then
    raise exception 'This section contains published or attempted assessments. Archive it; do not delete it.';
  end if;
  return old;
end;
$$;

create trigger course_modules_assessment_delete_guard
before delete on public.course_modules
for each row execute function private.protect_course_module_delete();

-- A module's course ownership determines which learners can access its quizzes.
-- Prevent moving a module with published/attempted assessments to another course.
create or replace function private.protect_course_module_course_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.course_id is distinct from old.course_id
     and exists (
       select 1
       from public.course_quizzes q
       where q.module_id = old.id
         and (
           q.is_published
           or q.published_at is not null
           or exists (select 1 from public.quiz_attempts a where a.quiz_id = q.id)
         )
     ) then
    raise exception 'A section containing published or attempted assessments cannot be moved to another course.';
  end if;
  return new;
end;
$$;

create trigger course_modules_assessment_course_guard
before update of course_id on public.course_modules
for each row execute function private.protect_course_module_course_change();

-- Attempts are permanent records. This also protects against service-role
-- application mistakes; account-deletion cascade policy remains a separate
-- explicit product/legal decision and is not silently changed here.
create or replace function private.protect_quiz_attempt()
returns trigger
language plpgsql
security definer
set search_path = ''
as $
begin
  if tg_op = 'UPDATE'
     and old.user_id is not null
     and new.user_id is null
     and exists (
       select 1 from private.account_deletion_context c
       where c.transaction_id = txid_current()
         and c.user_id = old.user_id
     )
     and (to_jsonb(new) - array['user_id','anonymized_at'])
         is not distinct from
         (to_jsonb(old) - array['user_id','anonymized_at']) then
    new.anonymized_at := coalesce(old.anonymized_at,now());
    return new;
  end if;
  raise exception 'Quiz attempt records are immutable except for account-deletion anonymization.';
end;
$;

create trigger quiz_attempts_immutable
before update or delete on public.quiz_attempts
for each row execute function private.protect_quiz_attempt();

-- Account deletion policy: retain assessment evidence but remove the learner link.
-- Assessment history is retained in anonymised form; scores, submitted answers,
-- timestamps and immutable snapshots survive, while the auth user identifier is cleared.
-- The auth.users BEFORE DELETE trigger opens a private transaction context. The
-- quiz-attempt trigger permits only the FK-driven user_id -> NULL update while
-- that context exists; all other attempt mutations remain blocked.
alter table public.quiz_attempts
  alter column user_id drop not null,
  add column if not exists anonymized_at timestamptz;

do $replace_user_fk$
declare v_constraint record;
begin
  for v_constraint in
    select c.conname
    from pg_constraint c
    join unnest(c.conkey) with ordinality as k(attnum, ord) on true
    join pg_attribute a on a.attrelid = c.conrelid and a.attnum = k.attnum
    where c.conrelid = 'public.quiz_attempts'::regclass
      and c.confrelid = 'auth.users'::regclass
      and c.contype = 'f'
      and array_length(c.conkey,1) = 1
      and a.attname = 'user_id'
  loop
    execute format('alter table public.quiz_attempts drop constraint %I',v_constraint.conname);
  end loop;
end;
$replace_user_fk$;

alter table public.quiz_attempts
  add constraint quiz_attempts_user_id_fkey
  foreign key (user_id) references auth.users(id) on delete set null;

create table if not exists private.account_deletion_context (
  transaction_id bigint not null,
  user_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (transaction_id,user_id)
);
revoke all on private.account_deletion_context from public,anon,authenticated,service_role;

create or replace function private.begin_account_assessment_anonymization()
returns trigger
language plpgsql
security definer
set search_path = ''
as $
begin
  insert into private.account_deletion_context(transaction_id,user_id)
  values (txid_current(),old.id)
  on conflict do nothing;
  return old;
end;
$;

create or replace function private.finish_account_assessment_anonymization()
returns trigger
language plpgsql
security definer
set search_path = ''
as $
begin
  delete from private.account_deletion_context
  where transaction_id = txid_current() and user_id = old.id;
  return old;
end;
$;

drop trigger if exists academy_account_delete_begin on auth.users;
create trigger academy_account_delete_begin
before delete on auth.users
for each row execute function private.begin_account_assessment_anonymization();

drop trigger if exists academy_account_delete_finish on auth.users;
create constraint trigger academy_account_delete_finish
after delete on auth.users
deferrable initially deferred
for each row execute function private.finish_account_assessment_anonymization();

-- Row triggers do not protect TRUNCATE, so remove TRUNCATE from API roles.
revoke truncate on public.courses, public.course_modules, public.course_quizzes,
  public.quiz_questions, public.quiz_answer_keys, public.quiz_attempts,
  public.quiz_attempt_snapshots
from anon, authenticated, service_role;

-- E. Create a question and its answer key atomically. The current branch
-- AssessmentManager uses this RPC instead of separate REST inserts.
create or replace function public.create_assessment_question(
  p_quiz_id uuid,
  p_prompt text,
  p_options jsonb,
  p_position integer,
  p_correct_option integer,
  p_explanation text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_quiz public.course_quizzes%rowtype;
  v_question_id uuid;
begin
  if v_actor is null or not exists (
    select 1 from public.user_roles ur
    where ur.user_id = v_actor and ur.role = 'admin'
  ) then
    raise exception 'Administrator access required.';
  end if;

  select * into v_quiz
  from public.course_quizzes
  where id = p_quiz_id
  for update;

  if not found then raise exception 'Assessment not found.'; end if;
  if v_quiz.is_published or v_quiz.published_at is not null or v_quiz.retired_at is not null
     or exists (select 1 from public.quiz_attempts a where a.quiz_id = p_quiz_id) then
    raise exception 'Questions can only be added to an active draft with no attempts.';
  end if;
  if nullif(btrim(p_prompt),'') is null
     or p_options is null
     or p_correct_option is null
     or p_position is null
     or p_position < 1
     or nullif(btrim(p_explanation),'') is null
     or jsonb_typeof(p_options) <> 'array'
     or jsonb_array_length(p_options) < 2
     or p_correct_option < 0
     or p_correct_option >= jsonb_array_length(p_options)
     or exists (
       select 1 from jsonb_array_elements(p_options) e
       where jsonb_typeof(e.value) <> 'string'
          or nullif(btrim(e.value #>> '{}'),'') is null
     ) then
    raise exception 'Question prompt, options, correct answer, or explanation are invalid.';
  end if;

  insert into public.quiz_questions(quiz_id,prompt,options,position)
  values (p_quiz_id,btrim(p_prompt),p_options,p_position)
  returning id into v_question_id;

  insert into public.quiz_answer_keys(question_id,correct_option,explanation)
  values (v_question_id,p_correct_option,btrim(p_explanation));

  return v_question_id;
end;
$$;

revoke all on function public.create_assessment_question(uuid,text,jsonb,integer,integer,text) from public, anon;
grant execute on function public.create_assessment_question(uuid,text,jsonb,integer,integer,text) to authenticated;

-- F. Clone an assessment into a new unpublished version with fresh question/key IDs.
create or replace function public.create_assessment_version(p_source_quiz_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_source public.course_quizzes%rowtype;
  v_new_quiz_id uuid;
  v_next_version integer;
  v_question_count integer;
  v_key_count integer;
  v_question record;
  v_new_question_id uuid;
begin
  if v_actor is null or not exists (
    select 1 from public.user_roles ur
    where ur.user_id = v_actor and ur.role = 'admin'
  ) then
    raise exception 'Administrator access required.';
  end if;

  select * into v_source
  from public.course_quizzes
  where id = p_source_quiz_id
  for update;

  if not found then raise exception 'Source assessment not found.'; end if;

  perform pg_advisory_xact_lock(hashtextextended(v_source.assessment_family_id::text, 0));

  select coalesce(max(version_number), 0) + 1
  into v_next_version
  from public.course_quizzes
  where assessment_family_id = v_source.assessment_family_id;

  select count(*) into v_question_count
  from public.quiz_questions where quiz_id = v_source.id;

  select count(*) into v_key_count
  from public.quiz_questions q
  join public.quiz_answer_keys k on k.question_id = q.id
  where q.quiz_id = v_source.id;

  if v_question_count = 0 or v_question_count <> v_key_count then
    raise exception 'Source assessment must have at least one question and exactly one answer key per question.';
  end if;

  insert into public.course_quizzes (
    module_id,title,description,passing_score,attempts_allowed,
    is_published,position,assessment_family_id,version_number,supersedes_quiz_id
  )
  values (
    v_source.module_id,v_source.title,v_source.description,
    v_source.passing_score,v_source.attempts_allowed,
    false,v_source.position,v_source.assessment_family_id,
    v_next_version,v_source.id
  )
  returning id into v_new_quiz_id;

  for v_question in
    select q.prompt,q.options,q.position,k.correct_option,k.explanation
    from public.quiz_questions q
    join public.quiz_answer_keys k on k.question_id = q.id
    where q.quiz_id = v_source.id
    order by q.position
  loop
    insert into public.quiz_questions(quiz_id,prompt,options,position)
    values (v_new_quiz_id,v_question.prompt,v_question.options,v_question.position)
    returning id into v_new_question_id;

    insert into public.quiz_answer_keys(question_id,correct_option,explanation)
    values (v_new_question_id,v_question.correct_option,v_question.explanation);
  end loop;

  return v_new_quiz_id;
end;
$$;

revoke all on function public.create_assessment_version(uuid) from public, anon;
grant execute on function public.create_assessment_version(uuid) to authenticated;

-- F. Atomically publish a complete draft version and retire its current predecessor.
create or replace function public.publish_assessment_version(p_quiz_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_quiz public.course_quizzes%rowtype;
  v_question_count integer;
  v_key_count integer;
begin
  if v_actor is null or not exists (
    select 1 from public.user_roles ur
    where ur.user_id = v_actor and ur.role = 'admin'
  ) then
    raise exception 'Administrator access required.';
  end if;

  select * into v_quiz
  from public.course_quizzes
  where id = p_quiz_id
  for update;

  if not found then raise exception 'Assessment not found.'; end if;
  if v_quiz.is_published or v_quiz.published_at is not null then
    raise exception 'This version has already been published.';
  end if;
  if v_quiz.retired_at is not null then
    raise exception 'A retired draft cannot be published.';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(v_quiz.assessment_family_id::text, 0));
  -- Serialize publication within the module as well as within the family.
  perform pg_advisory_xact_lock(hashtextextended(v_quiz.module_id::text, 1));

  if exists (
    select 1
    from public.course_quizzes current_q
    where current_q.module_id = v_quiz.module_id
      and current_q.is_published = true
      and current_q.assessment_family_id <> v_quiz.assessment_family_id
  ) then
    raise exception 'Another assessment family is already published in this module. Retire it through an approved workflow first.';
  end if;

  select count(*) into v_question_count
  from public.quiz_questions where quiz_id = v_quiz.id;
  select count(*) into v_key_count
  from public.quiz_questions q
  join public.quiz_answer_keys k on k.question_id = q.id
  where q.quiz_id = v_quiz.id;

  if v_question_count = 0 or v_question_count <> v_key_count then
    raise exception 'Assessment is incomplete: every question must have one answer key.';
  end if;

  insert into private.assessment_write_context(transaction_id,actor_id,operation)
  values (txid_current(),v_actor,'publish_version')
  on conflict do nothing;

  update public.course_quizzes
  set is_published = false, retired_at = coalesce(retired_at,now()), updated_at = now()
  where assessment_family_id = v_quiz.assessment_family_id
    and is_published = true
    and id <> v_quiz.id;

  update public.course_quizzes
  set is_published = true, published_at = now(), retired_at = null, updated_at = now()
  where id = v_quiz.id;

  delete from private.assessment_write_context
  where transaction_id = txid_current()
    and actor_id = v_actor
    and operation = 'publish_version';
end;
$$;

revoke all on function public.publish_assessment_version(uuid) from public, anon;
grant execute on function public.publish_assessment_version(uuid) to authenticated;

-- F2. Atomically replace a published assessment from a different family.
-- The prior family is retired in the same transaction that publishes the replacement.
-- Historical attempts remain attached to the exact prior quiz/version.
create or replace function public.replace_published_assessment_family(
  p_new_quiz_id uuid,
  p_current_quiz_id uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_new public.course_quizzes%rowtype;
  v_current public.course_quizzes%rowtype;
  v_question_count integer;
  v_key_count integer;
begin
  if v_actor is null or not exists (
    select 1 from public.user_roles ur
    where ur.user_id = v_actor and ur.role = 'admin'
  ) then
    raise exception 'Administrator access required.';
  end if;

  select * into v_new
  from public.course_quizzes
  where id = p_new_quiz_id;
  if not found then raise exception 'Replacement assessment not found.'; end if;

  perform pg_advisory_xact_lock(hashtextextended(v_new.module_id::text, 1));

  select * into v_new
  from public.course_quizzes
  where id = p_new_quiz_id
  for update;
  if not found then raise exception 'Replacement assessment no longer exists.'; end if;

  select * into v_current
  from public.course_quizzes
  where id = p_current_quiz_id
  for update;

  if not found then raise exception 'Current published assessment not found.'; end if;
  if v_new.id = v_current.id
     or v_new.module_id <> v_current.module_id
     or v_new.assessment_family_id = v_current.assessment_family_id then
    raise exception 'Replacement and current assessments must be different families in the same module.';
  end if;
  if v_current.is_published is not true or v_current.retired_at is not null then
    raise exception 'The selected current assessment is not the active published version.';
  end if;
  if v_new.is_published or v_new.published_at is not null or v_new.retired_at is not null
     or exists (select 1 from public.quiz_attempts a where a.quiz_id = v_new.id) then
    raise exception 'Replacement assessment must be an unpublished draft with no attempts.';
  end if;
  if exists (
    select 1 from public.course_quizzes q
    where q.module_id = v_new.module_id
      and q.is_published = true
      and q.id <> v_current.id
  ) then
    raise exception 'More than one active assessment exists in this module; resolve the conflict before replacement.';
  end if;

  select count(*) into v_question_count
  from public.quiz_questions where quiz_id = v_new.id;
  select count(*) into v_key_count
  from public.quiz_questions q
  join public.quiz_answer_keys k on k.question_id = q.id
  where q.quiz_id = v_new.id;
  if v_question_count = 0 or v_question_count <> v_key_count then
    raise exception 'Replacement assessment is incomplete: every question must have one answer key.';
  end if;

  insert into private.assessment_write_context(transaction_id,actor_id,operation)
  values (txid_current(),v_actor,'publish_version')
  on conflict do nothing;

  update public.course_quizzes
  set is_published = false, retired_at = coalesce(retired_at,now()), updated_at = now()
  where id = v_current.id;

  update public.course_quizzes
  set is_published = true, published_at = now(), retired_at = null, updated_at = now()
  where id = v_new.id;

  delete from private.assessment_write_context
  where transaction_id = txid_current()
    and actor_id = v_actor
    and operation = 'publish_version';
end;
$$;

revoke all on function public.replace_published_assessment_family(uuid,uuid) from public, anon;
grant execute on function public.replace_published_assessment_family(uuid,uuid) to authenticated;

-- G. Capture every NEW attempt with an answer-bearing snapshot via a database
-- AFTER INSERT trigger. This keeps the existing submit_course_quiz RPC byte-for-byte
-- unchanged (including row lock, attempt limit, score rounding, return JSON and grants).
-- Snapshot creation is in the same transaction: a failed snapshot rolls back the attempt.
create or replace function private.capture_quiz_attempt_snapshot()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_quiz public.course_quizzes%rowtype;
  v_question_count integer;
  v_key_count integer;
  v_snapshot jsonb;
begin
  select * into v_quiz
  from public.course_quizzes q
  where q.id = new.quiz_id;

  if not found then raise exception 'Assessment for attempt snapshot not found.'; end if;

  select count(*) into v_question_count
  from public.quiz_questions q where q.quiz_id = new.quiz_id;

  select count(*) into v_key_count
  from public.quiz_questions q
  join public.quiz_answer_keys k on k.question_id = q.id
  where q.quiz_id = new.quiz_id;

  if v_question_count = 0 or v_question_count <> v_key_count then
    raise exception 'Cannot record attempt: assessment question/answer-key set is incomplete.';
  end if;

  select jsonb_build_object(
    'quiz_id',v_quiz.id,
    'title',v_quiz.title,
    'description',v_quiz.description,
    'passing_score',v_quiz.passing_score,
    'attempts_allowed',v_quiz.attempts_allowed,
    'assessment_family_id',v_quiz.assessment_family_id,
    'version_number',v_quiz.version_number,
    'published_at',v_quiz.published_at,
    'questions',coalesce(
      jsonb_agg(
        jsonb_build_object(
          'question_id',q.id,
          'prompt',q.prompt,
          'options',q.options,
          'position',q.position,
          'correct_option',k.correct_option,
          'explanation',k.explanation
        ) order by q.position
      ) filter (where q.id is not null),
      '[]'::jsonb
    )
  )
  into v_snapshot
  from public.quiz_questions q
  join public.quiz_answer_keys k on k.question_id = q.id
  where q.quiz_id = new.quiz_id;

  insert into public.quiz_attempt_snapshots(attempt_id,snapshot)
  values (new.id,v_snapshot);

  return new;
end;
$$;

create trigger quiz_attempts_capture_snapshot
after insert on public.quiz_attempts
for each row execute function private.capture_quiz_attempt_snapshot();

-- H. Learner feedback is available only through this post-submission RPC.
-- It returns the immutable snapshot for the authenticated attempt owner; it never
-- grants learners SELECT access to quiz_answer_keys or quiz_attempt_snapshots.
create or replace function public.get_quiz_attempt_feedback(p_attempt_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_attempt public.quiz_attempts%rowtype;
  v_snapshot jsonb;
  v_feedback jsonb;
begin
  if v_actor is null then
    raise exception 'Authentication required.';
  end if;

  select a.*
  into v_attempt
  from public.quiz_attempts a
  where a.id = p_attempt_id
    and a.user_id = v_actor
    and a.submitted_at is not null
    and exists (
      select 1 from public.quiz_attempt_snapshots s where s.attempt_id = a.id
    );

  if not found then
    raise exception 'Submitted attempt not found or access denied.';
  end if;

  select s.snapshot into v_snapshot
  from public.quiz_attempt_snapshots s
  where s.attempt_id = v_attempt.id;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'question_id', q.value -> 'question_id',
        'prompt', q.value -> 'prompt',
        'options', q.value -> 'options',
        'selected_option', case
          when jsonb_typeof(v_attempt.answers -> (q.value ->> 'question_id')) = 'number'
          then to_jsonb((v_attempt.answers ->> (q.value ->> 'question_id'))::integer)
          else null
        end,
        'correct_option', q.value -> 'correct_option',
        'is_correct', case
          when v_attempt.answers ? (q.value ->> 'question_id')
          then (v_attempt.answers ->> (q.value ->> 'question_id'))::integer = (q.value ->> 'correct_option')::integer
          else false
        end,
        'explanation', q.value -> 'explanation'
      ) order by (q.value ->> 'position')::integer
    ),
    '[]'::jsonb
  )
  into v_feedback
  from jsonb_array_elements(v_snapshot -> 'questions') as q(value);

  return jsonb_build_object(
    'attempt_id', v_attempt.id,
    'score', v_attempt.score,
    'passed', v_attempt.passed,
    'questions', v_feedback
  );
end;
$$;

revoke all on function public.get_quiz_attempt_feedback(uuid) from public, anon;
grant execute on function public.get_quiz_attempt_feedback(uuid) to authenticated;

-- I. Explicitly keep internal helper functions unavailable to API roles.
revoke all on function private.quiz_is_protected(uuid) from public, anon, authenticated, service_role;
revoke all on function private.validate_assessment_lineage() from public, anon, authenticated, service_role;
revoke all on function private.protect_course_quiz() from public, anon, authenticated, service_role;
revoke all on function private.protect_quiz_question() from public, anon, authenticated, service_role;
revoke all on function private.protect_quiz_answer_key() from public, anon, authenticated, service_role;
revoke all on function private.protect_course_module_delete() from public, anon, authenticated, service_role;
revoke all on function private.protect_course_module_course_change() from public, anon, authenticated, service_role;
revoke all on function private.protect_quiz_attempt() from public, anon, authenticated, service_role;
revoke all on function private.reject_snapshot_mutation() from public, anon, authenticated, service_role;
revoke all on function private.capture_quiz_attempt_snapshot() from public, anon, authenticated, service_role;

commit;

-- REQUIRED STAGING TESTS (do not run as part of this migration):
-- 1. Confirm all pre-existing quiz/question/key/attempt UUIDs and scores are identical.
-- 2. Confirm the two legacy attempts remain attached to their original quiz ID;
--    confirm no legacy snapshot is fabricated.
-- 3. Attempt direct DELETE of an attempted quiz; expect rejection.
-- 4. Attempt DELETE of its parent course_modules row; expect rejection.
-- 5. Attempt deletion of a course containing a published/attempted module and
--    moving such a module to another course; expect both operations to be rejected.
-- 6. Attempt UPDATE/DELETE of a published quiz, its question and answer key;
--    expect rejection. Repeat as service_role.
-- 7. Attempt TRUNCATE through anon/authenticated/service_role; expect privilege denial.
-- 8. Create version 2; assert new quiz/question/key IDs, same family, predecessor link,
--    copied options/keys, and original version unchanged.
-- 9. Publish version 2; assert version 1 is retired and version 2 is the only published
--    row in the family. Verify learner quiz selection sees only the current version.
-- 10. Submit a staging attempt; verify the existing submit_course_quiz scoring and
--     return payload are unchanged, snapshot is created transactionally, and snapshot is
--     unreadable to anon and learners but readable to an admin.
-- 11. Test 2/3 answers at a 70% threshold (score 67, fail), 3/3 (100, pass),
--     invalid option indexes, missing answers, and concurrent attempts/limits.
-- 12. Verify function grants, SECURITY DEFINER search_path, RLS policies and advisors.
-- 13. Test user deletion cascade separately. quiz_attempts.user_id currently cascades
--     to auth.users; changing that policy may affect account deletion and requires
--     an explicit retention decision.
