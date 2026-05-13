-- Enable realtime for NR-1 action plan collaboration
ALTER TABLE public.nr1_action_plans REPLICA IDENTITY FULL;
ALTER TABLE public.nr1_action_evidences REPLICA IDENTITY FULL;

DO $$
BEGIN
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.nr1_action_plans;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END;
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.nr1_action_evidences;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END;
END $$;