/**
 * Testes de INTEGRIDADE e INVARIANTES DE SEGURANÇA do Mapa de Fatores
 * Psicossociais MTE/NR-1.
 *
 * Este mapa conecta os 7 fatores de risco psicossocial do Guia MTE 2026
 * às dimensões COPSOQ que os evidenciam. Dois invariantes aqui são de
 * segurança jurídica, não só de qualidade:
 *
 * 1. requiresTechnicalReview=true em todos → o sistema nunca gera PGR
 *    automático sem profissional habilitado (NR-1 §1.5.1).
 * 2. interpretation='supporting_evidence' → COPSOQ aponta indícios,
 *    não diagnostica causalidade (responsabilidade do sistema de IA).
 *
 * [Guia MTE 2026 · NR-1 §1.5 · COPSOQ Manual Portugal 2013]
 */
import { describe, it, expect } from 'vitest';
import { MTE_PSYCHOSOCIAL_FACTORS_MAP } from '@/lib/nr1/mte-psychosocial-factors-map';

const EXPECTED_IDS = [
  'work_overload',
  'low_autonomy',
  'role_conflict',
  'low_support',
  'low_recognition',
  'poor_relationships',
  'offensive_behaviors',
];

describe('estrutura do mapa [Guia MTE 2026]', () => {
  it('7 fatores definidos (cobertura completa dos fatores psicossociais MTE)', () => {
    expect(MTE_PSYCHOSOCIAL_FACTORS_MAP).toHaveLength(7);
  });

  it('IDs únicos e alinhados ao Guia MTE 2026', () => {
    const ids = MTE_PSYCHOSOCIAL_FACTORS_MAP.map((f) => f.id);
    expect(new Set(ids).size, 'IDs duplicados no mapa').toBe(ids.length);
    for (const id of EXPECTED_IDS) {
      expect(ids, `ID "${id}" ausente — cobertura incompleta do Guia MTE 2026`).toContain(id);
    }
  });

  it('todo fator tem ao menos uma dimensão COPSOQ mapeada (sem fator-fantasma)', () => {
    for (const factor of MTE_PSYCHOSOCIAL_FACTORS_MAP) {
      expect(
        factor.copsoqDimensions.length,
        `Fator "${factor.id}" sem dimensão COPSOQ — não pode gerar evidência de risco`,
      ).toBeGreaterThan(0);
    }
  });

  it('label e description não-vazios', () => {
    for (const factor of MTE_PSYCHOSOCIAL_FACTORS_MAP) {
      expect(factor.label.length, `${factor.id} sem label`).toBeGreaterThan(3);
      expect(factor.description.length, `${factor.id} sem description`).toBeGreaterThan(10);
    }
  });
});

describe('[INVARIANTE DE SEGURANÇA] supervisão humana obrigatória (NR-1 §1.5.1)', () => {
  it('TODOS os fatores têm requiresTechnicalReview=true', () => {
    // NR-1 §1.5.1 exige profissional habilitado para qualquer conclusão sobre risco.
    // Mudar para false permitiria que o sistema gerasse PGR sem revisão — infração.
    for (const factor of MTE_PSYCHOSOCIAL_FACTORS_MAP) {
      expect(
        factor.requiresTechnicalReview,
        `Fator "${factor.id}" com requiresTechnicalReview=false — violação NR-1 §1.5.1`,
      ).toBe(true);
    }
  });
});

describe('[INVARIANTE LEGAL] COPSOQ como evidência de apoio, não diagnóstico', () => {
  it('TODOS os fatores têm interpretation="supporting_evidence" (nunca "indicator")', () => {
    // "indicator" implicaria que o sistema faz diagnóstico causal automático —
    // o que a norma não autoriza e expõe a empresa a responsabilidade jurídica.
    for (const factor of MTE_PSYCHOSOCIAL_FACTORS_MAP) {
      expect(
        factor.interpretation,
        `Fator "${factor.id}" com interpretation="${factor.interpretation}" — apenas "supporting_evidence" é permitido`,
      ).toBe('supporting_evidence');
    }
  });
});

describe('cobertura dimensional', () => {
  it('sobrecarga de trabalho mapeia dimensões quantitativas [COPSOQ]', () => {
    const overload = MTE_PSYCHOSOCIAL_FACTORS_MAP.find((f) => f.id === 'work_overload')!;
    expect(overload.copsoqDimensions).toContain('quantitative_demands');
  });

  it('comportamentos ofensivos têm dimensão própria (offensive_behaviors)', () => {
    const offensive = MTE_PSYCHOSOCIAL_FACTORS_MAP.find((f) => f.id === 'offensive_behaviors')!;
    expect(offensive.copsoqDimensions).toContain('offensive_behaviors');
  });

  it('clareza de papel inclui role_conflicts e role_clarity', () => {
    const roleConflict = MTE_PSYCHOSOCIAL_FACTORS_MAP.find((f) => f.id === 'role_conflict')!;
    expect(roleConflict.copsoqDimensions).toContain('role_conflicts');
    expect(roleConflict.copsoqDimensions).toContain('role_clarity');
  });
});
