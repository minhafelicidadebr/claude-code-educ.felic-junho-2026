import React from 'react';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { DailyLoginBonusCard } from '@/components/dashboard/DailyLoginBonusCard';
import { StreakRepairCard } from '@/components/dashboard/StreakRepairCard';
import { RiskPredictionCard } from '@/components/risk/RiskPredictionCard';
import { useGamification } from '@/contexts/GamificationContext';
import { useTeamLeaderboard } from '@/hooks/useTeamLeaderboard';
import { useActiveSeason } from '@/hooks/useActiveSeason';
import { useCurrentChapter } from '@/hooks/useCurrentChapter';
import { calculateLevel } from '@/lib/gamification-data';
import { Role, type GamificationStats, type DiagnosticResult } from '@/lib/types';
import { motion, AnimatePresence } from 'framer-motion';
import { StreakCalendar } from '@/components/dashboard/StreakCalendar';
import { DailyInsightCard } from '@/components/dashboard/DailyInsightCard';
import { AnimatedCounter } from '@/components/dashboard/AnimatedCounter';
import { IFTScoreCard } from '@/components/dashboard/IFTScoreCard';
import { SeasonChapterHero } from '@/components/season/SeasonChapterHero';
import { VIACharacterStrengthsSection } from '@/components/dashboard/VIACharacterStrengthsSection';
import { VIALearningLab } from '@/components/dashboard/VIALearningLab';
import {
  Flame, Trophy, BookOpen, Heart, TrendingUp,
  PlayCircle, CheckCircle2, ClipboardList, ChevronRight,
  Zap, Target, Users, Activity, Smile, BarChart3,
  Brain, Sparkles, Award, Star, ArrowRight, Clock,
  Shield, Loader2
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { format, parseISO, isToday, parse } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { SeasonBanner } from '@/components/season/SeasonBanner';
import { describeTiming } from '@/lib/season-state';
import { LeagueBadge } from '@/components/dashboard/LeagueBadge';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip
} from 'recharts';
import { onActivateKey } from "@/lib/a11y/activate-on-key";

const parseCheckInDate = (dateStr: string): Date => {
  if (dateStr.length === 10 && dateStr.includes('-')) {
    return parse(dateStr, 'yyyy-MM-dd', new Date());
  }
  return parseISO(dateStr);
};

// ─── Welcome Banner ───
const WelcomeBanner = ({ userName, xp, streak, level }: { userName: string; xp: number; streak: number; level: ReturnType<typeof calculateLevel> }) => {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative bg-gradient-to-br from-card to-secondary rounded-3xl p-6 md:p-8 border border-border overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent/10 rounded-full blur-[60px] pointer-events-none" />
      
      <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl">👋</span>
            <span className="text-xs font-bold text-primary uppercase tracking-widest">{getGreeting()}</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2 font-display">
            {userName.split(' ')[0]}!
          </h1>
          <p className="text-muted-foreground text-lg">
            Você está no caminho do florescimento. Continue evoluindo!
          </p>
          
          <div className="flex items-center gap-3 mt-4 flex-wrap">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-xp/10 rounded-full border border-xp/30">
              <Zap className="h-4 w-4 text-xp fill-xp" />
              <span className="font-bold text-xp text-sm">{xp.toLocaleString()} XP</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-streak/10 rounded-full border border-streak/30">
              <Flame className="h-4 w-4 text-streak" />
              <span className="font-bold text-streak text-sm">{streak} dias</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 rounded-full border border-primary/30">
              <Star className="h-4 w-4 text-primary" />
              <span className="font-bold text-primary text-sm">Nv. {level.current.level}</span>
            </div>
          </div>
        </div>

        {/* Mini Level Ring */}
        <div className="hidden md:flex flex-col items-center">
          <div className="relative w-24 h-24">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--muted))" strokeWidth="6" />
              <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--primary))" strokeWidth="6"
                strokeDasharray={`${level.progress * 2.64} 264`} strokeLinecap="round"
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-foreground">{level.current.level}</span>
              <span className="text-[9px] text-muted-foreground uppercase">Nível</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-1 text-center max-w-[120px] truncate">{level.current.title}</p>
        </div>
      </div>
    </motion.div>
  );
};

