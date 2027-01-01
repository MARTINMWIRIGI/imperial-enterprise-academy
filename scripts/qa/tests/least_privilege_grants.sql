-- Assertions for supabase/review/least-privilege-grants-draft.sql.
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

  FOR r IN SELECT tablename FROM pg_tables
           WHERE schemaname='public' AND tablename <> 'courses'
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

  IF has_table_privilege('authenticated','public.quiz_answer_keys','SELECT')
     OR has_table_privilege('authenticated','public.quiz_answer_keys','INSERT')
     OR has_table_privilege('authenticated','public.quiz_answer_keys','UPDATE')
     OR has_table_privilege('authenticated','public.quiz_answer_keys','DELETE') THEN
    RAISE EXCEPTION 'authenticated must not access answer keys directly';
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

  IF NOT has_table_privilege('authenticated','public.project_submissions','INSERT')
     OR has_table_privilege('authenticated','public.project_submissions','UPDATE')
     OR has_table_privilege('authenticated','public.project_submissions','DELETE') THEN
    RAISE EXCEPTION 'project submission write contract failed';
  END IF;

  IF NOT has_table_privilege('authenticated','public.payments','INSERT')
     OR NOT has_table_privilege('authenticated','public.payments','UPDATE')
     OR has_table_privilege('authenticated','public.payments','DELETE') THEN
    RAISE EXCEPTION 'payment insert/update contract failed';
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

  IF has_function_privilege('anon','public.enforce_mpesa_stk_verification()','EXECUTE')
     OR has_function_privilege('authenticated','public.enforce_mpesa_stk_verification()','EXECUTE') THEN
    RAISE EXCEPTION 'trigger-only M-Pesa function must not be callable by API roles';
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
