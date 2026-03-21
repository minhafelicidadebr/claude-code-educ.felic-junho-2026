
-- J04-A: Add PERMA Pulse columns to check_ins
ALTER TABLE public.check_ins
  ADD COLUMN IF NOT EXISTS pulse_p smallint,
  ADD COLUMN IF NOT EXISTS pulse_e smallint,
  ADD COLUMN IF NOT EXISTS pulse_r smallint,
  ADD COLUMN IF NOT EXISTS pulse_v smallint,
  ADD COLUMN IF NOT EXISTS daily_word text;

-- Add validation trigger instead of CHECK constraints
CREATE OR REPLACE FUNCTION public.validate_pulse_scores()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.pulse_p IS NOT NULL AND (NEW.pulse_p < 1 OR NEW.pulse_p > 5) THEN
    RAISE EXCEPTION 'pulse_p must be between 1 and 5';
  END IF;
  IF NEW.pulse_e IS NOT NULL AND (NEW.pulse_e < 1 OR NEW.pulse_e > 5) THEN
    RAISE EXCEPTION 'pulse_e must be between 1 and 5';
  END IF;
  IF NEW.pulse_r IS NOT NULL AND (NEW.pulse_r < 1 OR NEW.pulse_r > 5) THEN
    RAISE EXCEPTION 'pulse_r must be between 1 and 5';
  END IF;
  IF NEW.pulse_v IS NOT NULL AND (NEW.pulse_v < 1 OR NEW.pulse_v > 5) THEN
    RAISE EXCEPTION 'pulse_v must be between 1 and 5';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER validate_check_in_pulses
  BEFORE INSERT OR UPDATE ON public.check_ins
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_pulse_scores();
