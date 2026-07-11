/**
 * useComplianceScore — prioridade 1 do Bloco A Fase 2.
 * É o hook que carrega compliance NR-1: cada número exibido no painel
 * da direção sai daqui. Os valores esperados abaixo são a aplicação
 * manual das fórmulas dos 5 motores (Comitê v3.0) — se uma fórmula
 * mudar, este teste deve mudar junto, conscientemente.
 */
import { describe, expect, it, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { createQueryWrapper } from "@/test/utils";
import { createSupabaseMock, type SupabaseMock } from "@/test/mocks/supabase";
import { makeDiagnosticResult } from "@/test/factories";
import { COPSOQ_SURVEY_IDS } from "@/lib/copsoq-constants";

const mocks = vi.hoisted(() => ({
  client: null as unknown,
  org: { id: "org-aurora" } as { id: string } | null,
}));

vi.mock("@/integrations/supabase/client", () => ({
  get supabase() {
    return mocks.client;
  },
}));

vi.mock("@/hooks/useOrganization", () => ({
  useOrganization: () => ({ org: mocks.org }),
}));

import { useComplianceScore } from "./useComplianceScore";

const daysAgo = (n: number) =>
  new Date(Date.now() - n * 86400_000).toISOString();

/** n respostas COPSOQ de usuários distintos, com data controlada. */
function copsoqResponses(n: number, opts: { completedDaysAgo?: number } = {}) {
  return Array.from({ length: n }, (_, i) =>
    makeDiagnosticResult({
      user_id: `resp-${i}`,
      survey_id: COPSOQ_SURVEY_IDS.CURTA,
      completed_at: daysAgo(opts.completedDaysAgo ?? 10),
    }),
  );
}

function orgMembers(n: number, orgId = "org-aurora") {
  return Array.from({ length: n }, (_, i) => ({
    id: `member-${i}`,
    org_id: orgId,
    user_id: `resp-${i}`,
  }));
}

function evidenceItems(total: number, approved: number) {
  return Array.from({ length: total }, (_, i) => ({
    id: `ev-${i}`,
    status: i < approved ? "approved" : "pending",
    created_at: daysAgo(5),
  }));
}

function setup(fixtures: Parameters<typeof createSupabaseMock>[0]) {
  const client = createSupabaseMock(fixtures) satisfies SupabaseMock;
  // Onda 3: o hook lê participação via RPC agregada (k-anon) em vez de
  // linhas de diagnostic_results — o mock deriva os contadores das
  // MESMAS fixtures, então os valores esperados dos motores não mudam.
  // Replica o filtro server-side da RPC: só a família COPSOQ conta.
  const rows = (
    (fixtures?.diagnostic_results ?? []) as Array<{
      user_id: string;
      survey_id?: string;
      completed_at: string;
    }>
  ).filter((r) => String(r.survey_id ?? "").toLowerCase().includes("copsoq"));
  const ninetyDaysAgo = Date.now() - 90 * 86400_000;
  client.rpc.mockImplementation(async (fn: string) =>
    fn === "get_copsoq_participation"
      ? {
          data: [
            {
              total_responses: rows.length,
              unique_respondents: new Set(rows.map((r) => r.user_id)).size,
              responses_90d: rows.filter(
                (r) => new Date(r.completed_at).getTime() >= ninetyDaysAgo,
              ).length,
            },
          ],
          error: null,
        }
      : { data: null, error: null },
  );
  mocks.client = client;
  return renderHook(() => useComplianceScore(), {
    wrapper: createQueryWrapper(),
  });
}

describe("useComplianceScore — escola ativa (10 respondentes / 20 membros / 6 evidências, 4 aprovadas)", () => {
  it("computa os 5 motores, o global ponderado e a defensabilidade (elo mais fraco)", async () => {
    const { result } = setup({
      diagnostic_results: copsoqResponses(10),
      org_members: orgMembers(20),
      evidence_items: evidenceItems(6, 4),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    const scores = Object.fromEntries(
      result.current.motorScores.map((m) => [m.motorSlug, m.score]),
    );

    // taxa de resposta = 10/20 = 50%
    // M1 = 50×0,4 + 100×0,25 + 100×0,2 + 100×0,15 = 80
    expect(scores.mensurar).toBe(80);
    // M2 = 100×0,4 + 100×0,3 + 100×0,15 + 100×0,15 = 100 (≥10 respondentes)
    expect(scores.entender).toBe(100);
    // M3 = 100×0,4 + 100×0,3 + 100×0,2 + (4/6×100)×0,1 ≈ 97
    expect(scores.transformar).toBe(97);
    // M4 = 100×0,3 + 50×0,3 + 100×0,2 + 80×0,2 = 81
    expect(scores.educar).toBe(81);
    // M5 = 80×0,3 + 100×0,3 + (4/5×100)×0,2 + 100×0,2 = 90
    expect(scores.governar).toBe(90);

    // global = 80×0,2 + 100×0,2 + 97×0,25 + 81×0,15 + 90×0,2 = 90
    expect(result.current.globalScore).toBe(90);
    // defensabilidade = min(M1, M2, M3)
    expect(result.current.defensabilidade).toBe(80);
    expect(result.current.hasData).toBe(true);
    expect(result.current.error).toBeNull();
  });

  it("não emite alertas quando todos os motores estão saudáveis", async () => {
    const { result } = setup({
      diagnostic_results: copsoqResponses(10),
      org_members: orgMembers(20),
      evidence_items: evidenceItems(6, 4),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    for (const motor of result.current.motorScores) {
      expect(motor.alertas).toEqual([]);
    }
  });
});

describe("useComplianceScore — alertas de risco", () => {
  it("taxa de resposta <30% dispara alerta amostral no Motor 1", async () => {
    const { result } = setup({
      diagnostic_results: copsoqResponses(2),
      org_members: orgMembers(50),
      evidence_items: evidenceItems(6, 4),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    const m1 = result.current.motorScores.find((m) => m.motorId === 1)!;
    expect(m1.alertas).toContain(
      "Taxa de resposta abaixo de 30% — risco amostral",
    );
  });

  it("sem evidências, Motor 3 zera e alerta risco em auditoria", async () => {
    const { result } = setup({
      diagnostic_results: copsoqResponses(10),
      org_members: orgMembers(20),
      evidence_items: [],
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    const m3 = result.current.motorScores.find((m) => m.motorId === 3)!;
    expect(m3.score).toBe(0);
    expect(m3.alertas).toContain(
      "Sem evidências de intervenção — risco em auditoria",
    );
    // defensabilidade = min(M1, M2, M3) = 0: sem evidência não há prontidão
    expect(result.current.defensabilidade).toBe(0);
  });
});

describe("useComplianceScore — tendência (janela de 90 dias)", () => {
  it("crescimento de respostas recentes marca Motor 1 como 'up'", async () => {
    const { result } = setup({
      diagnostic_results: [
        ...copsoqResponses(10, { completedDaysAgo: 10 }),
        ...Array.from({ length: 2 }, (_, i) =>
          makeDiagnosticResult({
            user_id: `old-${i}`,
            survey_id: COPSOQ_SURVEY_IDS.CURTA,
            completed_at: daysAgo(200),
          }),
        ),
      ],
      org_members: orgMembers(20),
      evidence_items: evidenceItems(6, 4),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    const m1 = result.current.motorScores.find((m) => m.motorId === 1)!;
    expect(m1.tendencia).toBe("up");
  });

  it("queda de respostas recentes marca Motor 1 como 'down'", async () => {
    const { result } = setup({
      diagnostic_results: [
        ...copsoqResponses(2, { completedDaysAgo: 10 }),
        ...Array.from({ length: 10 }, (_, i) =>
          makeDiagnosticResult({
            user_id: `old-${i}`,
            survey_id: COPSOQ_SURVEY_IDS.CURTA,
            completed_at: daysAgo(200),
          }),
        ),
      ],
      org_members: orgMembers(20),
      evidence_items: evidenceItems(6, 4),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    const m1 = result.current.motorScores.find((m) => m.motorId === 1)!;
    expect(m1.tendencia).toBe("down");
  });
});

describe("useComplianceScore — org sem dados (score honesto)", () => {
  it("retorna 0 em TODOS os motores e no global — nunca default positivo", async () => {
    const { result } = setup({
      diagnostic_results: [],
      org_members: [],
      evidence_items: [],
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    // Antes do fix, uma org vazia recebia M1=35, M4=50 e global≈18
    // por componentes hardcoded em 100 (anonimização, trilhas, IA).
    // Auditoria de compliance não aceita maturidade sem uso.
    for (const motor of result.current.motorScores) {
      expect(motor.score).toBe(0);
    }
    expect(result.current.globalScore).toBe(0);
    expect(result.current.defensabilidade).toBe(0);
    expect(result.current.hasData).toBe(false);
  });
});

describe("useComplianceScore — surveys fora da família COPSOQ", () => {
  it("ignora diagnósticos de outros instrumentos no cálculo", async () => {
    const { result } = setup({
      diagnostic_results: [
        makeDiagnosticResult({ survey_id: "via-forcas", user_id: "u1" }),
        makeDiagnosticResult({ survey_id: "outro", user_id: "u2" }),
      ],
      org_members: orgMembers(20),
      evidence_items: [],
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    // Nenhuma resposta COPSOQ válida → sem dados de diagnóstico
    expect(result.current.hasData).toBe(false);
  });
});
