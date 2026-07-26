/**
 * Credenciais do usuário seed dedicado — SEMPRE via env, nunca hardcode
 * (regra explícita do Bloco A Fase 3).
 *
 * E2E_ALLOW_WRITES é o portão de segurança: enquanto não houver um
 * projeto Supabase de staging separado (Bloco A Fase 5), os specs que
 * criam conta, enviam convite, submetem diagnóstico, ativam missão,
 * emitem credencial ou pedem export LGPD ficam com skip explícito —
 * eles rodam de verdade (e viram gate de CI) assim que o ambiente de
 * staging existir e as três variáveis abaixo forem exportadas.
 *
 * Onda 2 do Plano Master Plus: a flag sozinha não basta mais — alguém
 * setar E2E_ALLOW_WRITES=true por engano (ou copiando um .env errado)
 * não é mais suficiente pra escrever de verdade. O guard multi-sinal
 * (project ref + allowlist + modo de produto) também precisa passar.
 */
import { checkNonProductionEnvironment } from "../../scripts/lib/assert-non-production";

export const E2E_EMAIL = process.env.E2E_EMAIL;
export const E2E_PASSWORD = process.env.E2E_PASSWORD;

const explicitWritesFlag = process.env.E2E_ALLOW_WRITES === "true";
const envCheck = checkNonProductionEnvironment({ requireProductMode: "demo" });

export const E2E_ALLOW_WRITES = explicitWritesFlag && envCheck.ok;

export const hasSeedUser = Boolean(E2E_EMAIL && E2E_PASSWORD);

export const SKIP_WRITES_REASON = !explicitWritesFlag
  ? "Requer E2E_ALLOW_WRITES=true + E2E_EMAIL/E2E_PASSWORD de um usuário seed em ambiente de staging dedicado (Bloco A Fase 5). Não roda contra o projeto Supabase atual para não escrever dados reais."
  : envCheck.ok
    ? ""
    : `E2E_ALLOW_WRITES=true, mas o ambiente não passou na verificação multi-sinal (assert-non-production): ${envCheck.reasons.join("; ")}`;
