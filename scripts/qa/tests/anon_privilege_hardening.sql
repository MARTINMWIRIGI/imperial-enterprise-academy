\set ON_ERROR_STOP on

CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE ROLE service_role NOLOGIN;
CREATE ROLE supabase_admin NOLOGIN;

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role, supabase_admin;
GRANT CREATE ON SCHEMA public TO supabase_admin;

CREATE TABLE public.courses(id integer PRIMARY KEY, is_published boolean NOT NULL);
CREATE TABLE public.profiles(id integer PRIMARY KEY, email text);
CREATE SEQUENCE public.internal_seq;
GRANT SELECT ON public.courses TO anon;
GRANT SELECT, INSERT ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.profiles TO service_role;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO anon;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO anon;
CREATE FUNCTION public.has_published_preview_lesson(uuid) RETURNS boolean
LANGUAGE sql SECURITY DEFINER AS 'SELECT true';
CREATE FUNCTION public.verify_course_certificate(text) RETURNS boolean
LANGUAGE sql SECURITY DEFINER AS 'SELECT true';
CREATE FUNCTION public.enforce_mpesa_stk_verification() RETURNS trigger
LANGUAGE plpgsql AS 'BEGIN RETURN NEW; END';
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO anon;

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT ALL ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT ALL ON SEQUENCES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT EXECUTE ON FUNCTIONS TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public
  GRANT ALL ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public
  GRANT ALL ON SEQUENCES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public
  GRANT EXECUTE ON FUNCTIONS TO anon;

\i supabase/review/anon-privilege-hardening-draft.sql

DO $$
BEGIN
  IF NOT has_table_privilege('anon','public.courses','SELECT') THEN
    RAISE EXCEPTION 'anon lost published catalogue SELECT';
  END IF;
  IF has_table_privilege('anon','public.profiles','SELECT')
     OR has_table_privilege('anon','public.profiles','INSERT')
     OR has_table_privilege('anon','public.profiles','TRUNCATE') THEN
    RAISE EXCEPTION 'anon retains forbidden profiles privilege';
  END IF;
  IF has_sequence_privilege('anon','public.internal_seq','USAGE') THEN
    RAISE EXCEPTION 'anon retains sequence USAGE';
  END IF;
  IF NOT has_function_privilege('anon','public.has_published_preview_lesson(uuid)','EXECUTE')
     OR NOT has_function_privilege('anon','public.verify_course_certificate(text)','EXECUTE') THEN
    RAISE EXCEPTION 'public read RPC allowlist was not preserved';
  END IF;
  IF has_function_privilege('anon','public.enforce_mpesa_stk_verification()','EXECUTE') THEN
    RAISE EXCEPTION 'anon can execute trigger helper';
  END IF;
  IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid='public.enforce_mpesa_stk_verification()'::regprocedure)) a WHERE a.grantee=0 AND a.privilege_type='EXECUTE') THEN
    RAISE EXCEPTION 'PUBLIC can execute trigger helper';
  END IF;
  IF NOT has_table_privilege('authenticated','public.profiles','SELECT')
     OR NOT has_table_privilege('authenticated','public.profiles','INSERT')
     OR NOT has_table_privilege('service_role','public.profiles','UPDATE') THEN
    RAISE EXCEPTION 'authenticated/service_role grants changed unexpectedly';
  END IF;
END $$;

-- New objects owned by postgres must not inherit direct anon privileges.
CREATE TABLE public.fresh_postgres_table(id integer);
CREATE SEQUENCE public.fresh_postgres_seq;
CREATE FUNCTION public.fresh_postgres_fn() RETURNS integer LANGUAGE sql AS 'SELECT 1';

-- New objects owned by supabase_admin must not inherit direct anon privileges.
SET ROLE supabase_admin;
CREATE TABLE public.fresh_admin_table(id integer);
CREATE SEQUENCE public.fresh_admin_seq;
CREATE FUNCTION public.fresh_admin_fn() RETURNS integer LANGUAGE sql AS 'SELECT 1';
RESET ROLE;

DO $$
BEGIN
  IF has_table_privilege('anon','public.fresh_postgres_table','SELECT')
     OR has_sequence_privilege('anon','public.fresh_postgres_seq','USAGE')
     OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid='public.fresh_postgres_fn()'::regprocedure)) a WHERE a.grantee=(SELECT oid FROM pg_roles WHERE rolname='anon') AND a.privilege_type='EXECUTE') THEN
    RAISE EXCEPTION 'postgres default ACL still grants anon privileges';
  END IF;
  IF has_table_privilege('anon','public.fresh_admin_table','SELECT')
     OR has_sequence_privilege('anon','public.fresh_admin_seq','USAGE')
     OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid='public.fresh_admin_fn()'::regprocedure)) a WHERE a.grantee=(SELECT oid FROM pg_roles WHERE rolname='anon') AND a.privilege_type='EXECUTE') THEN
    RAISE EXCEPTION 'supabase_admin default ACL still grants anon privileges';
  END IF;
  -- PostgreSQL's global PUBLIC EXECUTE default is intentionally not asserted
  -- here: the production role cannot currently alter every owner-level default.
  -- That inherited exposure remains a separate, explicitly open security item.
END $$;

SELECT 'anonymous privilege hardening regression: PASS (direct anon defaults; PUBLIC function default tracked separately)' AS result;
