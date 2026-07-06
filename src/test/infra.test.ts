/**
 * Teste de fumaça da infraestrutura do Bloco A (Fase 1).
 * Se este arquivo falha, nenhum outro teste é confiável.
 */
import { beforeEach, describe, expect, it } from "vitest";
import {
  makeCheckIn,
  makeCredential,
  makeDiagnosticResult,
  makeOrganization,
  makeProfile,
  makeSeason,
  resetFactorySeq,
} from "./factories";
import { createSupabaseMock } from "./mocks/supabase";

beforeEach(() => resetFactorySeq());

describe("factories", () => {
  it("geram registros válidos com IDs determinísticos", () => {
    expect(makeOrganization().id).toBe("org-1");
    expect(makeProfile().id).toBe("profile-2");
    expect(makeCheckIn().mood).toBe(7);
    expect(makeDiagnosticResult().survey_id).toBe("copsoq-ii-short");
    expect(makeCredential().status).toBe("valid");
    expect(makeSeason().phase).toBe("mensurar");
  });

  it("aceitam overrides sem perder os defaults", () => {
    const checkIn = makeCheckIn({ mood: 2, user_id: "aluno-x" });
    expect(checkIn.mood).toBe(2);
    expect(checkIn.user_id).toBe("aluno-x");
    expect(checkIn.energy).toBe(6);
  });

  it("duas execuções com reset produzem os mesmos IDs (reprodutibilidade)", () => {
    const first = makeCheckIn().id;
    resetFactorySeq();
    expect(makeCheckIn().id).toBe(first);
  });
});

describe("supabase mock", () => {
  it("resolve cadeia from().select().in().order().limit() com filtros reais", async () => {
    const client = createSupabaseMock({
      diagnostic_results: [
        makeDiagnosticResult({ survey_id: "copsoq-ii-short", completed_at: "2026-01-01" }),
        makeDiagnosticResult({ survey_id: "copsoq-ii-short", completed_at: "2026-06-01" }),
        makeDiagnosticResult({ survey_id: "outro-survey" }),
      ],
    });

    const { data, error } = await client
      .from("diagnostic_results")
      .select("id, survey_id, completed_at")
      .in("survey_id", ["copsoq-ii-short"])
      .order("completed_at", { ascending: false })
      .limit(1000);

    expect(error).toBeNull();
    expect(data).toHaveLength(2);
    expect((data as { completed_at: string }[])[0].completed_at).toBe("2026-06-01");
  });

  it("single() em resultado vazio retorna erro PGRST116 como o client real", async () => {
    const client = createSupabaseMock();
    const { data, error } = await client
      .from("profiles")
      .select()
      .eq("user_id", "inexistente")
      .single();

    expect(data).toBeNull();
    expect(error?.code).toBe("PGRST116");
  });

  it("registra mutações para asserção", async () => {
    const client = createSupabaseMock();
    await client.from("check_ins").insert({ mood: 8, energy: 7, user_id: "u1" });

    expect(client.mutations.check_ins).toHaveLength(1);
    expect(client.mutations.check_ins[0][0].mood).toBe(8);
  });
});

describe("msw", () => {
  it("bloqueia requisições não mockadas ao Supabase", async () => {
    const res = await fetch(
      "https://test-project.supabase.co/rest/v1/check_ins",
    );
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.error).toBe("unmocked-supabase-request");
  });
});

describe("browser mocks", () => {
  it("matchMedia e IntersectionObserver disponíveis no jsdom", () => {
    expect(window.matchMedia("(prefers-reduced-motion: reduce)").matches).toBe(false);
    expect(new IntersectionObserver(() => {})).toBeDefined();
  });
});
