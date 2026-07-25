/**
 * check-claims — trava de regressão de claims comerciais/jurídicos proibidos
 * (Plano Master Plus, Onda 1 Frente A).
 *
 * Fonte da verdade: src/lib/claims/claimRegistry.ts. Só entradas com
 * status 'forbidden' viram gate — 'conditional'/'verified'/'demo_only' são
 * referência, não bloqueiam. Varre src/ (código, não node_modules/dist) por
 * qualquer forbidden_variant, case-insensitive.
 *
 * Ao corrigir uma regressão real: aplique approved_copy no arquivo, não
 * amplie a lista de exceções. Se um novo claim de risco for identificado,
 * adicione entrada no registry primeiro, depois corrija a copy.
 *
 * Uso: `bun run check-claims`.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { getForbiddenPatterns } from "../src/lib/claims/claimRegistry.ts";

const SRC = resolve(fileURLToPath(new URL(".", import.meta.url)), "../src");
const EXCLUDE = ["claimRegistry.ts", "claimRegistry.test.ts", "check-claims.ts"];

// Só nega se a palavra estiver IMEDIATAMENTE antes do match (janela curta,
// não a linha inteira) — evita falso-negativo quando "sem"/"não" pertence a
// outra frase na mesma linha. Comentário de código é resolvido por
// isComment(), não entra aqui.
const NEGATION_MARKERS = ["não ", "nao ", "nunca "];
const NEGATION_WINDOW = 15;

function isComment(line: string): boolean {
  const t = line.trim();
  return t.startsWith("//") || t.startsWith("/*") || t.startsWith("*") || t.startsWith("{/*");
}

function isNegated(line: string, matchIndex: number): boolean {
  const before = line.slice(Math.max(0, matchIndex - NEGATION_WINDOW), matchIndex);
  return NEGATION_MARKERS.some((m) => before.endsWith(m) || before.includes(m));
}

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (/\.(ts|tsx)$/.test(name) && !EXCLUDE.includes(name)) out.push(full);
  }
  return out;
}

const patterns = getForbiddenPatterns();
const hits: Array<{ file: string; line: number; id: string; pattern: string }> = [];

for (const file of walk(SRC)) {
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, i) => {
    if (isComment(line)) return;
    const lower = line.toLowerCase();
    for (const { id, pattern } of patterns) {
      const idx = lower.indexOf(pattern);
      if (idx !== -1 && !isNegated(lower, idx)) {
        hits.push({ file: file.replace(SRC, "src"), line: i + 1, id, pattern });
      }
    }
  });
}

if (hits.length > 0) {
  console.error(`❌ check-claims: ${hits.length} ocorrência(s) de claim proibido encontrada(s).`);
  hits.forEach(({ file, line, id, pattern }) => {
    console.error(`   ${file}:${line}  [${id}]  "${pattern}"`);
  });
  console.error(`\n   Corrija usando approved_copy do claim em src/lib/claims/claimRegistry.ts.`);
  process.exit(1);
}

console.log(`✅ check-claims ok: 0 ocorrências de ${patterns.length} padrões proibidos em ${walk(SRC).length} arquivos.`);
