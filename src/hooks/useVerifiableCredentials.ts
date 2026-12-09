// ============================================================
// SPRINT 18: Verifiable Credentials Hook (W3C VC + Open Badges 3.0)
// ============================================================
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useSupabaseAuth } from "@/hooks/useAuth";
import { logger } from "@/lib/observability/logger";
import { metrics } from "@/lib/observability/metrics";
import { untypedDb } from '@/integrations/supabase/untyped';
import type { Json } from '@/integrations/supabase/types';

export interface VerifiableCredential {
  id: string;
  credential_type: string;
  subject_user_id: string;
  achievement_id: string;
  achievement_name: string;
  achievement_description: string | null;
  issued_at: string;
  expires_at: string | null;
  status: "active" | "revoked" | "expired" | "suspended";
  proof_jwt: string;
  public_share_id: string;
  /** Bloco E: exige opt-in explícito (setPublicConsent) — sem isto,
   * /c/{id} nunca expõe esta credencial, mesmo com public_share_id. */
  public_consent: boolean;
  vc_json: Json;
}

export type SharePlatform = "linkedin" | "email" | "twitter" | "whatsapp" | "direct_link" | "qr_code";

export function useVerifiableCredentials() {
  const { user } = useSupabaseAuth();
  const qc = useQueryClient();

  const credentialsQuery = useQuery<VerifiableCredential[]>({
    queryKey: ["verifiable-credentials", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await untypedDb
        .from("verifiable_credentials")
        .select("*")
        .eq("subject_user_id", user!.id)
        .order("issued_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as VerifiableCredential[];
    },
  });

  const issueCredential = useMutation({
    mutationFn: async (params: {
      subject_user_id: string;
      achievement_id: string;
      achievement_name: string;
      achievement_description?: string;
      achievement_criteria?: string;
      credential_type?: string;
      school_id?: string;
      evidence_refs?: string[];
      expires_in_days?: number;
    }) => {
      const { data, error } = await supabase.functions.invoke("issue-credential", { body: params });
      if (error) throw error;
      logger.info("vc", "credential_issued", { achievement: params.achievement_name });
      metrics.increment("vc.issued");
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["verifiable-credentials"] }),
  });

  const trackShare = useMutation({
    mutationFn: async ({ credentialId, platform }: { credentialId: string; platform: SharePlatform }) => {
      const { error } = await untypedDb.from("credential_shares").insert({
        credential_id: credentialId,
        user_id: user!.id,
        platform,
      });
      if (error) throw error;
      metrics.increment("vc.shared", { platform });
    },
  });

  /** Bloco E §4: o titular consente (ou revoga) a exposição pública da
   * PRÓPRIA credencial em /c/{id}. RLS (subjects_update_own_public_consent)
   * só permite ao titular atualizar sua própria linha — nunca a de outrem. */
  const setPublicConsent = useMutation({
    mutationFn: async ({ credentialId, consent }: { credentialId: string; consent: boolean }) => {
      const { error } = await untypedDb
        .from("verifiable_credentials")
        .update({ public_consent: consent })
        .eq("id", credentialId);
      if (error) throw error;
      metrics.increment(consent ? "vc.public_consent_granted" : "vc.public_consent_revoked");
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["verifiable-credentials"] }),
  });

  const buildShareURL = (credential: VerifiableCredential, platform: SharePlatform): string => {
    const verifyUrl = `${window.location.origin}/c/${credential.id}`;
    const text = `🏅 Acabei de conquistar "${credential.achievement_name}" na Game da Felicidade! Verifique:`;
    switch (platform) {
      case "linkedin":
        return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(verifyUrl)}`;
      case "twitter":
        return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(verifyUrl)}`;
      case "whatsapp":
        return `https://wa.me/?text=${encodeURIComponent(text + " " + verifyUrl)}`;
      case "email":
        return `mailto:?subject=${encodeURIComponent("Minha credencial: " + credential.achievement_name)}&body=${encodeURIComponent(text + "\n\n" + verifyUrl)}`;
      default:
        return verifyUrl;
    }
  };

  return {
    credentials: credentialsQuery.data ?? [],
    isLoading: credentialsQuery.isLoading,
    issueCredential,
    trackShare,
    setPublicConsent,
    buildShareURL,
    refetch: credentialsQuery.refetch,
  };
}
