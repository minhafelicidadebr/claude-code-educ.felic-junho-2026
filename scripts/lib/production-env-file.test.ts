// @vitest-environment node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadEnv } from 'vite';
import { describe, expect, it } from 'vitest';
import { assertBuildTarget, resolveSupabaseConfig } from '../../src/integrations/supabase/config';
import { PRODUCTION_ENV_FILE, productionEnvFileViolations } from './production-env-file';

const ROOT = resolve(__dirname, '../..');
const ref = 'abcdefghijklmnopqrst';
const jwt = (claims: object) => `h.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.s`;
const file = (overrides: Record<string, string> = {}, extra = '') => Object.entries({
  VITE_SUPABASE_TARGET: 'production', GAME_BUILD_TARGET: 'production', VITE_SUPABASE_PROJECT_ID: ref,
  VITE_SUPABASE_URL: `https://${ref}.supabase.co`, VITE_SUPABASE_PUBLISHABLE_KEY: jwt({ role: 'anon', ref }), ...overrides,
}).map(([k, v]) => `${k}=${v}`).join('\n') + extra;

const committed = () => Object.fromEntries(readFileSync(resolve(ROOT, PRODUCTION_ENV_FILE), 'utf8').split(/\r?\n/)
  .filter(l => /^[A-Z]/.test(l)).map(l => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));

describe('versioned production build env', () => {
  it('the committed file passes the public-only allowlist', () => {
    expect(productionEnvFileViolations(readFileSync(resolve(ROOT, PRODUCTION_ENV_FILE), 'utf8'))).toEqual([]);
  });
  it('lets the default `vite build` (production mode) resolve the release target with no process env', () => {
    const fromFiles = loadEnv('production', ROOT, '');
    const fileOnly = Object.fromEntries(Object.entries(fromFiles).filter(([k]) => !(k in process.env)));
    expect(() => assertBuildTarget(fileOnly, 'build', 'production')).not.toThrow();
    expect(resolveSupabaseConfig(fileOnly).target).toBe('production');
  });
  it('refuses to serve the release config (vite preview / dev server)', () => {
    expect(() => assertBuildTarget(committed(), 'serve', 'production')).toThrow(/alvo local/);
    expect(() => assertBuildTarget(committed(), 'build', 'development')).toThrow(/alvo local/);
  });
  it('accepts a synthetic public file', () => {
    expect(productionEnvFileViolations(file())).toEqual([]);
  });
  it.each([
    ['service_role key', file({ VITE_SUPABASE_PUBLISHABLE_KEY: jwt({ role: 'service_role', ref }) })],
    ['secret prefix', file({ VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_abc' })],
    ['key from another project', file({ VITE_SUPABASE_PUBLISHABLE_KEY: jwt({ role: 'anon', ref: 'zzzzzzzzzzzzzzzzzzzz' }) })],
    ['url not matching ref', file({ VITE_SUPABASE_URL: 'https://zzzzzzzzzzzzzzzzzzzz.supabase.co' })],
    ['staging target', file({ VITE_SUPABASE_TARGET: 'staging' })],
    ['build target mismatch', file({ GAME_BUILD_TARGET: 'local' })],
    ['extra private name', file({}, '\nSUPABASE_SERVICE_ROLE_KEY=x')],
    ['extra public flag', file({}, '\nVITE_ENABLE_ANALYTICS=true')],
    ['variable expansion', file({ VITE_SUPABASE_URL: '$OTHER' })],
  ])('rejects %s', (_label, source) => {
    expect(productionEnvFileViolations(source).length).toBeGreaterThan(0);
  });
});
