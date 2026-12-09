import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { DFTerritoryMap } from '@/components/dashboard/DFTerritoryMap';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { Role } from '@/lib/types';
import {
  useClassDashboard, useSchoolDashboard, useNetworkDashboard,
  useSchoolPerma, useTeamRanking, useSchoolRanking,
} from '@/hooks/useMultiLevelDashboard';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts';
import {
  Users, Building2, Network, Zap, Heart, Activity, Target, Trophy,
  TrendingUp, BookOpen, Brain, Shield, Star, Loader2, Crown, Award,
} from 'lucide-react';

// ── KPI CARD ──
const KpiCard: React.FC<{
  label: string; value: string | number; sub?: string;
  icon: React.ReactNode; color?: string; delay?: number;
}> = ({ label, value, sub, icon, color = 'text-primary', delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 15 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
  >
    <Card className="hover:border-primary/30 transition-colors">
      <CardContent className="p-4 flex items-center gap-4">
        <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center bg-secondary border border-border", color)}>
          {icon}
        </div>
        <div>
          <div className="text-xl font-bold text-foreground">{value ?? '—'}</div>
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</div>
          {sub && <div className="text-[10px] text-muted-foreground">{sub}</div>}
        </div>
      </CardContent>
    </Card>
  </motion.div>
);

// ── PERMA RADAR ──
const PermaRadar: React.FC<{ data: { factor: string; avg_score: number }[] }> = ({ data }) => {
  const PERMA_LABELS: Record<string, string> = {
    P: 'Emoções+', E: 'Engajamento', R: 'Relações', M: 'Significado', A: 'Realização', V: 'Vitalidade',
  };
  const formatted = data.map(d => ({ ...d, label: PERMA_LABELS[d.factor] || d.factor }));

  if (formatted.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">
        Sem dados PERMA+V disponíveis ainda.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <RadarChart data={formatted}>
        <PolarGrid stroke="hsl(var(--border))" />
        <PolarAngleAxis dataKey="label" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
        <PolarRadiusAxis domain={[0, 5]} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 9 }} />
        <Radar
          name="PERMA+V"
          dataKey="avg_score"
          stroke="hsl(var(--primary))"
          fill="hsl(var(--primary))"
          fillOpacity={0.25}
          strokeWidth={2}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
};

// ── TEAM RANKING TABLE ──
const TeamRankingTable: React.FC<{ teams: NonNullable<ReturnType<typeof useTeamRanking>['data']> }> = ({ teams }) => (
  <div className="space-y-2">
    {teams.slice(0, 10).map((team, idx) => (
      <motion.div
        key={team.id}
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: idx * 0.04 }}
        className={cn(
          "flex items-center justify-between p-3 rounded-xl",
          idx === 0 ? "bg-[hsl(var(--xp-gold))]/10 border border-[hsl(var(--xp-gold))]/20" :
          idx < 3 ? "bg-secondary/50" : "hover:bg-secondary"
        )}
      >
        <div className="flex items-center gap-3">
          <div className={cn(
            "w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold",
            idx === 0 ? "bg-[hsl(var(--xp-gold))]/20 text-[hsl(var(--xp-gold))]" :
            idx < 3 ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground"
          )}>
            {idx === 0 ? <Crown className="h-3.5 w-3.5" /> : idx + 1}
          </div>
          <div>
            <span className="text-sm font-medium text-foreground">{team.name}</span>
            {team.ambassador_module && (
              <Badge variant="outline" className="ml-2 text-[9px] text-primary">🎓 {team.ambassador_module}</Badge>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1 text-xs font-bold text-[hsl(var(--xp-gold))]">
          <Zap className="h-3 w-3" /> {team.collective_xp.toLocaleString()}
        </div>
      </motion.div>
    ))}
    {teams.length === 0 && (
      <p className="text-center text-sm text-muted-foreground py-6">Nenhuma turma registrada.</p>
    )}
  </div>
);

