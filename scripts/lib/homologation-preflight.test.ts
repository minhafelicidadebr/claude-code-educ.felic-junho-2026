import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { homologationProblems, projectRefFromDbUrl } from './homologation-preflight';

const REF = 'abcdefghijklmnopqrst';
const OTHER = 'zzzzzzzzzzzzzzzzzzzz';
const pooler = (ref: string) => `postgresql://postgres.${ref}:segredo@aws-0-sa-east-1.pooler.supabase.com:5432/postgres`;

beforeEach(() => {
  vi.stubEnv('VITE_SUPABASE_TARGET', 'staging');
  vi.stubEnv('VITE_SUPABASE_URL', `https://${REF}.supabase.co`);
  vi.stubEnv('VITE_SUPABASE_PROJECT_ID', REF);
  vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_sintetica');
  vi.stubEnv('VITE_PRODUCT_MODE', 'demo');
  vi.stubEnv('NON_PRODUCTION_PROJECT_REFS', REF);
  vi.stubEnv('SUPABASE_DB_URL', pooler(REF));
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'sintetica');
});
afterEach(() => vi.unstubAllEnvs());

describe('verificação prévia da homologação', () => {
  it('aprova uma configuração completa e coerente', () => {
    expect(homologationProblems('banco')).toEqual([]);
    expect(homologationProblems('testes')).toEqual([]);
  });

  it('recusa conexão de outro projeto sem revelar a senha', () => {
    vi.stubEnv('SUPABASE_DB_URL', pooler(OTHER));
    const problems = homologationProblems('banco').join(' ');
    expect(problems).toMatch(/outro projeto/);
    expect(problems).not.toContain('segredo');
  });

  it('recusa alvo fora da allowlist e segredo ausente', () => {
    vi.stubEnv('NON_PRODUCTION_PROJECT_REFS', OTHER);
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '');
    const problems = homologationProblems('testes').join(' ');
    expect(problems).toMatch(/allowlist/);
    expect(problems).toMatch(/SUPABASE_SERVICE_ROLE_KEY ausente/);
  });

  it('só reconhece conexões do Supabase, sem parâmetros que troquem o destino', () => {
    expect(projectRefFromDbUrl(pooler(REF))).toBe(REF);
    expect(projectRefFromDbUrl(`postgresql://postgres:x@db.${REF}.supabase.co:5432/postgres`)).toBe(REF);
    expect(projectRefFromDbUrl(`${pooler(REF)}?host=db.${OTHER}.supabase.co`)).toBeNull();
    expect(projectRefFromDbUrl(`postgresql://postgres.${REF}:x@example.com/postgres`)).toBeNull();
    expect(projectRefFromDbUrl('nao-e-url')).toBeNull();
  });
});
