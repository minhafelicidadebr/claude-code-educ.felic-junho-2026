// eslint-disable-next-line @typescript-eslint/no-explicit-any
const { readFileSync } = (await import("node:" + "fs")) as any as { readFileSync: (p: string | URL, e: string) => string };
import { describe, expect, it } from 'vitest';
import { COPSOQ_II_MEDIUM, COPSOQ_II_SHORT } from '@/lib/copsoq2-data';
import { getQuizForDriver } from '@/lib/wwp/quiz-bank';
import { getEvidenceById } from '@/lib/wwp/evidence-catalog';
import { toCampaignAggregate } from './copsoq-scoring';

describe('agregados da campanha COPSOQ II', () => {
  const workload = { id: 'quantitative_demands', n: 5, itemCount: 2, riskScore: 75 };

  it('preserva a direção e a escala já calculadas no servidor', () => {
    const result = toCampaignAggregate(5, [
      workload,
      { id: 'influence', n: 5, itemCount: 1, riskScore: 0 },
    ], []);
    expect(result?.topRisks).toMatchObject([{ id: 'quantitative_demands', riskScore: 75, band: 'high' }]);
    expect(result?.topResources).toMatchObject([{ id: 'influence', riskScore: 0, band: 'low' }]);
  });

  it('rejeita células pequenas, fatores amplos e números fora de escala', () => {
    const result = toCampaignAggregate(8, [
      { ...workload, n: 4 },
      { ...workload, id: 'demands' },
      { ...workload, id: 'influence', riskScore: 101 },
    ], []);
    expect(result).toBeNull();
    expect(toCampaignAggregate(4, [workload], [])).toBeNull();
    expect(toCampaignAggregate(5, [workload], [
      { sector: 'Exemplo fictício', subscales: [{ ...workload, n: 4 }] },
    ])?.sectors).toEqual([]);
  });

  it('mantém o snapshot SQL fiel aos bancos e à direção dos itens', () => {
    const sql = readFileSync('supabase/migrations/20261119152358_nr1_campaign_dimension_aggregates.sql', 'utf8');
    const rows = [...sql.matchAll(/\('(short|medium)', '([a-z_]+)', (true|false), '([qm\d ]+)'\)/g)];
    for (const [version, bank] of [['short', COPSOQ_II_SHORT], ['medium', COPSOQ_II_MEDIUM]] as const) {
      const metadata = rows.filter((row) => row[1] === version).flatMap(([, , subscale, reversed, ids]) =>
        ids.split(' ').map((id) => ({ id, reverse: reversed === 'true', subscale })),
      );
      expect(metadata.sort((a, b) => a.id.localeCompare(b.id))).toEqual(
        bank.map(({ id, reverse, subscale }) => ({ id, reverse, subscale })).sort((a, b) => a.id.localeCompare(b.id)),
      );
    }
  });

  it('oferece uma atividade específica de aprendizagem com fonte da edição 2.0', () => {
    const item = getQuizForDriver('learning')[0];
    expect(item.id).toBe('learning-opportunity-1');
    expect(getEvidenceById(item.evidenceId ?? '')?.url).toContain('Learning-2.0.pdf#page=3');
  });
});
