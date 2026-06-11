/**
 * useComplianceScore — Cálculo dinâmico de scores NR-1 / GRO
 *
 * Substitui valores hardcoded de `NR1Compliance.tsx` por cálculo real
 * baseado em dados do Supabase. Cobre os 5 motores GRO conforme
 * fórmulas do Comitê v3.0.
 *
 * A lógica pura de cálculo vive em `@/lib/compliance-score` (testável
 * sem Supabase). Este hook só busca métricas e orquestra o React Query.
 *
 * Referências:
 *   [NR-1 §1.5] Gerenciamento de Riscos Ocupacionais
 *   [Guia MTE 2026 cap.6, cap.8, cap.13]
 *   [docs/ai/super-prompt-nr1-wellbeing-master-v3.md §SEÇÃO 8]
 *
 * Anti-regressão: tabelas de snapshot (`compliance_scores`) ainda não foram
 * criadas — esta versão calcula tudo on-the-fly a partir de tabelas existentes
 * (`diagnostic_results`, `evidence_items`, RPC `get_copsoq_school_scores`).
 * Quando a migration P0-B for executada, basta trocar a fonte para o snapshot.
 *
 * @author Comitê Interdisciplinar v3.0
 */

import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Json } from '@/integrations/supabase/types';
import { useOrganization } from '@/hooks/useOrganization';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { ALL_COPSOQ_SURVEY_IDS } from '@/lib/copsoq-constants';
import { buildSnapshotRow, shouldSnapshot } from '@/lib/compliance-snapshot';
import {
  computeMotors,
  computeGlobalScore,
  computeDefensability,
  type MotorId,
  type Trend,
  type MotorScore,
  type RawMetrics,
} from '@/lib/compliance-score';

export type { MotorId, Trend, MotorScore };

export interface ComplianceScoreResult {
  globalScore: number;
  motorScores: MotorScore[];
  defensabilidade: number; // min(M1, M2, M3) — elo mais fraco define prontidão
  proximaRevisao: string;
  hasData: boolean;
  isLoading: boolean;
  error: Error | null;
}

/**
 * Busca métricas brutas do Supabase para alimentar as fórmulas dos motores.
 */
async function fetchRawMetrics(orgId: string | null): Promise<RawMetrics> {
  // 1. Respostas COPSOQ (qualquer survey da família)
  const { data: copsoqResponses } = await supabase
    .from('diagnostic_results')
    .select('id, user_id, survey_id, completed_at, scores')
    .in('survey_id', ALL_COPSOQ_SURVEY_IDS as unknown as string[])
    .order('completed_at', { ascending: false })
    .limit(1000);

  const totalRespondentes = copsoqResponses?.length ?? 0;
  const respondentesUnicos = new Set(copsoqResponses?.map((r) => r.user_id) ?? []).size;

  // 2. Respostas COPSOQ últimos 90 dias vs anteriores (tendência)
  const ninetyDaysAgo = new Date(Date.now() - 90 * 86400_000).toISOString();
  const respostasRecentes = copsoqResponses?.filter((r) => r.completed_at >= ninetyDaysAgo).length ?? 0;
  const respostasAnteriores = totalRespondentes - respostasRecentes;

  // 3. Evidências
  const { data: evidencias } = await supabase
    .from('evidence_items')
    .select('id, status, created_at')
    .order('created_at', { ascending: false })
    .limit(500);

  const evidenciasAprovadas = evidencias?.filter((e) => e.status === 'approved').length ?? 0;
  const evidenciasTotal = evidencias?.length ?? 0;

  // 4. Tamanho da org (para taxa de resposta)
  let totalColaboradores = 50; // fallback razoável para escola média
  if (orgId) {
    const { count } = await supabase
      .from('org_members')
      .select('*', { count: 'exact', head: true })
      .eq('org_id', orgId);
    if (count && count > 0) totalColaboradores = count;
  }

  // 5. Uso real de trilhas e IA mentora (Motor 4 — correção anti-inflação)
  const [{ count: trilhasCount }, { count: iaCount }] = await Promise.all([
    supabase.from('academy_progress').select('*', { count: 'exact', head: true }),
    supabase.from('ai_interaction_log').select('*', { count: 'exact', head: true }),
  ]);

  return {
    totalRespondentes,
    respondentesUnicos,
    respostasRecentes,
    respostasAnteriores,
    evidenciasAprovadas,
    evidenciasTotal,
    totalColaboradores,
    trilhasIniciadas: trilhasCount ?? 0,
    interacoesIA: iaCount ?? 0,
    hasAnyData: totalRespondentes > 0 || evidenciasTotal > 0,
  };
}

export function useComplianceScore(): ComplianceScoreResult {
  const { org } = useOrganization();
  const { user } = useSupabaseAuth();
  const orgId = org?.id ?? null;
  const schoolId = user?.schoolId ?? null;

  const { data, isLoading, error } = useQuery({
    queryKey: ['compliance-score', orgId],
    queryFn: async () => {
      const raw = await fetchRawMetrics(orgId);
      const motors = computeMotors(raw);

      const globalScore = computeGlobalScore(motors);
      const defensabilidade = computeDefensability(motors);

      // Baseline longitudinal (P0-B): 1 snapshot por escola/dia, imutável.
      // Idempotente via UNIQUE(school_id, captured_on); fire-and-forget —
      // falha de snapshot nunca quebra o dashboard.
      if (shouldSnapshot(schoolId, raw)) {
        const row = buildSnapshotRow(schoolId, globalScore, defensabilidade, motors, raw);
        void supabase
          .from('compliance_score_snapshots')
          .upsert(
            {
              school_id: row.school_id,
              captured_on: row.captured_on,
              global_score: row.global_score,
              defensability: row.defensability,
              motor_scores: row.motor_scores as unknown as Json,
              raw_metrics: row.raw_metrics as unknown as Json,
            },
            { onConflict: 'school_id,captured_on', ignoreDuplicates: true },
          )
          .then(({ error: snapErr }) => {
            if (snapErr) console.warn('[compliance-snapshot] falha não-fatal:', snapErr.message);
          });
      }

      const proximaRevisao = new Date(Date.now() + 90 * 86400_000)
        .toISOString()
        .slice(0, 10);

      return { motors, globalScore, defensabilidade, proximaRevisao, hasData: raw.hasAnyData };
    },
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  return {
    globalScore: data?.globalScore ?? 0,
    motorScores: data?.motors ?? [],
    defensabilidade: data?.defensabilidade ?? 0,
    proximaRevisao: data?.proximaRevisao ?? '',
    hasData: data?.hasData ?? false,
    isLoading,
    error: (error as Error | null) ?? null,
  };
}
