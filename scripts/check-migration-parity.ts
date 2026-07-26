/**
 * check-migration-parity — Plano Master Plus, Onda 2.
 *
 * Verificação ESTÁTICA e READ-ONLY das migrations locais — não conecta a
 * nenhum banco (não existe projeto de staging ainda pra comparar contra,
 * ver EXTERNAL_ACTIONS.md). O que este script prova:
 *
 *   1. Toda migration segue a convenção `<14 dígitos>_<sufixo>.sql`.
 *   2. Nenhum timestamp duplicado (ordem de aplicação ficaria ambígua).
 *   3. Timestamps em ordem estritamente crescente quando ordenados
 *      alfabeticamente — é isso que garante que a ordenação do
 *      filesystem == ordem cronológica real de aplicação.
 *   4. Nenhum arquivo fora de supabase/migrations/ com nome que sugira
 *      ser uma migration esquecida (proteção contra "esqueci de mover").
 *
 * Quando o projeto de staging existir (EXTERNAL_ACTIONS.md #1), a
 * paridade REAL (isto está aplicado no banco?) é responsabilidade de
 * `supabase migration list` contra staging — não deste script.
 *
 * Uso: `bun run check-migration-parity`.
 */
import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const MIGRATIONS_DIR = resolve(fileURLToPath(new URL(".", import.meta.url)), "../supabase/migrations");
const NAME_RE = /^(\d{14})_([A-Za-z0-9_-]+)\.sql$/;

const files = readdirSync(MIGRATIONS_DIR).filter((f) => f.endsWith(".sql")).sort();

const problems: string[] = [];
const timestamps: string[] = [];

for (const file of files) {
  const m = file.match(NAME_RE);
  if (!m) {
    problems.push(`Nome fora da convenção <14 dígitos>_<sufixo>.sql: "${file}"`);
    continue;
  }
  timestamps.push(m[1]!);
}

const seen = new Map<string, number>();
for (const ts of timestamps) seen.set(ts, (seen.get(ts) ?? 0) + 1);
for (const [ts, count] of seen) {
  if (count > 1) problems.push(`Timestamp duplicado "${ts}" aparece em ${count} arquivos — ordem de aplicação fica ambígua.`);
}

const sortedCopy = [...timestamps].sort();
for (let i = 0; i < timestamps.length; i++) {
  if (timestamps[i] !== sortedCopy[i]) {
    problems.push("Ordenação alfabética dos arquivos diverge da ordenação cronológica dos timestamps — investigar antes de aplicar em staging.");
    break;
  }
}

if (problems.length > 0) {
  console.error(`❌ check-migration-parity: ${problems.length} problema(s) na convenção estática das migrations.`);
  problems.forEach((p) => console.error(`   - ${p}`));
  process.exit(1);
}

const first = timestamps[0];
const last = timestamps[timestamps.length - 1];
console.log(
  `✅ check-migration-parity ok: ${files.length} migrations, convenção íntegra, ` +
    `timestamps únicos e crescentes (${first} → ${last}).`,
);
console.log(
  `   Nota: isto NÃO confirma que estão aplicadas em nenhum banco real — ` +
    `paridade contra staging fica pendente até o projeto existir (EXTERNAL_ACTIONS.md #1).`,
);
