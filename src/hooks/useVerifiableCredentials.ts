// ============================================================
// SPRINT 18: Verifiable Credentials Hook (W3C VC + Open Badges 3.0)
// ============================================================
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useSupabaseAuth } from "@/hooks/useAuth";
import { logger } from "@/lib/observability/logger";
import { metrics } from "@/lib/observability/metrics";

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
  vc_json: any;
}

export type SharePlatform = "linkedin" | "email" | "twitter" | "whatsapp" | "direct_link" | "qr_code";

export function useVerifiableCredentials() {
  const { user } = useSupabaseAuth();
  const qc = useQueryClient();

  const credentialsQuery = useQuery<VerifiableCredential[]>({
    queryKey: ["verifiable-credentials", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await (supabase as any)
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
      const { error } = await (supabase as any).from("credential_shares").insert({
        credential_id: credentialId,
        user_id: user!.id,
        platform,
      });
      if (error) throw error;
      metrics.increment("vc.shared", { platform });
    },
  });

  const buildShareURL = (credential: VerifiableCredential, platform: SharePlatform): string => {
    const verifyUrl = `${window.location.origin}/credenciais/verificar/${credential.public_share_id}`;
    const text = `🏅 Acabei de conquistar "${credential.achievement_name}" na Rede do Bem-Estar! Verifique:`;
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
    buildShareURL,
    refetch: credentialsQuery.refetch,
  };
}
