-- Applied to production Supabase on 2027-01-02.
-- The trigger cannot rely on auth.uid() because it runs from trusted server-side
-- inserts; validate the same course-length-independent requirements directly.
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
