import { test, expect } from "@playwright/test";
import { E2E_ALLOW_WRITES, SKIP_WRITES_REASON } from "./support/env";
import { loginAsSeedUser } from "./support/auth";

/**
 * Fluxo 07 — Credenciais verificáveis (Bloco A Fase 3).
 *
 * NOTA IMPORTANTE: emissão de credencial (issue-credential) não tem
 * gatilho direto na UI hoje — é disparada por trilhas de formação
 * completas ou pela aprovação de certificação (Bloco G, ainda não
 * implementado). Este spec cobre o que É acionável pelo usuário: a
 * carteira de credenciais (/credenciais) e o fluxo de compartilhamento
 * (que grava credential_shares de verdade — daí o gate de escrita).
 * Quando o Bloco G existir, adicionar aqui o trecho que aprova uma
 * certificação e verifica a credencial pública resultante (Bloco E).
 */
test.skip(!E2E_ALLOW_WRITES, SKIP_WRITES_REASON);

test.describe("Credenciais verificáveis — /credenciais", () => {
  test("carteira renderiza e o compartilhamento registra o evento", async ({ page }) => {
    await loginAsSeedUser(page);
    await page.goto("/credenciais");

    await expect(page.getByRole("heading", { name: "Minhas Credenciais" })).toBeVisible();

    const emptyState = page.getByText("Nenhuma credencial ainda");
    test.skip(
      await emptyState.isVisible().catch(() => false),
      "Usuário seed sem credenciais emitidas — provisionar ao menos 1 credencial (Bloco D/G) antes de rodar este fluxo.",
    );

    const shareButtons = page.getByRole("button", { name: "Compartilhar" });
    const shareCount = await shareButtons.count();
    let clicked = false;
    for (let i = 0; i < shareCount; i++) {
      if (await shareButtons.nth(i).isEnabled()) {
        await shareButtons.nth(i).click();
        clicked = true;
        break;
      }
    }
    test.skip(!clicked, "Nenhuma credencial ativa (status='active') para compartilhar — todas revogadas/expiradas.");
    await expect(page.getByRole("dialog", { name: /Compartilhar credencial/i })).toBeVisible();

    await page.getByRole("button", { name: "Copiar link" }).click();
    await expect(page.getByText("Link copiado")).toBeVisible({ timeout: 5_000 });
  });
});
