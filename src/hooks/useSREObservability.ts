/**
 * useSREObservability
 * ─────────────────────────────────────────────────────────────────
 * Hook central de observabilidade SRE para o AdminHealth dashboard.
 * Substitui o useSystemHealth anterior, adicionando:
 *   - Uptime real calculado via RPC get_uptime_pct()
 *   - P95 de latência por endpoint via RPC get_p95_by_endpoint()
 *   - Health check das 17 edge functions em paralelo
 *   - Histórico de incidentes com downtime_minutes calculado
 *   - SLA tracking por organização
 *   - Alertas automáticos com nível de severidade
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

// As tabelas sre_* e as RPCs get_uptime_pct/get_p95_by_endpoint ainda não
// constam nos tipos gerados do Supabase — regenerar `integrations/supabase/types`
// após aplicar a migration SRE e remover este alias.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const sreDb = supabase as any;

// ── Tipos ─────────────────────────────────────────────────────────

export type SeverityLevel = 'P1' | 'P2' | 'P3' | 'P4';
export type FunctionStatus = 'ok' | 'degraded' | 'down';

export interface LatencyEndpoint {
    endpoint: string;
    avg_p95_ms: number;
    max_p95_ms: number;
    sample_count: number;
    status: 'healthy' | 'degraded' | 'critical'; // <200ms / <500ms / ≥500ms
}

export interface SREIncident {
    id: string;
    started_at: string;
    resolved_at: string | null;
    severity: SeverityLevel;
    title: string;
    description: string | null;
    downtime_minutes: number | null;
    root_cause: string | null;
}

export interface FunctionHealth {
    function_name: string;
    status: FunctionStatus;
    response_ms: number | null;
    error_message: string | null;
    checked_at: string;
}

export interface SLARecord {
    org_id: string;
    period_start: string;
    period_end: string;
    target_uptime: number;
    actual_uptime: number | null;
    sla_met: boolean | null;
    downtime_minutes: number;
    incidents_p1: number;
    incidents_p2: number;
}

export interface SREAlert {
    id: string;
    severity: 'critical' | 'warning' | 'info';
    title: string;
    detail: string;
    timestamp: string;
}

export interface SREMetrics {
    uptime30d: number;           // % uptime dos últimos 30 dias
    uptime7d: number;            // % uptime dos últimos 7 dias
    activeIncidents: number;     // incidentes sem resolved_at
    openP1: number;
    openP2: number;
    latencyEndpoints: LatencyEndpoint[];
    functionHealths: FunctionHealth[];
    recentIncidents: SREIncident[];
    slaRecords: SLARecord[];
    alerts: SREAlert[];
    lastRefreshed: Date;
}

// ── Constantes ────────────────────────────────────────────────────

const EDGE_FUNCTIONS = [
    'ai-mentor',
    'alegria-landing-chat',
    'audit-ai-fairness',
    'diagnostic-chat',
    'embaixadoria-ai',
    'issue-credential',
    'lgpd-export-data',
    'maestro-bem-estar-chat',
    'mentor-agent',
    'mp-create-preference',
    'mp-webhook',
    'nr1-action-suggest',
    'nr1-elias-analysis',
    'psychosocial-chat',
    'sentiment-analyze',
    'weekly-rewards',
    'wwp-alegria-chat',
] as const;

const SLO = {
    UPTIME_TARGET: 99.5,          // %
    P95_HEALTHY_MS: 200,
    P95_DEGRADED_MS: 500,
    FUNCTION_TIMEOUT_MS: 5000,
} as const;

// ── Helpers ───────────────────────────────────────────────────────

function classifyLatency(p95: number): LatencyEndpoint['status'] {
    if (p95 < SLO.P95_HEALTHY_MS) return 'healthy';
    if (p95 < SLO.P95_DEGRADED_MS) return 'degraded';
    return 'critical';
}

function buildAlerts(metrics: Partial<SREMetrics>): SREAlert[] {
    const alerts: SREAlert[] = [];
    const now = new Date().toISOString();

    if ((metrics.uptime30d ?? 100) < SLO.UPTIME_TARGET) {
        alerts.push({
            id: 'uptime-slo-breach',
            severity: 'critical',
            title: 'SLO de uptime violado',
            detail: `Uptime 30d: ${metrics.uptime30d?.toFixed(3)}% (meta: ${SLO.UPTIME_TARGET}%)`,
            timestamp: now,
        });
    }

    if ((metrics.openP1 ?? 0) > 0) {
        alerts.push({
            id: 'open-p1',
            severity: 'critical',
            title: `${metrics.openP1} incidente(s) P1 em aberto`,
            detail: 'Incidentes P1 exigem resolução imediata (SLA: 1h)',
            timestamp: now,
        });
    }

    const criticalFns = (metrics.functionHealths ?? []).filter(f => f.status === 'down');
    if (criticalFns.length > 0) {
        alerts.push({
            id: 'functions-down',
            severity: 'critical',
            title: `${criticalFns.length} edge function(s) indisponível(is)`,
            detail: criticalFns.map(f => f.function_name).join(', '),
            timestamp: now,
        });
    }

    const degradedFns = (metrics.functionHealths ?? []).filter(f => f.status === 'degraded');
    if (degradedFns.length > 0) {
        alerts.push({
            id: 'functions-degraded',
            severity: 'warning',
            title: `${degradedFns.length} edge function(s) degradada(s)`,
            detail: degradedFns.map(f => f.function_name).join(', '),
            timestamp: now,
        });
    }

    const slowEndpoints = (metrics.latencyEndpoints ?? []).filter(e => e.status === 'critical');
    if (slowEndpoints.length > 0) {
        alerts.push({
            id: 'high-latency',
            severity: 'warning',
            title: `${slowEndpoints.length} endpoint(s) com P95 > ${SLO.P95_DEGRADED_MS}ms`,
            detail: slowEndpoints.map(e => `${e.endpoint}: ${e.avg_p95_ms}ms`).join(' · '),
            timestamp: now,
        });
    }

    return alerts;
}

// ── Fetchers ──────────────────────────────────────────────────────

async function fetchUptime(days: number): Promise<number> {
    const { data, error } = await sreDb.rpc('get_uptime_pct', { p_days: days });
    if (error) throw error;
    return Number(data ?? 100);
}

async function fetchP95Endpoints(): Promise<LatencyEndpoint[]> {
    const { data, error } = await sreDb.rpc('get_p95_by_endpoint', { p_hours: 24 });
    if (error) throw error;

    return (data ?? []).map((row: {
        endpoint: string;
        avg_p95_ms: number;
        max_p95_ms: number;
        sample_count: number;
    }) => ({
        ...row,
        status: classifyLatency(Number(row.avg_p95_ms)),
    }));
}

async function fetchRecentIncidents(): Promise<SREIncident[]> {
    const { data, error } = await sreDb
        .from('sre_incidents')
        .select('id, started_at, resolved_at, severity, title, description, downtime_minutes, root_cause')
        .order('started_at', { ascending: false })
        .limit(20);

    if (error) throw error;
    return (data ?? []) as SREIncident[];
}

async function fetchFunctionHealth(): Promise<FunctionHealth[]> {
    // Busca o check mais recente de cada função nas últimas 2h
    const { data, error } = await sreDb
        .from('sre_function_health')
        .select('function_name, status, response_ms, error_message, checked_at')
        .gte('checked_at', new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString())
        .order('checked_at', { ascending: false });

    if (error) throw error;

    // Deduplica por function_name (mantém o mais recente)
    const seen = new Set<string>();
    const deduped: FunctionHealth[] = [];

    for (const row of (data ?? []) as FunctionHealth[]) {
        if (!seen.has(row.function_name)) {
            seen.add(row.function_name);
            deduped.push(row);
        }
    }

    // Adiciona funções sem dados como 'unknown' → mostra como degraded
    for (const fn of EDGE_FUNCTIONS) {
        if (!seen.has(fn)) {
            deduped.push({
                function_name: fn,
                status: 'degraded',
                response_ms: null,
                error_message: 'Sem dados de health check nas últimas 2h',
                checked_at: new Date(0).toISOString(),
            });
        }
    }

    return deduped;
}

async function fetchSLARecords(): Promise<SLARecord[]> {
    const currentPeriodStart = new Date();
    currentPeriodStart.setDate(1);
    const periodStart = currentPeriodStart.toISOString().split('T')[0];

    const { data, error } = await sreDb
        .from('sre_sla_records')
        .select('*')
        .gte('period_start', periodStart)
        .order('period_start', { ascending: false })
        .limit(50);

    if (error) throw error;
    return (data ?? []) as SLARecord[];
}

// ── Hook principal ────────────────────────────────────────────────

export function useSREObservability() {
    const queryClient = useQueryClient();
    const { toast } = useToast();

    const query = useQuery({
        queryKey: ['sre-observability'],
        queryFn: async (): Promise<SREMetrics> => {
            const [
                uptime30d,
                uptime7d,
                latencyEndpoints,
                recentIncidents,
                functionHealths,
                slaRecords,
            ] = await Promise.all([
                fetchUptime(30),
                fetchUptime(7),
                fetchP95Endpoints(),
                fetchRecentIncidents(),
                fetchFunctionHealth(),
                fetchSLARecords(),
            ]);

            const activeIncidents = recentIncidents.filter(i => !i.resolved_at);
            const openP1 = activeIncidents.filter(i => i.severity === 'P1').length;
            const openP2 = activeIncidents.filter(i => i.severity === 'P2').length;

            const partial = {
                uptime30d,
                uptime7d,
                activeIncidents: activeIncidents.length,
                openP1,
                openP2,
                latencyEndpoints,
                functionHealths,
                recentIncidents,
                slaRecords,
            };

            return {
                ...partial,
                alerts: buildAlerts(partial),
                lastRefreshed: new Date(),
            };
        },
        staleTime: 60_000,          // revalida a cada 60s
        refetchInterval: 120_000,   // refresh automático a cada 2min
        retry: 2,
    });

    // ── Mutation: criar incidente manual ──────────────────────────

    const createIncident = useMutation({
        mutationFn: async (payload: {
            severity: SeverityLevel;
            title: string;
            description?: string;
            affected_orgs?: string[];
        }) => {
            const { data, error } = await sreDb
                .from('sre_incidents')
                .insert(payload)
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['sre-observability'] });
            toast({ title: 'Incidente criado', description: 'Registrado com sucesso.' });
        },
        onError: (err: Error) => {
            toast({ title: 'Erro ao criar incidente', description: err.message, variant: 'destructive' });
        },
    });

    // ── Mutation: resolver incidente ──────────────────────────────

    const resolveIncident = useMutation({
        mutationFn: async (payload: {
            id: string;
            root_cause: string;
            resolution: string;
        }) => {
            const { error } = await sreDb
                .from('sre_incidents')
                .update({
                    resolved_at: new Date().toISOString(),
                    root_cause: payload.root_cause,
                    resolution: payload.resolution,
                })
                .eq('id', payload.id);

            if (error) throw error;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['sre-observability'] });
            toast({ title: 'Incidente resolvido', description: 'SLA atualizado automaticamente.' });
        },
        onError: (err: Error) => {
            toast({ title: 'Erro', description: err.message, variant: 'destructive' });
        },
    });

    return {
        metrics: query.data,
        isLoading: query.isLoading,
        isError: query.isError,
        error: query.error,
        refresh: () => queryClient.invalidateQueries({ queryKey: ['sre-observability'] }),
        createIncident,
        resolveIncident,
        SLO,
    };
}
