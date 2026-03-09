import React from 'react';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { useGamification } from '@/contexts/GamificationContext';
import { Role } from '@/lib/types';
import { 
  Flame, Trophy, BookOpen, Heart, TrendingUp, 
  PlayCircle, CheckCircle2, ClipboardList, ChevronRight,
  Zap, Target, Users, Activity, Smile, BarChart3
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { format, parseISO, isToday } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { SeasonBanner } from '@/components/season/SeasonBanner';

// Welcome Banner Component
const WelcomeBanner = ({ userName, xp }: { userName: string; xp: number }) => {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
  };

  return (
    <div className="relative bg-gradient-to-br from-card to-secondary rounded-3xl p-8 border border-border overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent/10 rounded-full blur-[60px] pointer-events-none" />
      
      <div className="relative z-10">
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
        
        <div className="flex items-center gap-4 mt-6">
          <div className="flex items-center gap-2 px-4 py-2 bg-xp/10 rounded-full border border-xp/30">
            <Zap className="h-5 w-5 text-xp fill-xp" />
            <span className="font-bold text-xp">{xp} XP</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Flame className="h-5 w-5 text-streak" />
            <span className="font-medium">3 dias seguidos!</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Action Card Component
interface ActionCardProps {
  title: string;
  description: string;
  cta: string;
  icon: React.ReactNode;
  to: string;
  variant?: 'primary' | 'accent' | 'default';
  progress?: number;
}

const ActionCard: React.FC<ActionCardProps> = ({ title, description, cta, icon, to, variant = 'default', progress }) => {
  const navigate = useNavigate();

  const variants = {
    primary: 'border-primary/30 hover:border-primary/60 bg-gradient-to-br from-card to-primary/5',
    accent: 'border-accent/30 hover:border-accent/60 bg-gradient-to-br from-card to-accent/5',
    default: 'border-border hover:border-muted-foreground/30 bg-card',
  };

  return (
    <div 
      className={`relative flex flex-col h-full p-5 rounded-2xl border transition-all duration-300 group cursor-pointer card-interactive ${variants[variant]}`}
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
        {progress !== undefined && (
          <span className="text-[10px] font-bold text-muted-foreground bg-secondary px-2 py-1 rounded-md border border-border">{progress}%</span>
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
    </div>
  );
};

// Stats Card
const StatCard = ({ label, value, colorClass, icon }: { label: string; value: React.ReactNode; colorClass: string; icon?: React.ReactNode }) => (
  <div className="bg-card p-4 rounded-xl border border-border relative overflow-hidden group card-interactive">
    <div className={`absolute left-0 top-0 bottom-0 w-1 ${colorClass}`}></div>
    <div className="relative z-10 flex items-start justify-between">
      <div>
        <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">{label}</div>
        <div className="text-2xl font-bold text-foreground group-hover:scale-105 transition-transform origin-left">{value}</div>
      </div>
      {icon && <div className="text-muted-foreground">{icon}</div>}
    </div>
  </div>
);

// Quick Check-in Card
const QuickCheckInCard = () => {
  const navigate = useNavigate();
  const { stats } = useGamification();
  
  const todayCheckIn = stats.checkInHistory.find(c => isToday(parseISO(c.date)));
  const lastCheckIn = stats.checkInHistory[stats.checkInHistory.length - 1];

  return (
    <div 
      onClick={() => navigate('/checkin')}
      className="bg-gradient-to-br from-perma-r/20 to-card rounded-2xl p-6 border border-perma-r/30 cursor-pointer group card-interactive relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-perma-r/10 rounded-full blur-[40px] pointer-events-none" />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-perma-r/20">
              <Heart className="h-5 w-5 text-perma-r" />
            </div>
            <h3 className="font-bold text-foreground">Check-in Diário</h3>
          </div>
          {todayCheckIn ? (
            <span className="text-[10px] font-bold text-perma-m bg-perma-m/20 px-2 py-1 rounded-full flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3" />
              FEITO
            </span>
          ) : (
            <span className="text-[10px] font-bold text-streak bg-streak/20 px-2 py-1 rounded-full animate-pulse">
              PENDENTE
            </span>
          )}
        </div>
        
        {todayCheckIn ? (
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Smile className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Humor: <strong className="text-foreground">{todayCheckIn.mood}/5</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Energia: <strong className="text-foreground">{todayCheckIn.energy}/5</strong></span>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Registre como você está se sentindo e ganhe <strong className="text-xp">+25 XP</strong>
          </p>
        )}
        
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-border/50">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Flame className="h-3 w-3 text-streak" />
            <span>{stats.streak} dias seguidos</span>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-1 transition-all" />
        </div>
      </div>
    </div>
  );
};

// Wellbeing Pulse Chart
const WellbeingPulse = () => {
  const { stats, diagnosticResults } = useGamification();
  const navigate = useNavigate();
  
  // Use real check-in data if available
  const recentCheckIns = stats.checkInHistory.slice(-7);
  const weekData = recentCheckIns.length > 0 
    ? recentCheckIns.map(c => ((c.mood + c.energy) / 2) * 20)
    : [40, 60, 55, 70, 65, 80, 75];
  
  const days = recentCheckIns.length > 0
    ? recentCheckIns.map(c => format(parseISO(c.date), 'EEEEE', { locale: ptBR }))
    : ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];

  const hasCompletedDiagnostic = diagnosticResults.length > 0;
  const lastDiagnostic = diagnosticResults[diagnosticResults.length - 1];

  return (
    <div className="h-full bg-card rounded-2xl p-6 border border-border relative overflow-hidden">
      <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
        <Heart className="h-24 w-24" />
      </div>
      <div className="flex justify-between items-center mb-6 relative z-10">
        <h3 className="font-bold text-foreground flex items-center gap-2">
          <Heart className="h-4 w-4 text-perma-r" />
          Pulso de Bem-Estar
        </h3>
        {recentCheckIns.length > 1 && (
          <span className="text-[10px] font-bold text-perma-m bg-perma-m/10 px-2 py-1 rounded border border-perma-m/20">
            {stats.checkInHistory.length} check-ins
          </span>
        )}
      </div>
      <div className="flex items-end gap-2 h-32 mt-2 relative z-10">
        {weekData.map((h, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
            <div 
              className={`w-full rounded-t-sm transition-all duration-500 group-hover:opacity-80 relative ${i === weekData.length - 1 ? 'bg-perma-r shadow-[0_0_15px_hsl(var(--perma-r)/0.4)]' : 'bg-muted'}`} 
              style={{ height: `${h}%` }}
            />
            <span className="text-[10px] text-muted-foreground font-mono">{days[i]}</span>
          </div>
        ))}
      </div>
      
      {/* Quick link to diagnostics */}
      <div 
        onClick={() => navigate('/diagnosticos')}
        className="mt-4 pt-4 border-t border-border cursor-pointer group"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-primary" />
            <span className="text-xs text-muted-foreground">
              {hasCompletedDiagnostic 
                ? `PERMA: ${lastDiagnostic.overallScore.toFixed(1)}/5.0` 
                : 'Faça seu diagnóstico PERMA+V'}
            </span>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-1 transition-all" />
        </div>
      </div>
    </div>
  );
};

// Mini Leaderboard
const MiniLeaderboard = () => {
  const data = [
    { id: 1, name: '9º Ano A', xp: 500 },
    { id: 2, name: '9º Ano B', xp: 466 },
    { id: 3, name: '8º Ano A', xp: 490 },
  ];

  return (
    <div className="h-full bg-card rounded-2xl p-6 border border-border">
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-bold text-foreground flex items-center gap-2">
          <Trophy className="h-4 w-4 text-xp" />
          Top Turmas
        </h3>
        <a href="/scoreboard" className="text-xs text-muted-foreground font-medium hover:text-foreground transition-colors">Ver tudo</a>
      </div>
      <div className="space-y-3">
        {data.map((item, idx) => (
          <div key={item.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-secondary transition-colors group">
            <div className="flex items-center gap-3">
              <div className={`h-6 w-6 rounded-md flex items-center justify-center text-xs font-bold ${
                idx === 0 ? 'bg-xp/20 text-xp border border-xp/30' : 
                idx === 1 ? 'bg-muted text-muted-foreground' : 
                'bg-streak/20 text-streak'
              }`}>
                {idx + 1}
              </div>
              <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">{item.name}</span>
            </div>
            <div className="text-xs font-mono font-bold text-muted-foreground group-hover:text-foreground">{item.xp} XP</div>
          </div>
        ))}
      </div>
      <div className="mt-6 pt-3 border-t border-border">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <TrendingUp className="h-3 w-3 text-perma-m" />
          <span>Sua turma subiu <strong className="text-perma-m">2 posições</strong>!</span>
        </div>
      </div>
    </div>
  );
};

export const Dashboard = () => {
  const { user } = useSupabaseAuth();
  const { stats, wellbeingState, diagnosticResults } = useGamification();
  
  if (!user) return null;

  const isStudent = user.role === Role.ESTUDANTE || user.role === Role.LIDER_ESTUDANTIL;
  const lastDiagnostic = diagnosticResults[diagnosticResults.length - 1];

  return (
    <div className="space-y-8 animate-fade-in pb-20 md:pb-0">
      {/* Season Narrative Banner */}
      <SeasonBanner variant="compact" />

      {/* Welcome Banner */}
      <WelcomeBanner userName={user.name} xp={stats.xp} />

      {/* Quick Check-in Card - Prominent on mobile */}
      <QuickCheckInCard />

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Sequência" value={<span className="flex items-center gap-2">{stats.streak} Dias 🔥</span>} colorClass="bg-streak" />
        <StatCard label="Missões" value={stats.completedMissions.length} colorClass="bg-primary" />
        <StatCard 
          label="PERMA Atual" 
          value={lastDiagnostic ? `${lastDiagnostic.overallScore.toFixed(1)}/5` : '--'} 
          colorClass="bg-perma-m" 
        />
        <StatCard label="Badges" value={stats.badges.length} colorClass="bg-badge" />
      </div>

      {/* Priority Actions */}
      <section>
        <div className="flex items-center justify-between mb-4 px-1">
          <h2 className="text-lg font-bold text-foreground font-display">Próximos Passos</h2>
          <span className="text-[10px] font-bold text-muted-foreground bg-secondary border border-border px-2 py-1 rounded-full uppercase tracking-wider">
            Sugerido para você
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <ActionCard
            title="Continuar Curso"
            description="Módulo 1: O Falso Algoritmo da Felicidade."
            cta="Retomar"
            to="/educar"
            icon={<PlayCircle className="h-6 w-6" />}
            variant="accent"
            progress={15}
          />
          <ActionCard
            title="Missão Diária"
            description="Diário de Gratidão: Registre 3 momentos bons."
            cta="Iniciar Quest"
            to="/missoes"
            icon={<CheckCircle2 className="h-6 w-6" />}
            variant="primary"
          />
          <ActionCard
            title="Novo Diagnóstico"
            description="PERMA+V disponível. Ganhe 400 XP."
            cta="Responder"
            to="/diagnosticos"
            icon={<ClipboardList className="h-6 w-6" />}
          />
        </div>
      </section>

      {/* Insights Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card rounded-2xl border border-border p-6">
            <h3 className="font-bold text-foreground mb-4 flex items-center gap-2 font-display">
              <BookOpen className="h-4 w-4 text-primary" />
              Destaques da Academia
            </h3>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 bg-secondary hover:bg-muted rounded-xl p-4 cursor-pointer transition-colors border border-border group">
                <span className="text-[10px] font-bold text-accent uppercase mb-2 block tracking-wider">Artigo</span>
                <h4 className="font-bold text-foreground mb-2 group-hover:text-primary transition-colors">O Poder do "Ainda"</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">Como o Growth Mindset altera a neuroplasticidade do cérebro.</p>
              </div>
              <div className="flex-1 bg-secondary hover:bg-muted rounded-xl p-4 cursor-pointer transition-colors border border-border group">
                <span className="text-[10px] font-bold text-perma-r uppercase mb-2 block tracking-wider">Vídeo Novo</span>
                <h4 className="font-bold text-foreground mb-2 group-hover:text-primary transition-colors">Ansiedade x Excitação</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">Aprenda a ressignificar a resposta de estresse do corpo.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <WellbeingPulse />
          <MiniLeaderboard />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
