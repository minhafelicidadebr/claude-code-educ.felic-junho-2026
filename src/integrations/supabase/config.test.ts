import { describe, expect, it } from 'vitest';
import { assertBuildTarget, resolveSupabaseConfig } from './config';

const local = { VITE_SUPABASE_TARGET: 'local', VITE_SUPABASE_URL: 'http://127.0.0.1:54321', VITE_SUPABASE_PUBLISHABLE_KEY: 'synthetic-public-key' };
const hosted = { ...local, VITE_SUPABASE_TARGET: 'staging', VITE_SUPABASE_URL: 'https://abcdefghijklmnopqrst.supabase.co', VITE_SUPABASE_PROJECT_ID: 'abcdefghijklmnopqrst' };

describe('shared Supabase configuration', () => {
  it.each(['127.0.0.1', 'localhost', '[::1]'])('accepts Game loopback %s', host => {
    expect(resolveSupabaseConfig({ ...local, VITE_SUPABASE_URL: `http://${host}:54321/` }).url).toBe(`http://${host}:54321`);
  });
  it.each([
    {}, { ...local, VITE_SUPABASE_TARGET: '' }, { ...local, VITE_SUPABASE_URL: '' }, { ...local, VITE_SUPABASE_PUBLISHABLE_KEY: '' },
    ...['https://abcdefghijklmnopqrst.supabase.co', 'http://localhost.evil.test:54321', 'http://127.0.0.1:55321', 'http://127.0.0.2:54321', 'http://localhost:54321/path', 'http://user:pass@localhost:54321', 'http://localhost:54321?x=1', 'http://localhost:54321#x', 'invalid'].map(url => ({ ...local, VITE_SUPABASE_URL: url })),
  ])('rejects missing or incompatible local settings %#', env => {
    expect(() => resolveSupabaseConfig(env)).toThrow();
  });
  it('requires matching project identity for hosted configurations', () => {
    expect(resolveSupabaseConfig(hosted).target).toBe('staging');
    expect(() => resolveSupabaseConfig({ ...hosted, VITE_SUPABASE_PROJECT_ID: 'zzzzzzzzzzzzzzzzzzzz' })).toThrow();
  });
  it('permits local release builds and rejects hosted dev/preview/default builds', () => {
    expect(() => assertBuildTarget(local, 'build', 'production')).not.toThrow();
    expect(() => assertBuildTarget(hosted, 'serve', 'staging')).toThrow();
    expect(() => assertBuildTarget(hosted, 'build', 'production')).toThrow();
    expect(() => assertBuildTarget(hosted, 'build', 'staging')).toThrow();
    expect(() => assertBuildTarget({ ...hosted, GAME_BUILD_TARGET: 'staging' }, 'build', 'staging')).not.toThrow();
  });
  it.each([
    { VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_synthetic' },
    { VITE_OPENAI_API_KEY: 'synthetic' },
    { VITE_SUPABASE_PUBLISHABLE_KEY: `header.${btoa(JSON.stringify({ role: 'service_role' }))}.signature` },
  ])('rejects private credentials without disclosing values %#', privateEnv => {
    expect(() => resolveSupabaseConfig({ ...local, ...privateEnv })).toThrow(/credencial privada/);
  });
});
