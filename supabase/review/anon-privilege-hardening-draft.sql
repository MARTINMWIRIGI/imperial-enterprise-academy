-- REVIEW-ONLY: anonymous privilege hardening for the Academy public schema.
-- Do not apply to production until the application/API caller audit and PG16/17
-- regression workflow pass, and the release owner explicitly approves.
-- Scope: role anon only. Authenticated/service_role privileges are untouched.
--
-- Important limitation: PostgreSQL's global default PUBLIC EXECUTE grant is
-- inherited by anon and cannot be removed with a schema-scoped default ACL.
-- The production connection cannot currently alter all owner-level defaults.
-- This draft removes direct anon grants only; it does NOT claim to prevent
-- anon execution of every future function while PUBLIC EXECUTE remains.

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
-- direct anonymous privileges. The global PUBLIC function default is separate.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON TABLES FROM anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON SEQUENCES FROM anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE EXECUTE ON FUNCTIONS FROM anon;

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public
  REVOKE ALL ON TABLES FROM anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public
  REVOKE ALL ON SEQUENCES FROM anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public
  REVOKE EXECUTE ON FUNCTIONS FROM anon;

COMMIT;

-- Post-apply assertions to run in a controlled disposable database:
-- 1) anon has SELECT on public.courses and no other table privilege.
-- 2) anon has no sequence privileges.
-- 3) direct anon EXECUTE grants are removed except the two allowlisted RPCs;
--    separately account for inherited PUBLIC EXECUTE on new functions.
-- 4) authenticated/service_role ACLs are unchanged.
-- 5) newly created tables, sequences and functions under postgres and
--    supabase_admin do not receive direct anon grants.
