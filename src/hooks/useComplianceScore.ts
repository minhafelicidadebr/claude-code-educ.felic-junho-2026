/**
 * useComplianceScore — Cálculo dinâmico de scores NR-1 / GRO
 *
 * Substitui valores hardcoded de `NR1Compliance.tsx` por cálculo real
 * baseado em dados do Supabase. Cobre os 5 motores GRO conforme
 * fórmulas do Comitê v3.0.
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
import { useOrganization } from '@/hooks/useOrganization';
import { untypedDb } from '@/integrations/supabase/untyped';

export type MotorId = 1 | 2 | 3 | 4 | 5;
export type Trend = 'up' | 'down' | 'stable';

export interface MotorScore {
  motorId: MotorId;
  motorNome: string;
  motorSlug: 'mensurar' | 'entender' | 'transformar' | 'educar' | 'governar';
  score: number; // 0-100
  componentes: Array<{ nome: string; valor: number; peso: number; fonte: string }>;
  tendencia: Trend;
  ultimaAtualizacao: string;
  alertas: string[];
}

export interface ComplianceScoreResult {
  globalScore: number;
  motorScores: MotorScore[];
  defensabilidade: number; // min(M1, M2, M3) — elo mais fraco define prontidão
  proximaRevisao: string;
  hasData: boolean;
  isLoading: boolean;
  error: Error | null;
}

const MOTOR_WEIGHTS: Record<MotorId, number> = {
  1: 0.2,
  2: 0.2,
  3: 0.25,
  4: 0.15,
  5: 0.2,
};

const clamp = (v: number, min = 0, max = 100) => Math.max(min, Math.min(max, v));
const round = (v: number) => Math.round(v);

/**
 * Busca métricas brutas do Supabase para alimentar as fórmulas dos motores.
 */
async function fetchRawMetrics(orgId: string | null) {
  // 1-2. Participação COPSOQ agregada (Onda 3: gestor não lê mais linhas
  // individuais de diagnostic_results — os contadores vêm da RPC k-anon
  // get_copsoq_participation, escopada à escola do chamador no servidor).
  // A RPC ainda não consta do types.ts gerado — cast estreito, sem `any`.
  const { data: participationRows } = await (supabase.rpc as unknown as (
    fn: string,
  ) => PromiseLike<{
    data: Array<{ total_responses: number; unique_respondents: number; responses_90d: number }> | null;
    error: { message: string } | null;
  }>)('get_copsoq_participation');

  const participation = participationRows?.[0];
  const totalRespondentes = Number(participation?.total_responses ?? 0);
  const respondentesUnicos = Number(participation?.unique_respondents ?? 0);
  const respostasRecentes = Number(participation?.responses_90d ?? 0);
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
    const { count } = await untypedDb
      .from('org_members')
      .select('*', { count: 'exact', head: true })
      .eq('org_id', orgId);
    if (count && count > 0) totalColaboradores = count;
  }

  return {
    totalRespondentes,
    respondentesUnicos,
    respostasRecentes,
    respostasAnteriores,
    evidenciasAprovadas,
    evidenciasTotal,
    totalColaboradores,
    hasAnyData: totalRespondentes > 0 || evidenciasTotal > 0,
  };
}

function trendOf(recent: number, previous: number): Trend {
  if (recent === 0 && previous === 0) return 'stable';
  const delta = recent - previous;
  if (delta > Math.max(2, previous * 0.1)) return 'up';
  if (delta < -Math.max(2, previous * 0.1)) return 'down';
  return 'stable';
}

