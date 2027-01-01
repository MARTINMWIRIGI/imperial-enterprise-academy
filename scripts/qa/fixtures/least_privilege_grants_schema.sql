-- Disposable PostgreSQL fixture for least-privilege grants proposal.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='anon') THEN CREATE ROLE anon NOLOGIN; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN CREATE ROLE authenticated NOLOGIN; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='service_role') THEN CREATE ROLE service_role NOLOGIN BYPASSRLS; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='supabase_admin') THEN CREATE ROLE supabase_admin NOLOGIN; END IF;
END $$;

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT CREATE ON SCHEMA public TO supabase_admin;

-- Simulate the broad defaults observed for both production object owners.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public
  GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public
  GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;

CREATE TABLE public.academy_community_posts(id uuid);
CREATE TABLE public.academy_community_replies(id uuid);
CREATE TABLE public.academy_community_reports(id uuid);
CREATE TABLE public.ai_challenge_certificate_reviews(id uuid);
CREATE TABLE public.ai_challenge_daily_work(id uuid);
CREATE TABLE public.ai_challenge_days(id uuid);
CREATE TABLE public.ai_challenge_enrollments(id uuid);
CREATE TABLE public.ai_challenge_progress(id uuid);
CREATE TABLE public.certificates(id uuid);
CREATE TABLE public.course_enrollments(id uuid);
CREATE TABLE public.course_modules(id uuid);
CREATE TABLE public.course_lessons(id uuid);
CREATE TABLE public.course_quizzes(id uuid);
CREATE TABLE public.courses(id uuid);
CREATE TABLE public.learner_portfolio_items(id uuid);
CREATE TABLE public.learner_reader_data(id uuid);
CREATE TABLE public.learner_weekly_missions(id uuid);
CREATE TABLE public.lesson_progress(id uuid);
CREATE TABLE public.live_sessions(id uuid);
CREATE TABLE public.payments(id uuid);
CREATE TABLE public.profiles(id uuid);
CREATE TABLE public.project_reviews(id uuid);
CREATE TABLE public.project_submissions(id uuid);
CREATE TABLE public.quiz_answer_keys(id uuid);
CREATE TABLE public.quiz_attempts(id uuid);
CREATE TABLE public.quiz_questions(id uuid);
CREATE TABLE public.user_roles(id uuid);

-- Also exercise defaults for the second observed owner.
CREATE SEQUENCE public.existing_postgres_owned_seq;
SET ROLE supabase_admin;
CREATE SEQUENCE public.existing_supabase_admin_owned_seq;
RESET ROLE;

CREATE FUNCTION public.has_published_preview_lesson(p_course_id uuid)
RETURNS boolean LANGUAGE sql AS $ SELECT false $;
GRANT EXECUTE ON FUNCTION public.has_published_preview_lesson(uuid) TO anon, authenticated;

CREATE FUNCTION public.enforce_mpesa_stk_verification()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RETURN NEW;
END;
$$;
GRANT EXECUTE ON FUNCTION public.enforce_mpesa_stk_verification() TO anon, authenticated;
CREATE FUNCTION public.has_published_preview_lesson(p_module_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER AS $$ SELECT false $$;
REVOKE EXECUTE ON FUNCTION public.has_published_preview_lesson(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_published_preview_lesson(uuid) TO anon, authenticated;

CREATE TABLE public.mpesa_trigger_probe(id integer PRIMARY KEY);
GRANT INSERT ON public.mpesa_trigger_probe TO authenticated;
CREATE TRIGGER mpesa_trigger_probe_before_insert
BEFORE INSERT ON public.mpesa_trigger_probe
FOR EACH ROW EXECUTE FUNCTION public.enforce_mpesa_stk_verification();
