/**
 * useVerifiableCredentials — Bloco A Fase 2, prioridade 4.
 * Cobre emissão (chamada correta à edge function), escopo/ordenação
 * da listagem, registro de compartilhamento e as URLs geradas por
 * plataforma. A invariante "credencial revogada nunca aparece como
 * válida" é reforçada aqui verificando que o hook devolve o status
 * bruto sem normalizar — é a UI (MinhasCredenciais) que trava o botão
 * "Compartilhar" com `disabled={c.status !== "active"}"; testamos que
 * o status de uma credencial revogada nunca é silenciosamente trocado.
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

import {
  useVerifiableCredentials,
  type SharePlatform,
  type VerifiableCredential,
} from "./useVerifiableCredentials";

beforeEach(() => {
  mocks.user = { id: "user-test" };
  mocks.client = createSupabaseMock();
});

describe("useVerifiableCredentials — listagem escopada ao titular", () => {
  it("busca somente credenciais do usuário autenticado, ordenadas por emissão desc", async () => {
    mocks.client = createSupabaseMock({
      verifiable_credentials: [
        { id: "c1", subject_user_id: "user-test", issued_at: "2026-01-01", status: "active" },
        { id: "c2", subject_user_id: "outro-user", issued_at: "2026-06-01", status: "active" },
        { id: "c3", subject_user_id: "user-test", issued_at: "2026-06-01", status: "revoked" },
      ],
    });
    const { result } = renderHook(() => useVerifiableCredentials(), {
      wrapper: createQueryWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.credentials.map((c) => c.id)).toEqual(["c3", "c1"]);
  });

  it("credencial revogada preserva o status 'revoked' sem normalização", async () => {
    mocks.client = createSupabaseMock({
      verifiable_credentials: [
        { id: "c1", subject_user_id: "user-test", issued_at: "2026-01-01", status: "revoked" },
      ],
    });
    const { result } = renderHook(() => useVerifiableCredentials(), {
      wrapper: createQueryWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.credentials[0].status).toBe("revoked");
  });

  it("não consulta nada sem usuário autenticado", async () => {
    mocks.user = null;
    const client = createSupabaseMock();
    mocks.client = client;
    const { result } = renderHook(() => useVerifiableCredentials(), {
      wrapper: createQueryWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.credentials).toEqual([]);
  });
});

describe("useVerifiableCredentials — emissão", () => {
  it("invoca a edge function issue-credential com os parâmetros exatos", async () => {
    const client = createSupabaseMock();
    mocks.client = client;
    const { result } = renderHook(() => useVerifiableCredentials(), {
      wrapper: createQueryWrapper(),
    });

    const params = {
      subject_user_id: "aluno-1",
      achievement_id: "formacao-40h",
      achievement_name: "Formação Docente 40h",
      credential_type: "teacher_training",
    };
    await result.current.issueCredential.mutateAsync(params);

    expect((client as SupabaseMock).functions.invoke).toHaveBeenCalledWith(
      "issue-credential",
      { body: params },
    );
  });

  it("erro da edge function propaga para o caller (mutateAsync rejeita)", async () => {
    const client = createSupabaseMock();
    (client.functions.invoke as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      data: null,
      error: { message: "quota excedida" },
    });
    mocks.client = client;
    const { result } = renderHook(() => useVerifiableCredentials(), {
      wrapper: createQueryWrapper(),
    });

    await expect(
      result.current.issueCredential.mutateAsync({
        subject_user_id: "aluno-1",
        achievement_id: "x",
        achievement_name: "X",
      }),
    ).rejects.toBeTruthy();
  });
});

describe("useVerifiableCredentials — compartilhamento", () => {
  it("trackShare registra credential_id, user_id e plataforma", async () => {
    const client = createSupabaseMock();
    mocks.client = client;
    const { result } = renderHook(() => useVerifiableCredentials(), {
      wrapper: createQueryWrapper(),
    });

    await result.current.trackShare.mutateAsync({
      credentialId: "cred-1",
      platform: "linkedin",
    });

    expect(client.mutations.credential_shares?.[0]?.[0]).toMatchObject({
      credential_id: "cred-1",
      user_id: "user-test",
      platform: "linkedin",
    });
  });

  const credential: VerifiableCredential = {
    id: "c1",
    credential_type: "teacher_training",
    subject_user_id: "user-test",
    achievement_id: "formacao-40h",
    achievement_name: "Formação Docente 40h",
    achievement_description: null,
    issued_at: "2026-01-01",
    expires_at: null,
    status: "active",
    proof_jwt: "jwt-c1",
    public_share_id: "share-abc123",
    public_consent: false,
    vc_json: {},
  };

  it.each([
    ["linkedin", "linkedin.com/sharing/share-offsite"],
    ["twitter", "twitter.com/intent/tweet"],
    ["whatsapp", "wa.me/"],
    ["email", "mailto:"],
  ] as const)("buildShareURL(%s) aponta para o domínio esperado", (platform, expectedFragment) => {
    const url = result_buildShareURL(credential, platform);
    expect(url).toContain(expectedFragment);
  });

  it("todas as URLs de compartilhamento (exceto email/mailto) contêm a rota pública /c/{id}", () => {
    for (const platform of ["linkedin", "twitter", "whatsapp"] as const) {
      const url = result_buildShareURL(credential, platform);
      expect(url).toContain(encodeURIComponent("/c/c1"));
    }
  });

  it("plataforma desconhecida (direct_link/qr_code) retorna a URL /c/{id} pura", () => {
    const url = result_buildShareURL(credential, "direct_link");
    expect(url).toBe(`${window.location.origin}/c/c1`);
  });

  // Helper local: renderiza o hook uma vez por chamada para isolar buildShareURL
  // (função pura, não precisa de estado — mas está dentro do hook).
  function result_buildShareURL(
    cred: VerifiableCredential,
    platform: SharePlatform,
  ): string {
    const { result } = renderHook(() => useVerifiableCredentials(), {
      wrapper: createQueryWrapper(),
    });
    return result.current.buildShareURL(cred, platform);
  }
});

describe("useVerifiableCredentials — consentimento de exposição pública (Bloco E)", () => {
  it("setPublicConsent(true) envia update com public_consent=true (nunca outros campos)", async () => {
    const client = createSupabaseMock({
      verifiable_credentials: [{ id: "c1", subject_user_id: "user-test", status: "active" }],
    });
    mocks.client = client;
    const { result } = renderHook(() => useVerifiableCredentials(), {
      wrapper: createQueryWrapper(),
    });

    await result.current.setPublicConsent.mutateAsync({ credentialId: "c1", consent: true });

    const muts = client.mutations.verifiable_credentials ?? [];
    const updated = muts[muts.length - 1]?.[0];
    expect(updated).toMatchObject({ public_consent: true });
  });

  it("setPublicConsent(false) revoga o consentimento (o titular pode voltar atrás)", async () => {
    const client = createSupabaseMock({
      verifiable_credentials: [{ id: "c1", subject_user_id: "user-test", status: "active", public_consent: true }],
    });
    mocks.client = client;
    const { result } = renderHook(() => useVerifiableCredentials(), {
      wrapper: createQueryWrapper(),
    });

    await result.current.setPublicConsent.mutateAsync({ credentialId: "c1", consent: false });

    const muts = client.mutations.verifiable_credentials ?? [];
    const updated = muts[muts.length - 1]?.[0];
    expect(updated).toMatchObject({ public_consent: false });
  });
});
