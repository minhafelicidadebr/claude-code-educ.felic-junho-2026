import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { createClient, network } = vi.hoisted(() => ({
  createClient: vi.fn(() => ({ auth: {} })),
  network: vi.fn(),
}));
vi.mock('@supabase/supabase-js', () => ({ createClient }));

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  vi.stubEnv('VITE_SUPABASE_TARGET', 'local');
  vi.stubEnv('VITE_SUPABASE_URL', 'http://127.0.0.1:54321');
  vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'synthetic-public-key');
  vi.stubGlobal('fetch', network);
});
afterEach(() => vi.unstubAllGlobals());

describe('client and direct function URLs fail before SDK/network', () => {
  it.each([
    { VITE_SUPABASE_TARGET: '' },
    { VITE_SUPABASE_URL: '' },
    { VITE_SUPABASE_PUBLISHABLE_KEY: '' },
    { VITE_SUPABASE_URL: 'https://abcdefghijklmnopqrst.supabase.co', DEV: true },
    { VITE_SUPABASE_URL: 'https://abcdefghijklmnopqrst.supabase.co', DEV: false, MODE: 'production' },
    { VITE_SUPABASE_URL: 'http://localhost.evil.test:54321', DEV: false },
    { VITE_SUPABASE_URL: 'http://localhost:55321' },
    { VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_synthetic' },
    { VITE_SUPABASE_TARGET: 'staging', VITE_SUPABASE_URL: 'https://abcdefghijklmnopqrst.supabase.co', VITE_SUPABASE_PROJECT_ID: 'abcdefghijklmnopqrst', MODE: 'test', DEV: false },
  ])('rejects incompatible configuration %# without any request', async env => {
    for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value);
    await expect(import('./client')).rejects.toThrow();
    expect(createClient).not.toHaveBeenCalled();
    expect(network).not.toHaveBeenCalled();
  });

  it('shares the validated local destination between SDK and direct function calls', async () => {
    const { getFunctionsBaseUrl } = await import('./client');
    expect(createClient).toHaveBeenCalledWith('http://127.0.0.1:54321', 'synthetic-public-key', expect.any(Object));
    expect(getFunctionsBaseUrl()).toBe('http://127.0.0.1:54321/functions/v1');
    expect(network).not.toHaveBeenCalled();
  });

  const directConsumers = [
    ['VIA', () => import('@/components/dashboard/VIACharacterStrengthsSection')],
    ['VIA Lab', () => import('@/components/dashboard/via-lab/LabAIPanel')],
    ['diagnostic', () => import('@/components/diagnostics/DiagnosticChatbot')],
    ['psychosocial', () => import('@/components/diagnostics/PsychosocialChatbot')],
    ['embassy', () => import('@/components/embaixadoria/EmbaixadoriaContentPanel')],
    ['landing', () => import('@/components/landing/AlegrIAChatWidget')],
    ['WWP', () => import('@/components/wwp/AlegrIAChat')],
    ['maestro', () => import('@/components/wwp/MaestroChat')],
    ['mentor', () => import('@/pages/IAMentora')],
  ] as const;
  it.each(directConsumers)('%s cannot initialize a direct function path with a remote local target', async (_name, consumer) => {
    vi.stubEnv('DEV', false);
    vi.stubEnv('VITE_SUPABASE_URL', 'https://abcdefghijklmnopqrst.supabase.co');
    await expect(consumer()).rejects.toThrow(/loopback exato/);
    expect(createClient).not.toHaveBeenCalled();
    expect(network).not.toHaveBeenCalled();
  }, 20000); // Cold UI imports are slower on this memory-constrained Windows host.
});
