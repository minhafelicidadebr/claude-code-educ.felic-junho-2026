import { describe, expect, it } from 'vitest';
import { productionRefViolations, PRODUCTION_REF } from './production-ref-policy';

describe('production reference policy', () => {
  const path = 'scripts/lib/assert-non-production.ts';
  const declaration = `const PRODUCTION_PROJECT_REF = '${PRODUCTION_REF}';`;
  it('permits a blocklist declaration and comparison', () => {
    expect(productionRefViolations(path, `${declaration}\nif (ref === PRODUCTION_PROJECT_REF) throw new Error('blocked');`)).toEqual([]);
  });
  it('rejects an operational URL in the same permitted guard file', () => {
    expect(productionRefViolations(path, `${declaration}\nconst PRODUCTION_URL = 'https://${PRODUCTION_REF}.supabase.co';\nfetch(PRODUCTION_URL);`)).toEqual([2]);
  });
  it('rejects constructing a destination from a blocklist variable', () => {
    expect(productionRefViolations(path, `${declaration}\nfetch('https://' + PRODUCTION_PROJECT_REF + '.supabase.co');`)).toEqual([2]);
  });
  it('rejects production literals in untracked components too', () => {
    expect(productionRefViolations('src/NewClient.ts', `fetch('https://${PRODUCTION_REF}.supabase.co')`)).toEqual([1]);
  });
});
