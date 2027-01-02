-- Assertions for supabase/review/least-privilege-grants-draft.sql.
-- Includes anon RLS-filtered catalogue reads, admin answer-key SELECT, and payment/trigger paths.
DO $$
DECLARE
  r record;
BEGIN
  IF NOT has_table_privilege('anon','public.courses','SELECT') THEN
    RAISE EXCEPTION 'anon must retain published course catalogue SELECT';
  END IF;
  IF has_table_privilege('anon','public.courses','INSERT')
     OR has_table_privilege('anon','public.courses','UPDATE')
     OR has_table_privilege('anon','public.courses','DELETE')
     OR has_table_privilege('anon','public.courses','TRUNCATE') THEN
    RAISE EXCEPTION 'anon must not write or truncate courses';
  END IF;

  IF NOT has_table_privilege('anon','public.course_modules','SELECT')
     OR NOT has_table_privilege('anon','public.course_lessons','SELECT')
     OR NOT has_table_privilege('anon','public.course_quizzes','SELECT')
     OR NOT has_table_privilege('anon','public.quiz_questions','SELECT')
     OR has_table_privilege('anon','public.quiz_answer_keys','SELECT') THEN
    RAISE EXCEPTION 'anonymous RLS-filtered curriculum read grants are incorrect';
  END IF;

  FOR r IN SELECT tablename FROM pg_tables
           WHERE schemaname='public' AND tablename NOT IN ('courses','course_modules','course_lessons','course_quizzes','quiz_questions')
  LOOP
    IF has_table_privilege('anon', format('public.%I',r.tablename), 'SELECT')
       OR has_table_privilege('anon', format('public.%I',r.tablename), 'INSERT')
       OR has_table_privilege('anon', format('public.%I',r.tablename), 'UPDATE')
       OR has_table_privilege('anon', format('public.%I',r.tablename), 'DELETE')
       OR has_table_privilege('anon', format('public.%I',r.tablename), 'TRUNCATE') THEN
      RAISE EXCEPTION 'anon retains unexpected table privilege on %', r.tablename;
    END IF;
  END LOOP;

  FOR r IN SELECT tablename FROM pg_tables WHERE schemaname='public'
  LOOP
    IF has_table_privilege('authenticated',format('public.%I',r.tablename),'TRUNCATE')
       OR has_table_privilege('authenticated',format('public.%I',r.tablename),'REFERENCES')
       OR has_table_privilege('authenticated',format('public.%I',r.tablename),'TRIGGER') THEN
      RAISE EXCEPTION 'authenticated retains non-app table privilege on %', r.tablename;
    END IF;
  END LOOP;

  IF NOT has_table_privilege('authenticated','public.quiz_answer_keys','SELECT')
     OR has_table_privilege('authenticated','public.quiz_answer_keys','INSERT')
     OR has_table_privilege('authenticated','public.quiz_answer_keys','UPDATE')
     OR has_table_privilege('authenticated','public.quiz_answer_keys','DELETE') THEN
    RAISE EXCEPTION 'authenticated answer-key SELECT must remain available to admins under RLS, with no direct writes';
  END IF;

  IF NOT has_table_privilege('authenticated','public.quiz_questions','SELECT')
     OR has_table_privilege('authenticated','public.quiz_questions','INSERT')
     OR has_table_privilege('authenticated','public.quiz_questions','UPDATE')
     OR has_table_privilege('authenticated','public.quiz_questions','DELETE') THEN
    RAISE EXCEPTION 'quiz question read-only browser contract failed';
  END IF;

  IF NOT has_table_privilege('authenticated','public.quiz_attempts','SELECT')
     OR has_table_privilege('authenticated','public.quiz_attempts','INSERT')
     OR has_table_privilege('authenticated','public.quiz_attempts','UPDATE')
     OR has_table_privilege('authenticated','public.quiz_attempts','DELETE') THEN
    RAISE EXCEPTION 'quiz attempts must be read-only; submissions use the RPC';
  END IF;

  IF NOT has_table_privilege('authenticated','public.certificates','SELECT')
     OR has_table_privilege('authenticated','public.certificates','INSERT')
     OR has_table_privilege('authenticated','public.certificates','UPDATE')
     OR has_table_privilege('authenticated','public.certificates','DELETE') THEN
    RAISE EXCEPTION 'certificate browser contract failed';
  END IF;

  -- Admin curriculum manager needs CRUD on course structure and courses.
  IF NOT has_table_privilege('authenticated','public.courses','INSERT')
     OR NOT has_table_privilege('authenticated','public.courses','UPDATE')
     OR NOT has_table_privilege('authenticated','public.course_modules','INSERT')
     OR NOT has_table_privilege('authenticated','public.course_modules','UPDATE')
     OR NOT has_table_privilege('authenticated','public.course_modules','DELETE')
     OR NOT has_table_privilege('authenticated','public.course_lessons','INSERT')
     OR NOT has_table_privilege('authenticated','public.course_lessons','UPDATE')
     OR NOT has_table_privilege('authenticated','public.course_lessons','DELETE')
     OR NOT has_table_privilege('authenticated','public.course_quizzes','INSERT')
     OR NOT has_table_privilege('authenticated','public.course_quizzes','UPDATE') THEN
    RAISE EXCEPTION 'admin curriculum CRUD contract failed';
  END IF;

  -- Admin app reads all profiles; users update their own profile; roles are read-only.
  IF NOT has_table_privilege('authenticated','public.profiles','SELECT')
     OR NOT has_table_privilege('authenticated','public.profiles','UPDATE')
     OR has_table_privilege('authenticated','public.profiles','INSERT')
     OR has_table_privilege('authenticated','public.profiles','DELETE')
     OR NOT has_table_privilege('authenticated','public.user_roles','SELECT')
     OR has_table_privilege('authenticated','public.user_roles','INSERT')
     OR has_table_privilege('authenticated','public.user_roles','UPDATE')
     OR has_table_privilege('authenticated','public.user_roles','DELETE') THEN
    RAISE EXCEPTION 'profile or role access contract failed';
  END IF;

  -- Admin payment verification and learner payment submission.
  IF NOT has_table_privilege('authenticated','public.payments','SELECT')
     OR has_table_privilege('authenticated','public.payments','INSERT')
     OR NOT has_table_privilege('authenticated','public.payments','UPDATE')
     OR has_table_privilege('authenticated','public.payments','DELETE') THEN
    RAISE EXCEPTION 'payment workflow contract failed';
  END IF;

  -- Challenge screens use learner upserts and admin updates/reviews.
  IF NOT has_table_privilege('authenticated','public.ai_challenge_days','UPDATE')
     OR NOT has_table_privilege('authenticated','public.ai_challenge_enrollments','INSERT')
     OR NOT has_table_privilege('authenticated','public.ai_challenge_enrollments','UPDATE')
     OR NOT has_table_privilege('authenticated','public.ai_challenge_progress','INSERT')
     OR NOT has_table_privilege('authenticated','public.ai_challenge_progress','UPDATE')
     OR NOT has_table_privilege('authenticated','public.ai_challenge_daily_work','INSERT')
     OR NOT has_table_privilege('authenticated','public.ai_challenge_daily_work','UPDATE')
     OR NOT has_table_privilege('authenticated','public.ai_challenge_certificate_reviews','INSERT')
     OR NOT has_table_privilege('authenticated','public.ai_challenge_certificate_reviews','UPDATE') THEN
    RAISE EXCEPTION 'AI challenge workflow contract failed';
  END IF;

  -- Learner portfolio allows insert/delete, while reader data and weekly missions upsert.
  IF NOT has_table_privilege('authenticated','public.learner_portfolio_items','INSERT')
     OR NOT has_table_privilege('authenticated','public.learner_portfolio_items','DELETE')
     OR has_table_privilege('authenticated','public.learner_portfolio_items','UPDATE')
     OR NOT has_table_privilege('authenticated','public.learner_reader_data','INSERT')
     OR NOT has_table_privilege('authenticated','public.learner_reader_data','UPDATE')
     OR NOT has_table_privilege('authenticated','public.learner_weekly_missions','INSERT')
     OR NOT has_table_privilege('authenticated','public.learner_weekly_missions','UPDATE') THEN
    RAISE EXCEPTION 'learner growth and reader workflow contract failed';
  END IF;

  -- Community posts/replies are moderated; reports are submitted and updated.
  IF NOT has_table_privilege('authenticated','public.academy_community_posts','DELETE')
     OR NOT has_table_privilege('authenticated','public.academy_community_replies','DELETE')
     OR NOT has_table_privilege('authenticated','public.academy_community_reports','INSERT')
     OR NOT has_table_privilege('authenticated','public.academy_community_reports','UPDATE')
     OR has_table_privilege('authenticated','public.academy_community_reports','DELETE') THEN
    RAISE EXCEPTION 'community workflow contract failed';
  END IF;

  IF NOT has_table_privilege('authenticated','public.project_reviews','INSERT')
     OR NOT has_table_privilege('authenticated','public.project_reviews','UPDATE')
     OR has_table_privilege('authenticated','public.project_reviews','DELETE') THEN
    RAISE EXCEPTION 'project review upsert contract failed';
  END IF;

  IF NOT has_table_privilege('authenticated','public.project_submissions','INSERT')
     OR has_table_privilege('authenticated','public.project_submissions','UPDATE')
     OR has_table_privilege('authenticated','public.project_submissions','DELETE') THEN
    RAISE EXCEPTION 'project submission write contract failed';
  END IF;

  IF has_table_privilege('authenticated','public.payments','INSERT')
     OR NOT has_table_privilege('authenticated','public.payments','UPDATE')
     OR has_table_privilege('authenticated','public.payments','DELETE') THEN
    RAISE EXCEPTION 'payment read/update-only browser contract failed';
  END IF;

  IF NOT has_table_privilege('authenticated','public.live_sessions','INSERT')
     OR NOT has_table_privilege('authenticated','public.live_sessions','UPDATE')
     OR has_table_privilege('authenticated','public.live_sessions','DELETE') THEN
    RAISE EXCEPTION 'live session insert/update contract failed';
  END IF;

  IF NOT has_table_privilege('authenticated','public.lesson_progress','INSERT')
     OR NOT has_table_privilege('authenticated','public.lesson_progress','UPDATE')
     OR has_table_privilege('authenticated','public.lesson_progress','DELETE') THEN
    RAISE EXCEPTION 'lesson progress upsert contract failed';
  END IF;

  IF NOT has_table_privilege('authenticated','public.academy_community_posts','INSERT')
     OR NOT has_table_privilege('authenticated','public.academy_community_posts','UPDATE')
     OR NOT has_table_privilege('authenticated','public.academy_community_posts','DELETE') THEN
    RAISE EXCEPTION 'community post moderation contract failed';
  END IF;

  IF has_function_privilege('anon','public.enforce_mpesa_stk_verification()','EXECUTE') THEN RAISE EXCEPTION 'anon can execute trigger-only M-Pesa function'; END IF;
  IF has_function_privilege('authenticated','public.enforce_mpesa_stk_verification()','EXECUTE') THEN RAISE EXCEPTION 'authenticated can execute trigger-only M-Pesa function'; END IF;
  IF has_function_privilege('anon','public.has_published_preview_lesson(uuid)','EXECUTE') THEN RAISE EXCEPTION 'anon can execute preview predicate directly'; END IF;
  IF NOT has_function_privilege('authenticated','public.has_published_preview_lesson(uuid)','EXECUTE') THEN RAISE EXCEPTION 'authenticated cannot execute preview predicate for RLS policy'; END IF;
