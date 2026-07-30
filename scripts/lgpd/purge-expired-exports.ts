/**
 * Purga de artefatos de exportação LGPD vencidos — Onda 8 (preparação).
 *
 * **Não inventa política de retenção.** O prazo de 30 dias já é decisão
 * tomada e publicada em dois lugares independentes:
 *   1. schema: `lgpd_data_requests.expires_at DEFAULT now() + interval '30 days'`
 *      (migration 20260427004404) — inclusive com índice
 *      `idx_lgpd_requests_expires` criado exatamente pra achar os vencidos;
 *   2. UI: `MeusDados.tsx` diz ao titular "Exportações ficam disponíveis
 *      por 30 dias".
 * Ninguém nunca escreveu o código que age sobre isso (gap #4 da auditoria
 * LGPD, Onda 3). Este script faz o produto cumprir o que já promete —
 * é enforcement de decisão existente, não uma decisão jurídica nova.
 * O que continua REVIEW_REQUIRED é a retenção de dados de ORIGEM
 * (check-ins, diagnósticos) — este script nunca toca neles.
 *
 * Só apaga cópias DERIVADAS (o arquivo de export no Storage + a linha
 * do artefato) de pedidos cujo PRÓPRIO `expires_at` já passou. A linha
 * de `lgpd_data_requests` é preservada e marcada `expired` — o registro
 * de que o titular exerceu o direito é trilha de auditoria e não deve
 * sumir junto com o arquivo.
 *
 * DRY-RUN POR PADRÃO (mesmo contrato de import-members-csv, Onda 4).
 * Só apaga com `--commit` explícito.
 *
 * Uso (contra staging, quando existir):
 *   NON_PRODUCTION_PROJECT_REFS=<ref> VITE_PRODUCT_MODE=demo \
 *   SUPABASE_SERVICE_ROLE_KEY=<secret> VITE_SUPABASE_URL=<url> \
 *   bun run lgpd:purge-exports            # relatório, não apaga nada
 *   bun run lgpd:purge-exports --commit   # apaga de verdade
 */
import {
  assertNonProductionEnvironment,
  assertDestructiveOperationAllowed,
} from '../lib/assert-non-production';

const COMMIT = process.argv.includes('--commit');

// Camada 1 (sempre, mesmo em dry-run): nem LER produção com este script.
assertNonProductionEnvironment('purge-expired-exports', { requireProductMode: 'demo' });
// Camada 2 (só quando vai apagar): allowlist + commit + confirmação do
// ref alvo. Produção e ambiente desconhecido são recusados por código.
if (COMMIT) {
  assertDestructiveOperationAllowed('purge-expired-exports', {
    commit: true,
    requireRefConfirmation: true,
    requireProductMode: 'demo',
  });
}

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../../src/integrations/supabase/types';

const URL = process.env.VITE_SUPABASE_URL!;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const BUCKET = 'lgpd-exports';
/** Teto por execução — evita um lote gigante num primeiro run acidental. */
const BATCH_LIMIT = Number(process.env.PURGE_BATCH_LIMIT ?? 100);

const admin = createClient<Database>(URL, SERVICE_ROLE_KEY, { auth: { autoRefreshToken: false, persistSession: false } });

// `lgpd_export_artifacts` e as colunas novas de `lgpd_data_requests`
// (expires_at) não estão no types.ts gerado — sem staging pra rodar
// `supabase gen types`. Um ponto de escape tipado, reusado, em vez de
// espalhar cast pelo arquivo (mesmo padrão de reconcile-billing.ts).
type LooseTable = {
  select: (cols: string) => any;
  update: (values: Record<string, unknown>) => any;
  delete: () => any;
};
function table(client: SupabaseClient<Database>, name: string): LooseTable {
  return (client.from as unknown as (t: string) => LooseTable)(name);
}

interface ExpiredRequest {
  id: string;
  request_type: string;
  status: string;
  expires_at: string;
}

interface ExpiredArtifact {
  id: string;
  request_id: string;
  storage_path: string;
  file_size_bytes: number;
  created_at: string;
}

/**
 * `storage_path` começa com o user_id do TITULAR
 * (`${user.id}/${fileName}`, ver lgpd-export-data). Log nunca recebe o
 * caminho cru — mesma disciplina de `_shared/observability.ts` (Onda 6).
 */
function maskPath(storagePath: string): string {
  const [owner, ...rest] = storagePath.split('/');
  const maskedOwner = owner && owner.length > 8 ? `${owner.slice(0, 8)}…` : '…';
  return `${maskedOwner}/${rest.join('/') || '?'}`;
}

