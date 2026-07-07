-- ============= Bloco G: Selo "Escola que Floresce™" (avaliação Bronze) =============
-- Conceito DISTINTO da certificação Bronze/Prata/Ouro por XP já em produção
-- (school_nodes.certification_level, tabela certification_awards,
-- src/pages/Certificacao.tsx) — aquela mede engajamento gamificado; esta
-- mede evidência longitudinal (adesão de check-in, resposta COPSOQ do
-- corpo docente, gestão NR-1 no prazo, prática com medição pré/pós,
-- formação docente com quiz, escuta dentro do SLA, tendência sem
-- retrocesso). As duas coexistem por decisão explícita — nenhuma
-- substitui a outra, nenhuma migração toca certification_awards.
--
-- Esta tabela só persiste o VEREDITO — quem calcula é sempre
-- src/lib/certification/bronze-engine.ts (função pura, testada em
-- bronze-engine.test.ts), nunca SQL. O snapshot_hash prova que o
-- veredito não foi alterado depois de congelado.
CREATE TABLE public.certification_evaluations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  school_id TEXT NOT NULL,
  level TEXT NOT NULL DEFAULT 'bronze' CHECK (level IN ('bronze')),
  criteria JSONB NOT NULL,
  met_count INTEGER NOT NULL,
  total_criteria INTEGER NOT NULL,
  is_bronze BOOLEAN NOT NULL,
  snapshot_hash TEXT NOT NULL,
  evaluated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  evaluated_by UUID NULL
);

CREATE INDEX idx_certification_evaluations_school_latest
  ON public.certification_evaluations (school_id, evaluated_at DESC);

GRANT ALL ON public.certification_evaluations TO service_role;
ALTER TABLE public.certification_evaluations ENABLE ROW LEVEL SECURITY;

-- Leitura: membros da própria escola (mesmo padrão de certification_awards)
-- ou admin_rede. Escrita: só service_role — a avaliação é calculada por
-- uma function/cron que reúne os fatos reais (fetch-bronze-facts, ainda
-- não construído) e chama bronze-engine.ts; não há caminho de escrita
-- direta do cliente, para que o veredito nunca seja fabricado.
CREATE POLICY "certification_evaluations_school_select" ON public.certification_evaluations
  FOR SELECT TO authenticated
  USING (
    school_id IN (SELECT school_id FROM public.profiles WHERE user_id = auth.uid())
    OR public.has_role(auth.uid(), 'admin_rede'::app_role)
  );
