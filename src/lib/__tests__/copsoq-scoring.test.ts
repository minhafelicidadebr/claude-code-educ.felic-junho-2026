/**
 * Testes do scoring COPSOQ II — o motor das devolutivas psicossociais.
 * Congela: conversão risco 0-100, inversão de itens de RECURSO, bandas,
 * exclusão de respostas inválidas e a regra LGPD de célula mínima N≥5
 * por setor [COPSOQ-PT 2013 · Guia MTE 2026 · regra C4].
 *
 * Itens usados (de copsoq2-data):
 *   q1/q2 → quantitative_demands (EXIGÊNCIA, reverse=false)
 *   q7    → influence            (RECURSO,   reverse=true)
 */
import { describe, it, expect } from 'vitest';
import { aggregateCampaign } from '@/lib/nr1/copsoq-scoring';

type Answers = Record<string, number>;
const row = (answers: Answers, sector = 'Docentes') => ({ sector, answers });

const find = (agg: ReturnType<typeof aggregateCampaign>, id: string) =>
  agg.subscales.find((s) => s.id === id);

describe('conversão resposta → risco (1..5 → 0..100)', () => {
  it('exigência: resposta 5 = risco 100; resposta 1 = risco 0', () => {
    const worst = aggregateCampaign([row({ q1: 5 })]);
    expect(find(worst, 'quantitative_demands')?.riskScore).toBe(100);

    const best = aggregateCampaign([row({ q1: 1 })]);
    expect(find(best, 'quantitative_demands')?.riskScore).toBe(0);
  });

  it('RECURSO invertido: muita influência (5) = risco 0; nenhuma (1) = risco 100', () => {
    const muitaInfluencia = aggregateCampaign([row({ q7: 5 })]);
    expect(find(muitaInfluencia, 'influence')?.riskScore).toBe(0);

    const semInfluencia = aggregateCampaign([row({ q7: 1 })]);
    expect(find(semInfluencia, 'influence')?.riskScore).toBe(100);
  });

  it('média da subescala entre itens e respondentes', () => {
    // q1=5 (100) e q2=3 (50) do mesmo respondente → (100+50)/2 = 75
    const agg = aggregateCampaign([row({ q1: 5, q2: 3 })]);
    expect(find(agg, 'quantitative_demands')?.riskScore).toBe(75);
  });
});

describe('bandas de risco (33/34 · 66/67)', () => {
  it('risco 33 → low (fronteira inferior exata)', () => {
    // 25+25+50 = 100/3 = 33.33 → 33
    const agg = aggregateCampaign([row({ q1: 2 }), row({ q1: 2 }), row({ q1: 3 })]);
    const s = find(agg, 'quantitative_demands')!;
    expect(s.riskScore).toBe(33);
    expect(s.band).toBe('low');
  });

  it('risco 50 → moderate', () => {
    const agg = aggregateCampaign([row({ q1: 3 })]);
    expect(find(agg, 'quantitative_demands')?.band).toBe('moderate');
  });

  it('risco 67 → high (fronteira superior exata)', () => {
    // 75+75+50 = 200/3 = 66.67 → 67
    const agg = aggregateCampaign([row({ q1: 4 }), row({ q1: 4 }), row({ q1: 3 })]);
    const s = find(agg, 'quantitative_demands')!;
    expect(s.riskScore).toBe(67);
    expect(s.band).toBe('high');
  });
});

describe('respostas inválidas/puladas são excluídas', () => {
  it('valores fora de 1..5 não entram na média', () => {
    const agg = aggregateCampaign([row({ q1: 5, q2: -1 }), row({ q1: 5, q2: 99 })]);
    const s = find(agg, 'quantitative_demands')!;
    expect(s.riskScore).toBe(100); // só os q1=5 contam
    expect(s.n).toBe(2);
  });

  it('respondente sem nenhum item da subescala não conta no n', () => {
    const agg = aggregateCampaign([row({ q1: 3 }), row({ q7: 3 })]);
    expect(find(agg, 'quantitative_demands')?.n).toBe(1);
    expect(find(agg, 'influence')?.n).toBe(1);
  });
});

describe('anonimização setorial N≥5 (LGPD — regra C4 sagrada)', () => {
  const fiveDocentes = Array.from({ length: 5 }, () => row({ q1: 4 }, 'Docentes'));
  const fourAdmin = Array.from({ length: 4 }, () => row({ q1: 2 }, 'Administrativo'));

  it('setor com N<5 NÃO aparece na quebra setorial', () => {
    const agg = aggregateCampaign([...fiveDocentes, ...fourAdmin]);
    expect(agg.sectors.map((s) => s.sector)).toEqual(['Docentes']);
  });

  it('setor com N≥5 aparece com n correto', () => {
    const agg = aggregateCampaign([...fiveDocentes, ...fourAdmin]);
    expect(agg.sectors[0].n).toBe(5);
  });

  it('respostas do setor pequeno ainda contam no agregado geral (não se perdem)', () => {
    const agg = aggregateCampaign([...fiveDocentes, ...fourAdmin]);
    expect(agg.totalResponses).toBe(9);
    expect(find(agg, 'quantitative_demands')?.n).toBe(9);
  });

  it('setor vazio/não informado vira "(não informado)" e segue a mesma regra', () => {
    const semSetor = Array.from({ length: 5 }, () => row({ q1: 3 }, ''));
    const agg = aggregateCampaign(semSetor);
    expect(agg.sectors[0]?.sector).toBe('(não informado)');
  });
});

describe('síntese da campanha', () => {
  it('topRisks só inclui subescalas com risco ≥50, máx. 5', () => {
    const agg = aggregateCampaign([row({ q1: 5, q7: 5 })]); // demands=100, influence=0
    expect(agg.topRisks.map((s) => s.id)).toContain('quantitative_demands');
    expect(agg.topRisks.map((s) => s.id)).not.toContain('influence');
    expect(agg.topRisks.length).toBeLessThanOrEqual(5);
  });

  it('campanha vazia não explode: risco 0, sem setores', () => {
    const agg = aggregateCampaign([]);
    expect(agg.totalResponses).toBe(0);
    expect(agg.overallRisk).toBe(0);
    expect(agg.sectors).toEqual([]);
    expect(agg.subscales).toEqual([]);
  });
});
