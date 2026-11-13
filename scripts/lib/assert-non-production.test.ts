import { describe, it, expect, afterEach, vi } from 'vitest';
import {
  checkNonProductionEnvironment,
  assertNonProductionEnvironment,
  classifyEnvironment,
  classifyCredentials,
  assertDestructiveOperationAllowed,
} from './assert-non-production';

const STAGING_URL = 'https://abcdefghijklmnopqrst.supabase.co';
const PRODUCTION_URL = 'https://kyiovirzsjhltxyhwakf.supabase.co';

function setEnv(vars: Record<string, string | undefined>) {
  vi.stubEnv('VITE_SUPABASE_TARGET', 'staging');
  vi.stubEnv('VITE_SUPABASE_PROJECT_ID', 'abcdefghijklmnopqrst');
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
      NON_PRODUCTION_PROJECT_REFS: 'abcdefghijklmnopqrst',
      VITE_PRODUCT_MODE: 'production',
    });
    const result = checkNonProductionEnvironment();
    expect(result.ok).toBe(false);
    expect(result.reasons.some((r) => r.includes('VITE_PRODUCT_MODE'))).toBe(true);
  });

  it('bloqueia se VITE_PRODUCT_MODE estiver ausente', () => {
    setEnv({
      VITE_SUPABASE_URL: STAGING_URL,
      NON_PRODUCTION_PROJECT_REFS: 'abcdefghijklmnopqrst',
      VITE_PRODUCT_MODE: undefined,
    });
    expect(checkNonProductionEnvironment().ok).toBe(false);
  });

  it('passa quando os 3 sinais concordam: ref não-produção, na allowlist, modo demo', () => {
    setEnv({
      VITE_SUPABASE_URL: STAGING_URL,
      NON_PRODUCTION_PROJECT_REFS: 'abcdefghijklmnopqrst',
      VITE_PRODUCT_MODE: 'demo',
    });
    const result = checkNonProductionEnvironment();
    expect(result.ok).toBe(true);
    expect(result.projectRef).toBe('abcdefghijklmnopqrst');
    expect(result.reasons).toEqual([]);
  });

  it('respeita requireProductMode customizado (ex.: "pilot")', () => {
    setEnv({
      VITE_SUPABASE_URL: STAGING_URL,
      NON_PRODUCTION_PROJECT_REFS: 'abcdefghijklmnopqrst',
      VITE_PRODUCT_MODE: 'pilot',
    });
    expect(checkNonProductionEnvironment({ requireProductMode: 'pilot' }).ok).toBe(true);
    expect(checkNonProductionEnvironment({ requireProductMode: 'demo' }).ok).toBe(false);
  });

  it('URL em formato inesperado é tratada como ausência de ref (bloqueia)', () => {
    setEnv({
      VITE_SUPABASE_URL: 'https://not-a-supabase-url.example.com',
      NON_PRODUCTION_PROJECT_REFS: 'abcdefghijklmnopqrst',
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
      NON_PRODUCTION_PROJECT_REFS: 'abcdefghijklmnopqrst',
      VITE_PRODUCT_MODE: 'demo',
    });
    expect(() => assertNonProductionEnvironment('teste')).not.toThrow();
  });
});

// ══════════════════════════════════════════════════════════════════════
// Onda 8A — classificação de ambiente, credenciais e guard destrutivo
// ══════════════════════════════════════════════════════════════════════

describe('classifyEnvironment — unknown nunca é tratado como seguro', () => {
  it('classifica produção como "production" mesmo se allowlistada por engano', () => {
    setEnv({ VITE_SUPABASE_URL: PRODUCTION_URL, NON_PRODUCTION_PROJECT_REFS: 'kyiovirzsjhltxyhwakf' });
    expect(classifyEnvironment().klass).toBe('production');
  });

  it('classifica staging allowlistado corretamente', () => {
    setEnv({ VITE_SUPABASE_URL: STAGING_URL, NON_PRODUCTION_PROJECT_REFS: 'abcdefghijklmnopqrst' });
    expect(classifyEnvironment().klass).toBe('staging-allowlisted');
  });

  it('ref válido porém FORA da allowlist é unknown, não staging', () => {
    setEnv({ VITE_SUPABASE_URL: STAGING_URL, NON_PRODUCTION_PROJECT_REFS: 'outroprojetoqualquer' });
    expect(classifyEnvironment().klass).toBe('unknown');
  });

  it('allowlist vazia é unknown (fail-closed por omissão)', () => {
    setEnv({ VITE_SUPABASE_URL: STAGING_URL, NON_PRODUCTION_PROJECT_REFS: undefined });
    expect(classifyEnvironment().klass).toBe('unknown');
  });

  it('URL ausente é unknown', () => {
    setEnv({ VITE_SUPABASE_URL: undefined, NON_PRODUCTION_PROJECT_REFS: 'abcdefghijklmnopqrst' });
    expect(classifyEnvironment().klass).toBe('unknown');
  });
});

