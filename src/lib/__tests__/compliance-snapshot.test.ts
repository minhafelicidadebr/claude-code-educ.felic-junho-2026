/**
 * Testes do snapshot longitudinal do compliance score (P0-B).
 * O baseline de 90 dias da dimensão 6 depende destes invariantes:
 * 1 linha por escola/dia, scores clampados, escola vazia NÃO grava
 * (anti-inflação do histórico) — e o raw_metrics torna cada snapshot
 * auditável/recalculável.
 */
import { describe, it, expect } from 'vitest';
import { buildSnapshotRow, shouldSnapshot, todayISODate } from '@/lib/compliance-snapshot';
import { computeMotors, computeGlobalScore, computeDefensability, type RawMetrics } from '@/lib/compliance-score';

const emptyRaw: RawMetrics = {
  totalRespondentes: 0,
  respondentesUnicos: 0,
  respostasRecentes: 0,
  respostasAnteriores: 0,
  evidenciasAprovadas: 0,
  evidenciasTotal: 0,
  totalColaboradores: 50,
  trilhasIniciadas: 0,
  interacoesIA: 0,
  hasAnyData: false,
};

const activeRaw: RawMetrics = {
  ...emptyRaw,
  totalRespondentes: 30,
  respondentesUnicos: 25,
  respostasRecentes: 20,
  respostasAnteriores: 10,
  evidenciasAprovadas: 8,
  evidenciasTotal: 10,
  trilhasIniciadas: 12,
  interacoesIA: 40,
  hasAnyData: true,
};

describe('[ANTI-INFLAÇÃO DO HISTÓRICO] shouldSnapshot', () => {
  it('escola vazia NÃO gera snapshot (zeros não poluem o baseline)', () => {
    expect(shouldSnapshot('school-1', emptyRaw)).toBe(false);
  });

  it('sem schoolId não gera snapshot, mesmo com dados', () => {
    expect(shouldSnapshot(null, activeRaw)).toBe(false);
    expect(shouldSnapshot(undefined, activeRaw)).toBe(false);
    expect(shouldSnapshot('', activeRaw)).toBe(false);
  });

  it('escola identificada com dado real → snapshot', () => {
    expect(shouldSnapshot('school-1', activeRaw)).toBe(true);
  });
});

describe('buildSnapshotRow — linha auditável', () => {
  const motors = computeMotors(activeRaw);
  const global = computeGlobalScore(motors);
  const defens = computeDefensability(motors);
  const fixed = new Date('2026-06-11T15:30:00Z');
  const row = buildSnapshotRow('school-1', global, defens, motors, activeRaw, fixed);

  it('captured_on é a data (YYYY-MM-DD), chave da idempotência diária', () => {
    expect(row.captured_on).toBe('2026-06-11');
    expect(todayISODate(fixed)).toBe('2026-06-11');
  });

  it('compacta os 5 motores ao essencial auditável (id, score, trend)', () => {
    expect(row.motor_scores).toHaveLength(5);
    for (const m of row.motor_scores) {
      expect(m.id).toBeTruthy();
      expect(m.slug).toBeTruthy();
      expect(m.score).toBeGreaterThanOrEqual(0);
      expect(m.score).toBeLessThanOrEqual(100);
      expect(['up', 'down', 'stable']).toContain(m.trend);
    }
  });

  it('raw_metrics preserva TODAS as entradas do cálculo (snapshot recalculável)', () => {
    expect(row.raw_metrics.totalRespondentes).toBe(30);
    expect(row.raw_metrics.trilhasIniciadas).toBe(12);
    expect(row.raw_metrics.interacoesIA).toBe(40);
    expect(Object.keys(row.raw_metrics)).toHaveLength(10);
  });

  it('scores clampados em 0..100 mesmo com entrada fora do range', () => {
    const weird = buildSnapshotRow('s', 150, -10, motors, activeRaw, fixed);
    expect(weird.global_score).toBe(100);
    expect(weird.defensability).toBe(0);
  });

  it('snapshot do dia é consistente com o cálculo puro (mesma fonte de verdade)', () => {
    expect(row.global_score).toBe(global);
    expect(row.defensability).toBe(defens);
  });
});
