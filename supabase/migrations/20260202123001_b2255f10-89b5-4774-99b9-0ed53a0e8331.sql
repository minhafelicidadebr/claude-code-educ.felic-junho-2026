-- Create helper function to get user's school_id without triggering RLS recursion
CREATE OR REPLACE FUNCTION public.get_user_school_id(_user_id uuid)
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT school_id FROM public.profiles WHERE user_id = _user_id LIMIT 1;
$$;

-- Drop the problematic policy
DROP POLICY IF EXISTS "Gestores can view school profiles" ON public.profiles;

-- Recreate with the helper function to avoid recursion
CREATE POLICY "Gestores can view school profiles" 
ON public.profiles 
FOR SELECT 
USING (
    has_role(auth.uid(), 'gestor_escolar'::app_role) 
    AND school_id = get_user_school_id(auth.uid())
);