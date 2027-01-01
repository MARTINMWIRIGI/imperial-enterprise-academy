-- REVIEW ONLY — DO NOT RUN AGAINST PRODUCTION.
-- Academy least-privilege grants proposal, based on the 2027-01-02 read-only
-- production ACL audit and the application call-site review.
--
-- This draft intentionally preserves authenticated SELECT access and the
-- direct write paths currently used by the application. It does not change
-- RLS policies, table data, function definitions, triggers, or schema structure.
-- It does tighten selected function EXECUTE ACLs.
--
-- Before adoption:
-- 1. Run against a production-shaped disposable database.
-- 2. Run the full learner/admin/public workflow and REST/API role matrix.
-- 3. Confirm every table added by future migrations has explicit grants.
-- 4. Review sequence defaults separately; authenticated sequence grants are
--    deliberately left unchanged here to avoid breaking serial inserts.

BEGIN;

-- Anonymous clients need only the published course catalogue as direct table
-- access. Public certificate verification and preview detection are RPCs.
REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM anon;
-- Preserve the public API's zero-row RLS responses for restricted curriculum
-- reads. Only courses have a SELECT policy for anon; modules, lessons, quizzes
-- and questions have authenticated-only policies and therefore return no rows.
GRANT SELECT ON TABLE public.courses, public.course_modules, public.course_lessons,
                public.course_quizzes, public.quiz_questions TO anon;

-- These privileges are not needed by the browser application. In particular,
-- TRUNCATE bypasses row-level security; RLS is not a substitute for revoking it.
REVOKE TRUNCATE, REFERENCES, TRIGGER
ON ALL TABLES IN SCHEMA public
FROM authenticated;

-- These tables are read-only from the browser, or are written through
-- SECURITY DEFINER RPCs. Keep SELECT for the existing learner/admin views.
REVOKE INSERT, UPDATE, DELETE
ON TABLE public.quiz_questions,
          public.quiz_attempts,
          public.certificates,
          public.user_roles
FROM authenticated;
REVOKE UPDATE, DELETE ON TABLE public.project_submissions FROM authenticated;

-- Learners must never be able to read answer keys. Assessment authoring writes
-- keys through create_assessment_question(); the admin publishing screen reads
-- answer-key presence directly. The existing
-- RLS policy on quiz_answer_keys permits that read only to admins. Keep SELECT,
-- but remove direct writes; question/key creation remains behind the RPC.
REVOKE INSERT, UPDATE, DELETE
ON TABLE public.quiz_answer_keys
FROM authenticated;

-- Preserve current app writes, but remove unused destructive operations from
-- tables whose UI uses insert/update or upsert only.
REVOKE INSERT, DELETE ON TABLE public.payments FROM authenticated;
REVOKE DELETE ON TABLE public.live_sessions,
                         public.academy_community_reports,
                         public.project_reviews
FROM authenticated;

REVOKE INSERT, DELETE ON TABLE public.profiles
FROM authenticated;

REVOKE UPDATE ON TABLE public.learner_portfolio_items
FROM authenticated;

REVOKE DELETE ON TABLE public.learner_reader_data,
                         public.lesson_progress,
                         public.learner_weekly_missions,
                         public.ai_challenge_daily_work,
                         public.ai_challenge_enrollments,
                         public.ai_challenge_progress
FROM authenticated;

-- The preview predicate is called by the authenticated course_modules RLS
-- policy; remove unnecessary anonymous execution but preserve authenticated.
REVOKE EXECUTE ON FUNCTION public.has_published_preview_lesson(uuid)
FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_published_preview_lesson(uuid)
TO authenticated;

-- Trigger-only M-Pesa enforcement function is not an application RPC.
REVOKE EXECUTE ON FUNCTION public.enforce_mpesa_stk_verification()
FROM PUBLIC, anon, authenticated;

-- The preview predicate is called by the authenticated course_modules RLS
-- policy. No browser call site invokes it directly; anonymous execution is
-- unnecessary and is removed while authenticated execution remains intact.
REVOKE EXECUTE ON FUNCTION public.has_published_preview_lesson(uuid)
FROM anon;

-- Stop future tables created by either observed owner from inheriting broad
-- API-role privileges. New migrations must grant only what their feature needs.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON TABLES FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public
  REVOKE ALL ON TABLES FROM anon, authenticated;

-- Anonymous clients do not need direct sequence access. Authenticated sequence
-- defaults are intentionally retained pending a serial/identity dependency audit.
REVOKE ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public FROM anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON SEQUENCES FROM anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public
  REVOKE ALL ON SEQUENCES FROM anon;

-- PostgreSQL's default PUBLIC EXECUTE on new functions is global, not a
-- schema-specific grant. Do not attempt to remove it here: that would require
-- a global default-privilege change for these owners and could affect other
-- schemas. Inventory all schemas/functions and design that change separately.
-- Existing RPC ACLs and function defaults are therefore intentionally unchanged.

COMMIT;