// ── SCHOOL RANKING TABLE ──
const SchoolRankingTable: React.FC<{ schools: NonNullable<ReturnType<typeof useSchoolRanking>['data']> }> = ({ schools }) => {
  const certColors: Record<string, string> = {
    none: 'text-muted-foreground',
    bronze: 'text-amber-500',
    prata: 'text-slate-300',
    ouro: 'text-yellow-400',
  };

  return (
    <div className="space-y-2">
      {schools.slice(0, 10).map((school, idx) => (
        <motion.div
          key={school.id}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: idx * 0.04 }}
          className={cn(
            "flex items-center justify-between p-3 rounded-xl",
            idx === 0 ? "bg-primary/10 border border-primary/20" : "hover:bg-secondary"
          )}
        >
          <div className="flex items-center gap-3">
            <div className={cn(
              "w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold",
              idx === 0 ? "bg-primary/20 text-primary" : "bg-secondary text-muted-foreground"
            )}>
              {idx + 1}
            </div>
            <div>
              <span className="text-sm font-medium text-foreground">{school.node_name}</span>
              {school.node_motto && (
                <p className="text-[10px] text-muted-foreground italic">"{school.node_motto}"</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="outline" className={cn("text-[9px] font-bold", certColors[school.certification_level ?? 'none'] || certColors.none)}>
              {school.certification_level === 'none' ? '—' : `Selo ${school.certification_level}`}
            </Badge>
            <span className="text-xs font-bold text-[hsl(var(--xp-gold))]">
              {school.total_xp.toLocaleString()} XP
            </span>
          </div>
        </motion.div>
      ))}
      {schools.length === 0 && (
        <p className="text-center text-sm text-muted-foreground py-6">Nenhuma escola na rede.</p>
      )}
    </div>
  );
};

