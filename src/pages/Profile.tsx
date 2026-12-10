import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGamification } from '@/contexts/GamificationContext';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { BADGES, calculateLevel, LEVELS, PERMA_CONFIG } from '@/lib/gamification-data';
import { ROLE_LABELS } from '@/lib/rbac';
import { Role, type DiagnosticResult, type CheckInEntry } from '@/lib/types';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import {
  User, Mail, Shield, LogOut, Activity, Zap, Star, Award, Trophy,
  Target, Flame, ChevronRight, Lock, TrendingUp, Calendar, BarChart3,
  Heart, Sparkles, BookOpen, Crown, Clock, ArrowUpRight, Users, Building2
} from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip,
  AreaChart, Area, CartesianGrid
} from 'recharts';
import { ShareProfileCard } from '@/components/profile/ShareProfileCard';
import { XpBreakdownChart } from '@/components/profile/XpBreakdownChart';
import { AnimatedCounter } from '@/components/dashboard/AnimatedCounter';

const Icon = ({ name, className }: { name: string; className?: string }) => {
  const IconComponent = (LucideIcons as unknown as Record<string, React.ComponentType<{ className?: string }> | undefined>)[name];
  return IconComponent ? <IconComponent className={className} /> : <Award className={className} />;
};

// ─── Level Progress Hero ───
const LevelProgressHero = ({ currentXp }: { currentXp: number }) => {
  const { current, next, progress, toNext } = calculateLevel(currentXp);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative bg-gradient-to-br from-card via-secondary to-card rounded-3xl p-6 md:p-8 border border-border overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />
      
      <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-6">
        {/* Animated Level Ring */}
        <div className="flex-shrink-0 mx-auto md:mx-0">
          <div className="relative w-28 h-28">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--muted))" strokeWidth="5" />
              <motion.circle
                cx="50" cy="50" r="42" fill="none"
                stroke="hsl(var(--primary))"
                strokeWidth="5" strokeLinecap="round"
                initial={{ strokeDasharray: "0 264" }}
                animate={{ strokeDasharray: `${progress * 2.64} 264` }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                className="drop-shadow-[0_0_8px_hsl(var(--primary)/0.5)]"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold text-foreground">{current.level}</span>
              <span className="text-[9px] text-muted-foreground uppercase tracking-wider font-bold">Nível</span>
            </div>
          </div>
        </div>

        <div className="flex-1 text-center md:text-left">
          <p className="text-xs text-primary uppercase tracking-wider font-bold mb-1">Nível {current.level}</p>
          <h3 className={`text-xl font-bold ${current.color} font-display`}>{current.title}</h3>
          
          <div className="mt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{currentXp.toLocaleString()} XP</span>
              {next && <span className="text-muted-foreground">{next.minXp.toLocaleString()} XP</span>}
            </div>
            <Progress value={progress} className="h-2.5" />
          </div>

          {next && (
            <p className="text-xs text-muted-foreground mt-2">
              <strong className="text-xp">{toNext.toLocaleString()} XP</strong> para <strong className={next.color}>{next.title}</strong>
            </p>
          )}
        </div>

        {/* XP Counter */}
        <div className="hidden md:flex flex-col items-center gap-2">
          <div className="px-5 py-3 bg-xp/10 rounded-2xl border border-xp/30 text-center">
            <Zap className="h-5 w-5 text-xp mx-auto mb-1" />
            <p className="text-2xl font-bold text-xp">{currentXp.toLocaleString()}</p>
            <p className="text-[10px] text-muted-foreground uppercase font-bold">XP Total</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// ─── PERMA Radar Dashboard ───
const PermaProfile = ({ diagnosticResults }: { diagnosticResults: DiagnosticResult[] }) => {
  const lastResult = diagnosticResults[0];
  
  if (!lastResult) {
    return (
      <div className="bg-card rounded-2xl border border-border p-6 text-center">
        <BarChart3 className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
        <h3 className="font-bold text-foreground mb-2">Perfil PERMA+V</h3>
        <p className="text-sm text-muted-foreground mb-4">Complete um diagnóstico para ver seu radar.</p>
        <Button variant="outline" size="sm" onClick={() => window.location.href = '/diagnosticos'}>
          Fazer Diagnóstico <ArrowUpRight className="h-4 w-4 ml-1" />
        </Button>
      </div>
    );
  }

  const scores = lastResult.scores as Record<string, number>;
  const radarData = Object.entries(PERMA_CONFIG).map(([key, config]) => ({
    factor: config.label,
    short: key,
    value: scores[key] || 0,
    fullMark: 5,
  }));

  const sorted = [...radarData].sort((a, b) => b.value - a.value);
  const strengths = sorted.slice(0, 2);
  const growth = sorted.slice(-2).reverse();

  return (
    <div className="bg-card rounded-2xl border border-border p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-foreground flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-primary" />
          Perfil PERMA+V
        </h3>
        <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded-full">
          {lastResult.overallScore.toFixed(1)}/5.0
        </span>
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <RadarChart data={radarData}>
          <PolarGrid stroke="hsl(var(--border))" />
          <PolarAngleAxis dataKey="short" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11, fontWeight: 700 }} />
          <PolarRadiusAxis domain={[0, 5]} tick={false} axisLine={false} />
          <Radar dataKey="value" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.15} strokeWidth={2} dot={{ r: 4, fill: 'hsl(var(--primary))' }} />
        </RadarChart>
      </ResponsiveContainer>

      <div className="grid grid-cols-2 gap-3 mt-4">
        <div className="bg-perma-m/10 rounded-xl p-3 border border-perma-m/20">
          <p className="text-[10px] font-bold text-perma-m uppercase mb-1">💪 Forças</p>
          {strengths.map(s => (
            <p key={s.short} className="text-sm text-foreground font-medium">{s.factor}: <strong>{s.value.toFixed(1)}</strong></p>
          ))}
        </div>
        <div className="bg-perma-e/10 rounded-xl p-3 border border-perma-e/20">
          <p className="text-[10px] font-bold text-perma-e uppercase mb-1">🌱 Crescimento</p>
          {growth.map(g => (
            <p key={g.short} className="text-sm text-foreground font-medium">{g.factor}: <strong>{g.value.toFixed(1)}</strong></p>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── Diagnostic Evolution Timeline ───
const DiagnosticEvolution = ({ diagnosticResults }: { diagnosticResults: DiagnosticResult[] }) => {
  if (diagnosticResults.length < 2) return null;

  const evolutionData = [...diagnosticResults].reverse().map((r, i) => ({
    label: `#${i + 1}`,
    date: format(parseISO(r.date), 'dd/MM', { locale: ptBR }),
    score: r.overallScore,
    P: r.scores.P,
    E: r.scores.E,
    R: r.scores.R,
    M: r.scores.M,
    A: r.scores.A,
    V: r.scores.V,
  }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="bg-card rounded-2xl border border-border p-5"
    >
      <h3 className="font-bold text-foreground flex items-center gap-2 mb-4">
        <TrendingUp className="h-4 w-4 text-perma-m" />
        Evolução do Bem-Estar
      </h3>
      
      <ResponsiveContainer width="100%" height={180}>
        <AreaChart data={evolutionData}>
          <defs>
            <linearGradient id="evoGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
              <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis dataKey="date" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} />
          <YAxis domain={[0, 5]} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} width={25} />
          <Tooltip 
            contentStyle={{ 
              background: 'hsl(var(--card))', 
              border: '1px solid hsl(var(--border))', 
              borderRadius: '8px',
              fontSize: '12px'
            }} 
          />
          <Area type="monotone" dataKey="score" stroke="hsl(var(--primary))" fill="url(#evoGrad)" strokeWidth={2} dot={{ r: 4, fill: 'hsl(var(--primary))' }} />
        </AreaChart>
      </ResponsiveContainer>

      <p className="text-xs text-muted-foreground mt-2 text-center">
        {diagnosticResults.length} diagnósticos realizados
      </p>
    </motion.div>
  );
};

// ─── XP History Chart ───
const XpJourney = ({ checkInHistory }: { checkInHistory: CheckInEntry[] }) => {
  if (checkInHistory.length < 3) return null;

  const data = checkInHistory.slice(0, 14).reverse().map(c => ({
    day: format(new Date(c.date), 'dd/MM'),
    mood: c.mood,
    energy: c.energy,
    avg: ((c.mood + c.energy) / 2).toFixed(1),
  }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="bg-card rounded-2xl border border-border p-5"
    >
      <h3 className="font-bold text-foreground flex items-center gap-2 mb-4">
        <Activity className="h-4 w-4 text-perma-r" />
        Histórico de Check-ins
      </h3>
      
      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={data}>
          <XAxis dataKey="day" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false} />
          <YAxis domain={[0, 5]} tick={false} axisLine={false} width={10} />
          <Tooltip
            contentStyle={{
              background: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '8px',
              fontSize: '12px'
            }}
          />
          <Bar dataKey="mood" fill="hsl(var(--perma-r))" radius={[4, 4, 0, 0]} name="Humor" />
          <Bar dataKey="energy" fill="hsl(var(--perma-v))" radius={[4, 4, 0, 0]} name="Energia" />
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  );
};

// ─── Stats Overview ───
const StatsOverview = ({ stats }: { stats: { xp: number; streak: number; missions: number; badges: number; coins: number; checkIns: number } }) => {
  const items = [
    { label: 'XP Total', value: <AnimatedCounter value={stats.xp} duration={1} />, icon: <Zap className="h-4 w-4 text-xp" />, color: 'bg-xp/10 border-xp/20' },
    { label: 'Sequência', value: <><AnimatedCounter value={stats.streak} duration={0.8} /> dias</>, icon: <Flame className="h-4 w-4 text-streak" />, color: 'bg-streak/10 border-streak/20' },
    { label: 'Missões', value: <AnimatedCounter value={stats.missions} duration={0.8} />, icon: <Target className="h-4 w-4 text-primary" />, color: 'bg-primary/10 border-primary/20' },
    { label: 'Badges', value: <AnimatedCounter value={stats.badges} duration={0.8} />, icon: <Trophy className="h-4 w-4 text-badge" />, color: 'bg-badge/10 border-badge/20' },
    { label: 'Moedas', value: <AnimatedCounter value={stats.coins} duration={0.8} />, icon: <Star className="h-4 w-4 text-xp" />, color: 'bg-xp/10 border-xp/20' },
    { label: 'Check-ins', value: <AnimatedCounter value={stats.checkIns} duration={0.8} />, icon: <Heart className="h-4 w-4 text-perma-r" />, color: 'bg-perma-r/10 border-perma-r/20' },
  ];

  return (
    <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
      {items.map((item, i) => (
        <motion.div
          key={item.label}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 + i * 0.05 }}
          className={`bg-card p-3 rounded-xl border ${item.color} text-center`}
        >
          <div className="flex justify-center mb-1">{item.icon}</div>
          <p className="text-lg font-bold text-foreground">{item.value}</p>
          <p className="text-[9px] text-muted-foreground uppercase font-bold tracking-wider">{item.label}</p>
        </motion.div>
      ))}
    </div>
  );
};

