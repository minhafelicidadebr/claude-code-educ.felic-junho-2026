/**
 * Orçamento de acessibilidade (catraca, mesmo espírito do check-any):
 * o número de achados do a11y-scan em src/ por regra só pode CAIR.
 * Regras em 0 ficam travadas em 0. Ao corrigir campos, baixe o teto.
 * Vive em scripts/ porque usa node:fs (tsconfig.app não tem tipos node).
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { A11Y_RULES, scanTsx, type A11yRule } from "./lib/a11y-scan";

// Medido em 9/12/2026, após nomear os 17 botões de ícone e dar teclado
// aos 6 cards clicáveis. NUNCA subir: só descer.
// 10/12/2026: 125 -> 96, campos das telas do núcleo do piloto rotulados.
const BUDGET: Record<A11yRule, number> = {
  "img-sem-alt": 0,
  "botao-icone-sem-nome": 0,
  "clique-sem-teclado": 0,
  "campo-sem-rotulo": 96,
};

const SRC = resolve(process.cwd(), "src");
const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => {
    const full = join(dir, n);
    if (statSync(full).isDirectory()) return walk(full);
    return n.endsWith(".tsx") && !/\.test\.tsx$/.test(n) ? [full] : [];
  });

const findings = walk(SRC).flatMap((file) =>
  scanTsx(readFileSync(file, "utf8"), file).map((f) => ({ ...f, file: relative(process.cwd(), file) })),
);

describe("orçamento de acessibilidade em src/", () => {
  for (const rule of A11Y_RULES) {
    it(`${rule}: não passa do teto de ${BUDGET[rule]}`, () => {
      const hits = findings.filter((f) => f.rule === rule);
      const where = hits.slice(0, 15).map((h) => `${h.file}:${h.line}`).join("\n");
      expect(hits.length, `novos achados de ${rule}:\n${where}`).toBeLessThanOrEqual(BUDGET[rule]);
    });
  }
});
