/**
 * Guard de ambiente — Bloco D. Roda ANTES de qualquer outro script do
 * seed. Onda 2 do Plano Master Plus: primeiro chama o guard genérico
 * compartilhado (scripts/lib/assert-non-production.ts — project ref +
 * allowlist explícita + modo de produto, fail-closed em qualquer
 * ambiguidade), DEPOIS as checagens específicas deste seed que já
 * existiam. Aborta com erro claro se:
 *   0. O guard genérico bloquear (ver assert-non-production.ts).
 *   1. SEED_TARGET não for exatamente "staging" (nunca dev nem prod).
 *   2. A URL do Supabase apontar para o projeto de PRODUÇÃO conhecido
 *      (hardcoded de propósito — redundante com o guard genérico, mas
 *      barato o suficiente pra manter como defesa em profundidade).
 *   3. SUPABASE_SERVICE_ROLE_KEY estiver ausente — criar os ~480
 *      perfis exige a Admin API (profiles.user_id referencia
 *      auth.users; não dá para inserir sem usuários reais).
 */
import { assertNonProductionEnvironment } from '../lib/assert-non-production';

// Ref do projeto Supabase de PRODUÇÃO — ver docs/engineering/environments.md.
// Bloqueado por nome mesmo que SEED_TARGET minta.
const PRODUCTION_PROJECT_REF = 'kyiovirzsjhltxyhwakf';

export function assertSeedEnvironmentIsSafe() {
  assertNonProductionEnvironment('seed-aurora', { requireProductMode: 'demo' });

  const target = process.env.SEED_TARGET;
  const url = process.env.VITE_SUPABASE_URL ?? '';
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (url.includes(PRODUCTION_PROJECT_REF)) {
    throw new Error(
      `[seed-aurora] ABORTADO: VITE_SUPABASE_URL aponta para o projeto de PRODUÇÃO ` +
        `(${PRODUCTION_PROJECT_REF}). Este seed gera ~55 mil registros sintéticos e ` +
        `NUNCA deve rodar contra dados reais de escolas. Aponte para um projeto de ` +
        `staging (ver docs/engineering/environments.md) e tente de novo.`,
    );
  }

  if (target !== 'staging') {
    throw new Error(
      `[seed-aurora] ABORTADO: defina SEED_TARGET=staging explicitamente (valor atual: ` +
        `${JSON.stringify(target)}). Isto existe para que rodar o seed nunca seja um acidente.`,
    );
  }

  if (!serviceRoleKey) {
    throw new Error(
      `[seed-aurora] ABORTADO: SUPABASE_SERVICE_ROLE_KEY ausente. Criar os perfis do ` +
        `Colégio Aurora exige a Admin API do Supabase (profiles.user_id referencia ` +
        `auth.users — não existe atalho). NUNCA prefixe esta chave com VITE_ (ver ` +
        `scripts/check-env.ts e docs/security/environment-policy.md) — defina-a apenas ` +
        `no ambiente de execução do seed, nunca em .env versionado.`,
    );
  }

  if (!url) {
    throw new Error('[seed-aurora] ABORTADO: VITE_SUPABASE_URL ausente.');
  }
}
