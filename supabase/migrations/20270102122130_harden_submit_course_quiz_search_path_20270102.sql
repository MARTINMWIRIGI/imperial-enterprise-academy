-- Harden the SECURITY DEFINER quiz submission RPC against search_path shadowing.
-- Behaviour, scoring, enrolment checks, attempt limits and response keys are unchanged.
CREATE OR REPLACE FUNCTION public.submit_course_quiz(p_quiz_id uuid, p_answers jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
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
  if v_user_id is null then
    raise exception 'You must be signed in to submit a quiz.';
  end if;

  select q.* into v_quiz
  from public.course_quizzes q
  where q.id = p_quiz_id and q.is_published = true
  for update;

  if not found then
    raise exception 'This quiz is not available.';
  end if;

  if not exists (
    select 1 from public.course_modules m
    join public.course_enrollments e on e.course_id = m.course_id
    where m.id = v_quiz.module_id and e.user_id = v_user_id
      and e.status in ('active','completed')
  ) then
    raise exception 'You must be enrolled in this course to take the quiz.';
  end if;

  select count(*) into v_attempt_count
  from public.quiz_attempts a
  where a.quiz_id = p_quiz_id and a.user_id = v_user_id;

  if v_quiz.attempts_allowed > 0 and v_attempt_count >= v_quiz.attempts_allowed then
    raise exception 'You have reached the attempt limit for this quiz.';
  end if;

  select count(*) into v_total
  from public.quiz_questions
  where quiz_id = p_quiz_id;

  if v_total = 0 then
    raise exception 'This quiz has no questions yet.';
  end if;

  select count(*) into v_correct
  from public.quiz_questions q
  join public.quiz_answer_keys k on k.question_id = q.id
  where q.quiz_id = p_quiz_id
    and (p_answers ->> q.id::text) ~ '^[0-5]$'
    and (p_answers ->> q.id::text)::integer = k.correct_option;

  v_score := pg_catalog.round((v_correct::numeric / v_total::numeric) * 100)::integer;
  v_passed := v_score >= v_quiz.passing_score;

  insert into public.quiz_attempts(quiz_id,user_id,answers,score,total_questions,passed)
  values (p_quiz_id,v_user_id,coalesce(p_answers,'{}'::jsonb),v_score,v_total,v_passed)
  returning id into v_attempt_id;

  return pg_catalog.jsonb_build_object(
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
