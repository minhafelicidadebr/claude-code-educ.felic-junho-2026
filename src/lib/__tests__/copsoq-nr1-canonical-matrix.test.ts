/**
 * Testes da Matriz Canônica COPSOQ × Playbook × NR-1 (adapter).
 *
 * Este módulo une os dois mapas existentes em uma forma única para uso
 * no Centro de Comando e no motor de planos de ação. Testa o adaptador,
 * não as fontes (já cobertas por driver-copsoq-nr1-map.test.ts).
 *
 * Invariante principal: burnout e depressive EXIGEM revisão humana —
 * não podem entrar em plano de ação automático [Guia MTE 2026 §6.1].
 */
import { describe, it, expect } from 'vitest';
import {
  getCanonicalMatrix,
  getCanonicalRow,
  getCanonicalRowsByDriver,
  getCanonicalRowsByNr1Category,
} from '@/lib/nr1/copsoqPlaybookNr1Matrix';
import { COPSOQ_DRIVER_NR1_MATRIX, PLAYBOOK_DRIVERS } from '@/lib/driver-copsoq-nr1-map';

const VALID_DIRECTIONS = new Set(['high_is_risk', 'low_is_risk']);
const VALID_NR1_CATEGORIES = new Set(['sobrecarga', 'autonomia', 'relacional', 'reconhecimento', 'organizacao', 'resultado']);

describe('getCanonicalMatrix — completude e consistência', () => {
  it('uma linha canônica por subescala (mesmo tamanho que COPSOQ_DRIVER_NR1_MATRIX)', () => {
    expect(getCanonicalMatrix()).toHaveLength(COPSOQ_DRIVER_NR1_MATRIX.length);
  });

  it('toda linha tem direction válida (high_is_risk | low_is_risk)', () => {
    for (const row of getCanonicalMatrix()) {
      expect(
        VALID_DIRECTIONS.has(row.direction),
        `Subescala "${row.subscale}" com direction "${row.direction}" inválida`,
      ).toBe(true);
    }
  });

  it('toda linha tem nr1Category válida (6 categorias FRPRT)', () => {
    for (const row of getCanonicalMatrix()) {
      expect(
        VALID_NR1_CATEGORIES.has(row.nr1Category),
        `Subescala "${row.subscale}" com categoria NR-1 "${row.nr1Category}" inválida`,
      ).toBe(true);
    }
  });

  it('toda linha tem pedagogicalTool, preventiveAction e expectedEvidence não-vazios', () => {
    for (const row of getCanonicalMatrix()) {
      expect(row.pedagogicalTool.length, `${row.subscale} sem pedagogicalTool`).toBeGreaterThan(0);
      expect(row.preventiveAction.length, `${row.subscale} sem preventiveAction`).toBeGreaterThan(5);
      expect(row.expectedEvidence.length, `${row.subscale} sem expectedEvidence`).toBeGreaterThan(10);
    }
  });

  it('primaryDriver.weight ≥ todos os secondaryDrivers.weight (maior peso lidera)', () => {
    for (const row of getCanonicalMatrix()) {
      for (const secondary of row.secondaryDrivers) {
        expect(
          row.primaryDriver.weight,
          `${row.subscale}: primaryDriver (${row.primaryDriver.weight}) < secondary (${secondary.weight})`,
        ).toBeGreaterThanOrEqual(secondary.weight);
      }
    }
  });
});

describe('[INVARIANTE DE SEGURANÇA] sinais clínicos exigem validação humana', () => {
  it('burnout tem requiresHumanValidation=true', () => {
    const row = getCanonicalRow('burnout');
    expect(row, 'Subescala "burnout" não encontrada').toBeDefined();
    expect(
      row!.requiresHumanValidation,
      'burnout com requiresHumanValidation=false — plano automático sem revisor habilitado viola Guia MTE §6.1',
    ).toBe(true);
  });

  it('depressive tem requiresHumanValidation=true', () => {
    const row = getCanonicalRow('depressive');
    expect(row, 'Subescala "depressive" não encontrada').toBeDefined();
    expect(
      row!.requiresHumanValidation,
      'depressive com requiresHumanValidation=false — violação Guia MTE §6.1',
    ).toBe(true);
  });

  it('stress tem requiresHumanValidation=true (risco de saúde não espera ciclo automático)', () => {
    const row = getCanonicalRow('stress');
    expect(row).toBeDefined();
    expect(row!.requiresHumanValidation).toBe(true);
  });
});

describe('getCanonicalRow — lookup por subescala', () => {
  it('resolve subescala existente e retorna undefined para fantasma', () => {
    const row = getCanonicalRow('burnout');
    expect(row).toBeDefined();
    expect(row!.subscale).toBe('burnout');
    expect(getCanonicalRow('subescala-fantasma')).toBeUndefined();
  });

  it('é consistente com getCanonicalMatrix (mesmos dados)', () => {
    const matrix = getCanonicalMatrix();
    for (const row of matrix) {
      const found = getCanonicalRow(row.subscale);
      expect(found).toBeDefined();
      expect(found!.subscale).toBe(row.subscale);
      expect(found!.direction).toBe(row.direction);
      expect(found!.nr1Category).toBe(row.nr1Category);
    }
  });
});

describe('getCanonicalRowsByDriver — inverso consistente', () => {
  it('driver 8 (energy) aparece em várias subescalas (burnout, stress, general_health…)', () => {
    const rows = getCanonicalRowsByDriver(8);
    expect(rows.length).toBeGreaterThanOrEqual(3);
    for (const row of rows) {
      const isInvolved =
        row.primaryDriver.id === 8 || row.secondaryDrivers.some((s) => s.id === 8);
      expect(isInvolved, `Row "${row.subscale}" não contém driver 8`).toBe(true);
    }
  });

  it('driver inexistente retorna array vazio', () => {
    expect(getCanonicalRowsByDriver(999)).toEqual([]);
  });

  it('todo driver do catálogo canônico (driver-copsoq-nr1-map) aparece em ao menos uma linha', () => {
    // PLAYBOOK_DRIVERS usa nomenclatura própria — o teste verifica apenas os IDs numéricos 1..12
    const driverIds = PLAYBOOK_DRIVERS.map((d) => d.id);
    for (const id of driverIds) {
      const rows = getCanonicalRowsByDriver(id);
      expect(
        rows.length,
        `Driver id=${id} sem linha canônica — score nunca será calculado`,
      ).toBeGreaterThan(0);
    }
  });
});

describe('getCanonicalRowsByNr1Category — filtragem por FRPRT', () => {
  it('todas as 6 categorias FRPRT têm ao menos uma linha', () => {
    for (const category of VALID_NR1_CATEGORIES) {
      const rows = getCanonicalRowsByNr1Category(category as any);
      expect(
        rows.length,
        `Categoria NR-1 "${category}" sem nenhuma subescala — Centro de Comando cego para essa dimensão`,
      ).toBeGreaterThan(0);
    }
  });

  it('categoria "sobrecarga" retorna apenas linhas com nr1Category="sobrecarga"', () => {
    const rows = getCanonicalRowsByNr1Category('sobrecarga');
    for (const row of rows) {
      expect(row.nr1Category).toBe('sobrecarga');
    }
  });
});
