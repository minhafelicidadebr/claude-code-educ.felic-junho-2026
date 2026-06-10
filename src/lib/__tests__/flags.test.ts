/**
 * Testes das feature flags — o mecanismo de rollback sem deploy (regra C7).
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { isFlagEnabled, listFlags } from '@/lib/flags';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('defaults do registro', () => {
  it('foundation-mode e service-contracts-enforce nascem desligadas', () => {
    expect(isFlagEnabled('foundation-mode')).toBe(false);
    expect(isFlagEnabled('service-contracts-enforce')).toBe(false);
  });
});

describe('override por variável de ambiente', () => {
  it('VITE_FLAG_FOUNDATION_MODE=true liga a flag', () => {
    vi.stubEnv('VITE_FLAG_FOUNDATION_MODE', 'true');
    expect(isFlagEnabled('foundation-mode')).toBe(true);
  });

  it('valor inválido cai no default', () => {
    vi.stubEnv('VITE_FLAG_FOUNDATION_MODE', 'banana');
    expect(isFlagEnabled('foundation-mode')).toBe(false);
  });
});

describe('override por localStorage (dev/QA)', () => {
  const stubLocalStorage = (store: Record<string, string>) => {
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (k: string) => store[k] ?? null,
      },
    });
  };

  it('flag:<nome>=on vence o default e o env', () => {
    vi.stubEnv('VITE_FLAG_FOUNDATION_MODE', 'false');
    stubLocalStorage({ 'flag:foundation-mode': 'on' });
    expect(isFlagEnabled('foundation-mode')).toBe(true);
  });

  it('flag:<nome>=off desliga mesmo com env true', () => {
    vi.stubEnv('VITE_FLAG_FOUNDATION_MODE', 'true');
    stubLocalStorage({ 'flag:foundation-mode': 'off' });
    expect(isFlagEnabled('foundation-mode')).toBe(false);
  });
});

describe('listFlags', () => {
  it('expõe todas as flags registradas com valor resolvido', () => {
    const flags = listFlags();
    expect(flags.map((f) => f.name)).toContain('foundation-mode');
    expect(flags.every((f) => typeof f.enabled === 'boolean')).toBe(true);
  });
});
