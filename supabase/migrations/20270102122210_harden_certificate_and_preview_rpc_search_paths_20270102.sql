-- Remove public-schema search_path from SECURITY DEFINER certificate and preview RPCs.
-- Access rules and function behaviour are unchanged; object references are schema-qualified.
CREATE OR REPLACE FUNCTION public.get_certificate_eligibility(
  p_course_id uuid,
  p_user_id uuid DEFAULT auth.uid()
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_uid uuid := auth.uid();
  v_admin boolean := false;
  v_enrolled boolean := false;
  v_total_lessons integer := 0;
  v_completed_lessons integer := 0;
  v_required_quizzes integer := 0;
  v_passed_quizzes integer := 0;
  v_module_count integer := 0;
  v_quiz_module_count integer := 0;
  v_project_required boolean := false;
  v_project_passed boolean := false;
  v_safety_score integer := NULL;
  v_latest_submission uuid := NULL;
  v_eligible boolean := false;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'You must be signed in.'; END IF;
  SELECT EXISTS(SELECT 1 FROM public.user_roles r WHERE r.user_id=v_uid AND r.role='admin') INTO v_admin;
  IF p_user_id IS DISTINCT FROM v_uid AND NOT v_admin THEN
    RAISE EXCEPTION 'You may only view your own certificate eligibility.';
  END IF;
  SELECT EXISTS(SELECT 1 FROM public.course_enrollments e
    WHERE e.course_id=p_course_id AND e.user_id=p_user_id AND e.status IN ('active','completed'))
  INTO v_enrolled;
  SELECT count(*), count(*) FILTER (WHERE lp.lesson_id IS NOT NULL)
  INTO v_total_lessons, v_completed_lessons
  FROM public.course_modules m
  JOIN public.course_lessons l ON l.module_id=m.id
  LEFT JOIN public.lesson_progress lp ON lp.lesson_id=l.id AND lp.user_id=p_user_id
  WHERE m.course_id=p_course_id;
  SELECT count(*) INTO v_module_count FROM public.course_modules m WHERE m.course_id=p_course_id;
  SELECT count(DISTINCT m.id) INTO v_quiz_module_count
  FROM public.course_modules m
  WHERE m.course_id=p_course_id
    AND EXISTS (SELECT 1 FROM public.course_quizzes q WHERE q.module_id=m.id AND q.is_published=true);
  SELECT count(*), count(*) FILTER (WHERE EXISTS (
    SELECT 1 FROM public.quiz_attempts a WHERE a.quiz_id=q.id AND a.user_id=p_user_id AND a.passed=true
  ))
  INTO v_required_quizzes, v_passed_quizzes
  FROM public.course_modules m
  JOIN public.course_quizzes q ON q.module_id=m.id
  WHERE m.course_id=p_course_id AND q.is_published=true;
  v_project_required := v_module_count > 0;
  IF v_project_required THEN
    SELECT ps.id, COALESCE(pr.passed,false), pr.safety_score
    INTO v_latest_submission, v_project_passed, v_safety_score
    FROM public.project_submissions ps
    LEFT JOIN LATERAL (
      SELECT r.passed, r.safety_score FROM public.project_reviews r
      WHERE r.submission_id=ps.id ORDER BY r.reviewed_at DESC LIMIT 1
    ) pr ON true
    WHERE ps.course_id=p_course_id AND ps.user_id=p_user_id
    ORDER BY ps.submitted_at DESC, ps.created_at DESC LIMIT 1;
    v_project_passed := COALESCE(v_project_passed,false) AND COALESCE(v_safety_score,0) >= 12;
  ELSE
    v_project_passed := false;
  END IF;
  v_eligible := v_enrolled
    AND v_total_lessons > 0 AND v_completed_lessons=v_total_lessons
    AND v_module_count > 0 AND v_quiz_module_count=v_module_count
    AND v_required_quizzes > 0 AND v_passed_quizzes=v_required_quizzes
    AND v_project_required AND v_latest_submission IS NOT NULL AND v_project_passed;
  RETURN pg_catalog.jsonb_build_object(
    'course_id',p_course_id,'user_id',p_user_id,'enrolled',v_enrolled,
    'lessons_total',v_total_lessons,'lessons_completed',v_completed_lessons,
    'lessons_complete',v_total_lessons>0 AND v_completed_lessons=v_total_lessons,
    'modules_required',v_module_count,'modules_with_published_quizzes',v_quiz_module_count,
    'quizzes_required',v_required_quizzes,'quizzes_passed',v_passed_quizzes,
    'quizzes_complete',v_required_quizzes>0 AND v_passed_quizzes=v_required_quizzes,
    'project_required',v_project_required,'project_passed',v_project_passed,
    'capstone_safety_score',v_safety_score,'eligible',v_eligible
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.issue_course_certificate(p_course_id uuid, p_user_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $function$
declare
  v_uid uuid := auth.uid();
  v_eligible jsonb;
  v_existing public.certificates%rowtype;
  v_certificate public.certificates%rowtype;
  v_code text;
begin
  if v_uid is null or not exists (
    select 1 from public.user_roles r where r.user_id = v_uid and r.role = 'admin'
  ) then raise exception 'Only an administrator can issue certificates.'; end if;
  v_eligible := public.get_certificate_eligibility(p_course_id, p_user_id);
  if not coalesce((v_eligible ->> 'eligible')::boolean, false) then
    raise exception 'Certificate cannot be issued: learner has not met every completion requirement.';
  end if;
  select * into v_existing from public.certificates where user_id = p_user_id and course_id = p_course_id;
  if found then
    return pg_catalog.jsonb_build_object('status','already_issued','certificate_id',v_existing.id,'certificate_code',v_existing.certificate_code);
  end if;
  v_code := 'IEA-' || pg_catalog.to_char(pg_catalog.now(), 'YYYY') || '-' ||
    pg_catalog.upper(pg_catalog.substr(pg_catalog.replace(pg_catalog.gen_random_uuid()::text, '-', ''), 1, 16));
  insert into public.certificates(user_id, course_id, certificate_code)
  values (p_user_id, p_course_id, v_code) returning * into v_certificate;
  return pg_catalog.jsonb_build_object('status','issued','certificate_id',v_certificate.id,
    'certificate_code',v_certificate.certificate_code,'issued_at',v_certificate.issued_at);
end;
$function$;

CREATE OR REPLACE FUNCTION public.has_published_preview_lesson(p_module_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $function$
  select exists (
    select 1 from public.course_modules m
    join public.courses c on c.id = m.course_id
    join public.course_lessons l on l.module_id = m.id
    where m.id = p_module_id and c.status = 'published' and l.is_preview is true
  );
$function$;

CREATE OR REPLACE FUNCTION public.verify_course_certificate(p_certificate_code text)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $function$
  select pg_catalog.jsonb_build_object(
    'valid', true,
    'certificate_code', c.certificate_code,
    'learner_name', coalesce(nullif(p.full_name, ''), 'Learner'),
    'course_title', coalesce(cr.title, 'Academy Programme'),
    'issued_at', c.issued_at
  )
  from public.certificates c
  join public.profiles p on p.id = c.user_id
  join public.courses cr on cr.id = c.course_id
  where pg_catalog.upper(pg_catalog.btrim(c.certificate_code)) = pg_catalog.upper(pg_catalog.btrim(p_certificate_code))
  limit 1;
$function$;
