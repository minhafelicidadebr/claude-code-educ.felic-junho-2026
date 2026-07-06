import { test, expect } from "@playwright/test";
import { E2E_ALLOW_WRITES, SKIP_WRITES_REASON } from "./support/env";
import { loginAsSeedUser } from "./support/auth";

/**
 * Fluxo 06 — Missão coletiva (Bloco A Fase 3).
 * Ativa uma missão de capítulo real para a turma do usuário seed
 * (papel mentor/gestor) — requer E2E_ALLOW_WRITES=true contra staging
 * E que o usuário seed tenha uma turma vinculada (useClassTeam).
 */
test.skip(!E2E_ALLOW_WRITES, SKIP_WRITES_REASON);

test.describe("Missão coletiva — /missoes-coletivas", () => {
  test("mentor ativa uma missão do capítulo atual para a turma", async ({ page }) => {
    await loginAsSeedUser(page);
    await page.goto("/missoes-coletivas");

    const noTeamShowcase = page.getByText(/Sem turma vinculada/i);
    test.skip(
      await noTeamShowcase.isVisible().catch(() => false),
      "Usuário seed sem turma vinculada — provisionar turma (useClassTeam) no ambiente de staging antes de rodar este fluxo.",
    );

    await expect(page.getByRole("heading", { name: "Missões Coletivas" })).toBeVisible();

    await page.getByRole("button", { name: /Ativar Missão/i }).click();

    const ativarButtons = page.getByRole("button", { name: "Ativar" });
    const disponiveis = await ativarButtons.count();
    test.skip(disponiveis === 0, "Nenhuma missão de capítulo disponível para ativar (todas já ativas) — resultado válido, não há o que testar agora.");

    await ativarButtons.first().click();
    await expect(ativarButtons.first()).toHaveText(/Ativada/i, { timeout: 10_000 });
  });
});
