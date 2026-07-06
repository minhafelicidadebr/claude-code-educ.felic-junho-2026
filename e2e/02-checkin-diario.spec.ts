import { test, expect } from "@playwright/test";
import { E2E_ALLOW_WRITES, SKIP_WRITES_REASON } from "./support/env";
import { loginAsSeedUser } from "./support/auth";

/**
 * Fluxo 02 — Check-in diário (Bloco A Fase 3).
 * Escreve uma linha real em check_ins para o usuário seed — requer
 * E2E_ALLOW_WRITES=true contra staging.
 */
test.skip(!E2E_ALLOW_WRITES, SKIP_WRITES_REASON);

test.describe("Check-in diário — /checkin", () => {
  test("completa os 3 passos (humor, energia, nota) e registra o check-in", async ({ page }) => {
    await loginAsSeedUser(page);
    await page.goto("/checkin");

    // Passo 1: humor — se o check-in de hoje já existir (execução repetida
    // no mesmo dia), a página mostra o resumo em vez do wizard.
    const alreadyCheckedIn = await page
      .getByText(/Check-in de Hoje Completo/i)
      .isVisible()
      .catch(() => false);
    test.skip(alreadyCheckedIn, "Check-in de hoje já registrado para o usuário seed — reexecute amanhã ou com outro seed.");

    await expect(page.getByRole("heading", { name: /Como você está se sentindo\?/i })).toBeVisible();
    await page.getByRole("button", { name: "Ótimo" }).click();
    await page.getByRole("button", { name: "Continuar" }).click();

    // Passo 2: energia
    await expect(page.getByRole("heading", { name: /Como está sua energia\?/i })).toBeVisible();
    await page.getByRole("button", { name: "Energizado" }).click();
    await page.getByRole("button", { name: "Continuar" }).click();

    // Passo 3: nota (opcional) + envio
    await expect(page.getByRole("heading", { name: /Algo mais a adicionar\?/i })).toBeVisible();
    await page.getByPlaceholder(/Como foi seu dia/i).fill("Dia produtivo, gerado pelo E2E.");
    await page.getByRole("button", { name: /Registrar/i }).click();

    // Sucesso: tela de celebração imediata (+25 XP), antes do refetch
    // que mostraria o resumo "Check-in de Hoje Completo!".
    await expect(page.getByRole("heading", { name: "Parabéns!" })).toBeVisible({
      timeout: 10_000,
    });
    await expect(page.getByText("+25 XP ganhos pelo check-in diário")).toBeVisible();
  });
});
