import { describe, expect, it } from 'vitest';
import { featureLimit, isFeatureEnabled } from './features';

// Paridade com as migrations: scripts/plan-features-catalog.test.ts (precisa de node:fs).
describe('catálogo de entitlements', () => {
  it('é fail-closed: chave ausente ou desligada não libera', () => {
    expect(isFeatureEnabled(undefined, 'white_label')).toBe(false);
    expect(isFeatureEnabled({}, 'white_label')).toBe(false);
    expect(isFeatureEnabled({ white_label: { enabled: false, limit_value: null } }, 'white_label')).toBe(false);
    expect(isFeatureEnabled({ white_label: { enabled: true, limit_value: null } }, 'white_label')).toBe(true);
  });

  it('limite só vale com a chave ligada', () => {
    expect(featureLimit({ max_users: { enabled: true, limit_value: 50 } }, 'max_users')).toBe(50);
    expect(featureLimit({ max_users: { enabled: false, limit_value: 50 } }, 'max_users')).toBeNull();
    expect(featureLimit(null, 'max_users')).toBeNull();
  });
});
