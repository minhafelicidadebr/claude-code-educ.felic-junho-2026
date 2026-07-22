import { describe, it, expect, vi } from 'vitest';
import { detectCrisis, checkRateLimit, type RateLimitResult } from './ai-guard.ts';
import type { SupabaseClient } from '@supabase/supabase-js';

describe('detectCrisis — guarda clínica única (CRISIS_KEYWORDS)', () => {
  it('detecta as frases de risco mais diretas', () => {
    expect(detectCrisis('eu quero morrer')).toBe(true);
    expect(detectCrisis('penso em suicídio direto')).toBe(true);
    expect(detectCrisis('as vezes penso em suicidio sem acento')).toBe(true);
    expect(detectCrisis('quero me matar hoje')).toBe(true);
  });

  it('detecta a palavra-chave dentro de uma frase mais longa (substring)', () => {
    expect(detectCrisis('depois de tudo isso, não aguento mais viver assim')).toBe(true);
  });

  it('é case-insensitive', () => {
    expect(detectCrisis('EU QUERO MORRER')).toBe(true);
    expect(detectCrisis('Não Aguento Mais')).toBe(true);
  });

  it('não detecta crise em texto benigno', () => {
    expect(detectCrisis('hoje o dia está lindo, quero estudar mais')).toBe(false);
    expect(detectCrisis('')).toBe(false);
  });

  it('não gera falso positivo para palavras parecidas mas sem risco real', () => {
    // "matar" isolado não é keyword — só "me matar"/"acabar com tudo" etc. são.
    expect(detectCrisis('vou matar a saudade da minha turma')).toBe(false);
  });
});

describe('checkRateLimit — fail-closed no servidor (contrato > disponibilidade)', () => {
  function mockClient(rpcImpl: (fn: string, params: Record<string, unknown>) => Promise<{ data: unknown; error: unknown }>): SupabaseClient {
    return { rpc: vi.fn(rpcImpl) } as unknown as SupabaseClient;
  }

  it('repassa o resultado real da RPC quando ela responde sem erro', async () => {
    const okResult: RateLimitResult = {
      allowed: true, monthly_used: 3, monthly_limit: 100, daily_used: 1, daily_limit: 10, usage_pct: 3,
    };
    const client = mockClient(async () => ({ data: okResult, error: null }));

    const result = await checkRateLimit(client, 'user-1', 'free');

    expect(result).toEqual(okResult);
  });

  it('chama a RPC com os parâmetros corretos', async () => {
    const rpc = vi.fn(async () => ({ data: { allowed: true } as unknown, error: null }));
    const client = { rpc } as unknown as SupabaseClient;

    await checkRateLimit(client, 'user-42', 'plus');

    expect(rpc).toHaveBeenCalledWith('check_ai_rate_limit', { p_user_id: 'user-42', p_plan_id: 'plus' });
  });

  it('falha fechado quando a RPC retorna erro — nunca abre acesso por indisponibilidade', async () => {
    const client = mockClient(async () => ({ data: null, error: { message: 'conexão perdida' } }));

    const result = await checkRateLimit(client, 'user-2', 'free');

    expect(result).toEqual({
      allowed: false, monthly_used: 0, monthly_limit: 0, daily_used: 0, daily_limit: 0, usage_pct: 100,
    });
  });
});