// ─── All Badges ───
const AllBadges = ({ earnedBadges }: { earnedBadges: string[] }) => {
  const [showAll, setShowAll] = useState(false);
  const displayed = showAll ? BADGES : BADGES.slice(0, 6);

  const rarityStyles: Record<string, string> = {
    COMMON: 'border-muted/50 bg-muted/10',
    RARE: 'border-blue-500/30 bg-blue-500/10',
    EPIC: 'border-purple-500/30 bg-purple-500/10',
    LEGENDARY: 'border-xp/30 bg-xp/10',
  };

  const rarityLabels: Record<string, string> = {
    COMMON: 'Comum',
    RARE: 'Raro',
    EPIC: 'Épico',
    LEGENDARY: 'Lendário',
  };

  return (
    <div className="bg-card rounded-2xl border border-border p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-foreground flex items-center gap-2">
          <Award className="h-4 w-4 text-badge" />
          Conquistas ({earnedBadges.length}/{BADGES.length})
        </h3>
        <Progress value={(earnedBadges.length / BADGES.length) * 100} className="w-20 h-2" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {displayed.map((badge) => {
          const isUnlocked = earnedBadges.includes(badge.id);
          return (
            <motion.div
              key={badge.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={`relative p-3 rounded-xl border transition-all ${
                isUnlocked ? rarityStyles[badge.rarity] : 'border-border bg-card/50 opacity-40'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  isUnlocked ? 'bg-gradient-neon text-white shadow-neon' : 'bg-muted text-muted-foreground'
                }`}>
                  <Icon name={badge.icon} className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-foreground truncate">{badge.name}</h4>
                    {!isUnlocked && <Lock className="h-3 w-3 text-muted-foreground flex-shrink-0" />}
                  </div>
                  <p className="text-[11px] text-muted-foreground truncate">{badge.description}</p>
                </div>
              </div>
              {isUnlocked && (
                <span className={`absolute -top-1 -right-1 text-[8px] font-bold px-1.5 py-0.5 rounded-full ${
                  badge.rarity === 'LEGENDARY' ? 'bg-xp text-background' :
                  badge.rarity === 'EPIC' ? 'bg-purple-500 text-white' :
                  badge.rarity === 'RARE' ? 'bg-blue-500 text-white' : 'bg-muted text-foreground'
                }`}>
                  {rarityLabels[badge.rarity]}
                </span>
              )}
            </motion.div>
          );
        })}
      </div>

      {BADGES.length > 6 && (
        <Button
          variant="ghost"
          className="w-full mt-4 text-muted-foreground hover:text-foreground"
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? 'Ver Menos' : `Ver Todas (${BADGES.length})`} <ChevronRight className={`h-4 w-4 ml-1 transition-transform ${showAll ? 'rotate-90' : ''}`} />
        </Button>
      )}
    </div>
  );
};

