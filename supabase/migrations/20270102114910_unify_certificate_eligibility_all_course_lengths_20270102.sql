-- Applied to production Supabase on 2027-01-02.
-- Course length is data-driven; all published quizzes must be passed, and the
-- latest capstone submission must have a latest passing review with safety >= 12.
CREATE OR REPLACE FUNCTION public.get_certificate_eligibility(p_course_id uuid, p_user_id uuid DEFAULT auth.uid())
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  v_uid uuid := auth.uid(); v_admin boolean := false; v_enrolled boolean := false;
  v_total_lessons integer := 0; v_completed_lessons integer := 0;
  v_required_quizzes integer := 0; v_passed_quizzes integer := 0;
  v_module_count integer := 0; v_quiz_module_count integer := 0;
  v_project_required boolean := false; v_project_passed boolean := false;
  v_safety_score integer := NULL; v_latest_submission uuid := NULL; v_eligible boolean := false;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'You must be signed in.'; END IF;
  SELECT EXISTS(SELECT 1 FROM public.user_roles r WHERE r.user_id=v_uid AND r.role='admin') INTO v_admin;
  IF p_user_id IS DISTINCT FROM v_uid AND NOT v_admin THEN RAISE EXCEPTION 'You may only view your own certificate eligibility.'; END IF;
  SELECT EXISTS(SELECT 1 FROM public.course_enrollments e WHERE e.course_id=p_course_id AND e.user_id=p_user_id AND e.status IN ('active','completed')) INTO v_enrolled;
  SELECT count(*),count(*) FILTER (WHERE lp.lesson_id IS NOT NULL) INTO v_total_lessons,v_completed_lessons
  FROM public.course_modules m JOIN public.course_lessons l ON l.module_id=m.id
  LEFT JOIN public.lesson_progress lp ON lp.lesson_id=l.id AND lp.user_id=p_user_id WHERE m.course_id=p_course_id;
  SELECT count(*) INTO v_module_count FROM public.course_modules m WHERE m.course_id=p_course_id;
  SELECT count(DISTINCT m.id) INTO v_quiz_module_count FROM public.course_modules m
  WHERE m.course_id=p_course_id AND EXISTS(SELECT 1 FROM public.course_quizzes q WHERE q.module_id=m.id AND q.is_published=true);
  SELECT count(*),count(*) FILTER (WHERE EXISTS(SELECT 1 FROM public.quiz_attempts a WHERE a.quiz_id=q.id AND a.user_id=p_user_id AND a.passed=true))
  INTO v_required_quizzes,v_passed_quizzes FROM public.course_modules m JOIN public.course_quizzes q ON q.module_id=m.id
  WHERE m.course_id=p_course_id AND q.is_published=true;
  v_project_required := v_module_count>0;
  IF v_project_required THEN
    SELECT ps.id,COALESCE(pr.passed,false),pr.safety_score INTO v_latest_submission,v_project_passed,v_safety_score
    FROM public.project_submissions ps
    LEFT JOIN LATERAL (SELECT r.passed,r.safety_score FROM public.project_reviews r WHERE r.submission_id=ps.id ORDER BY r.reviewed_at DESC LIMIT 1) pr ON true
    WHERE ps.course_id=p_course_id AND ps.user_id=p_user_id
    ORDER BY ps.submitted_at DESC,ps.created_at DESC LIMIT 1;
    v_project_passed := COALESCE(v_project_passed,false) AND COALESCE(v_safety_score,0)>=12;
  ELSE v_project_passed := false; END IF;
  v_eligible := v_enrolled AND v_total_lessons>0 AND v_completed_lessons=v_total_lessons
    AND v_module_count>0 AND v_quiz_module_count=v_module_count
    AND v_required_quizzes>0 AND v_passed_quizzes=v_required_quizzes
    AND v_project_required AND v_latest_submission IS NOT NULL AND v_project_passed;
  RETURN jsonb_build_object('course_id',p_course_id,'user_id',p_user_id,'enrolled',v_enrolled,
    'lessons_total',v_total_lessons,'lessons_completed',v_completed_lessons,
    'lessons_complete',v_total_lessons>0 AND v_completed_lessons=v_total_lessons,
    'modules_required',v_module_count,'modules_with_published_quizzes',v_quiz_module_count,
    'quizzes_required',v_required_quizzes,'quizzes_passed',v_passed_quizzes,
    'quizzes_complete',v_required_quizzes>0 AND v_passed_quizzes=v_required_quizzes,
    'project_required',v_project_required,'project_passed',v_project_passed,
    'capstone_safety_score',v_safety_score,'eligible',v_eligible);
END;
$function$;

