/**
 * Mantém o mapa de escopo do piloto honesto: toda rota declarada em
 * AppRoutes.tsx tem classificação em src/config/routeScope.ts, nenhuma
 * entrada aponta para rota que não existe, e a tabela do doc
 * MAPA_TELAS_PILOTO.md diz o mesmo que o código.
 * Vive em scripts/ porque usa node:fs.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { ROUTE_SCOPE, routeScope } from "../src/config/routeScope";

const root = process.cwd();
const routesSrc = readFileSync(resolve(root, "src/components/routing/AppRoutes.tsx"), "utf8");
const doc = readFileSync(resolve(root, "docs/game-felicidade/MAPA_TELAS_PILOTO.md"), "utf8");
const declared = [...new Set([...routesSrc.matchAll(/path="([^"]+)"/g)].map((m) => m[1]))];

/** Linhas "| Grupo | `a`, `b` |" de uma seção do doc. */
function docSection(title: string): Map<string, string> {
  const start = doc.indexOf(`## ${title}`);
  expect(start, `seção "${title}" ausente no doc`).toBeGreaterThan(-1);
  const body = doc.slice(start).split(/\n## /)[0].split("\n");
  const out = new Map<string, string>();
  for (const line of body) {
    const m = /^\| ([^|]+) \| (.+) \|$/.exec(line);
    if (!m || m[1].trim() === "Grupo" || m[1].startsWith("---")) continue;
    for (const p of m[2].matchAll(/`([^`]+)`/g)) out.set(p[1], m[1].trim());
  }
  return out;
}

describe("escopo do piloto por rota", () => {
  it("toda rota declarada em AppRoutes tem classificação", () => {
    const orphans = declared.filter((p) => !routeScope(p));
    expect(orphans).toEqual([]);
  });

  it("nenhuma entrada do mapa aponta para rota inexistente", () => {
    const stale = Object.keys(ROUTE_SCOPE).filter((k) =>
      k.endsWith("/*") ? !declared.some((p) => p === k.slice(0, -2) || p.startsWith(k.slice(0, -1))) : !declared.includes(k),
    );
    expect(stale).toEqual([]);
  });

  it("o doc lista as mesmas rotas, nos mesmos grupos, como núcleo e congeladas", () => {
    for (const [title, scope] of [["Núcleo do piloto", "nucleo"], ["Congeladas", "congelada"]] as const) {
      const fromDoc = docSection(title);
      const fromCode = new Map(
        Object.entries(ROUTE_SCOPE).filter(([, v]) => v.scope === scope).map(([k, v]) => [k, v.group]),
      );
      expect(Object.fromEntries(fromDoc), title).toEqual(Object.fromEntries(fromCode));
    }
  });

  it("rotas filhas herdam o escopo do prefixo", () => {
    expect(routeScope("/academia/:courseId/:moduleId")?.scope).toBe("congelada");
    expect(routeScope("/ferramentas/:id")?.scope).toBe("congelada");
    expect(routeScope("/academiax")).toBeUndefined();
  });
});
