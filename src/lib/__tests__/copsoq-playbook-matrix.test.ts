/**
 * Testes de INTEGRIDADE REFERENCIAL da Matriz COPSOQ × Playbook 2.0
 * [7 Fatores COPSOQ II × 12 Drivers WWP 2.0 × Catálogo de Intervenções]
 *
 * Esta matriz é o motor de priorização de intervenções: dado um escore
 * COPSOQ de risco, ela determina quais drivers acionar e quais ações
 * preventivas recomendar. Uma referência quebrada significa intervenção
 * recomendada para driver inexistente — erro silencioso no PGR.
 * [Bounassar 2024 · Regier et al. 2025 · Guia MTE 2026 · NR-1 §1.5]
 */
import { describe, it, expect } from 'vitest';
import {
  COPSOQ_DRIVER_MATRIX,
  INTERVENTION_CATALOG,
  getMatrixLookup,
  getInterventionsForFactor,
  getInterventionsForDriver,
  prioritizeInterventions,
  getMatrixSummaries,
} from '@/lib/copsoq-playbook-matrix';
import { WELLBEING_DRIVERS } from '@/lib/wellbeing-drivers-data';
import type { CopsoqFactor } from '@/lib/copsoq-data';

const VALID_COPSOQ_FACTORS = new Set<CopsoqFactor>([
  'satisfaction', 'health', 'demands', 'influence', 'community', 'leadership', 'insecurity',
]);

// Fonte de verdade: wellbeing-drivers-data.ts (WWP 2.0 — usado por copsoq-playbook-matrix e UI)
// NOTA: driver-copsoq-nr1-map.ts usa catálogo separado com nomenclatura diferente —
// inconsistência estrutural conhecida, rastreada em docs/decisions/
const VALID_DRIVER_SLUGS = new Set(WELLBEING_DRIVERS.map((d) => d.slug));

describe('INTEGRIDADE: estrutura da matriz 7×12 (84 células)', () => {
  it('exatamente 84 células (7 fatores × 12 drivers — matriz completa)', () => {
    expect(COPSOQ_DRIVER_MATRIX).toHaveLength(84);
  });

  it('todo copsoqFactor é um dos 7 fatores COPSOQ II validados para o Brasil', () => {
    for (const cell of COPSOQ_DRIVER_MATRIX) {
      expect(
        VALID_COPSOQ_FACTORS.has(cell.copsoqFactor),
        `Fator "${cell.copsoqFactor}" não é um fator COPSOQ II válido`,
      ).toBe(true);
    }
  });

  it('todo driverSlug é um dos 12 drivers Playbook 2.0', () => {
    for (const cell of COPSOQ_DRIVER_MATRIX) {
      expect(
        VALID_DRIVER_SLUGS.has(cell.driverSlug),
        `Driver slug "${cell.driverSlug}" não existe no catálogo canônico de 12 drivers`,
      ).toBe(true);
    }
  });

  it('cada fator aparece exatamente 12 vezes (uma célula por driver)', () => {
    for (const factor of VALID_COPSOQ_FACTORS) {
      const count = COPSOQ_DRIVER_MATRIX.filter((c) => c.copsoqFactor === factor).length;
      expect(count, `Fator "${factor}" tem ${count} células, esperado 12`).toBe(12);
    }
  });

  it('pares (fator, driver) são únicos (sem célula duplicada)', () => {
    const keys = COPSOQ_DRIVER_MATRIX.map((c) => `${c.copsoqFactor}::${c.driverSlug}`);
    expect(new Set(keys).size, 'Células duplicadas detectadas na matriz').toBe(keys.length);
  });
});

describe('INTEGRIDADE: correlações e evidências', () => {
  it('células com strength > 0 têm mechanism e nr1Reference não-vazios', () => {
    for (const cell of COPSOQ_DRIVER_MATRIX) {
      if (cell.strength > 0) {
        expect(
          cell.mechanism.length,
          `(${cell.copsoqFactor}, ${cell.driverSlug}) strength=${cell.strength} sem mechanism`,
        ).toBeGreaterThan(10);
        expect(
          cell.nr1Reference.length,
          `(${cell.copsoqFactor}, ${cell.driverSlug}) sem nr1Reference`,
        ).toBeGreaterThan(0);
      }
    }
  });

  it('todo driver tem ao menos uma correlação forte (strength ≥ 2) — driver sem força não gera ação', () => {
    for (const driver of WELLBEING_DRIVERS) {
      const maxStrength = Math.max(
        ...COPSOQ_DRIVER_MATRIX.filter((c) => c.driverSlug === driver.slug).map((c) => c.strength),
      );
      expect(
        maxStrength,
        `Driver "${driver.slug}" não tem correlação strength ≥ 2 — ficaria sem intervenção de impacto`,
      ).toBeGreaterThanOrEqual(2);
    }
  });

  it('todo fator COPSOQ tem ao menos uma correlação forte (strength ≥ 2) — diagnóstico nunca termina sem ação', () => {
    for (const factor of VALID_COPSOQ_FACTORS) {
      const maxStrength = Math.max(
        ...COPSOQ_DRIVER_MATRIX.filter((c) => c.copsoqFactor === factor).map((c) => c.strength),
      );
      expect(
        maxStrength,
        `Fator "${factor}" sem correlação ≥ 2 — diagnóstico de risco não geraria ação concreta`,
      ).toBeGreaterThanOrEqual(2);
    }
  });

  it('strength está restrito ao conjunto válido {0,1,2,3}', () => {
    for (const cell of COPSOQ_DRIVER_MATRIX) {
      expect([0, 1, 2, 3]).toContain(cell.strength);
    }
  });
});

