/**
 * Teste de CONTRATO da API pública v1: openapi/v1.yaml × implementação real
 * (supabase/functions/api-v1) × banco (migrations). O YAML se declara "não
 * aspiracional": este teste é o que garante isso. Se uma rota, escopo, código
 * de erro, enum ou campo divergir entre as três fontes, o CI falha.
 *
 * Sem dependência de parser YAML: o arquivo segue um layout fixo e as
 * extrações abaixo são deliberadamente estreitas (falham alto se o layout mudar).
 * Vive em scripts/ porque usa node:fs (tsconfig.app não tem tipos node).
 */
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { monthPeriodBounds } from "../supabase/functions/api-v1/logic";

const ROOT = process.cwd();
const spec = readFileSync(resolve(ROOT, "openapi/v1.yaml"), "utf8");
const handler = readFileSync(resolve(ROOT, "supabase/functions/api-v1/index.ts"), "utf8");
const logic = readFileSync(resolve(ROOT, "supabase/functions/api-v1/logic.ts"), "utf8");
const migrationsDir = resolve(ROOT, "supabase/migrations");
const migrations = readdirSync(migrationsDir)
  .filter((f) => f.endsWith(".sql"))
  .sort()
  .map((f) => readFileSync(resolve(migrationsDir, f), "utf8"))
  .join("\n");

/** Blocos de cada path do YAML: "/v1/x" -> texto até o próximo path ou components. */
function specPaths(): Map<string, string> {
  const body = spec.slice(spec.indexOf("\npaths:\n"), spec.indexOf("\ncomponents:\n"));
  const out = new Map<string, string>();
  const re = /^ {2}(\/v1\/[^:]+):\n/gm;
  const marks = [...body.matchAll(re)];
  marks.forEach((m, i) => {
    const end = i + 1 < marks.length ? marks[i + 1].index : body.length;
    out.set(m[1], body.slice(m.index, end));
  });
  return out;
}

/** Bloco de um schema em components.schemas. */
function schemaBlock(name: string): string {
  const start = spec.indexOf(`\n    ${name}:\n`);
  expect(start, `schema ${name} ausente no YAML`).toBeGreaterThan(-1);
  const rest = spec.slice(start + 1);
  const next = rest.slice(1).search(/\n {4}[A-Za-z0-9]+:\n/);
  return next === -1 ? rest : rest.slice(0, next + 1);
}

/** Propriedades de primeiro nível de um schema (indentação de 8 espaços). */
function schemaProps(name: string): string[] {
  return [...schemaBlock(name).matchAll(/^ {8}([a-z_]+):/gm)].map((m) => m[1]).sort();
}

function sqlEnum(type: string): string[] {
  const m = new RegExp(`CREATE TYPE public\\.${type} AS ENUM \\(([^)]*)\\)`).exec(migrations);
  expect(m, `enum ${type} ausente nas migrations`).not.toBeNull();
  return [...m![1].matchAll(/'([^']+)'/g)].map((x) => x[1]).sort();
}

function yamlEnum(schema: string, field: string): string[] {
  const m = new RegExp(`${field}: \\{[^}]*enum: \\[([^\\]]*)\\]`).exec(schemaBlock(schema));
  expect(m, `${schema}.${field} sem enum`).not.toBeNull();
  return m![1].split(",").map((s) => s.trim()).sort();
}

/** Rotas implementadas no handler, com o escopo exigido (ou null). */
function implementedRoutes(): Map<string, string | null> {
  const out = new Map<string, string | null>();
  const branches = handler.split(/\} else if \(|if \(path ===/).slice(1);
  for (const b of branches) {
    const literal = /^\s*"?(\/v1\/[^"]+)" && req\.method === "GET"/.exec(b) ??
      /path === "(\/v1\/[^"]+)" && req\.method === "GET"/.exec(b);
    const isCred = /^matchCredentialVerifyPath\(path\) && req\.method === "GET"/.test(b);
    const path = literal?.[1] ?? (isCred ? "/v1/credentials/{id}/verify" : null);
    if (!path) continue;
    const scope = /requireScope\("([^"]+)"\)/.exec(b.split("} else")[0]);
    out.set(path, scope ? scope[1] : null);
  }
  return out;
}

describe("contrato api-v1: rotas e escopos", () => {
  const paths = specPaths();
  const routes = implementedRoutes();

  it("o YAML documenta exatamente as rotas implementadas (nem mais, nem menos)", () => {
    expect([...paths.keys()].sort()).toEqual([...routes.keys()].sort());
    expect(routes.size).toBe(5); // o próprio YAML afirma "exatamente os 5 endpoints"
  });

  it("o escopo exigido no YAML é o mesmo que o handler checa", () => {
    for (const [path, block] of paths) {
      const declared = /security: \[\{ ApiKeyAuth: \[([^\]]*)\] \}\]/.exec(block)?.[1] ?? null;
      expect(declared || null, path).toBe(routes.get(path));
    }
  });

  it("toda rota documenta 401 e 429; rota com escopo documenta 403", () => {
    for (const [path, block] of paths) {
      expect(block, path).toContain('"401":');
      expect(block, path).toContain('"429":');
      if (routes.get(path)) expect(block, path).toContain('"403":');
    }
  });

  it("todo escopo usado pelo handler aparece na lista de escopos do securityScheme", () => {
    const scheme = spec.slice(spec.indexOf("securitySchemes:"), spec.indexOf("\n  responses:"));
    for (const scope of new Set([...routes.values()].filter(Boolean))) {
      expect(scheme, scope!).toContain(scope!);
    }
  });
});

