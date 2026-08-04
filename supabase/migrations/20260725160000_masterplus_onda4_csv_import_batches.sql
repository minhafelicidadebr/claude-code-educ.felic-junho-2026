-- ═══════════════════════════════════════════════════════════════════
-- Plano Master Plus, Onda 4 · Pipeline real de importação CSV
--
-- Hoje SetupEscola.tsx (passo 4) só faz FileReader + preview client-side
-- — "Concluir Setup" é decorativo, zero persistência. Esta tabela é o
-- registro de cada tentativa de importação (dry-run ou commit),
-- consumida pela edge function import-members-csv.
--
-- UNIQUE(school_id, correlation_id, mode) é o mecanismo de idempotência:
-- reenviar o mesmo commit (ex.: retry após timeout de rede) bate no
-- conflito e a edge function retorna o resultado já existente em vez de
-- reprocessar — nunca duplica membros.
-- ═══════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.csv_import_batches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  correlation_id text NOT NULL,
  school_id text NOT NULL REFERENCES public.school_nodes(school_id) ON DELETE CASCADE,
  created_by uuid NOT NULL,
  mode text NOT NULL CHECK (mode IN ('dry_run', 'commit')),
  status text NOT NULL DEFAULT 'processing' CHECK (status IN ('processing', 'completed', 'failed')),
  total_rows integer NOT NULL DEFAULT 0,
  created_count integer NOT NULL DEFAULT 0,
  skipped_count integer NOT NULL DEFAULT 0,
  failed_count integer NOT NULL DEFAULT 0,
  -- Resultado por linha (email + outcome + motivo) — nunca o CSV bruto.
  row_results jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  UNIQUE (school_id, correlation_id, mode)
);
ALTER TABLE public.csv_import_batches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Escola le proprios batches de importacao" ON public.csv_import_batches
  FOR SELECT TO authenticated
  USING (
    school_id IN (SELECT school_id FROM public.profiles WHERE user_id = auth.uid())
    OR public.is_admin(auth.uid())
  );
-- Sem policy de INSERT/UPDATE — só a edge function (service_role,
-- contorna RLS) escreve. Nenhum client insere um "batch de sucesso"
-- fake diretamente na tabela.

CREATE INDEX IF NOT EXISTS idx_csv_import_school ON public.csv_import_batches(school_id, created_at DESC);
