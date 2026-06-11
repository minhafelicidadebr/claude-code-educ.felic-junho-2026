/**
 * Snapshot longitudinal do compliance score — lógica pura (P0-B).
 *
 * O baseline de 90 dias da dimensão 6 (motores GRO) só existe se houver
 * histórico. Este módulo monta a linha do snapshot diário; o hook grava
 * com idempotência garantida pelo UNIQUE (school_id, captured_on) no banco.
 *
 * Snapshot é histórico imutável: sem update/delete (trilha NR1-008).
 */

import type { MotorScore, RawMetrics } from '@/lib/compliance-score';

export interface ComplianceSnapshotRow {
  school_id: string;
  captured_on: string; // YYYY-MM-DD
  global_score: number;
  defensability: number;
  motor_scores: Array<{ id: number | string; slug: string; score: number; trend: string }>;
  raw_metrics: Record<string, number | boolean>;
}

/** Data local no formato do banco (date). */
export function todayISODate(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/**
 * Monta a linha do snapshot a partir do cálculo do dia.
 * Compacta motor_scores ao essencial auditável (id, score, trend) —
 * componentes detalhados são recalculáveis a partir de raw_metrics.
 */
export function buildSnapshotRow(
  schoolId: string,
  globalScore: number,
  defensability: number,
  motors: MotorScore[],
  raw: RawMetrics,
  now: Date = new Date(),
): ComplianceSnapshotRow {
  return {
    school_id: schoolId,
    captured_on: todayISODate(now),
    global_score: clamp0to100(globalScore),
    defensability: clamp0to100(defensability),
    motor_scores: motors.map((m) => ({ id: m.motorId, slug: m.motorSlug, score: m.score, trend: m.tendencia })),
    raw_metrics: {
      totalRespondentes: raw.totalRespondentes,
      respondentesUnicos: raw.respondentesUnicos,
      respostasRecentes: raw.respostasRecentes,
      respostasAnteriores: raw.respostasAnteriores,
      evidenciasAprovadas: raw.evidenciasAprovadas,
      evidenciasTotal: raw.evidenciasTotal,
      totalColaboradores: raw.totalColaboradores,
      trilhasIniciadas: raw.trilhasIniciadas,
      interacoesIA: raw.interacoesIA,
      hasAnyData: raw.hasAnyData,
    },
  };
}

/**
 * Snapshot só faz sentido com escola identificada e algum dado real —
 * gravar zeros de escola vazia poluiria o baseline (anti-inflação, de novo).
 */
export function shouldSnapshot(schoolId: string | null | undefined, raw: RawMetrics): schoolId is string {
  return typeof schoolId === 'string' && schoolId.length > 0 && raw.hasAnyData;
}

function clamp0to100(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}