describe("contrato api-v1: envelope de erro", () => {
  it("o enum Error.code do YAML é idêntico ao tipo ErrorCode de logic.ts", () => {
    const union = /export type ErrorCode =([^;]+);/.exec(logic)![1];
    const codes = [...union.matchAll(/"([a-z_]+)"/g)].map((m) => m[1]).sort();
    const yaml = /code:\n\s+type: string\n\s+enum: \[([^\]]*)\]/.exec(spec)![1]
      .split(",").map((s) => s.trim()).sort();
    expect(yaml).toEqual(codes);
  });

  it("o handler só emite códigos de erro previstos no contrato", () => {
    const used = new Set([...handler.matchAll(/errorResponse\("([a-z_]+)"/g)].map((m) => m[1]));
    used.add("rate_limited"); // emitido via errorBody direto
    const yaml = /code:\n\s+type: string\n\s+enum: \[([^\]]*)\]/.exec(spec)![1];
    for (const code of used) expect(yaml, code).toContain(code);
  });
});

describe("contrato api-v1: schemas × banco", () => {
  it("School tem exatamente as colunas que handleGetSchool seleciona", () => {
    const sel = /from\("school_nodes"\)\s*\.select\("([^"]+)"\)/.exec(handler)![1];
    expect(schemaProps("School")).toEqual(sel.split(",").map((s) => s.trim()).sort());
  });

  it("Nr1InventoryItem tem exatamente as colunas que handleNr1Inventory seleciona", () => {
    const sel = /from\("nr1_action_plans"\)\s*\.select\("([^"]+)"\)/.exec(handler)![1];
    expect(schemaProps("Nr1InventoryItem")).toEqual(sel.split(",").map((s) => s.trim()).sort());
  });

  it("enums de status e prioridade do NR-1 batem com os tipos do Postgres", () => {
    expect(yamlEnum("Nr1InventoryItem", "status")).toEqual(sqlEnum("nr1_action_status"));
    expect(yamlEnum("Nr1InventoryItem", "priority")).toEqual(sqlEnum("nr1_action_priority"));
  });

  it("WellbeingIndex tem exatamente as chaves que a RPC devolve", () => {
    const fn = migrations.slice(migrations.lastIndexOf("CREATE OR REPLACE FUNCTION public.get_wellbeing_index_v1"));
    const body = fn.slice(0, fn.indexOf("$$;"));
    const keys = new Set([...body.matchAll(/'([a-z_]+)',/g)].map((m) => m[1]));
    expect(schemaProps("WellbeingIndex")).toEqual([...keys].sort());
  });

  it("o limiar de k-anonimato documentado (8) é o mesmo da RPC", () => {
    const fn = migrations.slice(migrations.lastIndexOf("CREATE OR REPLACE FUNCTION public.get_wellbeing_index_v1"));
    const k = /v_n < (\d+)/.exec(fn)![1];
    expect(spec).toContain(`menor que ${k}`);
    expect(schemaBlock("WellbeingIndex")).toContain(`respondents < ${k}`);
  });

  it("Nr1Summary tem exatamente as chaves que a RPC devolve", () => {
    const fn = migrations.slice(migrations.lastIndexOf("CREATE OR REPLACE FUNCTION public.get_nr1_summary_v1"));
    const body = fn.slice(0, fn.indexOf("$$;"));
    const ret = body.slice(body.lastIndexOf("jsonb_build_object("));
    const keys = [...ret.matchAll(/'([a-z_]+)',/g)].map((m) => m[1]).sort();
    expect(schemaProps("Nr1Summary")).toEqual(keys);
  });
});

describe("monthPeriodBounds — período YYYY-MM vira limites inclusivos (RPC usa BETWEEN)", () => {
  it("o fim é o último dia do mês, nunca o dia 1 do mês seguinte", () => {
    expect(monthPeriodBounds("2026-06")).toEqual({ start: "2026-06-01", end: "2026-06-30" });
    expect(monthPeriodBounds("2026-12")).toEqual({ start: "2026-12-01", end: "2026-12-31" });
  });

  it("respeita ano bissexto", () => {
    expect(monthPeriodBounds("2028-02")?.end).toBe("2028-02-29");
    expect(monthPeriodBounds("2027-02")?.end).toBe("2027-02-28");
  });

  it("formato inválido ou mês fora de 1..12 retorna null (RPC usa o default)", () => {
    for (const p of [null, "", "2026-6", "2026-13", "2026-00", "junho"]) {
      expect(monthPeriodBounds(p), String(p)).toBeNull();
    }
  });
});
