-- REVIEW ONLY. DO NOT APPLY TO PRODUCTION.
-- Unifies certificate eligibility and issuance while preserving public RPC
-- signatures, certificate rows, existing trigger names, and learner records.
-- Requires explicit product-owner approval of the policy documented alongside
-- this file. Tested separately against disposable PostgreSQL only.

begin;

-- Canonical eligibility predicate used by the read RPC, automatic issuer,
-- manual issuer, and certificate INSERT guard.
create or replace function public._course_certificate_eligibility(
  p_user_id uuid,
  p_course_id uuid
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $function$
declare
  v_enrolled boolean := false;
  v_total_lessons integer := 0;
  v_completed_lessons integer := 0;
  v_required_quizzes integer := 0;
  v_passed_quizzes integer := 0;
  v_project_required boolean := false;
  v_project_passed boolean := false;
  v_latest_submission_id uuid;
  v_latest_safety_score integer;
  v_eligible boolean := false;
begin
  if p_user_id is null or p_course_id is null then
    return jsonb_build_object('eligible', false);
  end if;

  select exists (
    select 1
    from public.course_enrollments e
    where e.user_id = p_user_id
      and e.course_id = p_course_id
      and e.status in ('active', 'completed')
  ) into v_enrolled;

  select count(*),
         count(*) filter (where lp.lesson_id is not null and lp.completed_at is not null)
    into v_total_lessons, v_completed_lessons
  from public.course_modules m
  join public.course_lessons l on l.module_id = m.id
  left join public.lesson_progress lp
    on lp.lesson_id = l.id and lp.user_id = p_user_id
  where m.course_id = p_course_id;

  select count(*),
         count(*) filter (where exists (
           select 1
           from public.quiz_attempts a
           where a.quiz_id = q.id
             and a.user_id = p_user_id
             and a.passed = true
         ))
    into v_required_quizzes, v_passed_quizzes
  from public.course_modules m
  join public.course_quizzes q on q.module_id = m.id
  where m.course_id = p_course_id
    and q.is_published = true;

  -- A course with modules requires a reviewed capstone. All currently
  -- published assessments are required; draft/unpublished quizzes are not.
  select exists (
    select 1 from public.course_modules m where m.course_id = p_course_id
  ) into v_project_required;

  if v_project_required then
    select s.id, pr.passed, pr.safety_score
      into v_latest_submission_id, v_project_passed, v_latest_safety_score
    from public.project_submissions s
    left join public.project_reviews pr on pr.submission_id = s.id
    where s.user_id = p_user_id
      and s.course_id = p_course_id
    order by s.submitted_at desc, s.created_at desc, s.id desc
    limit 1;

    v_project_passed := coalesce(v_project_passed, false)
      and coalesce(v_latest_safety_score >= 12, false);
  else
    v_project_passed := false;
  end if;

  v_eligible := v_enrolled
    and v_total_lessons > 0
    and v_completed_lessons = v_total_lessons
    and v_passed_quizzes = v_required_quizzes
    and v_project_required
    and v_project_passed;

  return jsonb_build_object(
    'enrolled', v_enrolled,
    'lessons_total', v_total_lessons,
    'lessons_completed', v_completed_lessons,
    'lessons_complete', v_total_lessons > 0 and v_completed_lessons = v_total_lessons,
    'quizzes_required', v_required_quizzes,
    'quizzes_passed', v_passed_quizzes,
    'quizzes_complete', v_passed_quizzes = v_required_quizzes,
    'project_required', v_project_required,
    'project_passed', v_project_passed,
    'project_safety_score', v_latest_safety_score,
    'latest_submission_id', v_latest_submission_id,
    'eligible', v_eligible
  );
end;
$function$;

-- Private shared issuer. Advisory lock serializes all automatic/manual calls
-- for a learner/course pair; the existing unique constraint is the final guard.
create or replace function public._issue_course_certificate_shared(
  p_user_id uuid,
  p_course_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  v_existing public.certificates%rowtype;
  v_certificate public.certificates%rowtype;
  v_eligibility jsonb;
  v_code text;
begin
  if p_user_id is null or p_course_id is null then
    return null;
  end if;

  perform pg_advisory_xact_lock(
    hashtextextended(p_user_id::text || ':' || p_course_id::text, 0)
  );

  select * into v_existing
  from public.certificates
  where user_id = p_user_id and course_id = p_course_id;

  if found then
    return jsonb_build_object(
      'status', 'already_issued',
      'certificate_id', v_existing.id,
      'certificate_code', v_existing.certificate_code,
      'issued_at', v_existing.issued_at
    );
  end if;

  v_eligibility := public._course_certificate_eligibility(p_user_id, p_course_id);
  if not coalesce((v_eligibility ->> 'eligible')::boolean, false) then
    return null;
  end if;

  v_code := 'IEA-' || to_char(now() at time zone 'UTC', 'YYYY') || '-'
    || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 16));

  insert into public.certificates(user_id, course_id, certificate_code, issued_at)
  values (p_user_id, p_course_id, v_code, now())
  on conflict (user_id, course_id) do nothing
  returning * into v_certificate;

  if not found then
    select * into v_certificate
    from public.certificates
    where user_id = p_user_id and course_id = p_course_id;
    return jsonb_build_object(
      'status', 'already_issued',
      'certificate_id', v_certificate.id,
      'certificate_code', v_certificate.certificate_code,
      'issued_at', v_certificate.issued_at
    );
  end if;

  return jsonb_build_object(
    'status', 'issued',
    'certificate_id', v_certificate.id,
    'certificate_code', v_certificate.certificate_code,
    'issued_at', v_certificate.issued_at
  );
