import { describe, expect, it } from 'vitest';
import { assertBuildTarget, isManagedCloudBuild, resolveSupabaseConfig } from './config';

const local = { VITE_SUPABASE_TARGET: 'local', VITE_SUPABASE_URL: 'http://127.0.0.1:54321', VITE_SUPABASE_PUBLISHABLE_KEY: 'synthetic-public-key' };
const hosted = { ...local, VITE_SUPABASE_TARGET: 'staging', VITE_SUPABASE_URL: 'https://abcdefghijklmnopqrst.supabase.co', VITE_SUPABASE_PROJECT_ID: 'abcdefghijklmnopqrst' };

describe('shared Supabase configuration', () => {
  it.each([
    ['vite', 'build', '--mode', 'development', '--config', '.lovable/preview-supabase.config.ts'],
    ['vite', 'build', '--config=/dev-server/.lovable/preview-supabase.config.ts'],
    ['vite', 'build', '--config', 'C:\\project\\.lovable\\preview-supabase.config.ts'],
  ])('recognizes the managed publish command without sandbox environment variables %#', (...argv) => {
    expect(isManagedCloudBuild(argv)).toBe(true);
    const env = { ...hosted, VITE_SUPABASE_TARGET: undefined, VITE_GAME_HOSTED_BUILD: isManagedCloudBuild(argv) ? 'true' : undefined };
    expect(() => assertBuildTarget(env, 'build', 'development')).not.toThrow();
    expect(resolveSupabaseConfig(env).target).toBe('production');
  });
  it.each([
    ['vite', 'build'],
    ['vite', 'build', '--config', 'vite.config.ts'],
    ['vite', 'build', '--config', 'preview-supabase.config.ts'],
    ['vite', 'build', '--config', '.lovable/preview-supabase.config.ts.evil'],
    ['vite', 'build', '--config'],
  ])('does not classify standalone configuration as a managed publish command %#', (...argv) => {
    expect(isManagedCloudBuild(argv)).toBe(false);
  });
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
  it('accepts the managed Cloud connection without an explicit local target', () => {
    const cloud = { ...hosted, VITE_SUPABASE_TARGET: undefined, LOVABLE_PROJECT_ID: 'managed-project' };
    expect(resolveSupabaseConfig(cloud).target).toBe('production');
    expect(() => assertBuildTarget(cloud, 'serve', 'development')).not.toThrow();
    expect(() => assertBuildTarget(cloud, 'build', 'development')).not.toThrow();
    expect(() => assertBuildTarget(cloud, 'build', 'production')).not.toThrow();
    expect(() => assertBuildTarget(cloud, 'serve', 'test')).toThrow();
  });
  it('shares the validated managed destination with the browser', () => {
    const cloud = { ...hosted, VITE_SUPABASE_TARGET: undefined, VITE_GAME_HOSTED_BUILD: 'true' };
    expect(resolveSupabaseConfig(cloud).target).toBe('production');
    expect(() => resolveSupabaseConfig({ ...cloud, VITE_SUPABASE_PROJECT_ID: 'zzzzzzzzzzzzzzzzzzzz' })).toThrow();
    expect(() => resolveSupabaseConfig({ ...cloud, VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_synthetic' })).toThrow();
  });
  it('does not override explicit targets or enable unconfigured standalone environments', () => {
    expect(() => resolveSupabaseConfig({ ...hosted, VITE_SUPABASE_TARGET: undefined })).toThrow();
    expect(() => resolveSupabaseConfig({ ...hosted, VITE_SUPABASE_TARGET: '', LOVABLE_PROJECT_ID: 'managed-project' })).toThrow();
    expect(() => assertBuildTarget({ ...hosted, LOVABLE_PROJECT_ID: 'managed-project' }, 'serve', 'development')).toThrow();
    expect(() => resolveSupabaseConfig({ ...local, VITE_SUPABASE_TARGET: undefined, LOVABLE_PROJECT_ID: 'managed-project' })).toThrow();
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

  it('uses the managed hosted connection when a managed build has no .env values', () => {
    const bare = { VITE_GAME_HOSTED_BUILD: 'true' };
    const config = resolveSupabaseConfig(bare);
    expect(config.target).toBe('production');
    expect(config.url).toBe('https://kyiovirzsjhltxyhwakf.supabase.co');
    expect(() => assertBuildTarget(bare, 'build', 'development')).not.toThrow();
  });

  it('keeps requiring an explicit connection outside managed builds', () => {
    expect(() => resolveSupabaseConfig({ VITE_SUPABASE_TARGET: 'local' })).toThrow();
  });
});
