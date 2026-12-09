import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { RequirePermission } from '@/components/auth/RequirePermission';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import jsPDF from 'jspdf';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area,
  XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts';
import {
  FileText, Download, Loader2, TrendingUp, Users, Heart,
  BookOpen, Target, Award, Sparkles, Info,
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { untypedDb } from '@/integrations/supabase/untyped';

const PERMA_LABELS: Record<string, string> = {
  P: 'Emoções Positivas', E: 'Engajamento', R: 'Relacionamentos',
  M: 'Significado', A: 'Realização', V: 'Vitalidade',
};

// ─── PERMA Radar ───
const PermaRadarChart: React.FC<{ data: Array<{ factor: string; avg_score: number }> }> = ({ data }) => {
  const chartData = data.map(d => ({
    factor: PERMA_LABELS[d.factor] || d.factor,
    score: Number(d.avg_score) * 20,
    raw: Number(d.avg_score),
  }));

  return (
    <Card className="border-border/60">
      <CardContent className="p-5">
        <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" /> Radar PERMA+V
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <RadarChart data={chartData}>
            <PolarGrid stroke="hsl(var(--border))" />
            <PolarAngleAxis dataKey="factor" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
            <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
            <Radar
              name="PERMA+V"
              dataKey="score"
              stroke="hsl(var(--primary))"
              fill="hsl(var(--primary))"
              fillOpacity={0.2}
              strokeWidth={2}
            />
          </RadarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

// ─── Engagement Over Time (REAL DATA) ───
const EngagementChart: React.FC<{ schoolId?: string | null }> = ({ schoolId }) => {
  const { data: engData = [], isLoading } = useQuery({
    queryKey: ['engagement-timeseries', schoolId],
    queryFn: async () => {
      if (!schoolId) return [];
      const { data } = await untypedDb.rpc(
        'get_school_engagement_timeseries',
        { p_school_id: schoolId, p_weeks: 10 }
      );
      return ((data || []) as Array<{ week_label: string; checkins: number | string; missions: number | string }>).map((d) => ({
        week: d.week_label,
        checkins: Number(d.checkins),
        missions: Number(d.missions),
      }));
    },
    enabled: !!schoolId,
    staleTime: 5 * 60 * 1000,
  });

  if (isLoading) {
    return (
      <Card className="border-border/60">
        <CardContent className="p-5">
          <Skeleton className="h-[250px] w-full rounded-xl" />
        </CardContent>
      </Card>
    );
  }

  if (!schoolId || engData.length === 0) {
    return (
      <Card className="border-border/60">
        <CardContent className="p-8 text-center">
          <Info className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">
            Sem dados de engajamento ainda. Realize check-ins e missões para gerar o gráfico.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border/60">
      <CardContent className="p-5">
        <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-accent" /> Engajamento ao Longo do Tempo
        </h3>
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={engData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="week" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
            <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
            <Tooltip
              contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
              labelStyle={{ color: 'hsl(var(--foreground))' }}
            />
            <Area type="monotone" dataKey="checkins" stackId="1" stroke="hsl(var(--primary))" fill="hsl(var(--primary) / 0.3)" name="Check-ins" />
            <Area type="monotone" dataKey="missions" stackId="1" stroke="hsl(var(--accent))" fill="hsl(var(--accent) / 0.3)" name="Missões" />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

// ─── Role Distribution ───
const RoleDistributionChart: React.FC<{ data: Array<{ role: string; count: number }> }> = ({ data }) => {
  const COLORS = ['hsl(var(--primary))', 'hsl(var(--accent))', 'hsl(var(--perma-p))', 'hsl(var(--perma-r))', 'hsl(var(--perma-m))', 'hsl(var(--perma-v))'];

  return (
    <Card className="border-border/60">
      <CardContent className="p-5">
        <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
          <Users className="h-5 w-5 text-primary" /> Distribuição por Perfil
        </h3>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              outerRadius={90}
              dataKey="count"
              nameKey="role"
              label={({ role, count }) => `${role}: ${count}`}
              labelLine={false}
            >
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

// ─── Quick Stats ───
interface QuickStatsData {
  total_users?: number | null;
  total_teams?: number | null;
  total_xp?: number | null;
  total_missions?: number | null;
  total_practices?: number | null;
  avg_mood?: number | string | null;
}

const QuickStats: React.FC<{ stats: QuickStatsData | null | undefined }> = ({ stats }) => {
  const items = [
    { label: 'Usuários', value: stats?.total_users || 0, icon: <Users className="h-5 w-5" />, color: 'text-primary' },
    { label: 'Turmas', value: stats?.total_teams || 0, icon: <Target className="h-5 w-5" />, color: 'text-accent' },
    { label: 'XP Total', value: (stats?.total_xp || 0).toLocaleString(), icon: <Sparkles className="h-5 w-5" />, color: 'text-amber-400' },
    { label: 'Missões', value: stats?.total_missions || 0, icon: <Award className="h-5 w-5" />, color: 'text-emerald-400' },
    { label: 'Práticas', value: stats?.total_practices || 0, icon: <BookOpen className="h-5 w-5" />, color: 'text-purple-400' },
    { label: 'Humor Médio', value: stats?.avg_mood ? Number(stats.avg_mood).toFixed(1) : 'N/A', icon: <Heart className="h-5 w-5" />, color: 'text-rose-400' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
      {items.map(item => (
        <Card key={item.label} className="border-border/60">
          <CardContent className="p-4 text-center">
            <div className={`mx-auto mb-2 ${item.color}`}>{item.icon}</div>
            <p className="text-xl font-bold text-foreground">{item.value}</p>
            <p className="text-xs text-muted-foreground">{item.label}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

// ─── Main Page ───
const Relatorios: React.FC = () => {
  const { user } = useSupabaseAuth();
  const [exporting, setExporting] = useState(false);

  const { data: networkStats } = useQuery({
    queryKey: ['network-stats'],
    queryFn: async () => {
      const { data } = await supabase.rpc('get_network_dashboard_stats');
      return data?.[0] || null;
    },
  });

  const { data: permaData = [] } = useQuery({
    queryKey: ['perma-report', user?.schoolId],
    queryFn: async () => {
      if (!user?.schoolId) return [];
      const { data } = await supabase.rpc('get_school_perma_averages', { p_school_id: user.schoolId });
      return data || [];
    },
    enabled: !!user?.schoolId,
  });

  // Real role distribution from RPC
  const { data: roleDistribution = [] } = useQuery({
    queryKey: ['role-distribution', user?.schoolId],
    queryFn: async () => {
      if (!user?.schoolId) return [];
      const { data } = await untypedDb
        .rpc('get_school_role_distribution', { p_school_id: user.schoolId });
      const ROLE_PT: Record<string, string> = {
        estudante: 'Estudantes', professor_mentor: 'Professores',
        gestor_escolar: 'Gestores', lider_estudantil: 'Líderes',
        familia: 'Famílias', funcionario: 'Funcionários',
        parceiro: 'Parceiros', admin_rede: 'Admins',
      };
      return ((data || []) as Array<{ role: string; count: number | string }>).map((d) => ({
        role: ROLE_PT[d.role] || d.role,
        count: Number(d.count),
      }));
    },
    enabled: !!user?.schoolId,
    staleTime: 10 * 60 * 1000,
  });

  // Real PDF export with jsPDF + audit log
  const handleExport = async () => {
    if (!user) return;
    setExporting(true);
    try {
      const doc = new jsPDF();
      const W = doc.internal.pageSize.getWidth();
      const H = doc.internal.pageSize.getHeight();
      const today = new Date().toLocaleDateString('pt-BR');

      // ── CAPA ──
      doc.setFillColor(13, 148, 136);
      doc.rect(0, 0, W, 42, 'F');
      doc.setFontSize(18);
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.text('Relatório Executivo', W / 2, 18, { align: 'center' });
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.text('Game da Felicidade · Missão Escola Viva', W / 2, 28, { align: 'center' });
      doc.text(`Gerado em ${today} · Escola: ${user.schoolId || 'N/A'}`, W / 2, 36, { align: 'center' });

      // ── MÉTRICAS GERAIS ──
      doc.setTextColor(30, 30, 30);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Indicadores Gerais da Rede', 20, 55);
      doc.setDrawColor(200);
      doc.line(20, 58, W - 20, 58);

      const metrics: [string, string][] = [
        ['Total de escolas', String(networkStats?.total_schools || 'N/D')],
        ['Total de usuários', String(networkStats?.total_users || 'N/D')],
        ['Total de turmas', String(networkStats?.total_teams || 'N/D')],
        ['XP acumulado', Number(networkStats?.total_xp || 0).toLocaleString('pt-BR')],
        ['Humor médio (1-5)', Number(networkStats?.avg_mood || 0).toFixed(1)],
      ];

      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      metrics.forEach(([label, val], i) => {
        doc.setTextColor(80, 80, 80);
        doc.text(`${label}:`, 25, 68 + i * 10);
        doc.setTextColor(13, 148, 136);
        doc.setFont('helvetica', 'bold');
        doc.text(val, 120, 68 + i * 10);
        doc.setFont('helvetica', 'normal');
      });

      // ── PERMA+V ──
      if (permaData.length > 0) {
        doc.setTextColor(30, 30, 30);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('Indicadores PERMA+V', 20, 125);
        doc.line(20, 128, W - 20, 128);

        doc.setFontSize(11);
        doc.setFont('helvetica', 'normal');
        permaData.forEach((d, i) => {
          const score = Number(d.avg_score);
          const barW = (score / 5) * 60;
          doc.setTextColor(80, 80, 80);
          doc.text(`${PERMA_LABELS[d.factor] || d.factor}:`, 25, 138 + i * 12);
          doc.setFillColor(13, 148, 136);
          doc.roundedRect(100, 133 + i * 12, barW, 6, 2, 2, 'F');
          doc.setTextColor(13, 148, 136);
          doc.text(`${score.toFixed(1)}/5`, 165, 138 + i * 12);
        });
      }

      // ── RODAPÉ ──
      doc.setFontSize(8);
      doc.setTextColor(160, 160, 160);
      doc.text(
        'Instituto Felicidade para Todos · Dados agregados — privacidade garantida por design',
        W / 2, H - 8, { align: 'center' }
      );

      const filename = `relatorio-rbe-${user.schoolId || 'rede'}-${today.replace(/\//g, '-')}.pdf`;
      doc.save(filename);

      // Audit log (fire-and-forget)
      supabase.from('audit_log').insert({
        user_id: user.id,
        action: 'export_report',
        resource: 'relatorio_executivo_pdf',
        metadata: {
          school_id: user.schoolId,
          filename,
          exported_at: new Date().toISOString(),
          perma_factors: permaData.length,
          network_users: networkStats?.total_users,
        },
      }).then(() => {});

      toast.success('Relatório exportado com sucesso!');
    } catch (err) {
      console.error(err);
      toast.error('Erro ao gerar PDF. Verifique os dados e tente novamente.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-gradient-to-br from-card to-secondary rounded-3xl p-6 md:p-8 border border-border overflow-hidden"
      >
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/10 rounded-full blur-3xl" />
        <div className="relative z-10 flex items-start justify-between flex-wrap gap-4">
          <div>
            <Badge className="bg-primary/20 text-primary border-0 mb-3">
              <FileText className="h-3 w-3 mr-1" /> Relatórios
            </Badge>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              Relatórios & Exportação 📊
            </h1>
            <p className="text-muted-foreground mt-2 max-w-xl">
              Visualize dados consolidados da rede, exporte relatórios executivos e acompanhe indicadores PERMA+V.
            </p>
          </div>
          <RequirePermission action="export_reports">
            <Button onClick={handleExport} disabled={exporting} className="shrink-0">
              {exporting ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Download className="h-4 w-4 mr-1" />}
              Exportar PDF
            </Button>
          </RequirePermission>
        </div>
      </motion.div>

      {/* Quick Stats */}
      <QuickStats stats={networkStats} />

      <Tabs defaultValue="perma" className="space-y-4">
        <TabsList className="grid grid-cols-3 w-full max-w-lg">
          <TabsTrigger value="perma"><Sparkles className="h-4 w-4 mr-1" /> PERMA+V</TabsTrigger>
          <TabsTrigger value="engagement"><TrendingUp className="h-4 w-4 mr-1" /> Engajamento</TabsTrigger>
          <TabsTrigger value="profiles"><Users className="h-4 w-4 mr-1" /> Perfis</TabsTrigger>
        </TabsList>

        <TabsContent value="perma">
          {permaData.length > 0 ? (
            <PermaRadarChart data={permaData} />
          ) : (
            <Card className="border-border/60">
              <CardContent className="p-8 text-center">
                <Sparkles className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">Sem dados PERMA+V disponíveis. Complete diagnósticos para gerar o radar.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="engagement">
          <EngagementChart schoolId={user?.schoolId} />
        </TabsContent>

        <TabsContent value="profiles">
          {roleDistribution.length > 0 ? (
            <RoleDistributionChart data={roleDistribution} />
          ) : (
            <Card className="border-border/60">
              <CardContent className="p-8 text-center">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">
                  Sem dados de perfil disponíveis. Usuários precisam estar vinculados à escola.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Relatorios;
