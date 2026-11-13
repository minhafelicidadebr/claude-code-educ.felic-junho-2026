import { describe, expect, it } from "vitest";
import { takeBlockedHttpRequests } from "./setup";

describe("bloqueio HTTP do harness de testes", () => {
  it("intercepta um destino externo sintético e registra só método e origem", async () => {
    const response = await fetch("https://mailer.invalid/send", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ recipient: "synthetic@example.invalid" }),
    });

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "blocked-test-egress" });
    expect(takeBlockedHttpRequests()).toEqual([{ method: "POST", origin: "https://mailer.invalid" }]);
  });
});
