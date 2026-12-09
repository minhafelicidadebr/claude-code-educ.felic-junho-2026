import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import {
  TrendingUp, AlertTriangle, Users, Activity, RefreshCw, BarChart3,
  Loader2, ShieldAlert, ShieldCheck, Shield, Eye, School
} from 'lucide-react';
import { motion } from 'framer-motion';
import { untypedDb } from '@/integrations/supabase/untyped';

const RISK_CONFIG: Record<string, { color: string; bg: string; border: string; icon: typeof ShieldAlert }> = {
  critical: { color: 'text-rose-600', bg: 'bg-rose-500/10', border: 'border-rose-500/30', icon: ShieldAlert },
  high:     { color: 'text-amber-600', bg: 'bg-amber-500/10', border: 'border-amber-500/30', icon: AlertTriangle },
  medium:   { color: 'text-sky-600', bg: 'bg-sky-500/10', border: 'border-sky-500/30', icon: Shield },
  low:      { color: 'text-emerald-600', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', icon: ShieldCheck },
};

const FUNNEL_EVENTS = [
  { type: 'signup', label: 'Cadastro' },
  { type: 'first_checkin', label: '1º Check-in' },
  { type: 'first_mission', label: '1ª Missão' },
  { type: 'first_diagnostic', label: '1º Diagnóstico' },
  { type: 'first_ia_interaction', label: '1ª IA Mentora' },
  { type: 'first_practice', label: '1ª Prática' },
  { type: 'onboarding_complete', label: 'Onboarding OK' },
];

// Onda 21 — eventos da home (/) instrumentados nesta mesma leva (Landing.tsx).
// Contagem por VISITANTE ÚNICO (anon_id), não por linha — um visitante que
// recarrega a página não deve inflar o clique. Sem esses 4 nomes de evento
// existir dado antes desta onda; zero é o valor honesto até a promoção começar.
const ACQUISITION_EVENTS = [
  { type: 'landing_view', label: 'Visualizações' },
  { type: 'signup_cta_click', label: 'Clique · Cadastrar Escola' },
  { type: 'pricing_cta_click', label: 'Clique · Contratar agora' },
  { type: 'whatsapp_cta_click', label: 'Clique · Agendar (WhatsApp)' },
];

/** Linha de `get_network_health_scores` (RPC fora do types.ts gerado). */
interface NetworkHealthScore {
  school_id: string;
  node_name: string | null;
  score: number | string;
  churn_risk: string;
  dau_7d: number;
  mau: number;
  total_users: number;
  last_computed: string | null;
}

const AdminAnalytics = () => {
  const queryClient = useQueryClient();

  const { data: networkScores = [], isLoading } = useQuery({
    queryKey: ['network-health-scores'],
    queryFn: async () => {
      const { data } = await untypedDb.rpc('get_network_health_scores');
      return (data || []) as NetworkHealthScore[];
    },
  });

  const { data: funnelData = [] } = useQuery({
    queryKey: ['activation-funnel'],
    queryFn: async () => {
      const { data } = await untypedDb
        .from('activation_events')
        .select('event_type');
      if (!data) return [];
      const counts: Record<string, number> = {};
      const userSets: Record<string, Set<string>> = {};
      // We only have event_type here, count rows as approximation
      (data as Array<{ event_type: string }>).forEach((row) => {
        counts[row.event_type] = (counts[row.event_type] || 0) + 1;
      });
      return FUNNEL_EVENTS.map(e => ({
        ...e,
        count: counts[e.type] || 0,
      }));
    },
  });

  // Funil de aquisição (visitante anônimo, pré-cadastro) — home real ("/"),
  // não o /florescer-os legado. Conta anon_id ÚNICO por tipo de evento, já
  // que um mesmo visitante pode gerar múltiplas linhas (reload, dedupe só
  // roda em memória por sessão de aba).
  const { data: acquisitionData = [] } = useQuery<Array<{ type: string; label: string; count: number }>>({
    queryKey: ['acquisition-funnel'],
    queryFn: async () => {
      const { data } = await supabase
        .from('landing_events')
        .select('anon_id, event_type')
        .eq('page', '/');
      if (!data) return [];
      const uniqueByType: Record<string, Set<string>> = {};
      data.forEach((row) => {
        if (!uniqueByType[row.event_type]) uniqueByType[row.event_type] = new Set();
        uniqueByType[row.event_type].add(row.anon_id);
      });
      return ACQUISITION_EVENTS.map(e => ({
        ...e,
        count: uniqueByType[e.type]?.size || 0,
      }));
    },
  });

  const recalculate = useMutation({
    mutationFn: async () => {
      const schools = networkScores.map((s) => s.school_id);
      for (const sid of schools) {
        await untypedDb.rpc('compute_school_health_score', { p_school_id: sid });
      }
    },
    onSuccess: () => {
      toast.success('Scores recalculados com sucesso!');
      queryClient.invalidateQueries({ queryKey: ['network-health-scores'] });
    },
    onError: () => toast.error('Erro ao recalcular. Tente novamente.'),
  });

  const riskCounts = networkScores.reduce((acc: Record<string, number>, s) => {
    acc[s.churn_risk] = (acc[s.churn_risk] || 0) + 1;
    return acc;
  }, {});

  const signupCount = funnelData.find((f) => f.type === 'signup')?.count || 1;
  const landingViews = acquisitionData.find((f) => f.type === 'landing_view')?.count || 0;

  const getScoreColor = (score: number) => {
    if (score < 40) return 'bg-rose-500';
    if (score < 70) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  return (
    <div className="space-y-8 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-muted-foreground font-mono tracking-wider uppercase">Game da Felicidade</p>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-primary" />
            Product Analytics
          </h1>
        </div>
        <Button
          onClick={() => recalculate.mutate()}
          disabled={recalculate.isPending || networkScores.length === 0}
          size="sm"
          className="gap-2"
        >
          {recalculate.isPending
            ? <Loader2 className="h-4 w-4 animate-spin" />
            : <RefreshCw className="h-4 w-4" />
          }
          Recalcular Scores
        </Button>
      </div>

      {/* Churn Risk Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {(['critical', 'high', 'medium', 'low'] as const).map(risk => {
          const cfg = RISK_CONFIG[risk];
          const Icon = cfg.icon;
          return (
            <motion.div
              key={risk}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.05 }}
            >
              <Card className={`${cfg.bg} ${cfg.border} border`}>
                <CardContent className="p-4 flex items-center gap-3">
                  <Icon className={`h-5 w-5 ${cfg.color}`} />
                  <div>
                    <p className={`text-2xl font-bold ${cfg.color}`}>{riskCounts[risk] || 0}</p>
                    <p className="text-xs text-muted-foreground capitalize">{risk}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Network Health Table */}
      <Card>
        <CardContent className="p-0">
          <div className="p-4 border-b border-border">
            <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              Health Score por Escola
            </h2>
          </div>
          {isLoading ? (
            <div className="p-4 space-y-3">
              {[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : networkScores.length === 0 ? (
            <EmptyState
              icon={School}
              title="Nenhuma escola na rede ainda"
              description="Os scores de saúde aparecem aqui assim que a primeira escola se cadastrar na plataforma."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="text-left p-3 font-medium text-muted-foreground">Escola</th>
                    <th className="text-left p-3 font-medium text-muted-foreground">Score</th>
                    <th className="text-left p-3 font-medium text-muted-foreground">Risco</th>
                    <th className="text-center p-3 font-medium text-muted-foreground">DAU 7d</th>
                    <th className="text-center p-3 font-medium text-muted-foreground">MAU 30d</th>
                    <th className="text-center p-3 font-medium text-muted-foreground">Usuários</th>
                    <th className="text-left p-3 font-medium text-muted-foreground">Calculado em</th>
                  </tr>
                </thead>
                <tbody>
                  {networkScores.map((s, i) => {
                    const risk = RISK_CONFIG[s.churn_risk] || RISK_CONFIG.low;
                    return (
                      <motion.tr
                        key={s.school_id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.03 }}
                        className="border-b border-border/50 hover:bg-muted/20 transition-colors"
                      >
                        <td className="p-3 font-medium text-foreground">{s.node_name || s.school_id}</td>
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <Progress value={Number(s.score)} className="h-2 w-20" />
                            <span className="text-xs font-mono">{Number(s.score).toFixed(0)}</span>
                          </div>
                        </td>
                        <td className="p-3">
                          <Badge variant="outline" className={`${risk.bg} ${risk.color} ${risk.border} text-[10px]`}>
                            {s.churn_risk}
                          </Badge>
                        </td>
                        <td className="p-3 text-center font-mono">{s.dau_7d}</td>
                        <td className="p-3 text-center font-mono">{s.mau}</td>
                        <td className="p-3 text-center font-mono">{s.total_users}</td>
                        <td className="p-3 text-xs text-muted-foreground">
                          {s.last_computed || 'Nunca calculado'}
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Acquisition Funnel — home real ("/"), pré-cadastro (Onda 21) */}
      <Card>
        <CardContent className="p-4">
          <h2 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-1">
            <TrendingUp className="h-4 w-4 text-primary" />
            Funil de Aquisição — Home
          </h2>
          <p className="text-xs text-muted-foreground mb-4">
            Visitante anônimo em gamedafelicidade.com.br, antes de qualquer cadastro.
          </p>
          {landingViews === 0 ? (
            <EmptyState
              icon={Eye}
              title="Ainda sem visitas registradas"
              description="Normal antes do início da promoção — os números aparecem aqui assim que o tráfego começar a chegar em gamedafelicidade.com.br."
            />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {acquisitionData.map((event, i) => {
                const pct = landingViews > 0 ? Math.round((event.count / landingViews) * 100) : 0;
                return (
                  <motion.div
                    key={event.type}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="text-center p-3 rounded-xl bg-muted/30 border border-border/50"
                  >
                    <p className="text-xl font-bold text-foreground">{event.count}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{event.label}</p>
                    {i > 0 && (
                      <Badge variant="outline" className="mt-2 text-[9px]">
                        {pct}% dos visitantes
                      </Badge>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Activation Funnel */}
      <Card>
        <CardContent className="p-4">
          <h2 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-4">
            <TrendingUp className="h-4 w-4 text-primary" />
            Funil de Ativação
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {funnelData.map((event, i) => {
              const pct = signupCount > 0 ? Math.round((event.count / signupCount) * 100) : 0;
              return (
                <motion.div
                  key={event.type}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="text-center p-3 rounded-xl bg-muted/30 border border-border/50"
                >
                  <p className="text-xl font-bold text-foreground">{event.count}</p>
                  <p className="text-[10px] text-muted-foreground mt-1">{event.label}</p>
                  {i > 0 && (
                    <Badge variant="outline" className="mt-2 text-[9px]">
                      {pct}%
                    </Badge>
                  )}
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminAnalytics;
