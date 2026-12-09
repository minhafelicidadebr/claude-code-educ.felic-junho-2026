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
import { hasUnscopedTrueUsing, policyAppliesToOperation } from "./lib/effective-rls-policy";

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
  // FOR ALL also applies to SELECT; permissive policies combine with OR.
  const selectPolicies = [...finalPolicies.values()].filter(
    (p) => p.table === table && policyAppliesToOperation(p, "SELECT"),
  );
  if (selectPolicies.length === 0) {
    violations.push(`${table}: nenhuma policy de SELECT encontrada (RLS pode estar bloqueando tudo, ou o parser não achou — revisar manualmente).`);
    continue;
  }
  for (const p of selectPolicies) {
    if (hasUnscopedTrueUsing(p)) {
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

// ── Invariante 4: is_admin permanece fail-closed e não-escalável ────────
// Plano Master Plus, Onda 6. is_admin() é a raiz de confiança de TODA
// operação administrativa (admin_provision_pilot, admin_cancel_
// subscription_now, transition_subscription_status origin='admin', além
// das policies de leitura global). Um enfraquecimento aqui não aparece
// como erro em lugar nenhum — só abre privilégio silenciosamente.
const isAdminFn = lastFunctionBody("is_admin");
if (!isAdminFn) {
  violations.push("is_admin: função não encontrada em nenhuma migration — raiz de confiança administrativa ausente.");
} else {
  const b = isAdminFn.body;
  // (a) EXISTS garante boolean puro: is_admin(NULL) → false, nunca NULL.
  // Sem isso, um NULL propagaria pra dentro de `IF NOT (is_admin(...) OR ...)`
  // em PL/pgSQL, onde condição NULL é tratada como FALSE — exatamente o
  // bug de nulidade já corrigido na Onda 3 (DEC-007).
  if (!/SELECT\s+EXISTS\s*\(/i.test(b)) {
    violations.push(`is_admin (${isAdminFn.file}): não usa SELECT EXISTS — pode retornar NULL em vez de false e quebrar guards fail-closed.`);
  }
  // (b) privilégio vem de user_roles (RLS restritiva), NUNCA de profiles,
  // que o próprio usuário consegue atualizar — seria auto-promoção.
  if (!/FROM\s+public\.user_roles/i.test(b)) {
    violations.push(`is_admin (${isAdminFn.file}): não lê de public.user_roles — privilégio administrativo não pode derivar de tabela editável pelo próprio usuário.`);
  }
  if (/FROM\s+public\.profiles/i.test(b)) {
    violations.push(`is_admin (${isAdminFn.file}): lê de public.profiles — o usuário pode atualizar o próprio profile, isso permitiria auto-promoção a admin.`);
  }
  // (c) papel exigido continua sendo admin_rede especificamente.
  if (!/role\s*=\s*'admin_rede'/i.test(b)) {
    violations.push(`is_admin (${isAdminFn.file}): não exige role = 'admin_rede' — escopo de privilégio pode ter sido alargado.`);
  }
  // (d) hardening padrão do repo para SECURITY DEFINER.
  if (!/SECURITY\s+DEFINER/i.test(b)) {
    violations.push(`is_admin (${isAdminFn.file}): perdeu SECURITY DEFINER — não conseguiria ler user_roles sob RLS.`);
  }
  if (!/SET\s+search_path\s*=/i.test(b)) {
    violations.push(`is_admin (${isAdminFn.file}): perdeu SET search_path — vulnerável a search_path hijacking.`);
  }
}

// ── Invariante 5: nenhuma tabela NOVA com SELECT USING (true) sem escopo ──
// Catraca (9/12/2026). Hoje há 22 tabelas assim. As de catálogo foram
// aceitas; as 10 com dado de pessoa/turma têm proposta de escopo em
// docs/security/propostas/2026-12-rls-escopo-escola.sql (aviso, não falha,
// até a migration ser aplicada na homologação). Qualquer outra tabela que
// passe a ter leitura USING (true) quebra o CI: ou escopa, ou entra aqui
// com justificativa revisada.
const UNSCOPED_SELECT_ACCEPTED = new Set([
  // catálogos e conteúdo editorial
  "seasons", "quest_chains", "quest_steps", "quiz_item_bank", "plan_features",
  "plan_catalog_versions", "tournaments", "tournament_brackets",
  // a confirmar na revisão de produto (sem dado pessoal direto)
  "boss_battles", "family_missions", "flash_events", "territory_partners",
]);
const UNSCOPED_SELECT_PENDING = new Set([
  "weekly_xp", "embaixadoria_assignments", "tournament_participants", "tournament_results",
  "boss_damage_log", "practice_likes", "practice_replications", "league_transitions",
  "story_reactions", "school_nodes",
]);
const unscopedSelectTables = new Set(
  [...finalPolicies.values()]
    .filter((p) => policyAppliesToOperation(p, "SELECT") && hasUnscopedTrueUsing(p))
    .map((p) => p.table),
);
for (const table of unscopedSelectTables) {
  if (UNSCOPED_SELECT_ACCEPTED.has(table) || UNSCOPED_SELECT_PENDING.has(table)) continue;
  violations.push(`${table}: nova policy de SELECT USING(true) sem escopo por escola — escopar ou justificar em UNSCOPED_SELECT_ACCEPTED.`);
}
const pendingStill = [...UNSCOPED_SELECT_PENDING].filter((t) => unscopedSelectTables.has(t));
const pendingDone = [...UNSCOPED_SELECT_PENDING].filter((t) => !unscopedSelectTables.has(t));
if (pendingStill.length > 0) {
  console.warn(`⚠️  check-rls-invariants: ${pendingStill.length} tabela(s) com leitura entre escolas pendente de escopo (proposta em docs/security/propostas/): ${pendingStill.join(", ")}.`);
}
if (pendingDone.length > 0) {
  console.warn(`ℹ️  já escopadas — mover de UNSCOPED_SELECT_PENDING para TENANT_TABLES: ${pendingDone.join(", ")}.`);
}

if (violations.length > 0) {
  console.error(`❌ check-rls-invariants: ${violations.length} violação(ões) de invariante de segurança:\n`);
  violations.forEach((v) => console.error(`   • ${v}`));
  console.error("\n   Isto é uma trava estática (sem Postgres em CI) — não substitui revisão humana");
  console.error("   de uma migration que mexa em RLS/k-anon, mas pega os 3 padrões que este");
  console.error("   projeto já violou de verdade pelo menos uma vez. Ver docs/security/rls-invariants.md.");
  process.exit(1);
}

console.log(`✅ check-rls-invariants ok: ${TENANT_TABLES.length} tabelas de tenant escopadas, diagnostic_results só titular, k-anon N≥5 presente, is_admin fail-closed e não-escalável.`);
