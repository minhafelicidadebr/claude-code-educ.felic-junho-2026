import { describe, it, expect } from 'vitest';
import { CLAIM_REGISTRY, getForbiddenPatterns, getClaim } from './claimRegistry';

describe('claimRegistry — integridade do registro', () => {
  it('não tem id duplicado', () => {
    const ids = CLAIM_REGISTRY.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('todo id é kebab-case não vazio', () => {
    for (const c of CLAIM_REGISTRY) {
      expect(c.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
  });

  it('todo claim forbidden tem pelo menos 1 forbidden_variant e approved_copy preenchido', () => {
    for (const c of CLAIM_REGISTRY.filter((x) => x.status === 'forbidden')) {
      expect(c.forbidden_variants.length).toBeGreaterThan(0);
      expect(c.approved_copy.trim().length).toBeGreaterThan(0);
    }
  });

  it('claims não-forbidden não populam forbidden_variants (só forbidden vira gate)', () => {
    for (const c of CLAIM_REGISTRY.filter((x) => x.status !== 'forbidden')) {
      expect(c.forbidden_variants).toEqual([]);
    }
  });

  it('forbidden_variants estão em minúsculas (scanner é case-insensitive por normalização)', () => {
    for (const c of CLAIM_REGISTRY) {
      for (const v of c.forbidden_variants) {
        expect(v).toBe(v.toLowerCase());
      }
    }
  });

  it('todo claim tem scope e last_reviewed_at preenchidos', () => {
    for (const c of CLAIM_REGISTRY) {
      expect(c.scope.trim().length).toBeGreaterThan(0);
      expect(c.last_reviewed_at).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('getForbiddenPatterns retorna só padrões de claims forbidden', () => {
    const patterns = getForbiddenPatterns();
    expect(patterns.length).toBeGreaterThan(0);
    const forbiddenIds = new Set(CLAIM_REGISTRY.filter((c) => c.status === 'forbidden').map((c) => c.id));
    for (const p of patterns) {
      expect(forbiddenIds.has(p.id)).toBe(true);
    }
  });

  it('getClaim resolve por id e retorna undefined para id desconhecido', () => {
    const known = CLAIM_REGISTRY[0]!.id;
    expect(getClaim(known)?.id).toBe(known);
    expect(getClaim('id-que-nao-existe')).toBeUndefined();
  });
});
