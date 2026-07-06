/**
 * usePhaseProgression — fecha a prioridade 2 do Bloco A Fase 2.
 * Cobre: query condicionada a schoolId+season ativa, recalculo via
 * RPC e avanço de fase (mutação que trava em 'educar' — a única
 * transição que este hook implementa hoje).
 */
import { describe, expect, it, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { createQueryWrapper } from "@/test/utils";
import { createSupabaseMock, type SupabaseMock } from "@/test/mocks/supabase";

const mocks = vi.hoisted(() => ({
  client: null as unknown,
  user: { id: "user-test" } as { id: string } | null,
  season: { id: "season-1" } as { id: string } | null,
}));

vi.mock("@/integrations/supabase/client", () => ({
  get supabase() {
    return mocks.client;
  },
}));

vi.mock("@/hooks/useAuth", () => ({
  useSupabaseAuth: () => ({ user: mocks.user }),
}));

vi.mock("@/hooks/useActiveSeason", () => ({
  useActiveSeason: () => ({ season: mocks.season }),
}));

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

import { usePhaseProgression } from "./usePhaseProgression";

beforeEach(() => {
  mocks.user = { id: "user-test" };
  mocks.season = { id: "season-1" };
  mocks.client = createSupabaseMock();
});

describe("usePhaseProgression — busca condicionada", () => {
  it("não busca nada sem schoolId", async () => {
    const client = createSupabaseMock({
      season_phase_progress: [
        { id: "p1", school_id: "school-1", season_id: "season-1", current_phase: "mensurar" },
      ],
    });
    mocks.client = client;
    const { result } = renderHook(() => usePhaseProgression(undefined), {
      wrapper: createQueryWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.progress).toBeUndefined();
  });

  it("não busca nada sem temporada ativa", async () => {
    mocks.season = null;
    const { result } = renderHook(() => usePhaseProgression("school-1"), {
      wrapper: createQueryWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.progress).toBeUndefined();
  });

  it("com schoolId e temporada, busca o progresso escopado aos dois", async () => {
    mocks.client = createSupabaseMock({
      season_phase_progress: [
        {
          id: "p1",
          school_id: "school-1",
          season_id: "season-1",
          current_phase: "mensurar",
          student_completion_rate: 0.6,
          teacher_completion_rate: 0.8,
          can_advance_to_educar: true,
          advanced_at: null,
        },
      ],
    });
    const { result } = renderHook(() => usePhaseProgression("school-1"), {
      wrapper: createQueryWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.progress?.current_phase).toBe("mensurar");
    expect(result.current.progress?.can_advance_to_educar).toBe(true);
  });
});

describe("usePhaseProgression — recálculo", () => {
  it("recalculate invoca calculate_completion_rates com school_id e season_id corretos", async () => {
    const client = createSupabaseMock();
    mocks.client = client;
    const { result } = renderHook(() => usePhaseProgression("school-1"), {
      wrapper: createQueryWrapper(),
    });

    result.current.recalculate();
    await waitFor(() => expect(result.current.isRecalculating).toBe(false));

    expect(client.rpc).toHaveBeenCalledWith("calculate_completion_rates", {
      p_school_id: "school-1",
      p_season_id: "season-1",
    });
  });
});

describe("usePhaseProgression — avanço de fase", () => {
  it("advancePhase escreve current_phase='educar' com advanced_by = usuário atual", async () => {
    const client = createSupabaseMock({
      season_phase_progress: [
        { id: "p1", school_id: "school-1", season_id: "season-1", current_phase: "mensurar" },
      ],
    });
    mocks.client = client;
    const { result } = renderHook(() => usePhaseProgression("school-1"), {
      wrapper: createQueryWrapper(),
    });

    result.current.advancePhase();
    await waitFor(() => expect(result.current.isAdvancing).toBe(false));

    const updated = client.mutations.season_phase_progress?.[0]?.[0];
    expect(updated).toMatchObject({
      current_phase: "educar",
      advanced_by: "user-test",
    });
  });
});
