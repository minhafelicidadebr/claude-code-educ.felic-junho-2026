/**
 * rpc — Fronteira única para RPCs do Supabase
 *
 * Substitui o padrão `(supabase as any).rpc(...)` espalhado pelos hooks por
 * uma chamada centralizada com:
 *   - erro tipado (RpcError) em vez de erro silenciosamente ignorado
 *   - validação de contrato Zod na fronteira (ver `contracts.ts`)
 *
 * O modo de validação é controlado pela flag `service-contracts-enforce`
 * (report-only por padrão — rollout sem risco de regressão).
 */

import { supabase } from '@/integrations/supabase/client';
import type { z } from 'zod';
import { parseContract } from '@/lib/services/contracts';
import { isFlagEnabled } from '@/lib/flags';

export class RpcError extends Error {
  constructor(
    public readonly fn: string,
    message: string,
  ) {
    super(`RPC "${fn}" falhou: ${message}`);
    this.name = 'RpcError';
  }
}

// RPCs ainda ausentes dos tipos gerados passam por aqui sem `as any` no
// call-site; quando `integrations/supabase/types` for regenerado, este
// cast permanece o ÚNICO ponto não-tipado da rede de serviços.
const rpcUntyped = supabase.rpc.bind(supabase) as (
  fn: string,
  args?: Record<string, unknown>,
) => PromiseLike<{ data: unknown; error: { message: string } | null }>;

/**
 * Chama uma RPC e valida o retorno contra o contrato do serviço.
 * Retorna `null` quando o backend responde vazio (ex.: escola sem assinatura).
 */
export async function callRpc<T>(
  fn: string,
  args: Record<string, unknown>,
  schema: z.ZodType<T>,
): Promise<T | null> {
  const { data, error } = await rpcUntyped(fn, args);
  if (error) throw new RpcError(fn, error.message);
  if (data == null) return null;

  const mode = isFlagEnabled('service-contracts-enforce') ? 'enforce' : 'report';
  return parseContract(fn, data, schema, mode);
}