describe('INTEGRIDADE: catálogo de intervenções', () => {
  it('IDs de intervenções são únicos', () => {
    const ids = INTERVENTION_CATALOG.map((i) => i.id);
    expect(new Set(ids).size, 'IDs duplicados no catálogo').toBe(ids.length);
  });

  it('toda intervenção referencia fatores COPSOQ válidos', () => {
    for (const intervention of INTERVENTION_CATALOG) {
      for (const factor of intervention.copsoqFactors) {
        expect(
          VALID_COPSOQ_FACTORS.has(factor as CopsoqFactor),
          `Intervenção ${intervention.id} referencia fator inválido "${factor}"`,
        ).toBe(true);
      }
    }
  });

  it('toda intervenção referencia driver slugs válidos', () => {
    for (const intervention of INTERVENTION_CATALOG) {
      for (const slug of intervention.driverSlugs) {
        expect(
          VALID_DRIVER_SLUGS.has(slug),
          `Intervenção ${intervention.id} referencia driver inválido "${slug}"`,
        ).toBe(true);
      }
    }
  });

  it('prioridade no range 1-10', () => {
    for (const intervention of INTERVENTION_CATALOG) {
      expect(intervention.priority, `${intervention.id} prioridade inválida`).toBeGreaterThanOrEqual(1);
      expect(intervention.priority).toBeLessThanOrEqual(10);
    }
  });

  it('todo driver tem ao menos uma intervenção disponível (nenhum driver sem ação concreta)', () => {
    const covered = new Set(INTERVENTION_CATALOG.flatMap((i) => i.driverSlugs));
    for (const driver of WELLBEING_DRIVERS) {
      expect(
        covered.has(driver.slug),
        `Driver "${driver.slug}" sem nenhuma intervenção — gestor ficaria sem sugestão de ação`,
      ).toBe(true);
    }
  });

  it('campos obrigatórios preenchidos em todas as intervenções', () => {
    for (const intervention of INTERVENTION_CATALOG) {
      expect(intervention.title.length, `${intervention.id} sem title`).toBeGreaterThan(3);
      expect(intervention.description.length, `${intervention.id} sem description`).toBeGreaterThan(10);
      expect(intervention.expectedImpact.length, `${intervention.id} sem expectedImpact`).toBeGreaterThan(10);
      expect(intervention.kpis.length, `${intervention.id} sem KPIs`).toBeGreaterThan(0);
      expect(intervention.nr1Compliance.length, `${intervention.id} sem referência NR-1`).toBeGreaterThan(0);
    }
  });
});

describe('funções auxiliares', () => {
  it('getMatrixLookup retorna exatamente 7 chaves (um objeto por fator)', () => {
    const lookup = getMatrixLookup();
    expect(Object.keys(lookup)).toHaveLength(7);
    for (const factor of VALID_COPSOQ_FACTORS) {
      expect(lookup[factor], `Fator "${factor}" ausente do lookup`).toBeDefined();
    }
  });

  it('getMatrixLookup resolve lookup [fator][driver] corretamente', () => {
    const lookup = getMatrixLookup();
    expect(lookup.health.stress.strength).toBe(3);
    expect(lookup.leadership.management.strength).toBe(3);
    expect(lookup.satisfaction.achievement.strength).toBe(3);
  });

  it('getInterventionsForFactor retorna ordenado por prioridade decrescente', () => {
    const interventions = getInterventionsForFactor('health');
    expect(interventions.length).toBeGreaterThan(0);
    for (let i = 1; i < interventions.length; i++) {
      expect(interventions[i - 1].priority).toBeGreaterThanOrEqual(interventions[i].priority);
    }
  });

  it('getInterventionsForFactor(factor) retorna apenas intervenções do fator pedido', () => {
    const interventions = getInterventionsForFactor('demands');
    for (const i of interventions) {
      expect(i.copsoqFactors).toContain('demands');
    }
  });

  it('getInterventionsForDriver retorna ao menos uma intervenção para driver crítico', () => {
    const interventions = getInterventionsForDriver('stress');
    expect(interventions.length).toBeGreaterThan(0);
    expect(getInterventionsForDriver('driver-fantasma')).toEqual([]);
  });

  it('prioritizeInterventions — risco alto eleva prioridade de intervenção crítica', () => {
    // INT-01 cobre 'demands' e 'health' — ambos fatores negativos
    const baseline = prioritizeInterventions({});
    const highRisk = prioritizeInterventions({ health: 5, demands: 4.5, insecurity: 4.8 });
    const baselinePriority = baseline.find((i) => i.id === 'INT-01')!.priority;
    const boostedPriority = highRisk.find((i) => i.id === 'INT-01')!.priority;
    expect(boostedPriority).toBeGreaterThanOrEqual(baselinePriority);
  });

  it('prioritizeInterventions retorna lista completa (nenhuma intervenção removida)', () => {
    const result = prioritizeInterventions({ health: 4, demands: 4 });
    expect(result).toHaveLength(INTERVENTION_CATALOG.length);
  });

  it('getMatrixSummaries retorna 7 sumários, um por fator, com topDrivers não-vazio', () => {
    const summaries = getMatrixSummaries();
    expect(summaries).toHaveLength(7);
    for (const summary of summaries) {
      expect(VALID_COPSOQ_FACTORS.has(summary.copsoqFactor)).toBe(true);
      expect(summary.topDrivers.length).toBeGreaterThan(0);
      expect(summary.copsoqFactorName.length).toBeGreaterThan(3);
      expect(summary.interventionCount).toBeGreaterThanOrEqual(0);
    }
  });
});
