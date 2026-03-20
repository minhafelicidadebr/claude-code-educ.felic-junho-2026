
-- Allow anonymous (unauthenticated) users to view school_nodes for the signup form
CREATE POLICY "Anon can view school nodes for signup"
  ON public.school_nodes
  FOR SELECT
  TO anon
  USING (true);
