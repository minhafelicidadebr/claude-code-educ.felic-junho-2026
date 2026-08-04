import { describe, it, expect, afterEach, vi } from 'vitest';
import { isSelfServiceCheckoutEnabled } from './feature-flags';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('isSelfServiceCheckoutEnabled', () => {
  it('default (ausente) é false — fail-safe, venda consultiva por padrão', () => {
    vi.stubEnv('VITE_PUBLIC_SELF_SERVICE_CHECKOUT', '');
    expect(isSelfServiceCheckoutEnabled()).toBe(false);
  });

  it('"true" habilita', () => {
    vi.stubEnv('VITE_PUBLIC_SELF_SERVICE_CHECKOUT', 'true');
    expect(isSelfServiceCheckoutEnabled()).toBe(true);
  });

  it('"false" explícito desabilita', () => {
    vi.stubEnv('VITE_PUBLIC_SELF_SERVICE_CHECKOUT', 'false');
    expect(isSelfServiceCheckoutEnabled()).toBe(false);
  });

  it('valor inválido cai no fallback (false) — nunca liga cobrança por acidente', () => {
    vi.stubEnv('VITE_PUBLIC_SELF_SERVICE_CHECKOUT', 'yes-please');
    expect(isSelfServiceCheckoutEnabled()).toBe(false);
  });
});
