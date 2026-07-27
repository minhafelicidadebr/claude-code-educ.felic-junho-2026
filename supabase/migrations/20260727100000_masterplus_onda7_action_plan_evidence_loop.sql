-- ═══════════════════════════════════════════════════════════════════
-- Plano Master Plus, Onda 7 · 7C — Evidence-to-Action Loop
--
-- Não cria domínio novo: nr1_action_plans/nr1_action_evidences
-- (20260430042221) já cobre 10 dos 12 campos pedidos (tenant, título,
-- descrição, responsável [role/scope, nunca nome — por desenho de
-- privacidade NR-1], status, prioridade, prazo, evidência esperada,
-- evidência registrada, origem via source_recommendation_id). Faltava:
-- histórico de transição e a regra "não marcar concluída sem evidência".
--
-- Os dois via TRIGGER (não RPC nova): funciona por baixo do hook
-- existente (useNR1ActionPlans.updateStatus faz um UPDATE direto,
-- permitido pela RLS "managers can update school plans") sem exigir
-- nenhuma mudança no client nem no board (NR1ActionPlanBoard.tsx) —
-- guarda é aplicada na camada de dados, não só na de app, e funciona
-- mesmo se algo além do hook algum dia escrever na tabela direto.
--
-- Estados novos aditivos (ALTER TYPE ADD VALUE, nunca renomeia os 5 já
-- em uso): 'blocked' e 'cancelled' — nomeados em inglês de propósito
-- (os 5 originais são em português — 'backlog'/'planejada'/etc. — mas
-- não existe tradução natural pro board atual pra estes 2 sem invadir
-- copy; ficam como identificador técnico só, o board mapeia rótulo).
-- ═══════════════════════════════════════════════════════════════════

ALTER TYPE public.nr1_action_status ADD VALUE IF NOT EXISTS 'blocked';
ALTER TYPE public.nr1_action_status ADD VALUE IF NOT EXISTS 'cancelled';

CREATE TABLE public.nr1_action_transitions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  action_id uuid NOT NULL REFERENCES public.nr1_action_plans(id) ON DELETE CASCADE,
  from_status text,
  to_status text NOT NULL,
  reason text,
  origin text NOT NULL DEFAULT 'human' CHECK (origin IN ('human', 'system', 'automation')),
  correlation_id text,
  actor_user_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.nr1_action_transitions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "members can view school action transitions"
ON public.nr1_action_transitions FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.nr1_action_plans p
    WHERE p.id = action_id AND public.user_belongs_to_school(p.school_id)
  )
);
-- Sem policy de INSERT: só o trigger (SECURITY DEFINER, roda como owner
-- da função) escreve — append-only por construção, igual
-- subscription_transitions (Onda 5).

CREATE INDEX idx_nr1_action_transitions_action ON public.nr1_action_transitions(action_id, created_at DESC);

-- ── Guarda: não marcar concluída sem evidência registrada ───────────
CREATE OR REPLACE FUNCTION public.guard_nr1_action_completion()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status = 'concluida' AND OLD.status IS DISTINCT FROM 'concluida' THEN
    IF NOT EXISTS (SELECT 1 FROM public.nr1_action_evidences WHERE action_id = NEW.id) THEN
      RAISE EXCEPTION 'nr1_action_completion_requires_evidence'
        USING HINT = 'Anexe pelo menos 1 evidência antes de marcar como concluída.';
    END IF;
  END IF;
  RETURN NEW;
END; $$;

CREATE TRIGGER trg_guard_nr1_action_completion
  BEFORE UPDATE ON public.nr1_action_plans
  FOR EACH ROW
  WHEN (NEW.status IS DISTINCT FROM OLD.status)
  EXECUTE FUNCTION public.guard_nr1_action_completion();

-- ── Auditoria automática de toda transição de status ─────────────────
CREATE OR REPLACE FUNCTION public.log_nr1_action_transition()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.nr1_action_transitions (action_id, from_status, to_status, origin, actor_user_id)
    VALUES (NEW.id, OLD.status, NEW.status, 'human', auth.uid());
  RETURN NEW;
END; $$;

CREATE TRIGGER trg_log_nr1_action_transition
  AFTER UPDATE ON public.nr1_action_plans
  FOR EACH ROW
  WHEN (NEW.status IS DISTINCT FROM OLD.status)
  EXECUTE FUNCTION public.log_nr1_action_transition();

-- ── Verificação (staging) ───────────────────────────────────────────
-- Como gestor da escola, tentando concluir uma ação SEM evidência:
--   UPDATE nr1_action_plans SET status='concluida' WHERE id=<sem evidencia>;
--   -- esperado: ERRO nr1_action_completion_requires_evidence
-- Com evidência anexada primeiro, a mesma UPDATE deve funcionar e criar
-- 1 linha em nr1_action_transitions (from_status=<anterior>, to_status='concluida').