// ─── Quick Check-in Card ───
const QuickCheckInCard = () => {
  const navigate = useNavigate();
  const { stats } = useGamification();
  
  const todayCheckIn = stats.checkInHistory.find(c => {
    try { return isToday(parseCheckInDate(c.date)); } catch { return false; }
  });

  const MOODS: Record<number, { label: string; emoji: string }> = {
    1: { label: 'Muito Baixo', emoji: '😔' },
    2: { label: 'Baixo', emoji: '😕' },
    3: { label: 'Neutro', emoji: '😐' },
    4: { label: 'Bom', emoji: '😊' },
    5: { label: 'Ótimo', emoji: '😄' },
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      onClick={() => navigate('/checkin')}
      className="bg-gradient-to-br from-perma-r/20 to-card rounded-2xl p-5 border border-perma-r/30 cursor-pointer group card-interactive relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-perma-r/10 rounded-full blur-[40px] pointer-events-none" />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-perma-r/20">
              <Heart className="h-5 w-5 text-perma-r" />
            </div>
            <h3 className="font-bold text-foreground">Check-in Diário</h3>
          </div>
          {todayCheckIn ? (
            <span className="text-[10px] font-bold text-perma-m bg-perma-m/20 px-2 py-1 rounded-full flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3" /> FEITO
            </span>
          ) : (
            <span className="text-[10px] font-bold text-streak bg-streak/20 px-2 py-1 rounded-full animate-pulse">
              PENDENTE
            </span>
          )}
        </div>
        
        {todayCheckIn ? (
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="text-xl">{MOODS[todayCheckIn.mood]?.emoji}</span>
              <span className="text-sm text-muted-foreground">Humor: <strong className="text-foreground">{todayCheckIn.mood}/5</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-xp" />
              <span className="text-sm text-muted-foreground">Energia: <strong className="text-foreground">{todayCheckIn.energy}/5</strong></span>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Registre como você está e ganhe <strong className="text-xp">+25 XP</strong>
          </p>
        )}
        
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/50">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Flame className="h-3 w-3 text-streak" />
            <span>{stats.streak} dias seguidos</span>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-1 transition-all" />
        </div>
      </div>
    </motion.div>
  );
};

// ─── Smart Action Cards ───
interface SmartAction {
  title: string;
  description: string;
  cta: string;
  icon: React.ReactNode;
  to: string;
  variant: 'primary' | 'accent' | 'default';
  progress?: number;
  xpReward?: number;
  priority: number;
}

