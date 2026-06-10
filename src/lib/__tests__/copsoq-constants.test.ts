/**
 * Testes do instrumento COPSOQ II [COPSOQ-PT §5.2 · Silva et al., 2011].
 * Os pontos de corte dos tercis e a regra N≥5 são contratos normativos:
 * mudá-los invalida devolutivas já entregues. Estes testes os congelam.
 */
import { describe, it, expect } from 'vitest';
import {
  COPSOQ_TERCIS,
  classifyTercil,
  ANONYMIZATION_MIN_N,
  ALL_COPSOQ_SURVEY_IDS,
  COPSOQ_SURVEY_IDS,
  isCopsoqSurvey,
} from '@/lib/copsoq-constants';

describe('tercis oficiais [COPSOQ-PT §5.2]', () => {
  it('pontos de corte canônicos: 2.33 / 3.66', () => {
    expect(COPSOQ_TERCIS.green).toMatchObject({ min: 1.0, max: 2.33 });
    expect(COPSOQ_TERCIS.yellow).toMatchObject({ min: 2.34, max: 3.66 });
    expect(COPSOQ_TERCIS.red).toMatchObject({ min: 3.67, max: 5.0 });
  });
});

describe('classifyTercil — subescala de RISCO (direction=risk)', () => {
  it('fronteiras exatas', () => {
    expect(classifyTercil(1.0, false)).toBe('green');
    expect(classifyTercil(2.33, false)).toBe('green');
    expect(classifyTercil(2.34, false)).toBe('yellow');
    expect(classifyTercil(3.66, false)).toBe('yellow');
    expect(classifyTercil(3.67, false)).toBe('red');
    expect(classifyTercil(5.0, false)).toBe('red');
  });
});

describe('classifyTercil — subescala de RECURSO (inverte: 6 - mean)', () => {
  it('recurso alto (mean 5.0 → invertido 1.0) é favorável', () => {
    expect(classifyTercil(5.0, true)).toBe('green');
  });
  it('recurso baixo (mean 1.0 → invertido 5.0) é crítico', () => {
    expect(classifyTercil(1.0, true)).toBe('red');
  });
  it('fronteira: mean 2.34 → invertido 3.66 → amarelo', () => {
    expect(classifyTercil(2.34, true)).toBe('yellow');
  });
});

describe('anonimização LGPD [regra C4 — sagrada]', () => {
  it('N mínimo para divulgação agregada é exatamente 5', () => {
    expect(ANONYMIZATION_MIN_N).toBe(5);
  });
});

describe('família de surveys COPSOQ', () => {
  it('as 3 versões canônicas estão registradas', () => {
    expect(ALL_COPSOQ_SURVEY_IDS).toEqual([
      'copsoq-ii-short',
      'copsoq-ii-medium',
      'copsoq-ii-long',
    ]);
  });

  it('isCopsoqSurvey valida família e rejeita estranhos', () => {
    expect(isCopsoqSurvey(COPSOQ_SURVEY_IDS.CURTA)).toBe(true);
    expect(isCopsoqSurvey('via-strengths')).toBe(false);
    expect(isCopsoqSurvey(null)).toBe(false);
    expect(isCopsoqSurvey(undefined)).toBe(false);
  });
});
