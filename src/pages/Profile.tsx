import React from 'react';
import { useGamification } from '@/contexts/GamificationContext';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { BADGES, calculateLevel, LEVELS } from '@/lib/gamification-data';
import { ROLE_LABELS } from '@/lib/rbac';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { 
  User, Mail, Shield, Bell, Lock, LogOut, Settings, Activity,
  Zap, Star, Award, Trophy, Target, Flame, ChevronRight
} from 'lucide-react';
import * as LucideIcons from 'lucide-react';

const Icon = ({ name, className }: { name: string; className?: string }) => {
  // @ts-ignore
  const IconComponent = LucideIcons[name];
  return IconComponent ? <IconComponent className={className} /> : <Award className={className} />;
};

// Level Progress Card
const LevelProgress = ({ currentXp, userName }: { currentXp: number; userName: string }) => {
  const { current, next, progress, toNext } = calculateLevel(currentXp);

  return (
    <div className="bg-gradient-to-br from-card to-secondary rounded-2xl p-6 border border-border relative overflow-hidden">
      <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 rounded-full blur-[60px] pointer-events-none" />
      
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-4">
          <div className="h-12 w-12 rounded-xl bg-gradient-neon flex items-center justify-center shadow-neon">
            <Star className="h-6 w-6 text-white" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Nível {current.level}</p>
            <h3 className={`text-lg font-bold ${current.color}`}>{current.title}</h3>
          </div>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{currentXp} XP</span>
            {next && <span className="text-muted-foreground">{next.minXp} XP</span>}
          </div>
          <Progress value={progress} className="h-3" />
        </div>

        {next && (
          <p className="text-xs text-muted-foreground">
            <strong className="text-xp">{toNext} XP</strong> para o próximo nível: <strong className={next.color}>{next.title}</strong>
          </p>
        )}
      </div>
    </div>
  );
};

// Badge Card
const BadgeCard = ({ badge, isUnlocked }: { badge: typeof BADGES[0]; isUnlocked: boolean }) => {
  const rarityStyles = {
    COMMON: 'border-muted bg-muted/20',
    RARE: 'border-blue-500/30 bg-blue-500/10',
    EPIC: 'border-purple-500/30 bg-purple-500/10',
    LEGENDARY: 'border-xp/30 bg-xp/10 badge-legendary',
  };

  return (
    <div className={`relative p-4 rounded-xl border transition-all ${
      isUnlocked ? rarityStyles[badge.rarity] : 'border-border bg-card opacity-50'
    }`}>
      <div className="flex items-center gap-3">
        <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
          isUnlocked ? 'bg-gradient-neon text-white' : 'bg-muted text-muted-foreground'
        }`}>
          <Icon name={badge.icon} className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <h4 className={`text-sm font-bold ${isUnlocked ? 'text-foreground' : 'text-muted-foreground'}`}>
            {badge.name}
          </h4>
          <p className="text-xs text-muted-foreground">{badge.description}</p>
        </div>
        {!isUnlocked && <Lock className="h-4 w-4 text-muted-foreground" />}
      </div>
      {badge.rarity === 'LEGENDARY' && isUnlocked && (
        <div className="absolute -top-1 -right-1 text-[10px] font-bold bg-xp text-background px-2 py-0.5 rounded-full">
          LENDÁRIO
        </div>
      )}
    </div>
  );
};

// Stats Overview
const StatsOverview = ({ stats }: { stats: { xp: number; streak: number; missions: number; badges: number } }) => (
  <div className="grid grid-cols-2 gap-4">
    <div className="bg-card p-4 rounded-xl border border-border">
      <div className="flex items-center gap-2 mb-2">
        <Zap className="h-4 w-4 text-xp" />
        <span className="text-xs text-muted-foreground font-bold uppercase">XP Total</span>
      </div>
      <p className="text-2xl font-bold text-foreground">{stats.xp}</p>
    </div>
    <div className="bg-card p-4 rounded-xl border border-border">
      <div className="flex items-center gap-2 mb-2">
        <Flame className="h-4 w-4 text-streak" />
        <span className="text-xs text-muted-foreground font-bold uppercase">Sequência</span>
      </div>
      <p className="text-2xl font-bold text-foreground">{stats.streak} dias</p>
    </div>
    <div className="bg-card p-4 rounded-xl border border-border">
      <div className="flex items-center gap-2 mb-2">
        <Target className="h-4 w-4 text-primary" />
        <span className="text-xs text-muted-foreground font-bold uppercase">Missões</span>
      </div>
      <p className="text-2xl font-bold text-foreground">{stats.missions}</p>
    </div>
    <div className="bg-card p-4 rounded-xl border border-border">
      <div className="flex items-center gap-2 mb-2">
        <Trophy className="h-4 w-4 text-badge" />
        <span className="text-xs text-muted-foreground font-bold uppercase">Badges</span>
      </div>
      <p className="text-2xl font-bold text-foreground">{stats.badges}</p>
    </div>
  </div>
);

export const Profile = () => {
  const { user, signOut } = useSupabaseAuth();
  const { stats } = useGamification();

  if (!user) return null;

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      <h1 className="text-2xl font-bold text-foreground font-display">Meu Perfil</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Level Progress */}
        <div className="lg:col-span-2">
          <LevelProgress currentXp={stats.xp} userName={user.name} />
        </div>

        {/* Profile Card */}
        <div className="bg-card rounded-2xl border border-border p-6 flex flex-col items-center text-center">
          <div className="h-24 w-24 rounded-full bg-gradient-neon flex items-center justify-center mb-4 shadow-neon">
            <span className="text-4xl">{user.avatarId || user.name.charAt(0)}</span>
          </div>
          <h2 className="text-xl font-bold text-foreground">{user.name}</h2>
          <span className="inline-block mt-2 px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-bold uppercase tracking-wider">
            {ROLE_LABELS[user.role]}
          </span>

          <div className="w-full mt-6 space-y-2">
            <div className="flex items-center gap-3 text-sm text-muted-foreground p-2 rounded hover:bg-secondary transition-colors">
              <Mail className="h-4 w-4" />
              <span>{user.name.toLowerCase().replace(' ', '.')}@escola.edu.br</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-muted-foreground p-2 rounded hover:bg-secondary transition-colors">
              <Shield className="h-4 w-4" />
              <span>ID: {user.id}</span>
            </div>
          </div>

          <Button 
            variant="outline" 
            className="w-full mt-6"
            onClick={signOut}
          >
            <LogOut className="h-4 w-4 mr-2" />
            Sair da Conta
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h2 className="text-lg font-bold text-foreground mb-4 font-display flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            Estatísticas
          </h2>
          <StatsOverview 
            stats={{
              xp: stats.xp,
              streak: stats.streak,
              missions: stats.completedMissions.length,
              badges: stats.badges.length,
            }} 
          />
        </div>

        <div>
          <h2 className="text-lg font-bold text-foreground mb-4 font-display flex items-center gap-2">
            <Award className="h-5 w-5 text-badge" />
            Conquistas
          </h2>
          <div className="space-y-3">
            {BADGES.slice(0, 4).map((badge) => (
              <BadgeCard 
                key={badge.id} 
                badge={badge} 
                isUnlocked={stats.badges.includes(badge.id)} 
              />
            ))}
          </div>
          <Button variant="ghost" className="w-full mt-4 text-muted-foreground hover:text-foreground">
            Ver Todas as Conquistas <ChevronRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