CREATE OR REPLACE FUNCTION public.issue_course_certificate_if_eligible(p_user_id uuid,p_course_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  v_total_lessons integer; v_completed_lessons integer; v_module_count integer;
  v_quiz_module_count integer; v_required_quizzes integer; v_passed_quizzes integer;
  v_latest_submission uuid; v_project_passed boolean := false; v_safety_score integer := NULL; v_code text;
BEGIN
  IF p_user_id IS NULL OR p_course_id IS NULL THEN RETURN; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.course_enrollments e WHERE e.user_id=p_user_id AND e.course_id=p_course_id AND e.status IN ('active','completed')) THEN RETURN; END IF;
  SELECT count(*) INTO v_total_lessons FROM public.course_lessons l JOIN public.course_modules m ON m.id=l.module_id WHERE m.course_id=p_course_id;
  IF v_total_lessons=0 THEN RETURN; END IF;
  SELECT count(DISTINCT lp.lesson_id) INTO v_completed_lessons FROM public.lesson_progress lp
    JOIN public.course_lessons l ON l.id=lp.lesson_id JOIN public.course_modules m ON m.id=l.module_id
    WHERE m.course_id=p_course_id AND lp.user_id=p_user_id;
  IF v_completed_lessons<v_total_lessons THEN RETURN; END IF;
  SELECT count(*) INTO v_module_count FROM public.course_modules m WHERE m.course_id=p_course_id;
  IF v_module_count=0 THEN RETURN; END IF;
  SELECT count(DISTINCT m.id) INTO v_quiz_module_count FROM public.course_modules m
    WHERE m.course_id=p_course_id AND EXISTS(SELECT 1 FROM public.course_quizzes q WHERE q.module_id=m.id AND q.is_published=true);
  IF v_quiz_module_count<>v_module_count THEN RETURN; END IF;
  SELECT count(*),count(*) FILTER(WHERE EXISTS(SELECT 1 FROM public.quiz_attempts a WHERE a.quiz_id=q.id AND a.user_id=p_user_id AND a.passed=true))
    INTO v_required_quizzes,v_passed_quizzes FROM public.course_modules m JOIN public.course_quizzes q ON q.module_id=m.id
    WHERE m.course_id=p_course_id AND q.is_published=true;
  IF v_required_quizzes=0 OR v_passed_quizzes<>v_required_quizzes THEN RETURN; END IF;
  SELECT ps.id INTO v_latest_submission FROM public.project_submissions ps
    WHERE ps.user_id=p_user_id AND ps.course_id=p_course_id ORDER BY ps.submitted_at DESC,ps.created_at DESC LIMIT 1;
  IF v_latest_submission IS NULL THEN RETURN; END IF;
  SELECT r.passed,r.safety_score INTO v_project_passed,v_safety_score FROM public.project_reviews r
    WHERE r.submission_id=v_latest_submission ORDER BY r.reviewed_at DESC LIMIT 1;
  IF COALESCE(v_project_passed,false) IS NOT TRUE OR COALESCE(v_safety_score,0)<12 THEN RETURN; END IF;
  INSERT INTO public.certificates(user_id,course_id,certificate_code,issued_at)
  VALUES(p_user_id,p_course_id,'IEA-'||to_char(now() AT TIME ZONE 'UTC','YYYY')||'-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,8)),now())
  ON CONFLICT(user_id,course_id) DO NOTHING;
END;
$function$;

CREATE OR REPLACE FUNCTION public.enforce_course_certificate_eligibility()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  v_total_lessons integer; v_completed_lessons integer; v_module_count integer;
  v_quiz_module_count integer; v_required_quizzes integer; v_passed_quizzes integer;
  v_latest_submission uuid; v_project_passed boolean; v_safety_score integer;
BEGIN
  IF NOT EXISTS(SELECT 1 FROM public.course_enrollments e WHERE e.user_id=NEW.user_id AND e.course_id=NEW.course_id AND e.status IN ('active','completed')) THEN
    RAISE EXCEPTION 'Certificate cannot be issued: learner is not actively enrolled in this course.';
  END IF;
  SELECT count(*) INTO v_total_lessons FROM public.course_lessons l JOIN public.course_modules m ON m.id=l.module_id WHERE m.course_id=NEW.course_id;
  SELECT count(DISTINCT lp.lesson_id) INTO v_completed_lessons FROM public.lesson_progress lp
    JOIN public.course_lessons l ON l.id=lp.lesson_id JOIN public.course_modules m ON m.id=l.module_id
    WHERE m.course_id=NEW.course_id AND lp.user_id=NEW.user_id;
  SELECT count(*) INTO v_module_count FROM public.course_modules m WHERE m.course_id=NEW.course_id;
  SELECT count(DISTINCT m.id) INTO v_quiz_module_count FROM public.course_modules m
    WHERE m.course_id=NEW.course_id AND EXISTS(SELECT 1 FROM public.course_quizzes q WHERE q.module_id=m.id AND q.is_published=true);
  SELECT count(*),count(*) FILTER(WHERE EXISTS(SELECT 1 FROM public.quiz_attempts a WHERE a.quiz_id=q.id AND a.user_id=NEW.user_id AND a.passed=true))
    INTO v_required_quizzes,v_passed_quizzes FROM public.course_modules m JOIN public.course_quizzes q ON q.module_id=m.id
    WHERE m.course_id=NEW.course_id AND q.is_published=true;
  SELECT ps.id INTO v_latest_submission FROM public.project_submissions ps WHERE ps.user_id=NEW.user_id AND ps.course_id=NEW.course_id
    ORDER BY ps.submitted_at DESC,ps.created_at DESC LIMIT 1;
  IF v_latest_submission IS NOT NULL THEN
    SELECT r.passed,r.safety_score INTO v_project_passed,v_safety_score FROM public.project_reviews r
      WHERE r.submission_id=v_latest_submission ORDER BY r.reviewed_at DESC LIMIT 1;
  END IF;
  IF v_total_lessons=0 OR v_completed_lessons<>v_total_lessons OR v_module_count=0
    OR v_quiz_module_count<>v_module_count OR v_required_quizzes=0 OR v_passed_quizzes<>v_required_quizzes
    OR v_latest_submission IS NULL OR COALESCE(v_project_passed,false) IS NOT TRUE OR COALESCE(v_safety_score,0)<12 THEN
    RAISE EXCEPTION 'Certificate cannot be issued: learner has not met every completion requirement.';
  END IF;
  RETURN NEW;
END;
$function$;