end;
$function$;

-- Preserve the learner/admin read contract and existing JSON keys.
create or replace function public.get_certificate_eligibility(
  p_course_id uuid,
  p_user_id uuid default auth.uid()
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $function$
declare
  v_uid uuid := auth.uid();
  v_admin boolean := false;
  v_result jsonb;
begin
  if v_uid is null then
    raise exception 'You must be signed in.';
  end if;

  select exists (
    select 1 from public.user_roles r
    where r.user_id = v_uid and r.role = 'admin'
  ) into v_admin;

  if p_user_id is distinct from v_uid and not v_admin then
    raise exception 'You may only view your own certificate eligibility.';
  end if;

  v_result := public._course_certificate_eligibility(p_user_id, p_course_id);
  return jsonb_build_object(
    'course_id', p_course_id,
    'user_id', p_user_id
  ) || coalesce(v_result, '{}'::jsonb);
end;
$function$;

-- Preserve the existing admin-only manual RPC and response shape.
create or replace function public.issue_course_certificate(
  p_course_id uuid,
  p_user_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  v_uid uuid := auth.uid();
  v_result jsonb;
begin
  if v_uid is null or not exists (
    select 1 from public.user_roles r
    where r.user_id = v_uid and r.role = 'admin'
  ) then
    raise exception 'Only an administrator can issue certificates.';
  end if;

  v_result := public._issue_course_certificate_shared(p_user_id, p_course_id);
  if v_result is null then
    raise exception 'Certificate cannot be issued: learner has not met every completion requirement.';
  end if;

  return v_result;
end;
$function$;

-- Preserve automatic trigger function signature; delegate to shared issuer.
create or replace function public.issue_course_certificate_if_eligible(
  p_user_id uuid,
  p_course_id uuid
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
begin
  perform public._issue_course_certificate_shared(p_user_id, p_course_id);
end;
$function$;

-- Insert guard delegates to the same eligibility predicate, including
-- completed_at and latest-capstone/safety rules.
create or replace function public.enforce_course_certificate_eligibility()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  v_eligibility jsonb;
begin
  v_eligibility := public._course_certificate_eligibility(new.user_id, new.course_id);

  if not coalesce((v_eligibility ->> 'eligible')::boolean, false) then
    raise exception 'Certificate cannot be issued: learner has not met every completion requirement.';
  end if;

  return new;
end;
$function$;

-- Internal helpers are not directly callable by API roles.
revoke all on function public._course_certificate_eligibility(uuid, uuid) from public, anon, authenticated;
revoke all on function public._issue_course_certificate_shared(uuid, uuid) from public, anon, authenticated;
grant execute on function public._course_certificate_eligibility(uuid, uuid) to postgres, service_role;
grant execute on function public._issue_course_certificate_shared(uuid, uuid) to postgres, service_role;

-- Retain existing API access to the established public RPCs.
revoke all on function public.get_certificate_eligibility(uuid, uuid) from public, anon;
grant execute on function public.get_certificate_eligibility(uuid, uuid) to authenticated, service_role;
revoke all on function public.issue_course_certificate(uuid, uuid) from public, anon;
grant execute on function public.issue_course_certificate(uuid, uuid) to authenticated, service_role;
revoke all on function public.issue_course_certificate_if_eligible(uuid, uuid) from public, anon, authenticated;
grant execute on function public.issue_course_certificate_if_eligible(uuid, uuid) to service_role;

commit;
