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
import { assertNonProductionEnvironment } from '../lib/assert-non-production';

assertNonProductionEnvironment('purge-expired-exports', { requireProductMode: 'demo' });

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../../src/integrations/supabase/types';

const URL = process.env.VITE_SUPABASE_URL!;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const COMMIT = process.argv.includes('--commit');
const BUCKET = 'lgpd-exports';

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

async function main() {
  console.log(`Modo: ${COMMIT ? 'COMMIT (apaga de verdade)' : 'DRY-RUN (só relatório)'}\n`);

  // Pedidos cujo próprio expires_at já passou. Nunca aplica um prazo
  // calculado aqui — lê o que o registro já declara.
  const { data: expiredRequests, error: reqErr } = (await table(admin, 'lgpd_data_requests')
    .select('id, request_type, status, expires_at')
    .lt('expires_at', new Date().toISOString())
    .in('status', ['ready', 'delivered'])) as { data: ExpiredRequest[] | null; error: Error | null };
  if (reqErr) throw reqErr;

  const requestIds = (expiredRequests ?? []).map((r) => r.id);
  if (requestIds.length === 0) {
    console.log('✅ Nenhum pedido de exportação vencido — nada a purgar.');
    return;
  }

  const { data: artifacts, error: artErr } = (await table(admin, 'lgpd_export_artifacts')
    .select('id, request_id, storage_path, file_size_bytes, created_at')
    .in('request_id', requestIds)) as { data: ExpiredArtifact[] | null; error: Error | null };
  if (artErr) throw artErr;

  const rows = artifacts ?? [];
  const totalBytes = rows.reduce((sum, a) => sum + (a.file_size_bytes ?? 0), 0);

  console.log(`${requestIds.length} pedido(s) vencido(s), ${rows.length} artefato(s), ${(totalBytes / 1024).toFixed(1)} KB no Storage.`);
  for (const a of rows) {
    console.log(`  · ${a.storage_path} (criado ${a.created_at.slice(0, 10)})`);
  }

  if (!COMMIT) {
    console.log('\nDRY-RUN — nada foi apagado. Rode com --commit para purgar.');
    return;
  }

  // 1. Arquivo do Storage (a cópia dos dados pessoais em si).
  const paths = rows.map((a) => a.storage_path).filter(Boolean);
  if (paths.length > 0) {
    const { error: rmErr } = await admin.storage.from(BUCKET).remove(paths);
    if (rmErr) throw rmErr;
    console.log(`\n🗑️  ${paths.length} arquivo(s) removido(s) do bucket "${BUCKET}".`);
  }

  // 2. Linha do artefato (ponteiro pro arquivo que não existe mais).
  const { error: delErr } = await table(admin, 'lgpd_export_artifacts')
    .delete()
    .in('id', rows.map((a) => a.id));
  if (delErr) throw delErr;
  console.log(`🗑️  ${rows.length} linha(s) de lgpd_export_artifacts removida(s).`);

  // 3. O PEDIDO é preservado, só muda de status — a trilha de que o
  // titular exerceu o direito não pode sumir com o arquivo.
  const { error: updErr } = await table(admin, 'lgpd_data_requests')
    .update({ status: 'expired' })
    .in('id', requestIds);
  if (updErr) throw updErr;
  console.log(`📋 ${requestIds.length} pedido(s) marcado(s) como 'expired' (registro preservado).`);
}

main();
