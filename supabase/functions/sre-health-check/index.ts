/**
 * sre-health-check
 * ─────────────────────────────────────────────────────────────────
 * Edge function Supabase que:
 *   1. Faz ping nas 17 edge functions em paralelo
 *   2. Insere resultados em sre_function_health
 *   3. Atualiza sla_records do mês corrente por org
 *   4. Limpa snapshots antigos (>90 dias)
 *
 * AGENDAMENTO via pg_cron (ver migration 20260609231928_sre_observability.sql)
 */

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// ── Config ────────────────────────────────────────────────────────

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const FUNCTION_TIMEOUT_MS = 5_000;

// Funções a monitorar com payload de health check mínimo
const FUNCTIONS_TO_CHECK: Array<{ name: string; payload: Record<string, unknown> }> = [
    { name: 'ai-mentor', payload: { health_check: true } },
    { name: 'alegria-landing-chat', payload: { health_check: true } },
    { name: 'audit-ai-fairness', payload: { health_check: true } },
    { name: 'diagnostic-chat', payload: { health_check: true } },
    { name: 'embaixadoria-ai', payload: { health_check: true } },
    { name: 'issue-credential', payload: { health_check: true } },
    { name: 'lgpd-export-data', payload: { health_check: true } },
    { name: 'maestro-bem-estar-chat', payload: { health_check: true } },
    { name: 'mentor-agent', payload: { health_check: true } },
    { name: 'mp-create-preference', payload: { health_check: true } },
    { name: 'mp-webhook', payload: { health_check: true } },
    { name: 'nr1-action-suggest', payload: { health_check: true } },
    { name: 'nr1-elias-analysis', payload: { health_check: true } },
    { name: 'psychosocial-chat', payload: { health_check: true } },
    { name: 'sentiment-analyze', payload: { health_check: true } },
    { name: 'weekly-rewards', payload: { health_check: true } },
    { name: 'wwp-alegria-chat', payload: { health_check: true } },
];

// ── Helpers ───────────────────────────────────────────────────────

interface CheckResult {
    function_name: string;
    status: 'ok' | 'degraded' | 'down';
    response_ms: number | null;
    error_message: string | null;
    http_status: number | null;
}

async function checkFunction(
    name: string,
    payload: Record<string, unknown>
): Promise<CheckResult> {
    const url = `${SUPABASE_URL}/functions/v1/${name}`;
    const start = Date.now();

    try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), FUNCTION_TIMEOUT_MS);

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
                'Content-Type': 'application/json',
                'x-health-check': 'true',
            },
            body: JSON.stringify(payload),
            signal: controller.signal,
        });

        clearTimeout(timeout);
        const response_ms = Date.now() - start;

        // 200-299 = ok, 400-499 = degraded (função viva mas rejeitando), 500+ = down
        const status: CheckResult['status'] =
            response.ok
                ? response_ms > 3000 ? 'degraded' : 'ok'
                : response.status >= 500 ? 'down' : 'degraded';

        return {
            function_name: name,
            status,
            response_ms,
            error_message: status !== 'ok'
                ? `HTTP ${response.status} em ${response_ms}ms`
                : null,
            http_status: response.status,
        };
    } catch (err) {
        const response_ms = Date.now() - start;
        const isTimeout = err instanceof Error && err.name === 'AbortError';

        return {
            function_name: name,
            status: 'down',
            response_ms: isTimeout ? FUNCTION_TIMEOUT_MS : response_ms,
            error_message: isTimeout ? `Timeout após ${FUNCTION_TIMEOUT_MS}ms` : String(err),
            http_status: null,
        };
    }
}

function getCurrentPeriod(): { start: string; end: string } {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];
    return { start, end };
}

// ── Handler ───────────────────────────────────────────────────────

serve(async (req) => {
    // Só o scheduler (pg_cron) autenticado com CRON_SECRET pode disparar.
    const cronSecret = Deno.env.get('CRON_SECRET') ?? '';
    const provided =
        req.headers.get('x-cron-secret') ??
        (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');

    if (!cronSecret || !provided || provided !== cronSecret) {
        return new Response('Unauthorized', { status: 401 });
    }

    const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    try {
        // 1. Checar todas as funções em paralelo
        const results = await Promise.all(
            FUNCTIONS_TO_CHECK.map(fn => checkFunction(fn.name, fn.payload))
        );

        // 2. Inserir resultados em sre_function_health
        const { error: insertError } = await supabase
            .from('sre_function_health')
            .insert(
                results.map(r => ({
                    function_name: r.function_name,
                    status: r.status,
                    response_ms: r.response_ms,
                    error_message: r.error_message,
                    http_status: r.http_status,
                }))
            );

        if (insertError) {
            console.error('[sre-health-check] Erro ao inserir resultados:', insertError);
        }

        // 3. Calcular e upsert SLA records do mês corrente por org
        const { start: periodStart, end: periodEnd } = getCurrentPeriod();
        const now = new Date();
        const totalMinutesSoFar = Math.floor(
            (now.getTime() - new Date(periodStart).getTime()) / 60_000
        );

        const { data: orgs } = await supabase.from('organizations').select('id');

        if (orgs && orgs.length > 0) {
            // Busca downtime total de incidentes P1/P2 no período
            const { data: incidentData } = await supabase
                .from('sre_incidents')
                .select('id, severity, downtime_minutes')
                .gte('started_at', `${periodStart}T00:00:00Z`)
                .not('resolved_at', 'is', null);

            const totalDowntime = (incidentData ?? []).reduce(
                (sum, i) => sum + (i.downtime_minutes ?? 0),
                0
            );
            const p1Count = (incidentData ?? []).filter(i => i.severity === 'P1').length;
            const p2Count = (incidentData ?? []).filter(i => i.severity === 'P2').length;

            const actualUptime =
                totalMinutesSoFar > 0
                    ? Math.max(0, ((totalMinutesSoFar - totalDowntime) / totalMinutesSoFar) * 100)
                    : 100;

            const slaRecords = orgs.map(org => ({
                org_id: org.id,
                period_start: periodStart,
                period_end: periodEnd,
                target_uptime: 99.5,
                actual_uptime: parseFloat(actualUptime.toFixed(3)),
                total_minutes: totalMinutesSoFar,
                downtime_minutes: totalDowntime,
                incidents_p1: p1Count,
                incidents_p2: p2Count,
                computed_at: new Date().toISOString(),
            }));

            await supabase
                .from('sre_sla_records')
                .upsert(slaRecords, { onConflict: 'org_id,period_start' });
        }

        // 4. Cleanup de registros antigos (>90 dias)
        await supabase.rpc('cleanup_old_sre_snapshots');

        // 5. Resumo para logs
        const summary = {
            ok: results.filter(r => r.status === 'ok').length,
            degraded: results.filter(r => r.status === 'degraded').length,
            down: results.filter(r => r.status === 'down').length,
            checked_at: new Date().toISOString(),
        };

        console.log('[sre-health-check]', JSON.stringify(summary));

        return new Response(JSON.stringify({ success: true, summary }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        });
    } catch (err) {
        console.error('[sre-health-check] Erro crítico:', err);
        return new Response(
            JSON.stringify({ success: false, error: String(err) }),
            { status: 500, headers: { 'Content-Type': 'application/json' } }
        );
    }
});