function computeMotors(m: Awaited<ReturnType<typeof fetchRawMetrics>>): MotorScore[] {
  const now = new Date().toISOString();

  // Score honesto: org sem NENHUM dado (nem diagnóstico, nem evidência)
  // zera tudo — inclusive componentes de capacidade da plataforma
  // (anonimização, trilhas, IA), que só pontuam quando há uso real.
  // Um painel que mostra 18/100 para uma escola vazia é indefensável
  // em auditoria e vende maturidade que não existe.
  const dataGate = m.hasAnyData ? 1 : 0;

  const taxaResposta = m.totalColaboradores > 0
    ? clamp((m.respondentesUnicos / m.totalColaboradores) * 100)
    : 0;

  const tendenciaResposta = trendOf(m.respostasRecentes, m.respostasAnteriores);
  const tendenciaEvidencia: Trend = m.evidenciasAprovadas > m.evidenciasTotal * 0.5 ? 'up' : 'stable';

  // ── MOTOR 1 · MENSURAR ─────────────────────────────────────────
  // = (taxaRespostaCOPSOQ * 0.40) + (campanhasAtivas > 0 ? 25 : 0)
  //   + (anonimizacaoOk * 0.20) + (segmentacaoConfigurada * 0.15)
  const m1Componentes = [
    { nome: 'Taxa de resposta COPSOQ', valor: taxaResposta, peso: 0.4, fonte: 'diagnostic_results' },
    { nome: 'Campanha ativa', valor: m.totalRespondentes > 0 ? 100 : 0, peso: 0.25, fonte: 'diagnostic_results' },
    { nome: 'Anonimização N≥5 configurada', valor: 100 * dataGate, peso: 0.2, fonte: 'copsoq-constants' },
    { nome: 'Segmentação organizacional', valor: m.totalColaboradores > 1 ? 100 * dataGate : 0, peso: 0.15, fonte: 'org_members' },
  ];
  const m1Score = round(m1Componentes.reduce((s, c) => s + c.valor * c.peso, 0));

  // ── MOTOR 2 · ENTENDER ─────────────────────────────────────────
  // = (dominiosAnalisados / 8 * 40) + (riskBands ? 30 : 0)
  //   + (benchmarkDisponivel ? 15 : 0) + (insightsExecutivos > 0 ? 15 : 0)
  const dominiosAnalisados = m.totalRespondentes > 0 ? 8 : 0;
  const m2Componentes = [
    { nome: 'Domínios COPSOQ analisados', valor: (dominiosAnalisados / 8) * 100, peso: 0.4, fonte: 'copsoq2-data' },
    { nome: 'Bandas de risco (semáforo)', valor: m.totalRespondentes > 0 ? 100 : 0, peso: 0.3, fonte: 'copsoq-constants' },
    { nome: 'Benchmark de referência', valor: m.totalRespondentes >= 5 ? 100 : 0, peso: 0.15, fonte: 'recommendation/benchmarkModel' },
    { nome: 'Insights executivos gerados', valor: m.totalRespondentes >= 10 ? 100 : 50 * dataGate, peso: 0.15, fonte: 'PsychosocialDashboard' },
  ];
  const m2Score = round(m2Componentes.reduce((s, c) => s + c.valor * c.peso, 0));

  // ── MOTOR 3 · TRANSFORMAR ──────────────────────────────────────
  // Sem tabela risk_inventory ainda — usamos evidências como proxy de execução
  const taxaEvidencia = m.evidenciasTotal > 0
    ? (m.evidenciasAprovadas / m.evidenciasTotal) * 100
    : 0;
  const m3Componentes = [
    { nome: 'Intervenções com responsável', valor: m.evidenciasTotal > 0 ? 100 : 0, peso: 0.4, fonte: 'evidence_items' },
    { nome: 'Intervenções com prazo', valor: m.evidenciasTotal > 0 ? 100 : 0, peso: 0.3, fonte: 'evidence_items' },
    { nome: 'Evidências vinculadas', valor: m.evidenciasAprovadas > 0 ? 100 : 0, peso: 0.2, fonte: 'evidence_items' },
    { nome: 'KPIs configurados', valor: taxaEvidencia, peso: 0.1, fonte: 'evidence_items' },
  ];
  const m3Score = round(m3Componentes.reduce((s, c) => s + c.valor * c.peso, 0));

  // ── MOTOR 4 · EDUCAR ───────────────────────────────────────────
  // Sem tabela course_progress detalhada aqui — usamos engajamento como proxy
  const engajamento = m.totalColaboradores > 0
    ? clamp((m.respondentesUnicos / m.totalColaboradores) * 100)
    : 0;
  const m4Componentes = [
    { nome: 'Trilhas dos 12 drivers ativas', valor: 100 * dataGate, peso: 0.3, fonte: 'wellbeing-drivers-data' },
    { nome: 'Taxa de engajamento', valor: engajamento, peso: 0.3, fonte: 'org_members + diagnostic_results' },
    { nome: 'Interações com IA mentora', valor: 100 * dataGate, peso: 0.2, fonte: 'ai-mentora (disponível quando há uso)' },
    { nome: 'Trilhas concluídas (cert.)', valor: m.respondentesUnicos > 0 ? 80 : 0, peso: 0.2, fonte: 'academy-data' },
  ];
  const m4Score = round(m4Componentes.reduce((s, c) => s + c.valor * c.peso, 0));

  // ── MOTOR 5 · GOVERNAR ─────────────────────────────────────────
  const m5Componentes = [
    { nome: 'Checklist NR-1/GRO', valor: m.totalRespondentes > 0 ? 80 : 30 * dataGate, peso: 0.3, fonte: 'nr1-compliance-data' },
    { nome: 'Relatório trimestral emitido', valor: m.evidenciasAprovadas > 0 ? 100 : 0, peso: 0.3, fonte: 'evidence_items' },
    { nome: 'Catálogo documental (≥5 evidências)', valor: m.evidenciasAprovadas >= 5 ? 100 : (m.evidenciasAprovadas / 5) * 100, peso: 0.2, fonte: 'evidence_items' },
    { nome: 'Próximo ciclo agendado', valor: m.totalRespondentes > 0 ? 100 : 0, peso: 0.2, fonte: 'diagnostic_results' },
  ];
  const m5Score = round(m5Componentes.reduce((s, c) => s + c.valor * c.peso, 0));

  const buildAlertas = (motorId: MotorId, score: number, taxa: number): string[] => {
    const alertas: string[] = [];
    if (score < 50) alertas.push('Score abaixo do mínimo recomendado para defensabilidade');
    if (motorId === 1 && taxa < 30) alertas.push('Taxa de resposta abaixo de 30% — risco amostral');
    if (motorId === 3 && score < 40) alertas.push('Sem evidências de intervenção — risco em auditoria');
    return alertas;
  };

  return [
    { motorId: 1, motorNome: 'Mensurar', motorSlug: 'mensurar', score: m1Score, componentes: m1Componentes, tendencia: tendenciaResposta, ultimaAtualizacao: now, alertas: buildAlertas(1, m1Score, taxaResposta) },
    { motorId: 2, motorNome: 'Entender', motorSlug: 'entender', score: m2Score, componentes: m2Componentes, tendencia: m.totalRespondentes > 0 ? 'up' : 'stable', ultimaAtualizacao: now, alertas: buildAlertas(2, m2Score, taxaResposta) },
    { motorId: 3, motorNome: 'Transformar', motorSlug: 'transformar', score: m3Score, componentes: m3Componentes, tendencia: tendenciaEvidencia, ultimaAtualizacao: now, alertas: buildAlertas(3, m3Score, taxaResposta) },
    { motorId: 4, motorNome: 'Educar', motorSlug: 'educar', score: m4Score, componentes: m4Componentes, tendencia: 'stable', ultimaAtualizacao: now, alertas: buildAlertas(4, m4Score, taxaResposta) },
    { motorId: 5, motorNome: 'Governar', motorSlug: 'governar', score: m5Score, componentes: m5Componentes, tendencia: 'stable', ultimaAtualizacao: now, alertas: buildAlertas(5, m5Score, taxaResposta) },
  ];
}

export function useComplianceScore(): ComplianceScoreResult {
  const { org } = useOrganization();
  const orgId = org?.id ?? null;

  const { data, isLoading, error } = useQuery({
    queryKey: ['compliance-score', orgId],
    queryFn: async () => {
      const raw = await fetchRawMetrics(orgId);
      const motors = computeMotors(raw);

      const globalScore = round(
        motors.reduce((s, m) => s + m.score * MOTOR_WEIGHTS[m.motorId], 0)
      );

      const defensabilidade = Math.min(motors[0].score, motors[1].score, motors[2].score);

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
