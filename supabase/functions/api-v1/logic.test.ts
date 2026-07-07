/**
 * Bloco F — lógica pura do gateway (sem Deno, roda em vitest normal).
 */
import { describe, expect, it } from "vitest";
import {
  currentMinuteWindow,
  errorBody,
  extractPath,
  isKeyValid,
  keyScopes,
  matchCredentialVerifyPath,
  rateLimitHeaders,
} from "./logic";

describe("currentMinuteWindow — janela fixa por minuto", () => {
  it("trunca segundos e milissegundos, preservando o minuto", () => {
    const window = currentMinuteWindow(new Date("2026-07-06T12:34:59.999Z"));
    expect(window).toBe("2026-07-06T12:34:00.000Z");
  });

  it("dois instantes no mesmo minuto caem na mesma janela", () => {
    const a = currentMinuteWindow(new Date("2026-07-06T12:34:01Z"));
    const b = currentMinuteWindow(new Date("2026-07-06T12:34:58Z"));
    expect(a).toBe(b);
  });

  it("instantes em minutos diferentes caem em janelas diferentes", () => {
    const a = currentMinuteWindow(new Date("2026-07-06T12:34:59Z"));
    const b = currentMinuteWindow(new Date("2026-07-06T12:35:00Z"));
    expect(a).not.toBe(b);
  });
});

describe("keyScopes — tolera a forma legada { scopes: [...] } (mesma defesa de AdminApiKeys.tsx)", () => {
  it("array simples passa direto", () => {
    expect(keyScopes({ scopes: ["read:nr1", "read:wellbeing"] })).toEqual(["read:nr1", "read:wellbeing"]);
  });

  it("forma legada aninhada é desembrulhada", () => {
    expect(keyScopes({ scopes: { scopes: ["write:webhooks"] } })).toEqual(["write:webhooks"]);
  });

  it("valor ausente/malformado nunca lança, retorna array vazio", () => {
    expect(keyScopes({ scopes: null })).toEqual([]);
    expect(keyScopes({ scopes: undefined })).toEqual([]);
    expect(keyScopes({ scopes: "not-an-array" })).toEqual([]);
    expect(keyScopes({ scopes: {} })).toEqual([]);
  });
});

describe("isKeyValid — chave revogada ou expirada nunca autentica", () => {
  const now = new Date("2026-07-06T12:00:00Z");

  it("chave sem revoked_at nem expires_at é válida", () => {
    expect(isKeyValid({ revoked_at: null, expires_at: null }, now)).toBe(true);
  });

  it("qualquer revoked_at invalida, mesmo no passado distante ou futuro", () => {
    expect(isKeyValid({ revoked_at: "2020-01-01T00:00:00Z", expires_at: null }, now)).toBe(false);
    expect(isKeyValid({ revoked_at: "2099-01-01T00:00:00Z", expires_at: null }, now)).toBe(false);
  });

  it("expires_at no passado invalida; no futuro permanece válida", () => {
    expect(isKeyValid({ revoked_at: null, expires_at: "2026-07-01T00:00:00Z" }, now)).toBe(false);
    expect(isKeyValid({ revoked_at: null, expires_at: "2026-08-01T00:00:00Z" }, now)).toBe(true);
  });

  it("expires_at exatamente agora conta como expirada (<=, não <)", () => {
    expect(isKeyValid({ revoked_at: null, expires_at: now.toISOString() }, now)).toBe(false);
  });
});

describe("rateLimitHeaders — nunca reporta remaining negativo", () => {
  it("calcula remaining e reset corretamente dentro do limite", () => {
    const headers = rateLimitHeaders(60, 10, "2026-07-06T12:34:00.000Z");
    expect(headers["X-RateLimit-Limit"]).toBe("60");
    expect(headers["X-RateLimit-Remaining"]).toBe("49"); // 60 - 10 - 1 (esta própria requisição)
    expect(Number(headers["X-RateLimit-Reset"])).toBe(
      Math.floor(new Date("2026-07-06T12:35:00.000Z").getTime() / 1000),
    );
  });

  it("no limite exato ou acima, remaining nunca fica negativo", () => {
    expect(rateLimitHeaders(60, 60, "2026-07-06T12:34:00.000Z")["X-RateLimit-Remaining"]).toBe("0");
    expect(rateLimitHeaders(60, 999, "2026-07-06T12:34:00.000Z")["X-RateLimit-Remaining"]).toBe("0");
  });
});

describe("errorBody — envelope estável", () => {
  it("sempre inclui code, message e doc_url", () => {
    const body = errorBody("forbidden_scope", "Escopo necessário.", "https://docs.example");
    expect(body).toEqual({
      error: { code: "forbidden_scope", message: "Escopo necessário.", doc_url: "https://docs.example" },
    });
  });

  it("campos extras (ex.: required_scope) se mesclam sem sobrescrever os padrão", () => {
    const body = errorBody("forbidden_scope", "msg", "https://docs.example", { required_scope: "read:nr1" });
    expect(body.error.required_scope).toBe("read:nr1");
    expect(body.error.code).toBe("forbidden_scope");
  });
});

describe("extractPath — funciona local e via /functions/v1/api-v1", () => {
  it("extrai o path relativo quando invocado via prefixo completo da function", () => {
    expect(extractPath("/functions/v1/api-v1/v1/school")).toBe("/v1/school");
  });

  it("mantém o path como está quando já é relativo (teste local)", () => {
    expect(extractPath("/v1/school")).toBe("/v1/school");
  });
});

describe("matchCredentialVerifyPath", () => {
  it("extrai o credential_id de /v1/credentials/{id}/verify", () => {
    expect(matchCredentialVerifyPath("/v1/credentials/abc-123/verify")).toBe("abc-123");
  });

  it("retorna null para paths que não casam", () => {
    expect(matchCredentialVerifyPath("/v1/credentials/abc-123")).toBeNull();
    expect(matchCredentialVerifyPath("/v1/credentials/abc/123/verify")).toBeNull();
    expect(matchCredentialVerifyPath("/v1/school")).toBeNull();
  });
});
