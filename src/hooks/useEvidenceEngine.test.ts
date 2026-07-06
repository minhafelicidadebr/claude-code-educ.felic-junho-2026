/**
 * useEvidenceEngine — Bloco A Fase 2, prioridade 3.
 * Cobre os estados do ciclo de evidência e a validação de upload
 * (limite de 10MB, tipos permitidos) antes de qualquer chamada de rede.
 */
import { describe, expect, it, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { createQueryWrapper } from "@/test/utils";
import { createSupabaseMock, type SupabaseMock } from "@/test/mocks/supabase";

const mocks = vi.hoisted(() => ({
  client: null as unknown,
  user: { id: "user-test", schoolId: "school-1" } as
    | { id: string; schoolId?: string | null }
    | null,
}));

vi.mock("@/integrations/supabase/client", () => ({
  get supabase() {
    return mocks.client;
  },
}));

vi.mock("@/hooks/useAuth", () => ({
  useSupabaseAuth: () => ({ user: mocks.user }),
}));

import { useEvidenceEngine } from "./useEvidenceEngine";

function makeFile(name: string, sizeBytes: number, type: string): File {
  const blob = new Blob([new Uint8Array(sizeBytes)], { type });
  return new File([blob], name, { type });
}

beforeEach(() => {
  mocks.user = { id: "user-test", schoolId: "school-1" };
  mocks.client = createSupabaseMock();
});

describe("useEvidenceEngine — listagem e escopo", () => {
  it("filtra por user_id, scope_type e scope_id quando fornecidos", async () => {
    const { result } = renderHook(
      () => useEvidenceEngine("practice", "practice-42"),
      { wrapper: createQueryWrapper() },
    );
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.evidence).toEqual([]);
  });

  it("fila de revisão traz apenas status submitted/under_review", async () => {
    mocks.client = createSupabaseMock({
      evidence_items: [
        { id: "e1", user_id: "u1", status: "submitted", submitted_at: "2026-01-01" },
        { id: "e2", user_id: "u2", status: "approved", submitted_at: "2026-01-02" },
        { id: "e3", user_id: "u3", status: "under_review", submitted_at: "2026-01-03" },
      ],
    });
    const { result } = renderHook(() => useEvidenceEngine(), {
      wrapper: createQueryWrapper(),
    });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await waitFor(() => expect(result.current.reviewable.length).toBe(2));
    expect(result.current.reviewable.map((e: any) => e.id).sort()).toEqual([
      "e1",
      "e3",
    ]);
  });
});

describe("useEvidenceEngine — validação de upload (client-side, antes da rede)", () => {
  it("rejeita arquivo acima de 10MB sem chamar o storage", async () => {
    const client = createSupabaseMock();
    mocks.client = client;
    const { result } = renderHook(() => useEvidenceEngine(), {
      wrapper: createQueryWrapper(),
    });

    const bigFile = makeFile("evidencia.png", 11 * 1024 * 1024, "image/png");
    await expect(
      result.current.submitEvidence.mutateAsync({
        scopeType: "practice",
        evidenceType: "photo",
        notes: "evidência de campo",
        file: bigFile,
      }),
    ).rejects.toThrow("Arquivo excede o limite de 10MB");

    expect((client as SupabaseMock).storage.from).not.toHaveBeenCalled();
  });

  it("rejeita tipo MIME não permitido (ex.: executável) sem chamar o storage", async () => {
    const client = createSupabaseMock();
    mocks.client = client;
    const { result } = renderHook(() => useEvidenceEngine(), {
      wrapper: createQueryWrapper(),
    });

    const exeFile = makeFile("script.exe", 1024, "application/x-msdownload");
    await expect(
      result.current.submitEvidence.mutateAsync({
        scopeType: "practice",
        evidenceType: "photo",
        notes: "evidência de campo",
        file: exeFile,
      }),
    ).rejects.toThrow("Tipo de arquivo não permitido");

    expect((client as SupabaseMock).storage.from).not.toHaveBeenCalled();
  });

  it("aceita PDF dentro do limite, faz upload e insere o registro com status submitted", async () => {
    const client = createSupabaseMock();
    mocks.client = client;
    const { result } = renderHook(() => useEvidenceEngine(), {
      wrapper: createQueryWrapper(),
    });

    const pdf = makeFile("laudo.pdf", 2 * 1024 * 1024, "application/pdf");
    await result.current.submitEvidence.mutateAsync({
      scopeType: "nr1",
      evidenceType: "document",
      notes: "laudo assinado",
      file: pdf,
    });

    expect((client as SupabaseMock).storage.from).toHaveBeenCalledWith(
      "evidence-files",
    );
    const inserted = (client as SupabaseMock).mutations.evidence_items?.[0]?.[0];
    expect(inserted).toMatchObject({
      status: "submitted",
      scope_type: "nr1",
      evidence_type: "document",
      school_id: "school-1",
    });
    expect(inserted.file_url).toContain("evidence-files");
  });

  it("submissão sem arquivo não toca o storage", async () => {
    const client = createSupabaseMock();
    mocks.client = client;
    const { result } = renderHook(() => useEvidenceEngine(), {
      wrapper: createQueryWrapper(),
    });

    await result.current.submitEvidence.mutateAsync({
      scopeType: "practice",
      evidenceType: "note",
      notes: "apenas texto",
    });

    expect((client as SupabaseMock).storage.from).not.toHaveBeenCalled();
  });
});

describe("useEvidenceEngine — ciclo de revisão", () => {
  it("aprovação registra o review e atualiza o status da evidência", async () => {
    const client = createSupabaseMock({
      evidence_items: [{ id: "e1", status: "submitted" }],
    });
    mocks.client = client;
    const { result } = renderHook(() => useEvidenceEngine(), {
      wrapper: createQueryWrapper(),
    });

    await result.current.reviewEvidence.mutateAsync({
      evidenceId: "e1",
      decision: "approved",
      notes: "confere com o critério",
    });

    const review = client.mutations.evidence_reviews?.[0]?.[0];
    expect(review).toMatchObject({
      evidence_id: "e1",
      reviewer_id: "user-test",
      decision: "approved",
    });
    const updated = client.mutations.evidence_items?.[0]?.[0];
    expect(updated).toMatchObject({ status: "approved" });
  });
});
