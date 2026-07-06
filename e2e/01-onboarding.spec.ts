import { test, expect } from "@playwright/test";
import { E2E_ALLOW_WRITES, SKIP_WRITES_REASON } from "./support/env";
import { uniqueTestEmail } from "./support/auth";

/**
 * Fluxo 01 — Onboarding (Bloco A Fase 3).
 *
 * Diferente dos demais fluxos (que reusam o usuário seed), onboarding
 * por definição exige uma conta que AINDA não completou o wizard —
 * por isso cria uma conta nova por execução (e-mail único por
 * timestamp) em vez de reusar E2E_EMAIL. Mesmo assim fica atrás do
 * gate E2E_ALLOW_WRITES: cada execução cria uma conta real.
 */
test.skip(!E2E_ALLOW_WRITES, SKIP_WRITES_REASON);

test.describe("Onboarding — cadastro até 'Começar Jornada!'", () => {
  test("nova conta completa o wizard e chega ao dashboard", async ({ page }) => {
    const email = uniqueTestEmail("onboarding");
    const password = "SenhaE2E!2026";

    await page.goto("/auth?mode=signup");

    await page.getByLabel("Nome Completo *").fill("Estudante E2E");
    await page.getByLabel("Email *").fill(email);
    await page.getByLabel("Senha *").fill(password);
    await page.getByLabel("Confirmar Senha *").fill(password);

    await page.getByRole("button", { name: /Criar Conta/i }).click();

    await page.waitForURL("**/onboarding", { timeout: 20_000 });

    // Wizard genérico: avança clicando "Continuar", preenchendo o
    // primeiro select/campo obrigatório de cada passo, até a tela final.
    const finalButton = page.getByRole("button", { name: /Começar Jornada!/i });
    for (let step = 0; step < 10 && !(await finalButton.isVisible()); step++) {
      const selects = page.getByRole("combobox");
      const selectCount = await selects.count();
      for (let i = 0; i < selectCount; i++) {
        const select = selects.nth(i);
        if ((await select.textContent())?.includes("Selecione")) {
          await select.click();
          await page.getByRole("option").first().click();
        }
      }

      const continueButton = page.getByRole("button", { name: /^Continuar$/i });
      if (await continueButton.isEnabled().catch(() => false)) {
        await continueButton.click();
        await page.waitForTimeout(300);
      } else {
        break;
      }
    }

    await expect(finalButton).toBeVisible({ timeout: 10_000 });
    await finalButton.click();

    await page.waitForURL("**/dashboard", { timeout: 15_000 });
    await expect(page).toHaveURL(/\/dashboard/);
  });
});
