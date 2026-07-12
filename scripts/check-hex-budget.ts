/**
 * check-hex-budget — trava de regressão de cores hex hardcoded (Onda 13).
 *
 * O design system vive em tokens HSL (index.css + tailwind). A avaliação
 * independente encontrou ~200 cores hex soltas fora dos tokens — dívida
 * visual que quebra dark mode e consistência de marca. Este gate impede
 * que esse número CRESÇA: cor nova entra por token/var, nunca por hex.
 *
 * Exceções legítimas existem (paleta oficial ODS da ONU, artes SVG com
 * cores fixas de marca): elas já estão DENTRO do piso medido. Se um caso
 * novo genuíno surgir, suba BUDGET no mesmo PR com justificativa — o gate
 * torna a decisão visível, não impossível.
 *
 * Regra: ao migrar hex→token, baixe BUDGET para o novo total (o script
 * avisa quando você está abaixo do teto). Uso: `bun run check-hex`.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Piso medido em 2026-07-12 (Onda 13). NUNCA subir sem justificativa — só descer.
const BUDGET = 170;

const SRC = resolve(fileURLToPath(new URL(".", import.meta.url)), "../src");
const RE = /#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{8}|[0-9a-fA-F]{3,4})\b/;

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (/\.(ts|tsx|css)$/.test(name)) out.push(full);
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
  console.error(`❌ hex-budget estourado: ${total} linhas com cor hex hardcoded (teto ${BUDGET}).`);
  console.error(`   +${total - BUDGET} a mais que o piso. Use tokens do design system (hsl(var(--...))) em vez de hex.`);
  perFile.sort((a, b) => b.n - a.n).slice(0, 10)
    .forEach(({ file, n }) => console.error(`   ${n}\t${file.replace(SRC, "src")}`));
  process.exit(1);
}

if (total < BUDGET) {
  console.log(`✅ ${total} < teto ${BUDGET}. Reduziu ${BUDGET - total} — BAIXE BUDGET para ${total} em scripts/check-hex-budget.ts.`);
} else {
  console.log(`✅ hex-budget ok: ${total} = teto ${BUDGET} (não cresceu).`);
}
