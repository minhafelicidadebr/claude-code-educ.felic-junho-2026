/**
 * COPSOQ II scoring helpers.
 * Converts raw 1–5 answers into a 0–100 RISK index where higher = worse.
 * - "demand" items (reverse=false): score = (answer-1) * 25
 * - "resource" items (reverse=true): inverted so low resources = high risk
 * Skipped values (-1) are excluded.
 */

import { COPSOQ_QUESTION_BY_ID, COPSOQ_II_SUBSCALES, type CopsoqIISubscale } from '@/lib/copsoq2-data';

export interface SubscaleScore {
  id: string;
  name: string;
  domain: CopsoqIISubscale['domain'];
  direction: CopsoqIISubscale['direction'];
  riskScore: number;   // 0..100 (higher = worse)
  band: 'low' | 'moderate' | 'high';
  n: number;           // respondents who answered ≥1 item of subscale
  itemCount: number;
}

export interface SectorAggregate {
  sector: string;
  n: number;
  subscales: SubscaleScore[];
  overallRisk: number;
}

export interface CampaignAggregate {
  totalResponses: number;
  overallRisk: number;
  subscales: SubscaleScore[];
  sectors: SectorAggregate[];
  topRisks: SubscaleScore[];
  topResources: SubscaleScore[];
}

const MIN_CELL = 5;

function bandOf(risk: number): SubscaleScore['band'] {
  if (risk >= 67) return 'high';
  if (risk >= 34) return 'moderate';
  return 'low';
}

function toRisk(answer: number, reverse: boolean): number {
  // 1..5 → 0,25,50,75,100. Reverse for resources.
  const base = (answer - 1) * 25;
  return reverse ? 100 - base : base;
}

function computeSubscaleScores(answersList: Array<Record<string, number>>): SubscaleScore[] {
  // Aggregate by subscale across all respondents
  const buckets: Record<string, { sum: number; count: number; respondents: Set<number>; items: Set<string> }> = {};

  // Onda 14: resolve cada resposta pelo índice de ids (q* = Curta, m* = Média)
  // em vez de iterar um banco fixo — respostas da Média deixam de ser
  // silenciosamente ignoradas, e campanhas de versões mistas agregam certo.
  answersList.forEach((answers, idx) => {
    for (const [qid, v] of Object.entries(answers)) {
      const q = COPSOQ_QUESTION_BY_ID[qid];
      if (!q || typeof v !== 'number' || v < 1 || v > 5) continue;
      const b = buckets[q.subscale] ?? (buckets[q.subscale] = { sum: 0, count: 0, respondents: new Set(), items: new Set() });
      b.sum += toRisk(v, q.reverse);
      b.count += 1;
      b.respondents.add(idx);
      b.items.add(q.id);
    }
  });

  return Object.entries(buckets)
    .map(([subscaleId, b]) => {
      const meta = COPSOQ_II_SUBSCALES[subscaleId];
      if (!meta) return null;
      const risk = b.count === 0 ? 0 : Math.round(b.sum / b.count);
      return {
        id: subscaleId,
        name: meta.name,
        domain: meta.domain,
        direction: meta.direction,
        riskScore: risk,
        band: bandOf(risk),
        n: b.respondents.size,
        itemCount: b.items.size,
      } satisfies SubscaleScore;
    })
    .filter((x): x is SubscaleScore => x !== null);
}

export function aggregateCampaign(
  rows: Array<{ sector: string; answers: Record<string, number> }>
): CampaignAggregate {
  const allAnswers = rows.map((r) => r.answers);
  const overall = computeSubscaleScores(allAnswers);

  // Per sector (N>=5 only)
  const bySector: Record<string, Array<Record<string, number>>> = {};
  rows.forEach((r) => {
    const k = r.sector || '(não informado)';
    (bySector[k] ??= []).push(r.answers);
  });

  const sectors: SectorAggregate[] = Object.entries(bySector)
    .filter(([, arr]) => arr.length >= MIN_CELL)
    .map(([sector, arr]) => {
      const subs = computeSubscaleScores(arr);
      const overallRisk = subs.length ? Math.round(subs.reduce((s, x) => s + x.riskScore, 0) / subs.length) : 0;
      return { sector, n: arr.length, subscales: subs, overallRisk };
    })
    .sort((a, b) => b.overallRisk - a.overallRisk);

  const overallRisk = overall.length
    ? Math.round(overall.reduce((s, x) => s + x.riskScore, 0) / overall.length)
    : 0;

  const sorted = [...overall].sort((a, b) => b.riskScore - a.riskScore);
  return {
    totalResponses: rows.length,
    overallRisk,
    subscales: overall,
    sectors,
    topRisks: sorted.filter((s) => s.riskScore >= 50).slice(0, 5),
    topResources: [...overall].sort((a, b) => a.riskScore - b.riskScore).slice(0, 5),
  };
}

export const RISK_BAND_LABEL: Record<SubscaleScore['band'], string> = {
  low: 'Baixo risco',
  moderate: 'Risco moderado',
  high: 'Risco elevado',
};

export const DOMAIN_LABEL: Record<CopsoqIISubscale['domain'], string> = {
  demands: 'Exigências Laborais',
  organization: 'Organização e Conteúdo',
  social_leadership: 'Relações Sociais e Liderança',
  work_individual: 'Interface Trabalho-Indivíduo',
  values: 'Valores no Trabalho',
  personality: 'Personalidade',
  health: 'Saúde e Bem-Estar',
  offensive: 'Comportamentos Ofensivos',
};
