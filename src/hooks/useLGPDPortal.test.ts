/**
 * useLGPDPortal — Bloco A Fase 2, prioridade 5.
 * Cobre escopo por titular, o fluxo de export/portability (que dispara
 * a edge function de processamento) e o download do artefato mais
 * recente com hash de integridade preservado.
 */
import { describe, expect, it, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { createQueryWrapper } from "@/test/utils";
import { createSupabaseMock, type SupabaseMock } from "@/test/mocks/supabase";

const mocks = vi.hoisted(() => ({
  client: null as unknown,
  user: { id: "user-test" } as { id: string } | null,
}));

vi.mock("@/integrations/supabase/client", () => ({
  get supabase() {
    return mocks.client;
  },
}));

vi.mock("@/hooks/useAuth", () => ({
  useSupabaseAuth: () => ({ user: mocks.user }),
}));

import { useLGPDPortal } from "./useLGPDPortal";

beforeEach(() => {
  mocks.user = { id: "user-test" };
  mocks.client = createSupabaseMock();
  // jsdom não implementa createObjectURL/revokeObjectURL nem <a>.click real
  vi.stubGlobal("URL", {
    ...URL,
    createObjectURL: vi.fn().mockReturnValue("blob:mock"),
    revokeObjectURL: vi.fn(),
  });
});

describe("useLGPDPortal — listagem escopada ao titular", () => {
  it("busca somente solicitações do usuário autenticado, mais recentes primeiro", async () => {
    mocks.client = createSupabaseMock({
      lgpd_data_requests: [
        { id: "r1", user_id: "user-test", request_type: "export", status: "delivered", requested_at: "2026-01-01" },
        { id: "r2", user_id: "outro", request_type: "export", status: "pending", requested_at: "2026-06-01" },
        { id: "r3", user_id: "user-test", request_type: "deletion", status: "pending", requested_at: "2026-06-01" },
      ],
    });
    const { result } = renderHook(() => useLGPDPortal(), {
      wrapper: createQueryWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.requests.map((r) => r.id)).toEqual(["r3", "r1"]);
  });
});

describe("useLGPDPortal — criação de solicitação", () => {
  it("export bem-sucedido dispara a RPC E a edge function de processamento", async () => {
    const client = createSupabaseMock();
    (client.rpc as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: { success: true, request_id: "req-123" },
      error: null,
    });
    mocks.client = client;
    const { result } = renderHook(() => useLGPDPortal(), {
      wrapper: createQueryWrapper(),
    });

    await result.current.createRequest.mutateAsync({ type: "export" });

    expect(client.rpc).toHaveBeenCalledWith("request_lgpd_export", {
      p_request_type: "export",
      p_reason: null,
    });
    expect(client.functions.invoke).toHaveBeenCalledWith("lgpd-export-data", {
      body: { request_id: "req-123" },
    });
  });

  it("deletion NÃO dispara a edge function de export (tipos diferentes de processamento)", async () => {
    const client = createSupabaseMock();
    (client.rpc as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: { success: true, request_id: "req-456" },
      error: null,
    });
    mocks.client = client;
    const { result } = renderHook(() => useLGPDPortal(), {
      wrapper: createQueryWrapper(),
    });

    await result.current.createRequest.mutateAsync({ type: "deletion" });

    expect(client.functions.invoke).not.toHaveBeenCalled();
  });

  it("RPC retornando success:false rejeita com a mensagem de erro do backend", async () => {
    const client = createSupabaseMock();
    (client.rpc as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: { success: false, error: "limite de solicitações no mês atingido" },
      error: null,
    });
    mocks.client = client;
    const { result } = renderHook(() => useLGPDPortal(), {
      wrapper: createQueryWrapper(),
    });

    await expect(
      result.current.createRequest.mutateAsync({ type: "export" }),
    ).rejects.toThrow("limite de solicitações no mês atingido");
    expect(client.functions.invoke).not.toHaveBeenCalled();
  });
});

describe("useLGPDPortal — download do export", () => {
  it("busca o artefato mais recente e retorna hash + tamanho", async () => {
    mocks.client = createSupabaseMock({
      lgpd_export_artifacts: [
        { request_id: "req-1", storage_path: "old.json", sha256_hash: "hash-old", file_size_bytes: 100, created_at: "2026-01-01" },
        { request_id: "req-1", storage_path: "new.json", sha256_hash: "hash-new", file_size_bytes: 200, created_at: "2026-06-01" },
      ],
    });
    const { result } = renderHook(() => useLGPDPortal(), {
      wrapper: createQueryWrapper(),
    });

    const outcome = await result.current.downloadExport("req-1");
    expect(outcome).toEqual({ sha256: "hash-new", size: 200 });
  });

  it("nenhum artefato encontrado lança erro e não deixa 'downloading' travado em true", async () => {
    mocks.client = createSupabaseMock({ lgpd_export_artifacts: [] });
    const { result } = renderHook(() => useLGPDPortal(), {
      wrapper: createQueryWrapper(),
    });

    await expect(result.current.downloadExport("inexistente")).rejects.toThrow();
    await waitFor(() => expect(result.current.downloading).toBe(false));
  });
});
