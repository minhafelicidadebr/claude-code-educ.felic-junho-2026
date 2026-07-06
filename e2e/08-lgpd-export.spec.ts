import { test, expect } from "@playwright/test";
import { E2E_ALLOW_WRITES, SKIP_WRITES_REASON } from "./support/env";
import { loginAsSeedUser } from "./support/auth";

/**
 * Fluxo 08 — Exportação LGPD (Bloco A Fase 3).
 * Cria uma lgpd_data_requests real (RPC request_lgpd_export) e dispara
 * a edge function lgpd-export-data para o usuário seed — requer
 * E2E_ALLOW_WRITES=true contra staging. Cobre até a criação da
 * solicitação (o processamento assíncrono do artefato fica fora do
 * escopo deste E2E).
 */
test.skip(!E2E_ALLOW_WRITES, SKIP_WRITES_REASON);

test.describe("Portal LGPD — /meus-dados", () => {
  test("solicita exportação de dados e ela aparece no histórico como pendente", async ({
    page,
  }) => {
    await loginAsSeedUser(page);
    await page.goto("/meus-dados");

    await expect(page.getByRole("heading", { name: "Meus Dados Pessoais" })).toBeVisible();

    await page.getByText("Exportar dados").click();

    const dialog = page.getByRole("dialog", { name: "Confirmar solicitação" });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Confirmar" }).click();

    await expect(dialog).not.toBeVisible({ timeout: 10_000 });
    await expect(page.getByText(/^export$/i).first()).toBeVisible({ timeout: 10_000 });
  });
});
