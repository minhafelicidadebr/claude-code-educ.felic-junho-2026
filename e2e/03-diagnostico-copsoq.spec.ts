import { test, expect } from "@playwright/test";
import { E2E_ALLOW_WRITES, SKIP_WRITES_REASON } from "./support/env";
import { loginAsSeedUser } from "./support/auth";

/**
 * Fluxo 03 — Diagnóstico COPSOQ (Bloco A Fase 3).
 * Submete um diagnostic_results real para o usuário seed — requer
 * E2E_ALLOW_WRITES=true contra staging.
 *
 * Responde sempre a primeira opção de escala (valor mais baixo) —
 * não valida o cálculo do score (isso já está coberto pelos testes
 * unitários de classifyTercil em src/lib/copsoq-constants.test.ts),
 * só que o fluxo completo de UI não quebra até o relatório.
 */
test.skip(!E2E_ALLOW_WRITES, SKIP_WRITES_REASON);

test.describe("Diagnóstico COPSOQ — /diagnosticos/copsoq-iii", () => {
  test("responde todas as perguntas e chega ao relatório COPSOQ", async ({ page }) => {
    await loginAsSeedUser(page);
    await page.goto("/diagnosticos/copsoq-iii");

    await expect(page.getByRole("heading", { name: "COPSOQ II Brasil" })).toBeVisible();
    await page.getByRole("button", { name: /Iniciar Diagnóstico/i }).click();

    // Cada pergunta renderiza 5 botões de escala (1 a 5); clicamos
    // sempre o primeiro. O componente avança automaticamente para a
    // próxima pergunta. Filtra por getByRole+conteúdo do valor
    // (nunca por classe CSS), já que o rótulo textual varia por
    // scaleType.
    const finishedHeading = page.getByText(/Avaliação COPSOQ Completa!/i);
    for (let i = 0; i < 45 && !(await finishedHeading.isVisible().catch(() => false)); i++) {
      const scaleButtons = page
        .getByRole("button")
        .filter({ has: page.getByText(/^[1-5]$/, { exact: true }) });
      const count = await scaleButtons.count();
      if (count === 0) break;
      await scaleButtons.first().click();
      await page.waitForTimeout(150);
    }

    await expect(finishedHeading).toBeVisible({ timeout: 15_000 });

    // Relatório: radar das dimensões + base científica citada.
    await expect(page.getByText(/COPSOQ Brasil/i)).toBeVisible();
  });
});