// ─── Main Component ───
export const Profile = () => {
  const { user, profile, stats: authStats, signOut } = useSupabaseAuth();
  const { currentLevel, stats: gameStats } = useGamification();

  // Fallbacks if data is not ready
  if (!user || !authStats || !profile) return null;

  // Use the gamification context stats as they are more complete (includes history, badges arrays)
  const displayStats = gameStats || {
    xp: authStats.xp,
    streak: authStats.streak,
    coins: authStats.coins,
    badges: [],
    completedMissions: [],
    checkInHistory: []
  };

  const diagnostics: DiagnosticResult[] = []; // This would typically come from an API

  return (
    <div className="space-y-6 md:space-y-8 max-w-5xl mx-auto pb-12">
      {/* Head */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground font-display flex items-center gap-2">
            <User className="h-6 w-6 text-primary" />
            Meu Perfil
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Sua identidade e progresso na Game da Felicidade
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COL: Profile & Level */}
        <div className="lg:col-span-2 space-y-6">
          <LevelProgressHero currentXp={displayStats.xp} />
          <StatsOverview stats={{
            xp: displayStats.xp,
            streak: displayStats.streak,
            missions: displayStats.completedMissions?.length || 0,
            badges: displayStats.badges?.length || 0,
            coins: displayStats.coins,
            checkIns: authStats.total_check_ins
          }} />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <XpBreakdownChart 
              checkIns={authStats.total_check_ins} 
              missions={displayStats.completedMissions?.length || 0}
              diagnostics={0}
              practices={0}
            />
            <PermaProfile diagnosticResults={diagnostics} />
          </div>

          <AllBadges earnedBadges={displayStats.badges || []} />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <XpJourney checkInHistory={displayStats.checkInHistory || []} />
            <DiagnosticEvolution diagnosticResults={diagnostics} />
          </div>
        </div>

        {/* RIGHT COL: ID Card & Settings */}
        <div className="space-y-6">
          <ShareProfileCard 
            userName={profile.name}
            role={user.role}
            xp={displayStats.xp}
            streak={displayStats.streak}
            badges={displayStats.badges?.length || 0}
            missions={displayStats.completedMissions?.length || 0}
          />

          <div className="bg-card rounded-2xl border border-border p-5 space-y-4">
            <h3 className="font-bold text-foreground flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" />
              Conta e Privacidade
            </h3>
            
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">Email</p>
                  <p className="text-xs text-muted-foreground truncate">{profile.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50">
                <Shield className="h-4 w-4 text-muted-foreground" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">Acesso</p>
                  <p className="text-xs text-muted-foreground">{ROLE_LABELS[user.role]}</p>
                </div>
              </div>
              
              {profile.school_id && (
                <div className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">Escola</p>
                    <p className="text-xs text-muted-foreground">{profile.school_id}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2 pt-4 border-t border-border">
              {/* Admin Panel Link for Admins and Gestores */}
              {(user.role === Role.ADMIN_REDE || user.role === Role.GESTOR_ESCOLAR) && (
                <Button
                  variant="outline"
                  className="w-full justify-start text-primary border-primary/20 hover:bg-primary/10"
                  onClick={() => window.location.href = '/admin/usuarios'}
                >
                  <Users className="h-4 w-4 mr-2" />
                  Painel de Gestão de Usuários
                </Button>
              )}

              <Button
                variant="outline"
                className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
                onClick={signOut}
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sair da Conta
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;