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
 */
export const E2E_EMAIL = process.env.E2E_EMAIL;
export const E2E_PASSWORD = process.env.E2E_PASSWORD;
export const E2E_ALLOW_WRITES = process.env.E2E_ALLOW_WRITES === "true";

export const hasSeedUser = Boolean(E2E_EMAIL && E2E_PASSWORD);

export const SKIP_WRITES_REASON =
  "Requer E2E_ALLOW_WRITES=true + E2E_EMAIL/E2E_PASSWORD de um usuário seed em ambiente de staging dedicado (Bloco A Fase 5). Não roda contra o projeto Supabase atual para não escrever dados reais.";
