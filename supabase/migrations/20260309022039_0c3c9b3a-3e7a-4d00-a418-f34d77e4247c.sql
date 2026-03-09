
-- ============================================
-- SPRINT 6: Collective Missions Enhancements
-- Add validation fields for mentor review
-- ============================================

-- Add validation columns to collective_missions
ALTER TABLE public.collective_missions 
  ADD COLUMN IF NOT EXISTS title text,
  ADD COLUMN IF NOT EXISTS description text,
  ADD COLUMN IF NOT EXISTS chapter_number integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS required_participants integer DEFAULT 1,
  ADD COLUMN IF NOT EXISTS xp_reward integer DEFAULT 100,
  ADD COLUMN IF NOT EXISTS validated_by uuid,
  ADD COLUMN IF NOT EXISTS validated_at timestamptz,
  ADD COLUMN IF NOT EXISTS validation_notes text,
  ADD COLUMN IF NOT EXISTS submitted_at timestamptz,
  ADD COLUMN IF NOT EXISTS submitted_by uuid;

-- Add RLS policy for mentors to validate missions
DROP POLICY IF EXISTS "Mentors can validate missions" ON public.collective_missions;
CREATE POLICY "Mentors can validate missions"
  ON public.collective_missions
  FOR UPDATE
  TO authenticated
  USING (
    has_role(auth.uid(), 'professor_mentor') 
    OR has_role(auth.uid(), 'gestor_escolar') 
    OR is_admin(auth.uid())
  );

-- Enable realtime for collective_missions
ALTER PUBLICATION supabase_realtime ADD TABLE public.collective_missions;