// ── MOOD BAR CHART ──
const MoodEnergyChart: React.FC<{ mood: number | null; energy: number | null }> = ({ mood, energy }) => {
  const data = [
    { name: 'Humor (7d)', value: mood || 0, fill: 'hsl(var(--perma-p))' },
    { name: 'Energia (7d)', value: energy || 0, fill: 'hsl(var(--perma-v))' },
  ];

  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={data} layout="vertical" margin={{ left: 10, right: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis type="number" domain={[0, 5]} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} />
        <YAxis dataKey="name" type="category" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} width={90} />
        <Tooltip
          contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 12, fontSize: 12 }}
        />
        <Bar dataKey="value" radius={[0, 8, 8, 0]} barSize={24}>
          {data.map((entry, i) => (
            <rect key={i} fill={entry.fill} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
};

// ── LOADING SKELETON ──
const DashboardSkeleton = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Skeleton className="h-80 rounded-2xl" />
      <Skeleton className="h-80 rounded-2xl" />
    </div>
  </div>
);

// ============================================
// CLASS TAB
// ============================================
const ClassTab: React.FC<{ classId?: string }> = ({ classId }) => {
  const { data: stats, isLoading } = useClassDashboard(classId);

  if (!classId) return <p className="text-center text-muted-foreground py-12">Você não está vinculado a nenhuma turma.</p>;
  if (isLoading) return <DashboardSkeleton />;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard label="Membros" value={stats?.total_members ?? 0} icon={<Users className="h-5 w-5" />} delay={0} />
        <KpiCard label="XP Médio" value={stats?.avg_xp ?? 0} icon={<Zap className="h-5 w-5" />} color="text-[hsl(var(--xp-gold))]" delay={0.05} />
        <KpiCard label="Missões" value={stats?.total_missions ?? 0} icon={<Target className="h-5 w-5" />} color="text-accent" delay={0.1} />
        <KpiCard label="Práticas" value={stats?.total_practices ?? 0} icon={<Brain className="h-5 w-5" />} color="text-[hsl(var(--perma-m))]" delay={0.15} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-6">
            <h3 className="font-bold text-foreground flex items-center gap-2 mb-4">
              <Heart className="h-4 w-4 text-[hsl(var(--perma-r))]" />
              Bem-Estar da Turma (últimos 7 dias)
            </h3>
            <MoodEnergyChart mood={stats?.avg_mood ?? null} energy={stats?.avg_energy ?? null} />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h3 className="font-bold text-foreground flex items-center gap-2 mb-4">
              <Activity className="h-4 w-4 text-primary" />
              Engajamento
            </h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Total Check-ins</span>
                  <span className="font-bold text-foreground">{stats?.total_checkins ?? 0}</span>
                </div>
                <Progress value={Math.min(((stats?.total_checkins ?? 0) / Math.max(stats?.total_members ?? 1, 1)) * 10, 100)} className="h-2" />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Missões Completadas</span>
                  <span className="font-bold text-foreground">{stats?.total_missions ?? 0}</span>
                </div>
                <Progress value={Math.min(((stats?.total_missions ?? 0) / Math.max(stats?.total_members ?? 1, 1)) * 20, 100)} className="h-2" />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Práticas Realizadas</span>
                  <span className="font-bold text-foreground">{stats?.total_practices ?? 0}</span>
                </div>
                <Progress value={Math.min(((stats?.total_practices ?? 0) / Math.max(stats?.total_members ?? 1, 1)) * 15, 100)} className="h-2" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// ============================================
// SCHOOL TAB
// ============================================
const SchoolTab: React.FC<{ schoolId?: string }> = ({ schoolId }) => {
  const { data: stats, isLoading } = useSchoolDashboard(schoolId);
  const { data: perma } = useSchoolPerma(schoolId);
  const { data: teams } = useTeamRanking(schoolId);

  if (!schoolId) return <p className="text-center text-muted-foreground py-12">Você não está vinculado a nenhuma escola.</p>;
  if (isLoading) return <DashboardSkeleton />;

  const certColors: Record<string, string> = {
    none: 'border-border text-muted-foreground',
    bronze: 'border-amber-500/30 text-amber-500 bg-amber-500/10',
    prata: 'border-slate-300/30 text-slate-300 bg-slate-300/10',
    ouro: 'border-yellow-400/30 text-yellow-400 bg-yellow-400/10',
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard label="Alunos" value={stats?.total_members ?? 0} icon={<Users className="h-5 w-5" />} delay={0} />
        <KpiCard label="Turmas" value={stats?.total_teams ?? 0} icon={<Building2 className="h-5 w-5" />} color="text-accent" delay={0.05} />
        <KpiCard label="XP Total" value={(stats?.total_xp ?? 0).toLocaleString()} icon={<Zap className="h-5 w-5" />} color="text-[hsl(var(--xp-gold))]" delay={0.1} />
        <KpiCard
          label="Selo"
          value={stats?.certification_level === 'none' ? 'Sem selo' : `${stats?.certification_level}`}
          icon={<Shield className="h-5 w-5" />}
          color={certColors[stats?.certification_level || 'none']?.split(' ')[1] || 'text-muted-foreground'}
          delay={0.15}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-6">
            <h3 className="font-bold text-foreground flex items-center gap-2 mb-4">
              <Star className="h-4 w-4 text-primary" />
              Radar PERMA+V da Escola
            </h3>
            <PermaRadar data={perma || []} />
            {perma && perma.length > 0 && (
              <p className="text-[10px] text-center text-muted-foreground mt-2">
                Baseado em {perma[0]?.respondents ?? 0} respondentes
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h3 className="font-bold text-foreground flex items-center gap-2 mb-4">
              <Heart className="h-4 w-4 text-[hsl(var(--perma-r))]" />
              Bem-Estar (7 dias)
            </h3>
            <MoodEnergyChart mood={stats?.avg_mood ?? null} energy={stats?.avg_energy ?? null} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-6">
          <h3 className="font-bold text-foreground flex items-center gap-2 mb-4">
            <Trophy className="h-4 w-4 text-[hsl(var(--xp-gold))]" />
            Ranking de Turmas
          </h3>
          <TeamRankingTable teams={teams || []} />
        </CardContent>
      </Card>
    </div>
  );
};

// ============================================
// NETWORK TAB (Admin only)
// ============================================
const NetworkTab: React.FC = () => {
  const { data: stats, isLoading } = useNetworkDashboard();
  const { data: schools } = useSchoolRanking();

  if (isLoading) return <DashboardSkeleton />;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard label="Escolas" value={stats?.total_schools ?? 0} icon={<Building2 className="h-5 w-5" />} delay={0} />
        <KpiCard label="Turmas" value={stats?.total_teams ?? 0} icon={<Users className="h-5 w-5" />} color="text-accent" delay={0.05} />
        <KpiCard label="Usuários" value={stats?.total_users ?? 0} icon={<Network className="h-5 w-5" />} color="text-primary" delay={0.1} />
        <KpiCard label="XP Rede" value={(stats?.total_xp ?? 0).toLocaleString()} icon={<Zap className="h-5 w-5" />} color="text-[hsl(var(--xp-gold))]" delay={0.15} />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        <KpiCard label="Humor Médio (7d)" value={stats?.avg_mood?.toFixed(1) ?? '—'} sub="de 5.0" icon={<Heart className="h-5 w-5" />} color="text-[hsl(var(--perma-p))]" delay={0.2} />
        <KpiCard label="Missões Totais" value={stats?.total_missions ?? 0} icon={<Target className="h-5 w-5" />} color="text-[hsl(var(--perma-a))]" delay={0.25} />
        <KpiCard label="Práticas Totais" value={stats?.total_practices ?? 0} icon={<Brain className="h-5 w-5" />} color="text-[hsl(var(--perma-m))]" delay={0.3} />
      </div>

      {/* DF Territory Map */}
      <DFTerritoryMap schools={(schools || []).map(s => ({
        school_id: s.school_id || s.id,
        node_name: s.node_name,
        total_xp: s.total_xp || 0,
      }))} />

      <Card>
        <CardContent className="p-6">
          <h3 className="font-bold text-foreground flex items-center gap-2 mb-4">
            <Award className="h-4 w-4 text-primary" />
            Ranking de Escolas (Maturidade)
          </h3>
          <SchoolRankingTable schools={schools || []} />
        </CardContent>
      </Card>
    </div>
  );
};

// ============================================
// CERTIFICATION PROGRESS COMPONENT
// ============================================
const CertificationProgress: React.FC<{ level: string; xp: number }> = ({ level, xp }) => {
  const certLevels = [
    { key: 'none', label: 'Sem Selo', minXp: 0, color: 'text-muted-foreground', bgColor: 'bg-muted', icon: Shield },
    { key: 'bronze', label: 'Selo Bronze', minXp: 5000, color: 'text-amber-600', bgColor: 'bg-amber-600/10', icon: Award },
    { key: 'prata', label: 'Selo Prata', minXp: 15000, color: 'text-slate-300', bgColor: 'bg-slate-300/10', icon: Star },
    { key: 'ouro', label: 'Selo Ouro', minXp: 30000, color: 'text-yellow-400', bgColor: 'bg-yellow-400/10', icon: Crown },
  ];

  const currentIdx = certLevels.findIndex(c => c.key === level);
  const current = certLevels[Math.max(0, currentIdx)];
  const next = certLevels[Math.min(currentIdx + 1, certLevels.length - 1)];
  const isMax = currentIdx >= certLevels.length - 1;
  const progressToNext = isMax ? 100 : Math.min(100, ((xp - current.minXp) / (next.minXp - current.minXp)) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
    >
      <Card className="border-border overflow-hidden">
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <Shield className="h-4 w-4 text-primary" />
            <h3 className="font-bold text-foreground text-sm">Certificação da Escola</h3>
          </div>

          {/* Level stages */}
          <div className="flex items-center justify-between mb-3">
            {certLevels.map((cert, idx) => {
              const isActive = idx <= currentIdx;
              const isCurrent = idx === currentIdx;
              const CertIcon = cert.icon;
              return (
                <div key={cert.key} className="flex flex-col items-center gap-1">
                  <motion.div
                    initial={{ scale: 0.8 }}
                    animate={{ scale: isCurrent ? 1.1 : 1 }}
                    className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center border transition-all",
                      isCurrent ? `${cert.bgColor} ${cert.color} border-current/30 shadow-lg` :
                      isActive ? `${cert.bgColor} ${cert.color} border-current/20` :
                      "bg-secondary text-muted-foreground border-border opacity-40"
                    )}
                  >
                    <CertIcon className="h-5 w-5" />
                  </motion.div>
                  <span className={cn(
                    "text-[9px] font-bold uppercase tracking-wider",
                    isCurrent ? cert.color : "text-muted-foreground"
                  )}>
                    {cert.label.split(' ')[1] || cert.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Progress bar */}
          <Progress value={progressToNext} className="h-2 mb-2" />
          <p className="text-[10px] text-muted-foreground text-center">
            {isMax
              ? '🏆 Nível máximo de certificação alcançado!'
              : `${xp.toLocaleString()} / ${next.minXp.toLocaleString()} XP para ${next.label}`}
          </p>
        </CardContent>
      </Card>
    </motion.div>
  );
};

// ============================================
// MAIN PAGE
// ============================================
const DashboardMultiNivel: React.FC = () => {
  const { user } = useSupabaseAuth();
  const isGestor = user?.role === Role.GESTOR_ESCOLAR || user?.role === Role.ADMIN_REDE || user?.role === Role.PROFESSOR_MENTOR;
  const isAdmin = user?.role === Role.ADMIN_REDE;

  return (
    <div className="space-y-6 animate-fade-in pb-20 md:pb-0">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-gradient-to-br from-card via-secondary/50 to-primary/5 rounded-3xl p-6 md:p-10 border border-border overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-80 h-80 bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent/8 rounded-full blur-[80px] pointer-events-none" />

        {/* Floating icons */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[TrendingUp, Users, Building2, Network, Trophy].map((Icon, i) => (
            <motion.div
              key={i}
              className="absolute opacity-[0.07]"
              style={{ left: `${10 + i * 18}%`, top: `${15 + (i % 3) * 25}%` }}
              animate={{ y: [0, -10, 0], rotate: [0, 6, -6, 0] }}
              transition={{ duration: 4 + i, repeat: Infinity, delay: i * 0.5 }}
            >
              <Icon className="h-8 w-8 text-primary" />
            </motion.div>
          ))}
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-3">
            <Badge variant="outline" className="gap-1.5 text-xs font-bold uppercase tracking-wider text-primary border-primary/30">
              <Activity className="h-3 w-3" />
              Gestão Estratégica
            </Badge>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/30 to-accent/20 flex items-center justify-center border border-primary/20">
              <TrendingUp className="h-7 w-7 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-foreground font-display">
                Painel de Impacto
              </h1>
              <p className="text-muted-foreground text-sm">
                Dados agregados em tempo real — Turma · Escola · Rede
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <Tabs defaultValue="turma" className="space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-3 bg-card/50 border border-border">
          <TabsTrigger value="turma" className="gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Users className="h-3.5 w-3.5" /> Turma
          </TabsTrigger>
          <TabsTrigger value="escola" className="gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground" disabled={!isGestor && !user?.schoolId}>
            <Building2 className="h-3.5 w-3.5" /> Escola
          </TabsTrigger>
          <TabsTrigger value="rede" className="gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground" disabled={!isAdmin}>
            <Network className="h-3.5 w-3.5" /> Rede
          </TabsTrigger>
        </TabsList>

        <TabsContent value="turma">
          <ClassTab classId={user?.classId ?? undefined} />
        </TabsContent>

        <TabsContent value="escola">
          <SchoolTab schoolId={user?.schoolId ?? undefined} />
          {/* Certification Progress - only on School tab */}
          {user?.schoolId && (
            <div className="mt-6">
              <CertificationProgress level="none" xp={0} />
            </div>
          )}
        </TabsContent>

        <TabsContent value="rede">
          <NetworkTab />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DashboardMultiNivel;
