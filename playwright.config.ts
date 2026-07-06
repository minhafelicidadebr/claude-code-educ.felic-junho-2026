import { defineConfig, devices } from "@playwright/test";

/**
 * Bloco A Fase 3 — E2E dos 8 fluxos críticos.
 *
 * Por padrão os specs rodam contra o servidor de dev local, subindo-o
 * automaticamente (webServer). Para apontar a um ambiente de staging
 * dedicado, defina E2E_BASE_URL — nesse caso o webServer local é
 * desativado (o alvo já é externo).
 *
 * Fluxos que ESCREVEM dados reais (onboarding, check-in, diagnóstico,
 * convite, missão, credencial, LGPD export) só executam com
 * E2E_ALLOW_WRITES=true — ver e2e/support/env.ts. Isso protege o
 * projeto Supabase configurado em .env (hoje sem separação dev/staging/
 * prod — Bloco A Fase 5 ainda não executada) contra escrita acidental
 * de dados de teste.
 */
const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:8080";
const usesLocalServer = !process.env.E2E_BASE_URL;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["html", { open: "never" }], ["list"]],
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: usesLocalServer
    ? {
        command: "bun run dev",
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      }
    : undefined,
});
