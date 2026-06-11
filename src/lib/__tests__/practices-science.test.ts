/**
 * Testes do CONTRATO CIÊNCIA DA FELICIDADE aplicado ao Catálogo de Práticas.
 *
 * Dimensão 9 da matriz de maturidade (conteúdo científico). O gate para nota 5
 * é "scienceRef em 100% dos itens". Estes testes tornam esse gate VERIFICÁVEL:
 * toda prática cita a evidência que a fundamenta, num padrão real (autor + ano),
 * e o ratchet impede que práticas futuras entrem sem ciência.
 *
 * Precondição da dimensão 12 (eficácia medida): só se pode medir o pré/pós de
 * uma prática que declara qual desfecho científico ela mira.
 * [Contrato v7.1 BLOCO 11 · INVARIANTE FELICIDADE-001]
 */
import { describe, it, expect } from 'vitest';
import {
  PRACTICE_MODULES,
  getAllPractices,
  getPracticeById,
  getModuleById,
  getPracticesByFactor,
  getPracticesByDifficulty,
  DIFFICULTY_CONFIG,
  PERMA_FACTOR_CONFIG,
  type Practice,
} from '@/lib/practices-data';

const practices = getAllPractices();

// Padrão de citação aceitável: contém um ano de 4 dígitos entre parênteses,
// ex.: "(2003)", "Emmons & McCullough (2003)", "(Csikszentmihalyi, 1997)".
const CITATION_PATTERN = /\((?:[^)]*,\s*)?\d{4}\)/;

describe('[INVARIANTE FELICIDADE-001] toda prática cita a ciência', () => {
  it('cobertura de scienceNote é 100% (nenhuma prática sem fundamento)', () => {
    const semCiencia = practices.filter((p) => !p.scienceNote || p.scienceNote.trim().length === 0);
    expect(
      semCiencia.map((p) => p.id),
      `Práticas sem scienceNote: ${semCiencia.map((p) => p.id).join(', ')}`,
    ).toEqual([]);
  });

  it('toda scienceNote tem padrão de citação real (autor/ano), não placeholder', () => {
    for (const p of practices) {
      expect(
        CITATION_PATTERN.test(p.scienceNote),
        `Prática "${p.id}" tem scienceNote sem citação datada: "${p.scienceNote}"`,
      ).toBe(true);
    }
  });

  it('nenhuma scienceNote é genérica demais (mínimo de substância)', () => {
    for (const p of practices) {
      expect(p.scienceNote.trim().length, `"${p.id}" com nota curta demais`).toBeGreaterThan(25);
    }
  });
});

describe('integridade estrutural do catálogo (cada prática é acionável)', () => {
  it('ids únicos em todo o catálogo', () => {
    const ids = practices.map((p) => p.id);
    expect(new Set(ids).size, `ids duplicados: ${ids.filter((id, i) => ids.indexOf(id) !== i)}`).toBe(ids.length);
  });

  it('toda prática tem campos pedagógicos mínimos (objetivo de evidência + instruções)', () => {
    for (const p of practices) {
      expect(p.title.trim().length, `${p.id} sem título`).toBeGreaterThan(3);
      expect(p.evidencePrompt.trim().length, `${p.id} sem evidencePrompt`).toBeGreaterThan(5);
      expect(p.instructions.length, `${p.id} com menos de 2 instruções`).toBeGreaterThanOrEqual(2);
      expect(p.xpReward, `${p.id} sem XP`).toBeGreaterThan(0);
    }
  });

  it('permaFactor de cada prática é um dos 6 fatores PERMA+V', () => {
    const valid = new Set<Practice['permaFactor']>(['P', 'E', 'R', 'M', 'A', 'V']);
    for (const p of practices) {
      expect(valid.has(p.permaFactor), `${p.id} com fator inválido "${p.permaFactor}"`).toBe(true);
    }
  });

  it('moduleId de cada prática aponta para um módulo existente (sem órfã)', () => {
    const moduleIds = new Set(PRACTICE_MODULES.map((m) => m.id));
    for (const p of practices) {
      expect(moduleIds.has(p.moduleId), `${p.id} referencia módulo inexistente "${p.moduleId}"`).toBe(true);
    }
  });

  it('todo módulo tem ao menos uma prática (sem módulo vazio)', () => {
    for (const m of PRACTICE_MODULES) {
      expect(m.practices.length, `Módulo "${m.id}" sem práticas`).toBeGreaterThan(0);
    }
  });
});

describe('cobertura PERMA+V (o catálogo não deixa dimensão órfã)', () => {
  it('os 6 fatores PERMA+V têm ao menos uma prática cada', () => {
    const cobertos = new Set(practices.map((p) => p.permaFactor));
    for (const fator of ['P', 'E', 'R', 'M', 'A', 'V'] as const) {
      expect(cobertos.has(fator), `Fator "${fator}" sem nenhuma prática — usuário fraco nessa dimensão fica sem ação`).toBe(true);
    }
  });
});

describe('helpers de acesso (smoke — retorno correto, não só execução)', () => {
  it('getPracticeById resolve existente e undefined para fantasma', () => {
    expect(getPracticeById('p-gratidao-3')?.title).toBe('3 Gratidões do Dia');
    expect(getPracticeById('p-inexistente')).toBeUndefined();
  });

  it('getModuleById resolve módulo existente e undefined para fantasma', () => {
    expect(getModuleById('mod-emocoes')?.permaFactor).toBe('P');
    expect(getModuleById('mod-fantasma')).toBeUndefined();
  });

  it('getPracticesByFactor filtra só o fator pedido', () => {
    const vit = getPracticesByFactor('V');
    expect(vit.length).toBeGreaterThan(0);
    expect(vit.every((p) => p.permaFactor === 'V')).toBe(true);
  });

  it('getPracticesByDifficulty filtra só a dificuldade pedida', () => {
    const faceis = getPracticesByDifficulty('EASY');
    expect(faceis.length).toBeGreaterThan(0);
    expect(faceis.every((p) => p.difficulty === 'EASY')).toBe(true);
  });

  it('DIFFICULTY_CONFIG e PERMA_FACTOR_CONFIG cobrem todas as chaves', () => {
    expect(Object.keys(DIFFICULTY_CONFIG)).toEqual(['EASY', 'MEDIUM', 'HARD']);
    expect(Object.keys(PERMA_FACTOR_CONFIG)).toEqual(['P', 'E', 'R', 'M', 'A', 'V']);
    expect(DIFFICULTY_CONFIG.HARD.xpMultiplier).toBeGreaterThan(DIFFICULTY_CONFIG.EASY.xpMultiplier);
  });
});
