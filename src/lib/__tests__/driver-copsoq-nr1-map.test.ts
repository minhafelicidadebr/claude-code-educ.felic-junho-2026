/**
 * Testes de INTEGRIDADE REFERENCIAL do Mapa de Conexões
 * Driver Playbook 2.0 ↔ COPSOQ II ↔ FRPRT NR-1.
 *
 * Este mapa é o tecido conjuntivo do produto (diagnóstico → ação → PGR).
 * Uma referência quebrada significa devolutiva apontando para driver ou
 * subescala inexistente — erro silencioso até chegar na tela do gestor.
 * [Oxford/Indeed 2023 · COPSOQ-PT 2013 · NR-1 §1.5]
 */
import { describe, it, expect } from 'vitest';
import {
  PLAYBOOK_DRIVERS,
  COPSOQ_DRIVER_NR1_MATRIX,
  getDriverById,
  getMatrixNode,
  subscalesForDriver,
} from '@/lib/driver-copsoq-nr1-map';
import { COPSOQ_II_SUBSCALES } from '@/lib/copsoq2-data';

describe('catálogo dos 12 drivers [WWP 2.0]', () => {
  it('exatamente 12 drivers, ids 1..12 únicos', () => {
    expect(PLAYBOOK_DRIVERS).toHaveLength(12);
    expect(new Set(PLAYBOOK_DRIVERS.map((d) => d.id))).toEqual(new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]));
  });

  it('slugs únicos e não-vazios', () => {
    const slugs = PLAYBOOK_DRIVERS.map((d) => d.slug);
    expect(new Set(slugs).size).toBe(12);
    for (const s of slugs) expect(s).toMatch(/^[a-z-]+$/);
  });

  it('getDriverById resolve existentes e retorna undefined para inexistentes', () => {
    expect(getDriverById(8)?.slug).toBe('energy');
    expect(getDriverById(99)).toBeUndefined();
  });
});

describe('INTEGRIDADE: matriz COPSOQ ↔ Driver ↔ FRPRT', () => {
  it('toda subescala referenciada na matriz existe em copsoq2-data', () => {
    for (const node of COPSOQ_DRIVER_NR1_MATRIX) {
      expect(
        COPSOQ_II_SUBSCALES[node.copsoqSubscale],
        `Subescala "${node.copsoqSubscale}" referenciada na matriz não existe em COPSOQ_II_SUBSCALES`,
      ).toBeDefined();
    }
  });

  it('todo driverId referenciado existe no catálogo dos 12', () => {
    for (const node of COPSOQ_DRIVER_NR1_MATRIX) {
      for (const { driverId } of node.drivers) {
        expect(
          getDriverById(driverId),
          `Driver ${driverId} (em ${node.copsoqSubscale}) não existe`,
        ).toBeDefined();
      }
    }
  });

  it('pesos de cada nó somam 1.0 (média ponderada válida para driver scores)', () => {
    for (const node of COPSOQ_DRIVER_NR1_MATRIX) {
      const sum = node.drivers.reduce((s, d) => s + d.weight, 0);
      expect(sum, `Pesos de "${node.copsoqSubscale}" somam ${sum}, não 1.0`).toBeCloseTo(1.0, 6);
    }
  });

  it('subescalas únicas na matriz (sem nó duplicado)', () => {
    const subs = COPSOQ_DRIVER_NR1_MATRIX.map((n) => n.copsoqSubscale);
    expect(new Set(subs).size).toBe(subs.length);
  });

  it('todo nó tem quest e intervenção sugeridas (diagnóstico nunca termina sem ação)', () => {
    for (const node of COPSOQ_DRIVER_NR1_MATRIX) {
      expect(node.questSuggestion.length, `${node.copsoqSubscale} sem quest`).toBeGreaterThan(5);
      expect(node.interventionSuggestion.length, `${node.copsoqSubscale} sem intervenção`).toBeGreaterThan(5);
      expect(node.frprtNR1.length, `${node.copsoqSubscale} sem FRPRT`).toBeGreaterThan(3);
    }
  });

  it('getMatrixNode resolve subescala existente e retorna undefined para inexistente', () => {
    expect(getMatrixNode('burnout')?.frprtNR1).toBe('Burnout');
    expect(getMatrixNode('subescala-fantasma')).toBeUndefined();
  });

  it('subscalesForDriver é o inverso consistente da matriz', () => {
    // driver 8 (energy) é o mais conectado: burnout, stress, general_health…
    const nodes = subscalesForDriver(8);
    expect(nodes.length).toBeGreaterThanOrEqual(3);
    for (const node of nodes) {
      expect(node.drivers.some((d) => d.driverId === 8)).toBe(true);
    }
    expect(subscalesForDriver(999)).toEqual([]);
  });

  it('sinais clínicos (burnout/depressive) têm intervenção imediata, não 90d', () => {
    // Risco à saúde não espera ciclo trimestral [Guia MTE 2026 · NR-1 §1.5]
    expect(getMatrixNode('burnout')?.interventionSuggestion).toContain('imediato');
    expect(getMatrixNode('depressive')?.interventionSuggestion).toContain('imediato');
  });

  it('todo driver é alcançável por ao menos uma subescala (nenhum driver órfão)', () => {
    const referenced = new Set(
      COPSOQ_DRIVER_NR1_MATRIX.flatMap((n) => n.drivers.map((d) => d.driverId)),
    );
    for (const driver of PLAYBOOK_DRIVERS) {
      expect(
        referenced.has(driver.id),
        `Driver ${driver.id} (${driver.slug}) não é alcançável por nenhuma subescala COPSOQ — score dele nunca será calculável a partir de campanhas`,
      ).toBe(true);
    }
  });
});