describe('classifyCredentials — por NOME, nunca lê valor', () => {
  it('sem credencial privilegiada e com URL pública = PUBLIC_ONLY', () => {
    const r = classifyCredentials({ VITE_SUPABASE_URL: STAGING_URL } as NodeJS.ProcessEnv);
    expect(r.klass).toBe('PUBLIC_ONLY');
    expect(r.privilegedNames).toEqual([]);
  });

  it('service_role presente = PRIVILEGED_PRESENT', () => {
    const r = classifyCredentials({
      VITE_SUPABASE_URL: STAGING_URL,
      SUPABASE_SERVICE_ROLE_KEY: 'qualquer-coisa',
    } as NodeJS.ProcessEnv);
    expect(r.klass).toBe('PRIVILEGED_PRESENT');
    expect(r.privilegedNames).toContain('SUPABASE_SERVICE_ROLE_KEY');
  });

  it('token de pagamento também conta como privilegiado', () => {
    const r = classifyCredentials({
      VITE_SUPABASE_URL: STAGING_URL,
      MERCADO_PAGO_ACCESS_TOKEN: 'x',
    } as NodeJS.ProcessEnv);
    expect(r.klass).toBe('PRIVILEGED_PRESENT');
  });

  it('variável privilegiada vazia não conta como presente', () => {
    const r = classifyCredentials({
      VITE_SUPABASE_URL: STAGING_URL,
      SUPABASE_SERVICE_ROLE_KEY: '   ',
    } as NodeJS.ProcessEnv);
    expect(r.klass).toBe('PUBLIC_ONLY');
  });

  it('ambiente sem nada é UNKNOWN, não PUBLIC_ONLY', () => {
    expect(classifyCredentials({} as NodeJS.ProcessEnv).klass).toBe('UNKNOWN');
  });
});

describe('assertDestructiveOperationAllowed — 4 barreiras simultâneas', () => {
  const stagingEnv = {
    VITE_SUPABASE_URL: STAGING_URL,
    NON_PRODUCTION_PROJECT_REFS: 'abcdefghijklmnopqrst',
    VITE_PRODUCT_MODE: 'demo',
  };

  it('PRODUÇÃO é recusada por código — nenhuma flag libera', () => {
    setEnv({
      VITE_SUPABASE_URL: PRODUCTION_URL,
      NON_PRODUCTION_PROJECT_REFS: 'kyiovirzsjhltxyhwakf',
      VITE_PRODUCT_MODE: 'demo',
      CONFIRM_PROJECT_REF: 'kyiovirzsjhltxyhwakf',
    });
    expect(() => assertDestructiveOperationAllowed('t', { commit: true, requireRefConfirmation: true }))
      .toThrow(/DENY — PRODUCTION/);
  });

  it('ambiente desconhecido é recusado com DENY — UNKNOWN ENVIRONMENT', () => {
    setEnv({ VITE_SUPABASE_URL: STAGING_URL, NON_PRODUCTION_PROJECT_REFS: undefined, VITE_PRODUCT_MODE: 'demo' });
    expect(() => assertDestructiveOperationAllowed('t', { commit: true }))
      .toThrow(/DENY — UNKNOWN ENVIRONMENT/);
  });

  it('staging válido mas SEM --commit é recusado', () => {
    setEnv(stagingEnv);
    expect(() => assertDestructiveOperationAllowed('t', { commit: false })).toThrow(/--commit/);
  });

  it('staging + commit, mas CONFIRM_PROJECT_REF ausente, é recusado', () => {
    setEnv({ ...stagingEnv, CONFIRM_PROJECT_REF: undefined });
    expect(() => assertDestructiveOperationAllowed('t', { commit: true, requireRefConfirmation: true }))
      .toThrow(/CONFIRM_PROJECT_REF/);
  });

  it('CONFIRM_PROJECT_REF apontando pro projeto ERRADO é recusado', () => {
    setEnv({ ...stagingEnv, CONFIRM_PROJECT_REF: 'projetoerrado' });
    expect(() => assertDestructiveOperationAllowed('t', { commit: true, requireRefConfirmation: true }))
      .toThrow(/não bate/);
  });

  it('NODE_ENV=test não abre exceção nenhuma quando a URL é produção', () => {
    setEnv({
      NODE_ENV: 'test',
      VITE_SUPABASE_URL: PRODUCTION_URL,
      NON_PRODUCTION_PROJECT_REFS: 'kyiovirzsjhltxyhwakf',
      VITE_PRODUCT_MODE: 'demo',
    });
    expect(() => assertDestructiveOperationAllowed('t', { commit: true })).toThrow(/DENY — PRODUCTION/);
  });

  it('todas as 4 barreiras satisfeitas em staging = permitido', () => {
    setEnv({ ...stagingEnv, CONFIRM_PROJECT_REF: 'abcdefghijklmnopqrst' });
    expect(() => assertDestructiveOperationAllowed('t', { commit: true, requireRefConfirmation: true }))
      .not.toThrow();
  });
});
