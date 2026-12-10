/**
 * Mantém o roteiro de homologação da temporada fiel ao documento de casos.
 * Vive em scripts/ porque usa node:fs.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildRoteiro, parseGateCases } from './lib/season-gate-cases';

const doc = readFileSync(resolve(process.cwd(), 'docs/security/season-delivery-gate-cases.md'), 'utf8');
const parsed = parseGateCases(doc);

describe('casos allow/deny da temporada', () => {
  it('lê todas as seções do documento, sem ID repetido', () => {
    const ids = parsed.cases.map(c => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    const prefixes = new Set(ids.map(id => id[0]));
    expect([...prefixes].sort()).toEqual(['E', 'G', 'H', 'L', 'R', 'V']);
    expect(parsed.cases.length).toBeGreaterThanOrEqual(60);
  });

  it('cada prefixo é contínuo (nenhum caso perdido no parse)', () => {
    const byPrefix = new Map<string, number[]>();
    for (const c of parsed.cases) byPrefix.set(c.id[0], [...(byPrefix.get(c.id[0]) ?? []), Number(c.id.slice(1))]);
    for (const [prefix, nums] of byPrefix) {
      expect(nums, `prefixo ${prefix}`).toEqual(nums.map((_, i) => i + 1));
    }
  });

  it('pré-condições P1–P4 presentes e todo caso tem mecanismo', () => {
    expect(parsed.preconditions.map(p => p.id)).toEqual(['P1', 'P2', 'P3', 'P4']);
    for (const c of parsed.cases) expect(c.mechanism.length, c.id).toBeGreaterThan(0);
  });

  it('casos de professor dependentes de C3 ficam marcados', () => {
    const c3 = parsed.cases.filter(c => c.dependsOnC3).map(c => c.id);
    expect(c3).toEqual(expect.arrayContaining(['L3', 'R1', 'R5', 'R9', 'H1', 'H2']));
  });

  it('o roteiro tem uma linha por caso e avisa que é só para banco isolado', () => {
    const md = buildRoteiro(parsed, '2026-12-10');
    expect(md).toContain('Só em banco isolado');
    for (const c of parsed.cases) expect(md).toMatch(new RegExp(`^\\| ${c.id}( \\(C3\\))? \\|`, 'm'));
  });

  it('só casos de concorrência/estado final ficam sem ALLOW/DENY explícito', () => {
    // Novo caso ambíguo no documento deve ser classificado de propósito, não por acaso.
    expect(parsed.cases.filter(c => c.verdict === 'VERIFICAR').map(c => c.id)).toEqual(['E6', 'R11', 'H1']);
  });
});
