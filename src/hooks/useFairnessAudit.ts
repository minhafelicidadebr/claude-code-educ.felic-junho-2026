// ============================================================
// SPRINT 16: Fairness Audit Hook
// ============================================================
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/lib/observability/logger";
import { metrics } from "@/lib/observability/metrics";
import { untypedDb } from '@/integrations/supabase/untyped';

export interface FairnessAudit {
  id: string;
  audit_type: string;
  metric_name: string;
  protected_attribute: string;
  reference_group: string;
  comparison_group: string;
  reference_value: number;
  comparison_value: number;
  disparate_impact_ratio: number | null;
  statistical_parity_diff: number | null;
  sample_size_ref: number;
  sample_size_cmp: number;
  alert_triggered: boolean;
  computed_at: string;
}

export interface FairnessFinding {
  id: string;
  audit_id: string;
  severity: "info" | "warning" | "critical";
  title: string;
  description: string;
  recommended_action: string | null;
  acknowledged_at: string | null;
  resolved_at: string | null;
  created_at: string;
}

export function useFairnessAudit() {
  const qc = useQueryClient();

  const auditsQuery = useQuery<FairnessAudit[]>({
    queryKey: ["fairness-audits"],
    queryFn: async () => {
      const { data, error } = await untypedDb
        .from("fairness_audits")
        .select("*")
        .order("computed_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      return (data ?? []) as FairnessAudit[];
    },
  });

  const findingsQuery = useQuery<FairnessFinding[]>({
    queryKey: ["fairness-findings"],
    queryFn: async () => {
      const { data, error } = await untypedDb
        .from("fairness_findings")
        .select("*")
        .is("resolved_at", null)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as FairnessFinding[];
    },
  });

  const runAudit = useMutation({
    mutationFn: async () => {
      const t0 = performance.now();
      const { data, error } = await supabase.functions.invoke("audit-ai-fairness", { body: {} });
      if (error) throw error;
      const ms = performance.now() - t0;
      metrics.histogram("fairness.audit_latency_ms", ms);
      logger.info("fairness", "audit_completed", { findings: data?.findings_count, alerts: data?.alerts });
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["fairness-audits"] });
      qc.invalidateQueries({ queryKey: ["fairness-findings"] });
    },
  });

  const acknowledgeFinding = useMutation({
    mutationFn: async ({ findingId, resolved }: { findingId: string; resolved?: boolean }) => {
      const update: { acknowledged_at: string; resolved_at?: string } = { acknowledged_at: new Date().toISOString() };
      if (resolved) update.resolved_at = new Date().toISOString();
      const { error } = await untypedDb.from("fairness_findings").update(update).eq("id", findingId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["fairness-findings"] }),
  });

  const summary = {
    totalAudits: auditsQuery.data?.length ?? 0,
    activeAlerts: auditsQuery.data?.filter((a) => a.alert_triggered).length ?? 0,
    criticalFindings: findingsQuery.data?.filter((f) => f.severity === "critical").length ?? 0,
    pendingFindings: findingsQuery.data?.length ?? 0,
  };

  return {
    audits: auditsQuery.data ?? [],
    findings: findingsQuery.data ?? [],
    isLoading: auditsQuery.isLoading || findingsQuery.isLoading,
    runAudit,
    acknowledgeFinding,
    summary,
  };
}
