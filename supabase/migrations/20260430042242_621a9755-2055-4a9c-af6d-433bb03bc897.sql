REVOKE EXECUTE ON FUNCTION public.user_belongs_to_school(TEXT) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.user_is_school_manager(TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.user_belongs_to_school(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.user_is_school_manager(TEXT) TO authenticated;