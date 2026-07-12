/**
 * check-rls-invariants — trava de regressão de RLS/k-anonimato (Onda 10).
 *
 * Achado da avaliação independente de 2026-07-11: "nenhum teste automatizado
 * exercita isolamento RLS cross-tenant nem o corte N≥5 — as garantias mais
 * fortes do produto são checadas só por comentários manuais nas migrations;
 * uma regressão em migration futura passaria pelo CI."
 *
 * Este projeto NÃO tem Postgres/Supabase CLI disponível em CI hoje, então
 * este gate não substitui um teste de integração real contra o banco — ele
 * é a segunda melhor defesa: análise ESTÁTICA do texto das migrations,
 * mesmo espírito do check-any-budget.ts.
 *
 * Migrations são forward-only (nunca editadas) — então "o estado atual de
 * uma policy" é a ÚLTIMA vez que ela foi definida, em ordem cronológica de
 * arquivo (o prefixo timestamp já ordena certo com sort() simples). Este
 * script reconstrói esse estado final e falha se ele violar um invariante
 * que este projeto já violou de verdade pelo menos uma vez:
 *
 *   1. class_teams / class_team_members / collective_missions (Onda 0):
 *      SELECT nunca pode voltar a ser `USING (true)` — tabelas de tenant
 *      com dado de menores, precisam referenciar get_user_school_id/is_admin.
 *   2. diagnostic_results (Onda 3 + 3b): SELECT nunca pode voltar a incluir
 *      gestor_escolar/admin_rede lendo linha crua — só o titular.
 *   3. get_copsoq_aggregated_scores (Onda 3): o clamp de N≥5 (`p_min_n := 5`
 *      ou equivalente) precisa continuar presente no corpo da função.
 *
 * Uso: `bun run check-rls`.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const MIGRATIONS_DIR = resolve(fileURLToPath(new URL(".", import.meta.url)), "../supabase/migrations");

const TENANT_TABLES = ["class_teams", "class_team_members", "collective_missions"] as const;

interface PolicyState {
  table: string;
  name: string;
  action: string;
  body: string; // texto entre "USING"/"WITH CHECK" e o ; final
  file: string;
}

function migrationFiles(): string[] {
  return readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith(".sql"))
    .sort(); // prefixo é timestamp — sort() lexicográfico = ordem cronológica
}

/** Extrai eventos DROP POLICY / CREATE POLICY de um arquivo, na ordem em que aparecem. */
function extractPolicyEvents(content: string, file: string) {
  const events: Array<{ pos: number; type: "drop" | "create"; key: string; policy?: PolicyState }> = [];

  const dropRe = /DROP POLICY(?:\s+IF EXISTS)?\s+"([^"]+)"\s+ON\s+public\.(\w+)/gi;
  for (const m of content.matchAll(dropRe)) {
    events.push({ pos: m.index!, type: "drop", key: `${m[2]}::${m[1]}` });
  }

  // CREATE POLICY "name" ON public.table FOR action [TO ...] USING (...) [WITH CHECK (...)];
  // Corpo tratado como "até o próximo ; " — válido para todas as policies
  // deste repo (USING/WITH CHECK aqui nunca contêm ; dentro dos parênteses).
  const createRe = /CREATE POLICY\s+"([^"]+)"\s+ON\s+public\.(\w+)[\s\S]*?FOR\s+(SELECT|INSERT|UPDATE|DELETE|ALL)([\s\S]*?);/gi;
  for (const m of content.matchAll(createRe)) {
    const [, name, table, action, body] = m;
    events.push({
      pos: m.index!,
      type: "create",
      key: `${table}::${name}`,
      policy: { table, name, action: action.toUpperCase(), body, file },
    });
  }

  return events.sort((a, b) => a.pos - b.pos);
}

/** Reconstrói o mapa final (table::name -> policy) percorrendo todas as migrations em ordem. */
function finalPolicyState(): Map<string, PolicyState> {
  const state = new Map<string, PolicyState>();
  for (const file of migrationFiles()) {
    const content = readFileSync(join(MIGRATIONS_DIR, file), "utf8");
    for (const ev of extractPolicyEvents(content, file)) {
      if (ev.type === "drop") state.delete(ev.key);
      else state.set(ev.key, ev.policy!);
    }
  }
  return state;
}

