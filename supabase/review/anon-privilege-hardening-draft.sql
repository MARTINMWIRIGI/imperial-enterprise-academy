-- REVIEW-ONLY: anonymous privilege hardening for the Academy public schema.
-- Do not apply to production until the application/API caller audit and PG16/17
-- regression workflow pass, and the release owner explicitly approves.
-- Scope: role anon only. Authenticated/service_role privileges are untouched.

BEGIN;

-- Preserve the one intended anonymous table read: published course catalogue.
REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM anon;
GRANT SELECT ON TABLE public.courses TO anon;

-- Anonymous callers must not access sequences or invoke internal trigger helpers.
REVOKE ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public FROM anon;
REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA public FROM anon;
-- The live trigger helper also inherits EXECUTE through PUBLIC. Remove that path.
REVOKE EXECUTE ON FUNCTION public.enforce_mpesa_stk_verification() FROM PUBLIC;

-- Explicitly restore only the reviewed public read-only RPCs.
GRANT EXECUTE ON FUNCTION public.has_published_preview_lesson(uuid) TO anon;
GRANT EXECUTE ON FUNCTION public.verify_course_certificate(text) TO anon;

-- Prevent future objects created by either observed owner from inheriting
-- anonymous privileges. These statements affect future objects only.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON TABLES FROM anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON SEQUENCES FROM anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE EXECUTE ON FUNCTIONS FROM anon, PUBLIC;

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public
  REVOKE ALL ON TABLES FROM anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public
  REVOKE ALL ON SEQUENCES FROM anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public
  REVOKE EXECUTE ON FUNCTIONS FROM anon, PUBLIC;

COMMIT;

-- Post-apply assertions to run in a controlled disposable database:
-- 1) anon has SELECT on public.courses and no other table privilege.
-- 2) anon has no sequence privileges.
-- 3) anon can execute exactly the two allowlisted RPCs (among Academy-owned
--    public functions) and cannot execute enforce_mpesa_stk_verification().
-- 4) authenticated/service_role ACLs are unchanged.
-- 5) newly created tables, sequences and functions under postgres and
--    supabase_admin do not grant anon privileges by default.
