import type { Page } from "@playwright/test";
import { E2E_EMAIL, E2E_PASSWORD } from "./env";

/** Login pelo formulário real de /auth, usando o usuário seed via env. */
export async function loginAsSeedUser(page: Page) {
  if (!E2E_EMAIL || !E2E_PASSWORD) {
    throw new Error(
      "E2E_EMAIL/E2E_PASSWORD não definidos — configure o usuário seed dedicado antes de chamar loginAsSeedUser().",
    );
  }
  await page.goto("/auth");
  await page.getByLabel("Email").fill(E2E_EMAIL);
  await page.getByLabel("Senha").fill(E2E_PASSWORD);
  await page.getByRole("button", { name: /Entrar na Rede/i }).click();
  await page.waitForURL("**/dashboard", { timeout: 15_000 });
}

/** Gera um e-mail único por execução — usado nos fluxos de signup (onboarding). */
export function uniqueTestEmail(prefix: string): string {
  return `${prefix}+${Date.now()}-${Math.floor(Math.random() * 10_000)}@e2e.florescer.test`;
}
