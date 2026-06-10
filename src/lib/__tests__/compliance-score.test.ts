/**
 * Testes das fórmulas NR-1/GRO [v3.0 §8 · Guia MTE 2026].
 * Estes números sustentam a defensabilidade perante auditoria — qualquer
 * mudança de fórmula deve quebrar um teste aqui antes de chegar a produção.
 */
import { describe, it, expect } from 'vitest';
import {
  computeMotors,
  computeGlobalScore,
  computeDefensability,
  trendOf,
  clamp,
  MOTOR_WEIGHTS,
  type RawMetrics,
} from '@/lib/compliance-score';

const emptyMetrics: RawMetrics = {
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

/** Escola madura: 40/50 responderam, campanha recente, 8 evidências aprovadas de 10. */
const matureMetrics: RawMetrics = {
  totalRespondentes: 45,
  respondentesUnicos: 40,
  respostasRecentes: 45,
  respostasAnteriores: 0,
  evidenciasAprovadas: 8,
  evidenciasTotal: 10,
  totalColaboradores: 50,
  trilhasIniciadas: 25,
  interacoesIA: 60,
  hasAnyData: true,
};

describe('MOTOR_WEIGHTS', () => {
  it('pesos dos 5 motores somam 1.0 (média ponderada válida)', () => {
    const sum = Object.values(MOTOR_WEIGHTS).reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(1.0, 10);
  });
});

describe('computeMotors — escola sem dados', () => {
  const motors = computeMotors(emptyMetrics);

  it('retorna os 5 motores na ordem 1..5', () => {
    expect(motors.map((m) => m.motorId)).toEqual([1, 2, 3, 4, 5]);
  });

  it('Motor 1 (Mensurar) = 35: só anonimização (20) + segmentação (15)', () => {
    // taxa 0*0.4 + campanha 0*0.25 + anonimização 100*0.2 + segmentação 100*0.15
    expect(motors[0].score).toBe(35);
  });

  it('Motor 2 (Entender) = 7.5→8: só "insights" parcial (50*0.15)', () => {
    expect(motors[1].score).toBe(8);
  });

  it('Motor 3 (Transformar) = 0: sem evidências', () => {
    expect(motors[2].score).toBe(0);
  });

  it('Motor 5 (Governar) = 9: só checklist parcial (30*0.3)', () => {
    expect(motors[4].score).toBe(9);
  });

  it('emite alertas de defensabilidade nos motores fracos', () => {
    expect(motors[0].alertas).toContain('Score abaixo do mínimo recomendado para defensabilidade');
    expect(motors[0].alertas).toContain('Taxa de resposta abaixo de 30% — risco amostral');
    expect(motors[2].alertas).toContain('Sem evidências de intervenção — risco em auditoria');
  });
});

describe('computeMotors — escola madura', () => {
  const motors = computeMotors(matureMetrics);

  it('Motor 1 = 92: taxa 80*0.4 + campanha 25 + anonimização 20 + segmentação 15', () => {
    expect(motors[0].score).toBe(92);
  });

  it('Motor 2 = 100: 8 domínios + bandas + benchmark (≥5) + insights (≥10)', () => {
    expect(motors[1].score).toBe(100);
  });

  it('Motor 3 = 98: responsável 40 + prazo 30 + vinculadas 20 + KPI 80%*0.1', () => {
    expect(motors[2].score).toBe(98);
  });

  it('Motor 4 = 90: trilhas 30 + engajamento 80*0.3 + IA 20 + cert 80*0.2', () => {
    expect(motors[3].score).toBe(90);
  });

  it('Motor 5 = 94: checklist 80*0.3 + relatório 30 + catálogo (8≥5) 20 + ciclo 20', () => {
    expect(motors[4].score).toBe(94);
  });

  it('nenhum alerta de defensabilidade', () => {
    expect(motors.flatMap((m) => m.alertas)).toEqual([]);
  });
});

describe('computeGlobalScore', () => {
  it('escola madura: média ponderada = 95', () => {
    // 92*0.2 + 100*0.2 + 98*0.25 + 90*0.15 + 94*0.2 = 95.2 → 95
    expect(computeGlobalScore(computeMotors(matureMetrics))).toBe(95);
  });

  it('escola vazia: score reflete só componentes estruturais (anti-inflação)', () => {
    // 35*0.2 + 8*0.2 + 0*0.25 + 0*0.15 + 9*0.2 = 10.4 → 10
    // Correção 2026-06-10: Motor 4 zerado sem uso real (antes marcava 50
    // porque "Trilhas" e "IA mentora" valiam 100 incondicionalmente).
    expect(computeGlobalScore(computeMotors(emptyMetrics))).toBe(10);
  });

  it('INVARIANTE anti-inflação: escola sem nenhum dado nunca passa de 40 em motor algum', () => {
    for (const motor of computeMotors(emptyMetrics)) {
      expect(motor.score, `Motor ${motor.motorId} (${motor.motorNome}) inflado sem dados`)
        .toBeLessThanOrEqual(40);
    }
  });
});

describe('computeDefensability — elo mais fraco (min M1,M2,M3)', () => {
  it('escola vazia: defensabilidade 0 (Motor 3 zera)', () => {
    expect(computeDefensability(computeMotors(emptyMetrics))).toBe(0);
  });

  it('escola madura: defensabilidade 92 (Motor 1 é o elo mais fraco)', () => {
    expect(computeDefensability(computeMotors(matureMetrics))).toBe(92);
  });

  it('campanha sem evidências: Motor 3 derruba a defensabilidade mesmo com M1/M2 altos', () => {
    const semEvidencias = { ...matureMetrics, evidenciasAprovadas: 0, evidenciasTotal: 0 };
    expect(computeDefensability(computeMotors(semEvidencias))).toBe(0);
  });
});

describe('trendOf', () => {
  it('estável quando não há dados', () => {
    expect(trendOf(0, 0)).toBe('stable');
  });
  it('sobe quando delta supera max(2, 10% do anterior)', () => {
    expect(trendOf(15, 10)).toBe('up');
    expect(trendOf(12, 10)).toBe('stable'); // delta 2 não supera 2
  });
  it('desce simetricamente', () => {
    expect(trendOf(5, 10)).toBe('down');
  });
});

describe('clamp', () => {
  it('limita ao intervalo 0-100 por padrão', () => {
    expect(clamp(-5)).toBe(0);
    expect(clamp(150)).toBe(100);
    expect(clamp(42)).toBe(42);
  });
});
