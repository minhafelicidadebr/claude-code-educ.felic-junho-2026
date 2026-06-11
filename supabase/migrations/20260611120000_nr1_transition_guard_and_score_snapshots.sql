-- ============================================================
-- NR-1 · Defesa em profundidade do ciclo GRO + baseline longitudinal
--
-- 1) Trigger que espelha a máquina de estados de
--    src/lib/nr1/actionPlanLifecycle.ts no próprio Postgres:
--    nem SQL direto (fora do app) consegue pular etapas do ciclo
--    ou concluir ação clínica sem evidência validada [NR1-003].
--
-- 2) Tabela compliance_score_snapshots (P0-B): sem ela o baseline
--    de 90 dias da dimensão 6 nunca começa a contar. O app grava
--    1 snapshot por escola/dia (idempotente via UNIQUE).
-- ============================================================

-- ── 1. Guarda de transição do plano de ação ──────────────────

CREATE OR REPLACE FUNCTION public.enforce_nr1_action_transition()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  has_validated_evidence boolean;
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    -- [GRO-SEQUENCE] grafo legal — sem salto de etapas
    IF NOT (
      (OLD.status = 'backlog'      AND NEW.status IN ('planejada')) OR
      (OLD.status = 'planejada'    AND NEW.status IN ('em_andamento','backlog')) OR
      (OLD.status = 'em_andamento' AND NEW.status IN ('evidenciada','planejada')) OR
      (OLD.status = 'evidenciada'  AND NEW.status IN ('concluida','em_andamento')) OR
      (OLD.status = 'concluida'    AND NEW.status IN ('em_andamento'))
    ) THEN
      RAISE EXCEPTION 'NR1/GRO-SEQUENCE: transicao "%" -> "%" nao permitida — o ciclo GRO nao pula etapas',
        OLD.status, NEW.status;
    END IF;

    -- [NR1-002] estado vivo exige responsável
    IF NEW.status IN ('planejada','em_andamento','evidenciada','concluida')
       AND coalesce(trim(NEW.owner_role), '') = '' THEN
      RAISE EXCEPTION 'NR1-002: defina o responsavel (owner_role) antes de avancar a acao';
    END IF;

    -- [GRO-EVIDENCE] evidenciar exige evidência anexada
    IF NEW.status = 'evidenciada' THEN
      IF NOT EXISTS (
        SELECT 1 FROM public.nr1_action_evidences e WHERE e.action_id = NEW.id
      ) THEN
        RAISE EXCEPTION 'NR1/GRO-EVIDENCE: anexe ao menos uma evidencia antes de enviar para validacao';
      END IF;
    END IF;

    -- [NR1-003] conclusão de ação clínica exige evidência validada por papel habilitado
    IF NEW.status = 'concluida' AND NEW.requires_human_validation THEN
      SELECT EXISTS (
        SELECT 1 FROM public.nr1_action_evidences e
        WHERE e.action_id = NEW.id
          AND coalesce(trim(e.validated_by_role), '') <> ''
      ) INTO has_validated_evidence;

      IF NOT has_validated_evidence THEN
        RAISE EXCEPTION 'NR1-003: conclusao exige evidencia validada por papel habilitado (revisao humana)';
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_nr1_action_transition ON public.nr1_action_plans;
CREATE TRIGGER trg_nr1_action_transition
BEFORE UPDATE ON public.nr1_action_plans
FOR EACH ROW EXECUTE FUNCTION public.enforce_nr1_action_transition();

-- ── 2. Snapshots longitudinais do compliance score (P0-B) ────

CREATE TABLE IF NOT EXISTS public.compliance_score_snapshots (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id       text NOT NULL,
  captured_on     date NOT NULL DEFAULT CURRENT_DATE,
  global_score    integer NOT NULL CHECK (global_score BETWEEN 0 AND 100),
  defensability   integer NOT NULL CHECK (defensability BETWEEN 0 AND 100),
  motor_scores    jsonb NOT NULL,          -- [{id, score, trend, ...}] dos 5 motores
  raw_metrics     jsonb,                   -- métricas de entrada (auditoria do cálculo)
  created_at      timestamptz NOT NULL DEFAULT now(),
  UNIQUE (school_id, captured_on)          -- 1 snapshot por escola/dia (idempotente)
);

CREATE INDEX IF NOT EXISTS idx_compliance_snapshots_school_date
  ON public.compliance_score_snapshots (school_id, captured_on DESC);

ALTER TABLE public.compliance_score_snapshots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "snapshots_select_own_school"
ON public.compliance_score_snapshots FOR SELECT TO authenticated
USING (public.user_belongs_to_school(school_id));

CREATE POLICY "snapshots_insert_own_school"
ON public.compliance_score_snapshots FOR INSERT TO authenticated
WITH CHECK (public.user_belongs_to_school(school_id));

-- Sem UPDATE/DELETE: snapshot é histórico imutável (trilha de auditoria NR1-008).
