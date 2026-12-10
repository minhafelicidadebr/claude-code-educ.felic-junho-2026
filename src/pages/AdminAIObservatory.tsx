import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PROMPT_REGISTRY } from '@/lib/ai/promptRegistry';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Shield, AlertTriangle, Activity, Clock, Users, Star, Zap, Brain, RefreshCw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { untypedDb } from '@/integrations/supabase/untyped';

const PERIOD_OPTIONS = [
  { value: '7', label: '7 dias' },
  { value: '14', label: '14 dias' },
  { value: '30', label: '30 dias' },
  { value: '90', label: '90 dias' },
];

/** Linha de `get_ai_dynamics_breakdown` (RPC fora do types.ts gerado). */
interface AiDynamicRow {
  dynamic_type: string;
  total: number;
  safety_flags: number;
  flag_rate_pct: number | null;
  avg_response_ms: number | null;
  avg_rating: number | null;
}

const AdminAIObservatory: React.FC = () => {
  const [periodDays, setPeriodDays] = useState(7);

  const { data: summary, isLoading: loadingSummary, refetch: refetchSummary } = useQuery({
    queryKey: ['ai-observatory-summary', periodDays],
    queryFn: async () => {
      const { data } = await untypedDb.rpc('get_ai_observatory_summary', { p_days: periodDays });
      return data;
    },
  });

  const { data: timeline, isLoading: loadingTimeline } = useQuery({
    queryKey: ['ai-safety-timeline', periodDays],
    queryFn: async () => {
      const { data } = await untypedDb.rpc('get_ai_safety_timeline', { p_days: periodDays });
      return data || [];
    },
  });

  const { data: dynamics = [], isLoading: loadingDynamics } = useQuery({
    queryKey: ['ai-dynamics-breakdown', periodDays],
    queryFn: async () => {
      const { data } = await untypedDb.rpc('get_ai_dynamics_breakdown', { p_days: periodDays });
      return (data || []) as AiDynamicRow[];
    },
  });

  const isLoading = loadingSummary || loadingTimeline || loadingDynamics;

  const getSafetyColor = (rate: number) => {
    if (rate < 1) return 'text-emerald-500 bg-emerald-500/10';
    if (rate <= 3) return 'text-amber-500 bg-amber-500/10';
    return 'text-rose-500 bg-rose-500/10';
  };

  const kpis = summary ? [
    { label: 'Total Interações', value: summary.total_interactions ?? 0, icon: Zap, color: 'text-primary bg-primary/10' },
    { label: 'Taxa Safety Flag', value: `${summary.safety_flag_rate_pct ?? 0}%`, icon: Shield, color: getSafetyColor(summary.safety_flag_rate_pct ?? 0) },
    { label: 'Taxa Validação', value: `${summary.validation_pass_rate_pct ?? 0}%`, icon: Activity, color: 'text-emerald-500 bg-emerald-500/10' },
    { label: 'Latência Média', value: `${summary.avg_response_ms ?? 0}ms`, icon: Clock, color: 'text-sky-500 bg-sky-500/10' },
    { label: 'Latência P95', value: `${summary.p95_response_ms ?? 0}ms`, icon: Clock, color: 'text-amber-500 bg-amber-500/10' },
    { label: 'Rating Médio', value: `${summary.avg_rating ?? '--'}/5`, icon: Star, color: 'text-yellow-500 bg-yellow-500/10' },
  ] : [];

  const getFlagBadge = (rate: number) => {
    if (rate < 1) return <Badge className="bg-emerald-500/20 text-emerald-400 border-0">Adequado</Badge>;
    if (rate <= 3) return <Badge className="bg-amber-500/20 text-amber-400 border-0">Atenção</Badge>;
    return <Badge className="bg-rose-500/20 text-rose-400 border-0">Crítico</Badge>;
  };

  const SAFETY_LEVEL_COLORS: Record<string, string> = {
    standard: 'bg-emerald-500/20 text-emerald-400',
    elevated: 'bg-amber-500/20 text-amber-400',
    clinical_guard: 'bg-rose-500/20 text-rose-400',
  };

  if (!summary && !isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Brain className="h-6 w-6 text-primary" /> AI Observatory
        </h1>
        <Card><CardContent className="py-16 text-center text-muted-foreground">
          Sem dados de IA para o período. A IA Mentora precisa ser usada primeiro.
        </CardContent></Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in pb-20 md:pb-0">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Brain className="h-6 w-6 text-primary" /> AI Observatory
          </h1>
          <div className="flex items-center gap-2 mt-1">
            <Badge className="bg-primary/20 text-primary border-0 text-xs">ADMIN · SEGURO</Badge>
            <span className="text-xs text-muted-foreground">Observabilidade do motor de IA</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Select value={String(periodDays)} onValueChange={v => setPeriodDays(Number(v))}>
            <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
            <SelectContent>
              {PERIOD_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" aria-label="Atualizar dados" onClick={() => refetchSummary()}>
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* KPI Strip */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {kpis.map((kpi, i) => (
            <motion.div key={kpi.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="border-border">
                <CardContent className="p-4">
                  <div className={`p-2 rounded-lg w-fit ${kpi.color.split(' ')[1]}`}>
                    <kpi.icon className={`h-4 w-4 ${kpi.color.split(' ')[0]}`} />
                  </div>
                  <p className="text-xl font-bold text-foreground mt-2">{kpi.value}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{kpi.label}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Safety Flag Timeline */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            Timeline de Safety Flags
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loadingTimeline ? <Skeleton className="h-64" /> : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timeline}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="day_label" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} />
                  <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: 8 }} />
                  <ReferenceLine y={3} stroke="hsl(var(--destructive))" strokeDasharray="5 5" label={{ value: '3% threshold', fill: 'hsl(var(--destructive))', fontSize: 10 }} />
                  <Area type="monotone" dataKey="total" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.1} name="Total" />
                  <Area type="monotone" dataKey="flags" stroke="hsl(var(--destructive))" fill="hsl(var(--destructive))" fillOpacity={0.2} name="Safety Flags" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dynamics Breakdown Table */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Zap className="h-5 w-5 text-primary" />
            Breakdown por Dinâmica
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loadingDynamics ? <Skeleton className="h-48" /> : dynamics.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">Sem dados no período</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground uppercase">
                    <th className="text-left py-2 px-3">Dinâmica</th>
                    <th className="text-right py-2 px-3">Total</th>
                    <th className="text-right py-2 px-3">Flags</th>
                    <th className="text-right py-2 px-3">Taxa Flag</th>
                    <th className="text-right py-2 px-3">Latência</th>
                    <th className="text-right py-2 px-3">Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {dynamics.map((d) => (
                    <tr key={d.dynamic_type} className="border-b border-border/50 hover:bg-muted/30">
                      <td className="py-2.5 px-3 font-medium text-foreground capitalize">{d.dynamic_type}</td>
                      <td className="py-2.5 px-3 text-right text-muted-foreground">{d.total}</td>
                      <td className="py-2.5 px-3 text-right text-muted-foreground">{d.safety_flags}</td>
                      <td className="py-2.5 px-3 text-right">{getFlagBadge(d.flag_rate_pct ?? 0)}</td>
                      <td className="py-2.5 px-3 text-right text-muted-foreground">{d.avg_response_ms ?? '--'}ms</td>
                      <td className="py-2.5 px-3 text-right text-muted-foreground">{d.avg_rating ?? '--'}/5</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Safety Guardrails Status */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Shield className="h-5 w-5 text-emerald-500" />
            Guardrails do Prompt Registry
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {PROMPT_REGISTRY.filter(e => e.status === 'active').map(entry => (
              <div key={entry.dynamicType} className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border/50">
                <div>
                  <p className="font-medium text-foreground capitalize text-sm">{entry.dynamicType}</p>
                  <p className="text-[10px] text-muted-foreground">{entry.purpose.slice(0, 50)}...</p>
                </div>
                <Badge className={`${SAFETY_LEVEL_COLORS[entry.safetyLevel]} border-0 text-[10px]`}>
                  {entry.safetyLevel}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminAIObservatory;