const SmartActionCard: React.FC<SmartAction> = ({ title, description, cta, icon, to, variant, progress, xpReward }) => {
  const navigate = useNavigate();
  const variants = {
    primary: 'border-primary/30 hover:border-primary/60 bg-gradient-to-br from-card to-primary/5',
    accent: 'border-accent/30 hover:border-accent/60 bg-gradient-to-br from-card to-accent/5',
    default: 'border-border hover:border-muted-foreground/30 bg-card',
  };

  return (
    <motion.div
      whileHover={{ y: -2 }}
      className={`relative flex flex-col h-full p-5 rounded-2xl border transition-all duration-300 group cursor-pointer ${variants[variant]}`}
      onClick={() => navigate(to)}
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2.5 rounded-xl ${
          variant === 'primary' ? 'bg-primary/20 text-primary' :
          variant === 'accent' ? 'bg-accent/20 text-accent' :
          'bg-secondary text-muted-foreground'
        }`}>
          {icon}
        </div>
        {xpReward && (
          <span className="text-[10px] font-bold text-xp bg-xp/10 px-2 py-1 rounded-md border border-xp/20">
            +{xpReward} XP
          </span>
        )}
      </div>
      
      <h3 className="font-bold text-foreground mb-1 text-lg group-hover:text-primary transition-colors">{title}</h3>
      <p className="text-sm text-muted-foreground mb-4 flex-1 line-clamp-2 leading-relaxed">{description}</p>
      
      {progress !== undefined && (
        <Progress value={progress} className="h-1.5 mb-4" />
      )}

      <div className="mt-auto flex items-center text-xs font-bold uppercase tracking-wider text-muted-foreground group-hover:text-foreground transition-colors gap-2">
        {cta} <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </div>
    </motion.div>
  );
};

// ─── Stats Row ───
const StatsRow = ({ stats, lastDiagnostic }: { stats: GamificationStats; lastDiagnostic: DiagnosticResult | undefined }) => {
  const items = [
    { label: 'Sequência', value: <span className="flex items-center gap-1"><AnimatedCounter value={stats.streak} duration={0.8} /> <Flame className="h-4 w-4 text-streak" /></span>, color: 'bg-streak' },
    { label: 'Missões', value: <AnimatedCounter value={stats.completedMissions.length} duration={0.8} />, color: 'bg-primary' },
    { label: 'PERMA', value: lastDiagnostic ? `${lastDiagnostic.overallScore.toFixed(1)}` : '--', color: 'bg-perma-m' },
    { label: 'Badges', value: <AnimatedCounter value={stats.badges.length} duration={0.8} />, color: 'bg-badge' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {items.map((item, i) => (
        <motion.div
          key={item.label}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 + i * 0.05 }}
          className="bg-card p-4 rounded-xl border border-border relative overflow-hidden group card-interactive"
        >
          <div className={`absolute left-0 top-0 bottom-0 w-1 ${item.color}`} />
          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">{item.label}</div>
          <div className="text-2xl font-bold text-foreground">{item.value}</div>
        </motion.div>
      ))}
    </div>
  );
};

// ─── PERMA Radar Mini ───
const PermaRadarMini = ({ scores }: { scores: Record<string, number> }) => {
  const data = [
    { factor: 'P', fullMark: 5, value: scores.P || 0 },
    { factor: 'E', fullMark: 5, value: scores.E || 0 },
    { factor: 'R', fullMark: 5, value: scores.R || 0 },
    { factor: 'M', fullMark: 5, value: scores.M || 0 },
    { factor: 'A', fullMark: 5, value: scores.A || 0 },
    { factor: 'V', fullMark: 5, value: scores.V || 0 },
  ];

  return (
    <ResponsiveContainer width="100%" height={180}>
      <RadarChart data={data}>
        <PolarGrid stroke="hsl(var(--border))" />
        <PolarAngleAxis dataKey="factor" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11, fontWeight: 700 }} />
        <PolarRadiusAxis domain={[0, 5]} tick={false} axisLine={false} />
        <Radar dataKey="value" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.2} strokeWidth={2} />
      </RadarChart>
    </ResponsiveContainer>
  );
};

// ─── Wellbeing Pulse ───
const WellbeingPulse = () => {
  const { stats, diagnosticResults, wellbeingState } = useGamification();
  const navigate = useNavigate();
  const recentCheckIns = stats.checkInHistory.slice(0, 7).reverse();
  const lastDiagnostic = diagnosticResults[0];

  const chartData = recentCheckIns.map(c => ({
    day: format(parseCheckInDate(c.date), 'EEE', { locale: ptBR }),
    score: ((c.mood + c.energy) / 2) * 20,
  }));

  const stateConfig: Record<string, { label: string; color: string; emoji: string }> = {
    THRIVING: { label: 'Florescendo', color: 'text-emerald-500', emoji: '☀️' },
    STABLE: { label: 'Estável', color: 'text-blue-500', emoji: '🌤' },
    AT_RISK_ANXIETY: { label: 'Atenção', color: 'text-amber-500', emoji: '⚡' },
    AT_RISK_BURNOUT: { label: 'Cuidado', color: 'text-red-500', emoji: '🔋' },
  };

  const current = stateConfig[wellbeingState];

  return (
    <div className="bg-card rounded-2xl p-5 border border-border h-full">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold text-foreground flex items-center gap-2 text-sm">
          <Heart className="h-4 w-4 text-perma-r" />
          Pulso de Bem-Estar
        </h3>
        <span className={`text-[10px] font-bold ${current.color} flex items-center gap-1`}>
          {current.emoji} {current.label}
        </span>
      </div>

      {chartData.length > 1 ? (
        <ResponsiveContainer width="100%" height={100}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="pulseGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--perma-r))" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(var(--perma-r))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="day" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false} />
            <Area type="monotone" dataKey="score" stroke="hsl(var(--perma-r))" fill="url(#pulseGradient)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-[100px] flex items-center justify-center text-sm text-muted-foreground">
          Faça check-ins para ver seu gráfico
        </div>
      )}

      {/* PERMA Mini Radar */}
      {lastDiagnostic && (
        <div className="mt-3 pt-3 border-t border-border">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-muted-foreground font-bold flex items-center gap-1">
              <BarChart3 className="h-3 w-3 text-primary" /> Perfil PERMA+V
            </span>
            <span className="text-[10px] text-primary font-bold">{lastDiagnostic.overallScore.toFixed(1)}/5.0</span>
          </div>
          <PermaRadarMini scores={lastDiagnostic.scores} />
        </div>
      )}

      <div 
        onClick={() => navigate('/diagnosticos')}
        role="link"
        tabIndex={0}
        onKeyDown={onActivateKey(() => navigate('/diagnosticos'))}
        className="mt-3 pt-3 border-t border-border cursor-pointer group"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            {lastDiagnostic ? 'Ver diagnósticos completos' : 'Faça seu diagnóstico PERMA+V'}
          </span>
          <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-1 transition-all" />
        </div>
      </div>
    </div>
  );
};

// ─── Placar coletivo (Onda 8) — top-3 turmas, sem ranking individual ───
const MiniLeaderboard = () => {
  const { teamBoard, myTeamId, loading } = useTeamLeaderboard();
  const navigate = useNavigate();

  const top3 = teamBoard.slice(0, 3);

  return (
    <div className="bg-card rounded-2xl p-5 border border-border h-full">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold text-foreground flex items-center gap-2 text-sm">
          <Trophy className="h-4 w-4 text-xp" />
          Placar das Turmas
        </h3>
        <button onClick={() => navigate('/scoreboard')} className="text-xs text-muted-foreground hover:text-foreground transition-colors">
          Ver tudo
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      ) : top3.length > 0 ? (
        <div className="space-y-2">
          {top3.map((entry, idx) => (
            <div key={entry.id} className={`flex items-center justify-between p-2.5 rounded-lg transition-colors group
              ${myTeamId === entry.id ? 'bg-primary/10 border border-primary/20' : 'hover:bg-secondary'}`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className={`h-7 w-7 rounded-md flex items-center justify-center text-xs font-bold ${
                  idx === 0 ? 'bg-xp/20 text-xp border border-xp/30' :
                  idx === 1 ? 'bg-muted text-muted-foreground' :
                  'bg-streak/20 text-streak'
                }`}>
                  {idx + 1}
                </div>
                <Users className="h-4 w-4 text-primary shrink-0" />
                <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground truncate max-w-[120px]">
                  {entry.name}
                </span>
              </div>
              <span className="text-xs font-mono font-bold text-xp">{entry.xp.toLocaleString()}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-6 text-center text-sm text-muted-foreground">
          Nenhuma turma pontuou ainda.<br/>Floresçam juntos!
        </div>
      )}
    </div>
  );
};

// ─── Smart Recommendations Engine ───
function getSmartActions(stats: GamificationStats, diagnosticResults: DiagnosticResult[], wellbeingState: string): SmartAction[] {
  const actions: SmartAction[] = [];
  const hasCheckInToday = stats.checkInHistory.some((c) => {
    try { return isToday(parseCheckInDate(c.date)); } catch { return false; }
  });
  const hasDiagnostic = diagnosticResults.length > 0;
  const missionCount = stats.completedMissions.length;

  // Priority 1: No check-in today
  if (!hasCheckInToday) {
    actions.push({
      title: 'Check-in Diário',
      description: 'Registre seu humor e energia para acompanhar sua evolução.',
      cta: 'Fazer Agora',
      icon: <Heart className="h-6 w-6" />,
      to: '/checkin',
      variant: 'primary',
      xpReward: 25,
      priority: 1,
    });
  }

  // Priority 2: No diagnostic done
  if (!hasDiagnostic) {
    actions.push({
      title: 'Diagnóstico PERMA+V',
      description: 'Mapeie seu perfil de bem-estar e descubra seus pontos fortes.',
      cta: 'Iniciar',
      icon: <Brain className="h-6 w-6" />,
      to: '/diagnosticos',
      variant: 'accent',
      xpReward: 400,
      priority: 2,
    });
  }

  // Priority 3: Few missions
  if (missionCount < 5) {
    actions.push({
      title: 'Missão Diária',
      description: 'Complete missões para fortalecer seus pilares PERMA+V.',
      cta: 'Ver Missões',
      icon: <Target className="h-6 w-6" />,
      to: '/missoes',
      variant: 'primary',
      xpReward: 75,
      priority: 3,
    });
  }

  // Priority 4: Continue academy
  actions.push({
    title: 'Academia',
    description: 'Aprenda sobre Ciência da Felicidade com conteúdos interativos.',
    cta: 'Estudar',
    icon: <BookOpen className="h-6 w-6" />,
    to: '/educar',
    variant: 'accent',
    progress: 15,
    priority: 4,
  });

  // Priority 5: Wellbeing at risk
  if (wellbeingState === 'AT_RISK_ANXIETY' || wellbeingState === 'AT_RISK_BURNOUT') {
    actions.push({
      title: 'IA Mentora',
      description: 'Converse com sua mentora sobre como você está se sentindo.',
      cta: 'Conversar',
      icon: <Sparkles className="h-6 w-6" />,
      to: '/ia-mentora',
      variant: 'primary',
      priority: 0,
    });
  }

  // Priority 6: Practices
  actions.push({
    title: 'Práticas',
    description: 'Exercícios guiados de bem-estar e mindfulness.',
    cta: 'Praticar',
    icon: <Activity className="h-6 w-6" />,
    to: '/praticas',
    variant: 'default',
    priority: 5,
  });

  return actions.sort((a, b) => a.priority - b.priority).slice(0, 3);
}

// ─── Main Dashboard ───
export const Dashboard = () => {
  const { user } = useSupabaseAuth();
  const { stats, wellbeingState, diagnosticResults, isLoading } = useGamification();
  const { currentChapter, weekNumber, stage, timing } = useCurrentChapter();
  const navigate = useNavigate();
  
  if (!user) return null;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const lastDiagnostic = diagnosticResults[0];
  const levelInfo = calculateLevel(stats.xp);
  const smartActions = getSmartActions(stats, diagnosticResults, wellbeingState);

  return (
    <div className="space-y-6 animate-fade-in pb-20 md:pb-0">
      <SeasonBanner variant="compact" />
      <Button asChild variant="outline" className="min-h-11">
        <Link to="/guia-da-temporada" state={{ from: '/dashboard' }}>Guia da Temporada</Link>
      </Button>
      <WelcomeBanner userName={user.name} xp={stats.xp} streak={stats.streak} level={levelInfo} />
      <div className="flex items-center gap-2">
        <LeagueBadge showLabel />
      </div>
      
      {/* IFT Score + Chapter Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <IFTScoreCard stats={stats} diagnosticResults={diagnosticResults} />
        {currentChapter && (
          <SeasonChapterHero
            chapter={currentChapter}
            weekNumber={weekNumber}
            stage={stage}
            timingLabel={timing ? describeTiming(timing) : undefined}
            stageDay={timing?.stageDay}
            stageDays={timing?.stageDays}
            onViewMissions={() => navigate('/missoes')}
          />
        )}
      </div>

      {/* Daily Login Bonus + Streak Repair */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <DailyLoginBonusCard />
        <StreakRepairCard />
      </div>

      {/* Sprint 1 — Predictive Risk Engine */}
      <RiskPredictionCard />

      <QuickCheckInCard />
      <StatsRow stats={stats} lastDiagnostic={lastDiagnostic} />

      {/* Smart Actions */}
      <section>
        <div className="flex items-center justify-between mb-4 px-1">
          <h2 className="text-lg font-bold text-foreground font-display">Próximos Passos</h2>
          <span className="text-[10px] font-bold text-muted-foreground bg-secondary border border-border px-2 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
            <Sparkles className="h-3 w-3" /> Personalizado
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {smartActions.map((action, i) => (
            <SmartActionCard key={action.to + i} {...action} />
          ))}
        </div>
      </section>

      {/* Daily Insight */}
      <DailyInsightCard wellbeingState={wellbeingState} streak={stats.streak} />

      {/* ─── Categoria: APRENDIZAGEM ─── */}
      <section aria-labelledby="cat-aprendizagem" className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 ring-1 ring-primary/20">
              <Sparkles className="h-4 w-4 text-primary" aria-hidden />
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-primary/80">
                Aprendizagem
              </p>
              <h2 id="cat-aprendizagem" className="text-lg font-bold text-foreground font-display">
                Caráter e Virtudes
              </h2>
            </div>
          </div>
          <span className="hidden sm:inline-flex text-[10px] font-bold text-muted-foreground bg-secondary border border-border px-2 py-1 rounded-full uppercase tracking-wider">
            Peterson &amp; Seligman · 2004
          </span>
        </div>
        <VIACharacterStrengthsSection />
        <VIALearningLab />
      </section>


      {/* Insights Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <WellbeingPulse />
        </div>
        <div className="space-y-6">
          <MiniLeaderboard />
          <StreakCalendar checkInHistory={stats.checkInHistory} streak={stats.streak} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
