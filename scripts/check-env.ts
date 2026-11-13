/**
 * check-env — Bloco A Fase 5.
 *
 * Roda em duas etapas via package.json (prebuild/postbuild):
 *
 *   prebuild  — bloqueia credenciais privadas em variáveis VITE_
 *               (assertPublicEnvironment) e qualquer VITE_ que decodifique
 *               como JWT com role="service_role" — exporia bypass total de
 *               RLS no bundle do cliente. NÃO valida destino/URL/projeto:
 *               isso é feito por assertBuildTarget em vite.config.ts, que
 *               tem o sinal confiável do build gerenciado e falha antes de
 *               gerar qualquer artefato.
 *
 *   postbuild — se dist/ existir, varre os arquivos .js gerados
 *               procurando o valor literal de qualquer variável de
 *               ambiente cujo nome contenha SERVICE_ROLE (prefixada
 *               ou não com VITE_) — rede de segurança adicional caso
 *               a chave tenha entrado no bundle por outro caminho
 *               (import direto, config compartilhada, etc.).
 *
 * Sem --stage (`bun run check-env`): validação completa — variáveis
 * obrigatórias, destino/URL/projeto (resolveSupabaseConfig) e service_role.
 *
 * Uso: bun run scripts/check-env.ts [--stage=prebuild|postbuild]
 */

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { loadEnv } from "vite";
import { resolveSupabaseConfig, assertPublicEnvironment } from "../src/integrations/supabase/config";

const REQUIRED_VARS = ["VITE_SUPABASE_URL", "VITE_SUPABASE_PUBLISHABLE_KEY"];

function fail(message: string): never {
  console.error(`\n[check-env] ❌ ${message}\n`);
  process.exit(1);
}

function ok(message: string) {
  console.log(`[check-env] ✅ ${message}`);
}

/** Decodifica o payload de um JWT sem validar assinatura — suficiente
 * para ler a claim `role` e detectar service_role acidentalmente
 * exposta. Retorna null se o valor não parecer um JWT. */
function decodeJwtPayload(value: string): Record<string, unknown> | null {
  const parts = value.split(".");
  if (parts.length !== 3) return null;
  try {
    const payload = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = payload + "=".repeat((4 - (payload.length % 4)) % 4);
    return JSON.parse(Buffer.from(padded, "base64").toString("utf-8"));
  } catch {
    return null;
  }
}

function checkRequiredVars() {
  const env = { ...loadEnv(process.env.GAME_BUILD_TARGET ?? 'production', process.cwd(), ''), ...process.env };
  try {
    assertPublicEnvironment(env);
    resolveSupabaseConfig(env);
  } catch (error) { fail((error as Error).message); }
  ok(`Variáveis obrigatórias presentes: ${REQUIRED_VARS.join(", ")}`);
}

function checkNoPrivateCredentials() {
  const env = { ...loadEnv(process.env.GAME_BUILD_TARGET ?? 'production', process.cwd(), ''), ...process.env };
  try { assertPublicEnvironment(env); } catch (error) { fail((error as Error).message); }
  ok("Nenhuma credencial privada em variáveis VITE_");
}

function checkNoServiceRoleInClientVars() {
  const viteVars = Object.entries(process.env).filter(([name]) =>
    name.startsWith("VITE_"),
  );
  for (const [name, value] of viteVars) {
    if (!value) continue;
    const payload = decodeJwtPayload(value);
    if (payload?.role === "service_role") {
      fail(
        `${name} contém uma chave service_role! Variáveis VITE_ são embutidas no bundle do cliente e ficam visíveis a qualquer visitante — isso é bypass total de RLS exposto publicamente. Remova esta variável do prefixo VITE_ e mova para uma edge function (Deno.env.get). Rotacione a chave imediatamente (ver docs/security/environment-policy.md).`,
      );
    }
  }
  ok(`Nenhuma variável VITE_ contém uma chave service_role (${viteVars.length} verificadas)`);
}

function walkJsFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) out.push(...walkJsFiles(full));
    else if (entry.endsWith(".js")) out.push(full);
  }
  return out;
}

function checkBundleForServiceRoleLiteral() {
  let distStat;
  try {
    distStat = statSync("dist");
  } catch {
    console.log("[check-env] dist/ não existe ainda — pulando varredura do bundle (rode após o build).");
    return;
  }
  if (!distStat.isDirectory()) return;

  const suspects = Object.entries(process.env).filter(
    ([name, value]) => name.includes("SERVICE_ROLE") && !!value && value.length > 10,
  );
  if (suspects.length === 0) {
    ok("Nenhuma variável SERVICE_ROLE no ambiente de build para verificar contra o bundle.");
    return;
  }

  const files = walkJsFiles("dist");
  for (const [name, value] of suspects) {
    for (const file of files) {
      const content = readFileSync(file, "utf-8");
      if (content.includes(value!)) {
        fail(
          `O valor de ${name} foi encontrado literalmente em ${file}! Isso significa que a chave vazou para o bundle do cliente por algum caminho fora das variáveis VITE_. Investigue imports, configs compartilhadas ou strings hardcoded antes de publicar.`,
        );
      }
    }
  }
  ok(`Bundle (${files.length} arquivos .js) livre dos valores de: ${suspects.map(([n]) => n).join(", ")}`);
}

// Sem --stage (uso manual `bun run check-env`) = validação completa.
const stage = process.argv.find((a) => a.startsWith("--stage="))?.split("=")[1] ?? "full";

if (stage === "postbuild") {
  checkBundleForServiceRoleLiteral();
} else if (stage === "prebuild") {
  // O hook prebuild roda antes do Vite e não vê o sinal confiável de build
  // gerenciado (--config .lovable/preview-supabase.config.ts). Aqui só se
  // bloqueiam vazamentos; destino/URL/projeto são validados por
  // assertBuildTarget em vite.config.ts, antes de qualquer artefato.
  checkNoPrivateCredentials();
  checkNoServiceRoleInClientVars();
} else {
  checkRequiredVars();
  checkNoServiceRoleInClientVars();
}