/** Última definição (por ordem cronológica de arquivo) de uma função pelo nome — corpo bruto de texto após o header. */
function lastFunctionBody(fnName: string): { body: string; file: string } | null {
  let last: { body: string; file: string } | null = null;
  const headerRe = new RegExp(`CREATE\\s+(?:OR\\s+REPLACE\\s+)?FUNCTION\\s+public\\.${fnName}\\s*\\(`, "gi");
  for (const file of migrationFiles()) {
    const content = readFileSync(join(MIGRATIONS_DIR, file), "utf8");
    for (const m of content.matchAll(headerRe)) {
      // Janela de 4000 chars após o header é suficiente para cobrir o corpo
      // das funções que este script inspeciona (evita parsear $$ ... $$ genérico).
      const body = content.slice(m.index!, m.index! + 4000);
      last = { body, file };
    }
  }
  return last;
}

const violations: string[] = [];

// ── Invariante 1: tabelas de tenant nunca voltam a USING (true) ─────────
const finalPolicies = finalPolicyState();
for (const table of TENANT_TABLES) {
  const selectPolicies = [...finalPolicies.values()].filter((p) => p.table === table && p.action === "SELECT");
  if (selectPolicies.length === 0) {
    violations.push(`${table}: nenhuma policy de SELECT encontrada (RLS pode estar bloqueando tudo, ou o parser não achou — revisar manualmente).`);
    continue;
  }
  for (const p of selectPolicies) {
    const usesTrue = /USING\s*\(\s*true\s*\)/i.test(`USING (${p.body}`) && !/get_user_school_id|is_admin/i.test(p.body);
    if (usesTrue) {
      violations.push(`${table}: policy "${p.name}" (${p.file}) voltou a ser USING(true) sem escopo por escola — regressão da Onda 0.`);
    }
  }
}

// ── Invariante 2: diagnostic_results sem SELECT de gestor/admin em linha crua ──
const diagResultsSelect = [...finalPolicies.values()].filter((p) => p.table === "diagnostic_results" && p.action === "SELECT");
for (const p of diagResultsSelect) {
  const isTitular = /auth\.uid\(\)\s*=\s*user_id/i.test(p.body);
  if (!isTitular) {
    violations.push(`diagnostic_results: policy "${p.name}" (${p.file}) permite SELECT além do titular — regressão da Onda 3/3b (k-anon deve passar só pelas RPCs).`);
  }
}

// ── Invariante 3: get_copsoq_aggregated_scores mantém o clamp N≥5 ───────
const copsoqFn = lastFunctionBody("get_copsoq_aggregated_scores");
if (!copsoqFn) {
  violations.push("get_copsoq_aggregated_scores: função não encontrada em nenhuma migration — k-anon pode ter sido removido.");
} else if (!/p_min_n\s*(:=|<-)\s*5|p_min_n\s*<\s*5/i.test(copsoqFn.body)) {
  violations.push(`get_copsoq_aggregated_scores (${copsoqFn.file}): clamp de N≥5 não encontrado no corpo — regressão da Onda 3 (k-anon LGPD).`);
}

if (violations.length > 0) {
  console.error(`❌ check-rls-invariants: ${violations.length} violação(ões) de invariante de segurança:\n`);
  violations.forEach((v) => console.error(`   • ${v}`));
  console.error("\n   Isto é uma trava estática (sem Postgres em CI) — não substitui revisão humana");
  console.error("   de uma migration que mexa em RLS/k-anon, mas pega os 3 padrões que este");
  console.error("   projeto já violou de verdade pelo menos uma vez. Ver docs/security/rls-invariants.md.");
  process.exit(1);
}

console.log(`✅ check-rls-invariants ok: ${TENANT_TABLES.length} tabelas de tenant escopadas, diagnostic_results só titular, k-anon N≥5 presente.`);
