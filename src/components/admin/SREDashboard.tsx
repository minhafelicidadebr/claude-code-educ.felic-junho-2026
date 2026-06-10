/**
 * SREDashboard
 * ─────────────────────────────────────────────────────────────────
 * Substitui SystemHealthDashboard com observabilidade real:
 *   - Uptime 30d / 7d com SLO tracking
 *   - P95 de latência por endpoint
 *   - Health check das 17 edge functions
 *   - Histórico de incidentes com abertura/resolução inline
 *   - Alertas automáticos com severidade
 *   - SLA por organização
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Activity, AlertTriangle, CheckCircle, XCircle,
    Clock, Zap, TrendingUp, RefreshCw, Plus,
    ChevronDown, ChevronUp, Shield, Server,
    AlertCircle, Timer, BarChart2
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
    Dialog, DialogContent, DialogHeader,
    DialogTitle, DialogTrigger
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
    Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import {
    useSREObservability,
    type FunctionHealth,
    type SREIncident,
    type SeverityLevel,
    type SREAlert,
    type LatencyEndpoint,
} from '@/hooks/useSREObservability';

// ── Sub-componentes ───────────────────────────────────────────────

const UptimeBadge: React.FC<{ uptime: number; target: number }> = ({ uptime, target }) => {
    const ok = uptime >= target;
    return (
        <Badge
            className={cn(
                'text-xs font-mono',
                ok
                    ? 'bg-green-500/10 text-green-600 border-green-500/30'
                    : 'bg-destructive/10 text-destructive border-destructive/30'
            )}
        >
            {ok ? <CheckCircle className="h-3 w-3 mr-1 inline" /> : <AlertCircle className="h-3 w-3 mr-1 inline" />}
            {uptime.toFixed(3)}%
        </Badge>
    );
};

const AlertBanner: React.FC<{ alert: SREAlert }> = ({ alert }) => {
    const styles = {
        critical: 'bg-destructive/10 border-destructive/30 text-destructive',
        warning: 'bg-yellow-500/10 border-yellow-500/30 text-yellow-600',
        info: 'bg-primary/10 border-primary/30 text-primary',
    };

    const icons = {
        critical: <XCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />,
        warning: <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" />,
        info: <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />,
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn('flex gap-2 p-3 rounded-lg border text-sm', styles[alert.severity])}
        >
            {icons[alert.severity]}
            <div>
                <span className="font-medium">{alert.title}</span>
                {' — '}
                <span className="opacity-80">{alert.detail}</span>
            </div>
        </motion.div>
    );
};

const FunctionHealthRow: React.FC<{ fn: FunctionHealth }> = ({ fn }) => {
    const statusConfig = {
        ok: { icon: <CheckCircle className="h-3.5 w-3.5" />, color: 'text-green-500', label: 'ok' },
        degraded: { icon: <AlertTriangle className="h-3.5 w-3.5" />, color: 'text-yellow-500', label: 'degraded' },
        down: { icon: <XCircle className="h-3.5 w-3.5" />, color: 'text-destructive', label: 'down' },
    };

    const cfg = statusConfig[fn.status];

    return (
        <div className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-secondary/50 transition-colors group">
            <div className="flex items-center gap-2">
                <span className={cfg.color}>{cfg.icon}</span>
                <span className="text-sm font-mono text-foreground">{fn.function_name}</span>
            </div>
            <div className="flex items-center gap-2">
                {fn.response_ms != null && (
                    <span className="text-xs text-muted-foreground font-mono">{fn.response_ms}ms</span>
                )}
                <Badge
                    variant="outline"
                    className={cn('text-[10px]', cfg.color)}
                >
                    {cfg.label}
                </Badge>
            </div>
        </div>
    );
};

const LatencyRow: React.FC<{ ep: LatencyEndpoint }> = ({ ep }) => {
    const statusColor = {
        healthy: 'text-green-500',
        degraded: 'text-yellow-500',
        critical: 'text-destructive',
    };

    const barColor = {
        healthy: 'bg-green-500',
        degraded: 'bg-yellow-500',
        critical: 'bg-destructive',
    };

    const pct = Math.min(100, (ep.avg_p95_ms / 1000) * 100);

    return (
        <div className="py-2 px-3 rounded-lg hover:bg-secondary/50 transition-colors">
            <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-mono text-foreground truncate max-w-[220px]">
                    {ep.endpoint}
                </span>
                <span className={cn('text-xs font-mono font-medium', statusColor[ep.status])}>
                    P95 {ep.avg_p95_ms}ms
                </span>
            </div>
            <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                <div
                    className={cn('h-full rounded-full transition-all duration-700', barColor[ep.status])}
                    style={{ width: `${pct}%` }}
                />
            </div>
            <div className="flex justify-between mt-0.5">
                <span className="text-[10px] text-muted-foreground">{ep.sample_count.toLocaleString()} amostras</span>
                <span className="text-[10px] text-muted-foreground">max {ep.max_p95_ms}ms</span>
            </div>
        </div>
    );
};

const SeverityBadge: React.FC<{ severity: SeverityLevel }> = ({ severity }) => {
    const styles: Record<SeverityLevel, string> = {
        P1: 'bg-destructive/20 text-destructive border-destructive/40',
        P2: 'bg-orange-500/20 text-orange-600 border-orange-500/40',
        P3: 'bg-yellow-500/20 text-yellow-600 border-yellow-500/40',
        P4: 'bg-secondary text-muted-foreground border-border',
    };

    return <Badge className={cn('text-[10px] font-bold', styles[severity])}>{severity}</Badge>;
};

const IncidentRow: React.FC<{
    incident: SREIncident;
    onResolve: (id: string, rootCause: string, resolution: string) => void;
}> = ({ incident, onResolve }) => {
    const [expanded, setExpanded] = useState(false);
    const [rootCause, setRootCause] = useState('');
    const [resolution, setResolution] = useState('');
    const isOpen = !incident.resolved_at;

    return (
        <div
            className={cn(
                'border rounded-xl overflow-hidden transition-colors',
                isOpen ? 'border-destructive/30 bg-destructive/5' : 'border-border bg-card'
            )}
        >
            <button
                onClick={() => setExpanded(!expanded)}
                className="w-full flex items-center justify-between p-3 text-left hover:bg-secondary/30 transition-colors"
            >
                <div className="flex items-center gap-3">
                    <SeverityBadge severity={incident.severity} />
                    <span className="text-sm font-medium text-foreground">{incident.title}</span>
                    {isOpen && (
                        <span className="text-[10px] text-destructive font-medium bg-destructive/10 px-1.5 py-0.5 rounded">
                            ABERTO
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                    {incident.downtime_minutes != null && (
                        <span className="text-xs font-mono">{incident.downtime_minutes}min</span>
                    )}
                    <span className="text-xs">{new Date(incident.started_at).toLocaleString('pt-BR')}</span>
                    {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </div>
            </button>

            <AnimatePresence>
                {expanded && (
                    <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: 'auto' }}
                        exit={{ height: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="p-3 border-t border-border space-y-3">
                            {incident.description && (
                                <p className="text-sm text-muted-foreground">{incident.description}</p>
                            )}

                            {incident.root_cause && (
                                <div>
                                    <span className="text-xs font-medium text-foreground">Causa raiz: </span>
                                    <span className="text-xs text-muted-foreground">{incident.root_cause}</span>
                                </div>
                            )}

                            {isOpen && (
                                <div className="space-y-2 pt-2 border-t border-border">
                                    <p className="text-xs font-medium text-foreground">Resolver incidente</p>
                                    <Input
                                        placeholder="Causa raiz"
                                        value={rootCause}
                                        onChange={e => setRootCause(e.target.value)}
                                        className="text-xs h-8"
                                    />
                                    <Textarea
                                        placeholder="Descrição da resolução"
                                        value={resolution}
                                        onChange={e => setResolution(e.target.value)}
                                        className="text-xs"
                                        rows={2}
                                    />
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="text-xs h-7"
                                        disabled={!rootCause.trim() || !resolution.trim()}
                                        onClick={() => onResolve(incident.id, rootCause, resolution)}
                                    >
                                        <CheckCircle className="h-3 w-3 mr-1" /> Marcar como resolvido
                                    </Button>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

// ── Dialog: criar incidente ───────────────────────────────────────

const CreateIncidentDialog: React.FC<{
    onSubmit: (data: { severity: SeverityLevel; title: string; description?: string }) => void;
    isLoading: boolean;
}> = ({ onSubmit, isLoading }) => {
    const [open, setOpen] = useState(false);
    const [severity, setSeverity] = useState<SeverityLevel>('P2');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');

    const handleSubmit = () => {
        if (!title.trim()) return;
        onSubmit({ severity, title, description: description || undefined });
        setOpen(false);
        setTitle('');
        setDescription('');
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Novo incidente
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Registrar incidente</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-2">
                    <div className="space-y-1">
                        <label className="text-xs font-medium text-muted-foreground">Severidade</label>
                        <Select value={severity} onValueChange={v => setSeverity(v as SeverityLevel)}>
                            <SelectTrigger className="h-9">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="P1">P1 — Crítico (sistema inoperável)</SelectItem>
                                <SelectItem value="P2">P2 — Grave (funcionalidade principal afetada)</SelectItem>
                                <SelectItem value="P3">P3 — Moderado (degradação parcial)</SelectItem>
                                <SelectItem value="P4">P4 — Baixo (impacto mínimo)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-medium text-muted-foreground">Título</label>
                        <Input
                            placeholder="ex: Edge function ai-mentor retornando 500"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            className="h-9 text-sm"
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-medium text-muted-foreground">Descrição (opcional)</label>
                        <Textarea
                            placeholder="Contexto adicional, usuários afetados, primeiros passos..."
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            rows={3}
                            className="text-sm"
                        />
                    </div>

                    <Button
                        className="w-full"
                        disabled={!title.trim() || isLoading}
                        onClick={handleSubmit}
                    >
                        {isLoading ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : null}
                        Criar incidente
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
};

// ── Componente principal ──────────────────────────────────────────

export const SREDashboard: React.FC = () => {
    const {
        metrics,
        isLoading,
        isError,
        refresh,
        createIncident,
        resolveIncident,
        SLO,
    } = useSREObservability();

    const [showAllFunctions, setShowAllFunctions] = useState(false);

    const visibleFunctions = showAllFunctions
        ? (metrics?.functionHealths ?? [])
        : (metrics?.functionHealths ?? []).slice(0, 8);

    if (isLoading && !metrics) {
        return (
            <div className="flex items-center justify-center py-24">
                <RefreshCw className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (isError) {
        return (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
                <AlertCircle className="h-10 w-10 text-destructive" />
                <p className="text-muted-foreground text-sm">Erro ao carregar métricas SRE</p>
                <Button variant="outline" size="sm" onClick={refresh}>
                    <RefreshCw className="h-4 w-4 mr-2" /> Tentar novamente
                </Button>
            </div>
        );
    }

    const uptimeOk = (metrics?.uptime30d ?? 100) >= SLO.UPTIME_TARGET;

    return (
        <div className="space-y-6 animate-fade-in">
            {/* ── Header ── */}
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-foreground font-display flex items-center gap-2">
                        <Activity className="h-6 w-6 text-primary" />
                        SRE Dashboard
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Observabilidade em tempo real · SLO {SLO.UPTIME_TARGET}% uptime
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    {metrics?.lastRefreshed && (
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {metrics.lastRefreshed.toLocaleTimeString('pt-BR')}
                        </span>
                    )}
                    <Button variant="outline" size="sm" onClick={refresh} disabled={isLoading}>
                        <RefreshCw className={cn('h-4 w-4 mr-2', isLoading && 'animate-spin')} />
                        Atualizar
                    </Button>
                    <CreateIncidentDialog
                        onSubmit={data => createIncident.mutate(data)}
                        isLoading={createIncident.isPending}
                    />
                </div>
            </div>

            {/* ── Alertas ativos ── */}
            {(metrics?.alerts ?? []).length > 0 && (
                <div className="space-y-2">
                    {metrics!.alerts.map(alert => (
                        <AlertBanner key={alert.id} alert={alert} />
                    ))}
                </div>
            )}

            {/* ── KPIs de uptime ── */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className={cn('border-2', uptimeOk ? 'border-green-500/20' : 'border-destructive/20')}>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <Shield className={cn('h-4 w-4', uptimeOk ? 'text-green-500' : 'text-destructive')} />
                            <span className="text-xs text-muted-foreground font-medium">Uptime 30d</span>
                        </div>
                        <UptimeBadge uptime={metrics?.uptime30d ?? 100} target={SLO.UPTIME_TARGET} />
                        <Progress
                            value={metrics?.uptime30d ?? 100}
                            className="h-1.5 mt-2"
                        />
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <TrendingUp className="h-4 w-4 text-primary" />
                            <span className="text-xs text-muted-foreground font-medium">Uptime 7d</span>
                        </div>
                        <UptimeBadge uptime={metrics?.uptime7d ?? 100} target={SLO.UPTIME_TARGET} />
                    </CardContent>
                </Card>

                <Card
                    className={cn(
                        'border',
                        (metrics?.openP1 ?? 0) > 0 ? 'border-destructive/40 bg-destructive/5' : 'border-border'
                    )}
                >
                    <CardContent className="p-4">
                        <div className="flex items-center gap-2 mb-1">
                            <AlertTriangle
                                className={cn(
                                    'h-4 w-4',
                                    (metrics?.openP1 ?? 0) > 0 ? 'text-destructive' : 'text-muted-foreground'
                                )}
                            />
                            <span className="text-xs text-muted-foreground font-medium">Incidentes abertos</span>
                        </div>
                        <div className="text-2xl font-bold text-foreground">{metrics?.activeIncidents ?? 0}</div>
                        <p className="text-[10px] text-muted-foreground">
                            P1: {metrics?.openP1 ?? 0} · P2: {metrics?.openP2 ?? 0}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-2 mb-1">
                            <Server className="h-4 w-4 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground font-medium">Functions OK</span>
                        </div>
                        <div className="text-2xl font-bold text-foreground">
                            {(metrics?.functionHealths ?? []).filter(f => f.status === 'ok').length}
                            <span className="text-sm text-muted-foreground font-normal">
                                /{(metrics?.functionHealths ?? []).length}
                            </span>
                        </div>
                        <p className="text-[10px] text-muted-foreground">edge functions saudáveis</p>
                    </CardContent>
                </Card>
            </div>

            {/* ── Latência por endpoint ── */}
            {(metrics?.latencyEndpoints ?? []).length > 0 && (
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2">
                            <Timer className="h-4 w-4 text-primary" />
                            Latência P95 por endpoint (últimas 24h)
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-1">
                            {metrics!.latencyEndpoints.map(ep => (
                                <LatencyRow key={ep.endpoint} ep={ep} />
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* ── Edge Functions ── */}
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                        <Zap className="h-4 w-4 text-yellow-500" />
                        Edge Functions (
                        {(metrics?.functionHealths ?? []).filter(f => f.status === 'ok').length} ok ·{' '}
                        {(metrics?.functionHealths ?? []).filter(f => f.status === 'degraded').length} degraded ·{' '}
                        {(metrics?.functionHealths ?? []).filter(f => f.status === 'down').length} down)
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-0.5">
                        {visibleFunctions.map(fn => (
                            <FunctionHealthRow key={fn.function_name} fn={fn} />
                        ))}
                    </div>
                    {(metrics?.functionHealths ?? []).length > 8 && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="mt-2 w-full text-xs text-muted-foreground"
                            onClick={() => setShowAllFunctions(!showAllFunctions)}
                        >
                            {showAllFunctions ? (
                                <>
                                    <ChevronUp className="h-3 w-3 mr-1" /> Mostrar menos
                                </>
                            ) : (
                                <>
                                    <ChevronDown className="h-3 w-3 mr-1" /> Ver todas ({(metrics?.functionHealths ?? []).length})
                                </>
                            )}
                        </Button>
                    )}
                </CardContent>
            </Card>

            {/* ── Incidentes ── */}
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                        Incidentes recentes
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {(metrics?.recentIncidents ?? []).length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                            <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500 opacity-60" />
                            <p className="text-sm">Nenhum incidente registrado</p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {metrics!.recentIncidents.map(incident => (
                                <IncidentRow
                                    key={incident.id}
                                    incident={incident}
                                    onResolve={(id, rc, res) =>
                                        resolveIncident.mutate({ id, root_cause: rc, resolution: res })
                                    }
                                />
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* ── SLA por organização ── */}
            {(metrics?.slaRecords ?? []).length > 0 && (
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2">
                            <BarChart2 className="h-4 w-4 text-primary" />
                            SLA por organização — mês corrente
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {metrics!.slaRecords.map(sla => (
                                <div key={`${sla.org_id}-${sla.period_start}`} className="flex items-center justify-between gap-4">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between text-xs mb-1">
                                            <span className="text-muted-foreground font-mono truncate">{sla.org_id}</span>
                                            <span
                                                className={cn(
                                                    'font-medium',
                                                    sla.sla_met ? 'text-green-500' : 'text-destructive'
                                                )}
                                            >
                                                {sla.actual_uptime?.toFixed(3) ?? '—'}%
                                            </span>
                                        </div>
                                        <Progress
                                            value={sla.actual_uptime ?? 0}
                                            className="h-1.5"
                                        />
                                    </div>
                                    <Badge
                                        variant="outline"
                                        className={cn(
                                            'text-[10px] shrink-0',
                                            sla.sla_met
                                                ? 'text-green-600 border-green-500/40'
                                                : 'text-destructive border-destructive/40'
                                        )}
                                    >
                                        {sla.sla_met ? 'SLA OK' : 'VIOLADO'}
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
};

export default SREDashboard;
