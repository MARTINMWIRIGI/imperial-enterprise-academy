-- The preview predicate is referenced only by the authenticated course_modules
-- SELECT policy. Anonymous users do not need to call this SECURITY DEFINER RPC.
REVOKE EXECUTE ON FUNCTION public.has_published_preview_lesson(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_published_preview_lesson(uuid) TO authenticated;
