import { describe, it, expect, afterEach, vi } from 'vitest';
import { checkNonProductionEnvironment, assertNonProductionEnvironment } from './assert-non-production';

const STAGING_URL = 'https://abcdefghijklmnop.supabase.co';
const PRODUCTION_URL = 'https://kyiovirzsjhltxyhwakf.supabase.co';

function setEnv(vars: Record<string, string | undefined>) {
  for (const [k, v] of Object.entries(vars)) {
    if (v === undefined) vi.stubEnv(k, '');
    else vi.stubEnv(k, v);
  }
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('checkNonProductionEnvironment — fail-closed multi-sinal', () => {
  it('bloqueia quando nada está configurado (estado atual real: sem staging ainda)', () => {
    setEnv({ VITE_SUPABASE_URL: undefined, NON_PRODUCTION_PROJECT_REFS: undefined, VITE_PRODUCT_MODE: undefined });
    const result = checkNonProductionEnvironment();
    expect(result.ok).toBe(false);
    expect(result.reasons.length).toBeGreaterThan(0);
  });

  it('bloqueia mesmo com allowlist e modo certos, se a URL for a de produção conhecida', () => {
    setEnv({
      VITE_SUPABASE_URL: PRODUCTION_URL,
      NON_PRODUCTION_PROJECT_REFS: 'kyiovirzsjhltxyhwakf',
      VITE_PRODUCT_MODE: 'demo',
    });
    const result = checkNonProductionEnvironment();
    expect(result.ok).toBe(false);
    expect(result.reasons.some((r) => r.includes('PRODUÇÃO'))).toBe(true);
  });

  it('bloqueia se o ref não estiver na allowlist mesmo não sendo o de produção', () => {
    setEnv({
      VITE_SUPABASE_URL: STAGING_URL,
      NON_PRODUCTION_PROJECT_REFS: 'algumoutroref',
      VITE_PRODUCT_MODE: 'demo',
    });
    const result = checkNonProductionEnvironment();
    expect(result.ok).toBe(false);
    expect(result.reasons.some((r) => r.includes('allowlist'))).toBe(true);
  });

  it('bloqueia se VITE_PRODUCT_MODE não for o exigido, mesmo com URL/allowlist corretos', () => {
    setEnv({
      VITE_SUPABASE_URL: STAGING_URL,
      NON_PRODUCTION_PROJECT_REFS: 'abcdefghijklmnop',
      VITE_PRODUCT_MODE: 'production',
    });
    const result = checkNonProductionEnvironment();
    expect(result.ok).toBe(false);
    expect(result.reasons.some((r) => r.includes('VITE_PRODUCT_MODE'))).toBe(true);
  });

  it('bloqueia se VITE_PRODUCT_MODE estiver ausente', () => {
    setEnv({
      VITE_SUPABASE_URL: STAGING_URL,
      NON_PRODUCTION_PROJECT_REFS: 'abcdefghijklmnop',
      VITE_PRODUCT_MODE: undefined,
    });
    expect(checkNonProductionEnvironment().ok).toBe(false);
  });

  it('passa quando os 3 sinais concordam: ref não-produção, na allowlist, modo demo', () => {
    setEnv({
      VITE_SUPABASE_URL: STAGING_URL,
      NON_PRODUCTION_PROJECT_REFS: 'abcdefghijklmnop',
      VITE_PRODUCT_MODE: 'demo',
    });
    const result = checkNonProductionEnvironment();
    expect(result.ok).toBe(true);
    expect(result.projectRef).toBe('abcdefghijklmnop');
    expect(result.reasons).toEqual([]);
  });

  it('respeita requireProductMode customizado (ex.: "pilot")', () => {
    setEnv({
      VITE_SUPABASE_URL: STAGING_URL,
      NON_PRODUCTION_PROJECT_REFS: 'abcdefghijklmnop',
      VITE_PRODUCT_MODE: 'pilot',
    });
    expect(checkNonProductionEnvironment({ requireProductMode: 'pilot' }).ok).toBe(true);
    expect(checkNonProductionEnvironment({ requireProductMode: 'demo' }).ok).toBe(false);
  });

  it('URL em formato inesperado é tratada como ausência de ref (bloqueia)', () => {
    setEnv({
      VITE_SUPABASE_URL: 'https://not-a-supabase-url.example.com',
      NON_PRODUCTION_PROJECT_REFS: 'abcdefghijklmnop',
      VITE_PRODUCT_MODE: 'demo',
    });
    const result = checkNonProductionEnvironment();
    expect(result.ok).toBe(false);
    expect(result.projectRef).toBeNull();
  });
});

describe('assertNonProductionEnvironment', () => {
  it('lança com todas as razões listadas quando bloqueado', () => {
    setEnv({ VITE_SUPABASE_URL: undefined, NON_PRODUCTION_PROJECT_REFS: undefined, VITE_PRODUCT_MODE: undefined });
    expect(() => assertNonProductionEnvironment('teste')).toThrow(/ABORTADO \(teste\)/);
  });

  it('não lança quando os sinais concordam', () => {
    setEnv({
      VITE_SUPABASE_URL: STAGING_URL,
      NON_PRODUCTION_PROJECT_REFS: 'abcdefghijklmnop',
      VITE_PRODUCT_MODE: 'demo',
    });
    expect(() => assertNonProductionEnvironment('teste')).not.toThrow();
  });
});