END $$;

-- A pre-existing trigger must continue to fire after direct EXECUTE is revoked.
SET ROLE authenticated;
INSERT INTO public.mpesa_trigger_probe(id) VALUES (1);
RESET ROLE;
DO $$ BEGIN
  IF (SELECT count(*) FROM public.mpesa_trigger_probe) <> 1 THEN
    RAISE EXCEPTION 'trigger-only M-Pesa enforcement function did not run';
  END IF;
END $$;

-- Future tables created by either observed owner must not inherit API-role grants.
CREATE TABLE public.future_postgres_owned_probe(id uuid);
SET ROLE supabase_admin;
CREATE TABLE public.future_supabase_admin_owned_probe(id uuid);
RESET ROLE;

DO $$
BEGIN
  IF has_table_privilege('anon','public.future_postgres_owned_probe','SELECT')
     OR has_table_privilege('authenticated','public.future_postgres_owned_probe','SELECT')
     OR has_table_privilege('anon','public.future_supabase_admin_owned_probe','SELECT')
     OR has_table_privilege('authenticated','public.future_supabase_admin_owned_probe','SELECT') THEN
    RAISE EXCEPTION 'future tables inherited broad API-role privileges';
  END IF;
END $$;

-- Anonymous future sequence access must also be absent.
CREATE SEQUENCE public.future_postgres_owned_seq;
SET ROLE supabase_admin;
CREATE SEQUENCE public.future_supabase_admin_owned_seq;
RESET ROLE;
DO $$
BEGIN
  IF has_sequence_privilege('anon','public.existing_postgres_owned_seq','USAGE')
     OR has_sequence_privilege('anon','public.existing_supabase_admin_owned_seq','USAGE')
     OR has_sequence_privilege('anon','public.future_postgres_owned_seq','USAGE')
     OR has_sequence_privilege('anon','public.future_supabase_admin_owned_seq','USAGE') THEN
    RAISE EXCEPTION 'anon inherited future sequence privileges';
  END IF;
END $$;

SELECT 'least-privilege grant proposal assertions passed' AS result;
