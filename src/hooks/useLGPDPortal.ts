// ============================================================
// SPRINT 17: LGPD Data Portal Hook
// ============================================================
import { useCallback, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useSupabaseAuth } from "@/hooks/useAuth";
import { logger } from "@/lib/observability/logger";
import { metrics } from "@/lib/observability/metrics";
import { untypedDb } from '@/integrations/supabase/untyped';

export type LGPDRequestType = "export" | "deletion" | "rectification" | "portability" | "access";
export type LGPDRequestStatus = "pending" | "processing" | "ready" | "delivered" | "expired" | "failed" | "rejected";

export interface LGPDRequest {
  id: string;
  request_type: LGPDRequestType;
  status: LGPDRequestStatus;
  requested_at: string;
  completed_at: string | null;
  expires_at: string;
  reason: string | null;
}

export function useLGPDPortal() {
  const { user } = useSupabaseAuth();
  const qc = useQueryClient();
  const [downloading, setDownloading] = useState(false);

  const requestsQuery = useQuery<LGPDRequest[]>({
    queryKey: ["lgpd-requests", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await untypedDb
        .from("lgpd_data_requests")
        .select("id, request_type, status, requested_at, completed_at, expires_at, reason")
        .eq("user_id", user!.id)
        .order("requested_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as LGPDRequest[];
    },
  });

  const createRequest = useMutation({
    mutationFn: async (params: { type: LGPDRequestType; reason?: string }) => {
      const { data, error } = await untypedDb.rpc("request_lgpd_export", {
        p_request_type: params.type,
        p_reason: params.reason ?? null,
      });
      if (error) throw error;
      const result = data as { success: boolean; request_id?: string; error?: string };
      if (!result.success) throw new Error(result.error);

      // Trigger backend processing for export/portability
      if (params.type === "export" || params.type === "portability") {
        await supabase.functions.invoke("lgpd-export-data", { body: { request_id: result.request_id } });
      }
      logger.info("lgpd_portal", "request_created", { type: params.type });
      metrics.increment("lgpd.request_created", { type: params.type });
      return result;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["lgpd-requests", user?.id] }),
  });

  const downloadExport = useCallback(async (requestId: string) => {
    setDownloading(true);
    try {
      const { data: artifacts, error } = await untypedDb
        .from("lgpd_export_artifacts")
        .select("storage_path, file_size_bytes, sha256_hash")
        .eq("request_id", requestId)
        .order("created_at", { ascending: false })
        .limit(1)
        .single();
      if (error || !artifacts) throw error || new Error("artifact_not_found");

      const { data: blob, error: dlError } = await supabase.storage
        .from("lgpd-exports")
        .download(artifacts.storage_path);
      if (dlError) throw dlError;

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `meus-dados-${requestId}.json`;
      a.click();
      URL.revokeObjectURL(url);

      metrics.increment("lgpd.export_downloaded");
      return { sha256: artifacts.sha256_hash, size: artifacts.file_size_bytes };
    } finally {
      setDownloading(false);
    }
  }, []);

  return {
    requests: requestsQuery.data ?? [],
    isLoading: requestsQuery.isLoading,
    createRequest,
    downloadExport,
    downloading,
    refetch: requestsQuery.refetch,
  };
}
