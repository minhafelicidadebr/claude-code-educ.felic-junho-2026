/**
 * check-any-budget — trava de regressão de `any` explícito (Onda 6).
 *
 * O strict:true (tsconfig.app.json) já barra `any` IMPLÍCITO. Os `any`
 * EXPLÍCITOS (`: any`, `as any`, ...) continuam sendo dívida legada — o
 * ESLint só os marca como warning informativo. Este gate impede que esse
 * número CRESÇA: cada PR pode reduzir o orçamento, nunca aumentá-lo.
 *
 * Regra: ao remover `any`, baixe BUDGET para o novo total (o script avisa
 * quando você está abaixo e deve apertar o teto). Uso: `bun run check-any`.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Piso medido em 2026-07-11 (Onda 6: 281 → Onda 8: 278, placar coletivo
// removeu `any[]` do Scoreboard). Onda 4 Master Plus (2026-07-25):
// 278 → 277 — SetupEscola.tsx religado a RPCs/tabelas já tipadas em
// types.ts (create_school_with_admin, bulk_create_invites, class_teams,
// seasons); os `as any` que sobraram são só para RPCs novos ainda fora
// do types.ts gerado (advance_onboarding_step, get_onboarding_progress).
// NUNCA subir — só descer.
// 277 → 270 — remoção de @ts-ignore em lookups de ícones e ajustes de lint (9/12/2026).
// 270 → 195 — chamadas `supabase as any` trocadas pelo cliente `untypedDb` (9/12/2026).
// 195 → 165 — catch/onError tipados com errorMessage (9/12/2026).
// 165 → 114 — tipos explícitos em dashboards, Auth, Ferramentas, Boss Battle e Embaixadoria (9/12/2026).
// 114 → 71 — ícones por nome (IconRegistry), hooks de dashboard/SRE/offline tipados (9/12/2026).
// 71 → 37 — páginas e componentes: ícones/badges, listas de dados, Dashboard/Profile/Missions (9/12/2026).
// 37 → 0 — último lote no frontend; `any` explícito zerado em src/ (9/12/2026).
const BUDGET = 0;

const SRC = resolve(fileURLToPath(new URL(".", import.meta.url)), "../src");
const RE = /: any\b|as any\b|<any>|any\[\]|Record<string, any>|Array<any>/;

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (/\.(ts|tsx)$/.test(name)) out.push(full);
  }
  return out;
}

let total = 0;
const perFile: Array<{ file: string; n: number }> = [];
for (const file of walk(SRC)) {
  const n = readFileSync(file, "utf8").split("\n").filter((l) => RE.test(l)).length;
  if (n > 0) { total += n; perFile.push({ file, n }); }
}

if (total > BUDGET) {
  console.error(`❌ any-budget estourado: ${total} linhas com \`any\` (teto ${BUDGET}).`);
  console.error(`   +${total - BUDGET} a mais que o piso. Tipe o novo código em vez de usar \`any\`.`);
  perFile.sort((a, b) => b.n - a.n).slice(0, 10)
    .forEach(({ file, n }) => console.error(`   ${n}\t${file.replace(SRC, "src")}`));
  process.exit(1);
}

if (total < BUDGET) {
  console.log(`✅ ${total} < teto ${BUDGET}. Reduziu ${BUDGET - total} — BAIXE BUDGET para ${total} em scripts/check-any-budget.ts.`);
} else {
  console.log(`✅ any-budget ok: ${total} = teto ${BUDGET} (não cresceu).`);
}