async function main() {
  console.log(`Modo: ${COMMIT ? 'COMMIT (apaga de verdade)' : 'DRY-RUN (só relatório)'}`);
  console.log(`Teto do lote: ${BATCH_LIMIT} pedido(s)\n`);

  // Pedidos cujo próprio expires_at já passou. Nunca aplica um prazo
  // calculado aqui — lê o que o registro já declara. `purge_failed` NÃO
  // entra: uma falha anterior precisa de investigação, não de retry cego.
  const { data: expiredRequests, error: reqErr } = (await table(admin, 'lgpd_data_requests')
    .select('id, request_type, status, expires_at')
    .lt('expires_at', new Date().toISOString())
    .in('status', ['ready', 'delivered'])
    .limit(BATCH_LIMIT)) as { data: ExpiredRequest[] | null; error: Error | null };
  if (reqErr) throw reqErr;

  const requests = expiredRequests ?? [];
  if (requests.length === 0) {
    console.log('✅ Nenhum pedido de exportação vencido — nada a purgar.');
    return;
  }

  const { data: artifacts, error: artErr } = (await table(admin, 'lgpd_export_artifacts')
    .select('id, request_id, storage_path, file_size_bytes, created_at')
    .in('request_id', requests.map((r) => r.id))) as { data: ExpiredArtifact[] | null; error: Error | null };
  if (artErr) throw artErr;

  const byRequest = new Map<string, ExpiredArtifact[]>();
  for (const a of artifacts ?? []) {
    byRequest.set(a.request_id, [...(byRequest.get(a.request_id) ?? []), a]);
  }
  const totalBytes = (artifacts ?? []).reduce((s, a) => s + (a.file_size_bytes ?? 0), 0);

  console.log(`${requests.length} pedido(s) vencido(s), ${(artifacts ?? []).length} artefato(s), ${(totalBytes / 1024).toFixed(1)} KB.`);
  for (const a of artifacts ?? []) {
    console.log(`  · ${maskPath(a.storage_path)} (criado ${a.created_at.slice(0, 10)})`);
  }

  if (!COMMIT) {
    console.log('\nDRY-RUN — nenhuma escrita realizada. Rode com --commit para purgar.');
    return;
  }

  // Processa PEDIDO A PEDIDO. Não existe transação entre Postgres e
  // Storage — então o estado intermediário é registrado no próprio
  // pedido (`purge_failed`) em vez de fingir atomicidade. Uma falha num
  // pedido nunca marca os outros incorretamente.
  let purged = 0, failed = 0;
  for (const req of requests) {
    const rows = byRequest.get(req.id) ?? [];
    try {
      // 1. Storage primeiro. Objeto já ausente NÃO é erro (idempotente:
      // uma execução anterior pode ter removido o arquivo e falhado depois).
      const paths = rows.map((a) => a.storage_path).filter(Boolean);
      if (paths.length > 0) {
        const { error: rmErr } = await admin.storage.from(BUCKET).remove(paths);
        if (rmErr) throw new Error(`storage: ${rmErr.message}`);
      }

      // 2. Linha do artefato (ponteiro pro arquivo que não existe mais).
      if (rows.length > 0) {
        const { error: delErr } = await table(admin, 'lgpd_export_artifacts')
          .delete()
          .in('id', rows.map((a) => a.id));
        if (delErr) throw new Error(`db(artifacts): ${delErr.message}`);
      }

      // 3. Só agora o pedido vira 'expired'. Se qualquer passo acima
      // falhou, este NUNCA roda — nada é declarado purgado sem que o
      // arquivo tenha realmente saído.
      const { error: updErr } = await table(admin, 'lgpd_data_requests')
        .update({ status: 'expired' })
        .eq('id', req.id);
      if (updErr) throw new Error(`db(request): ${updErr.message}`);

      purged++;
    } catch (e) {
      failed++;
      // Estado intermediário explícito, para reconciliação humana —
      // nunca silencioso, nunca marcado como concluído.
      await table(admin, 'lgpd_data_requests')
        .update({ status: 'purge_failed' })
        .eq('id', req.id);
      console.error(`  ✗ pedido ${req.id.slice(0, 8)}… → purge_failed: ${(e as Error).message}`);
    }
  }

  console.log(`\n🗑️  ${purged} pedido(s) purgado(s) e marcado(s) 'expired' (registro preservado).`);
  if (failed > 0) {
    console.error(`⚠️  ${failed} pedido(s) em 'purge_failed' — exigem investigação manual.`);
    process.exit(1);
  }
}

main();
