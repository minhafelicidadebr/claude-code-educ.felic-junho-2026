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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { Role } from '@/lib/types';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import {
  FileText, Download, Loader2, BarChart3, PieChart as PieChartIcon,
  TrendingUp, Users, Heart, BookOpen, Target, Award, Sparkles,
  Calendar, Filter, Eye
} from 'lucide-react';

const PERMA_COLORS = {
  P: 'hsl(var(--perma-p))',
  E: 'hsl(var(--perma-e))',
  R: 'hsl(var(--perma-r))',
  M: 'hsl(var(--perma-m))',
  A: 'hsl(var(--perma-a))',
  V: 'hsl(var(--perma-v))',
};

const PERMA_LABELS: Record<string, string> = {
  P: 'Emoções Positivas',
  E: 'Engajamento',
  R: 'Relacionamentos',
  M: 'Significado',
  A: 'Realização',
  V: 'Vitalidade',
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

// ─── Engagement Over Time ───
const EngagementChart: React.FC = () => {
  const mockData = Array.from({ length: 10 }, (_, i) => ({
    week: `S${i + 1}`,
    checkins: Math.floor(20 + Math.random() * 60),
    missions: Math.floor(5 + Math.random() * 30),
    practices: Math.floor(3 + Math.random() * 25),
  }));

  return (
    <Card className="border-border/60">
      <CardContent className="p-5">
        <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-accent" /> Engajamento ao Longo do Tempo
        </h3>
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={mockData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="week" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
            <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
            <Tooltip
              contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
              labelStyle={{ color: 'hsl(var(--foreground))' }}
            />
            <Area type="monotone" dataKey="checkins" stackId="1" stroke="hsl(var(--primary))" fill="hsl(var(--primary) / 0.3)" name="Check-ins" />
            <Area type="monotone" dataKey="missions" stackId="1" stroke="hsl(var(--accent))" fill="hsl(var(--accent) / 0.3)" name="Missões" />
            <Area type="monotone" dataKey="practices" stackId="1" stroke="hsl(var(--perma-v))" fill="hsl(var(--perma-v) / 0.3)" name="Práticas" />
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
const QuickStats: React.FC<{ stats: any }> = ({ stats }) => {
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

  const mockRoleDistribution = [
    { role: 'Estudantes', count: 120 },
    { role: 'Professores', count: 18 },
    { role: 'Gestores', count: 5 },
    { role: 'Famílias', count: 45 },
    { role: 'Líderes', count: 12 },
  ];

  const handleExport = async () => {
    setExporting(true);
    // Simulate export delay
    await new Promise(r => setTimeout(r, 2000));
    toast({ title: 'Relatório exportado!', description: 'O download será iniciado em instantes.' });
    setExporting(false);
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
          </Button>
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
          <EngagementChart />
        </TabsContent>

        <TabsContent value="profiles">
          <RoleDistributionChart data={mockRoleDistribution} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Relatorios;
