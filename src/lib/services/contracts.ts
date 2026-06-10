/**
 * contracts — Contratos de fronteira da rede de serviços
 *
 * Cada RPC/edge function consumida pelo front declara aqui seu schema Zod.
 * A validação roda na fronteira (ver `rpc.ts`) em dois modos:
 *   - 'report'  → violação loga aviso e deixa o dado passar (rollout seguro)
 *   - 'enforce' → violação lança ServiceContractViolation
 *
 * Padrão tolerant-reader: schemas usam `.passthrough()`/campos opcionais para
 * que a adição de campos no backend NUNCA quebre clientes antigos. Remover ou
 * renomear campo é breaking change e exige versão nova do contrato.
 *
 * Este módulo é puro (sem import de Supabase) para ser testável em Node.
 */

import { z } from 'zod';

export class ServiceContractViolation extends Error {
  constructor(
    public readonly service: string,
    public readonly issues: z.ZodIssue[],
  ) {
    super(
      `Contrato violado em "${service}": ` +
        issues.map((i) => `${i.path.join('.') || '(raiz)'}: ${i.message}`).join('; '),
    );
    this.name = 'ServiceContractViolation';
  }
}

export type ContractMode = 'report' | 'enforce';

/**
 * Valida `data` contra o schema do serviço.
 * Em modo 'report', violações são logadas e o dado bruto passa (cast) —
 * comportamento idêntico ao anterior à introdução dos contratos.
 */
export function parseContract<T>(
  service: string,
  data: unknown,
  schema: z.ZodType<T>,
  mode: ContractMode = 'report',
): T {
  const result = schema.safeParse(data);
  if (result.success) return result.data;

  if (mode === 'enforce') {
    throw new ServiceContractViolation(service, result.error.issues);
  }

  if (typeof console !== 'undefined') {
    console.warn(
      `[contracts] violação em "${service}" (modo report):`,
      result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`),
    );
  }
  return data as T;
}

// ────────────────────────────────────────────────────────────────────
// CONTRATOS · Billing (caminho de receita — Fluxo 6)
// ────────────────────────────────────────────────────────────────────

/** Retorno da RPC `get_subscription_summary` (fonte: migration billing). */
export const SubscriptionSummarySchema = z
  .object({
    plan: z.string().nullish(),
    status: z.string().nullish(),
    trial_ends_at: z.string().nullish(),
    seats_used: z.number().nullish(),
    seats_included: z.number().nullish(),
    features: z
      .record(z.object({ enabled: z.boolean() }).passthrough())
      .nullish(),
  })
  .passthrough();

export type SubscriptionSummary = z.infer<typeof SubscriptionSummarySchema>;

/**
 * Retorno da edge function `mp-create-preference` (checkout Mercado Pago).
 * O front precisa de UMA url de checkout; `message`/`details` chegam em erro
 * de negócio (ex.: plano inválido) mesmo com HTTP 200.
 */
export const MpCreatePreferenceResponseSchema = z
  .object({
    checkout_url: z.string().nullish(),
    init_point: z.string().nullish(),
    sandbox_init_point: z.string().nullish(),
    message: z.string().nullish(),
    details: z.object({ message: z.string().nullish() }).passthrough().nullish(),
  })
  .passthrough();

export type MpCreatePreferenceResponse = z.infer<typeof MpCreatePreferenceResponseSchema>;
