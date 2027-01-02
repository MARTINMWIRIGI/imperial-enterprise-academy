-- Applied to production Supabase on 2027-01-02.
-- Restrict anonymous access to the public course catalogue and approved read-only RPCs.
REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM anon;
GRANT SELECT ON TABLE public.courses TO anon;
REVOKE ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public FROM anon;
REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA public FROM anon;
REVOKE EXECUTE ON FUNCTION public.enforce_mpesa_stk_verification() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_published_preview_lesson(uuid) TO anon;
GRANT EXECUTE ON FUNCTION public.verify_course_certificate(text) TO anon;
