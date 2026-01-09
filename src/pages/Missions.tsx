import React, { useState } from 'react';
import { useGamification } from '@/contexts/GamificationContext';
import { MISSIONS_DB, PERMA_CONFIG } from '@/lib/gamification-data';
import { Mission } from '@/lib/types';
import { 
  Flame, Trophy, Calendar, CheckSquare, Target, 
  ChevronRight, Sparkles, Clock, Star, Play, Check
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import * as LucideIcons from 'lucide-react';

const Icon = ({ name, className }: { name: string; className?: string }) => {
  // @ts-ignore
  const IconComponent = LucideIcons[name];
  return IconComponent ? <IconComponent className={className} /> : <Target className={className} />;
};

// Mission Card Component
interface MissionCardProps {
  mission: Mission;
  status: 'available' | 'active' | 'completed';
  onAction: () => void;
}

const MissionCard: React.FC<MissionCardProps> = ({ mission, status, onAction }) => {
  const permaStyle = PERMA_CONFIG[mission.permaFactor];
  const isCompleted = status === 'completed';
  const isActive = status === 'active';

  const difficultyConfig = {
    EASY: { label: 'Fácil', color: 'text-perma-m', stars: 1 },
    MEDIUM: { label: 'Médio', color: 'text-perma-e', stars: 2 },
    HARD: { label: 'Difícil', color: 'text-perma-r', stars: 3 },
  };

  const diff = difficultyConfig[mission.difficulty];

  return (
    <div 
      className={`relative p-5 rounded-2xl border transition-all duration-300 group cursor-pointer card-interactive
        ${isCompleted 
          ? 'bg-secondary/50 border-border opacity-60' 
          : isActive 
            ? 'bg-gradient-to-br from-card to-primary/5 border-primary/30 ring-2 ring-primary/20' 
            : 'bg-card border-border hover:border-primary/30'
        }`}
      onClick={onAction}
    >
      {/* Top Row */}
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2.5 rounded-xl ${permaStyle.bgColor} ${permaStyle.color}`}>
          <Icon name={mission.icon || 'Target'} className="h-5 w-5" />
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            {[...Array(diff.stars)].map((_, i) => (
              <Star key={i} className={`h-3 w-3 ${diff.color} fill-current`} />
            ))}
          </div>
          <span className={`text-[10px] font-bold uppercase ${diff.color}`}>{diff.label}</span>
        </div>
      </div>

      {/* Content */}
      <h3 className={`font-bold mb-1 ${isCompleted ? 'text-muted-foreground line-through' : 'text-foreground'}`}>
        {mission.title}
      </h3>
      <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{mission.description}</p>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`text-xs font-bold ${permaStyle.color}`}>{permaStyle.label}</span>
          <span className="text-muted-foreground">•</span>
          <span className="text-xs font-bold text-xp flex items-center gap-1">
            <Sparkles className="h-3 w-3" />
            {mission.xp} XP
          </span>
        </div>
        
        <div className={`h-8 w-8 rounded-full flex items-center justify-center transition-all
          ${isCompleted 
            ? 'bg-perma-m/20 text-perma-m' 
            : isActive 
              ? 'bg-primary/20 text-primary group-hover:bg-primary group-hover:text-primary-foreground' 
              : 'bg-secondary text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground'
          }`}>
          {isCompleted ? <Check className="h-4 w-4" /> : isActive ? <Play className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </div>
      </div>

      {/* Active Badge */}
      {isActive && (
        <div className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-[10px] font-bold px-2 py-1 rounded-full shadow-neon">
          EM ANDAMENTO
        </div>
      )}

      {/* Completed Badge */}
      {isCompleted && (
        <div className="absolute -top-2 -right-2 bg-perma-m text-background text-[10px] font-bold px-2 py-1 rounded-full">
          COMPLETA ✓
        </div>
      )}
    </div>
  );
};

// Stats Header
const MissionsHeader = ({ streak, completedCount, totalXp }: { streak: number; completedCount: number; totalXp: number }) => (
  <div className="relative bg-gradient-to-br from-card to-secondary rounded-3xl p-8 border border-border shadow-card overflow-hidden">
    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />
    
    <div className="relative z-10">
      <div className="flex items-center gap-2 mb-2">
        <Calendar className="h-5 w-5 text-primary" />
        <span className="text-xs font-bold text-primary uppercase tracking-widest">Missões da Semana</span>
      </div>
      <h1 className="text-3xl font-bold text-foreground mb-2 font-display">
        Sua Jornada de <span className="gradient-text-primary">Florescimento</span>
      </h1>
      <p className="text-muted-foreground">
        Complete missões diárias para fortalecer cada pilar do PERMA+V.
      </p>

      <div className="flex flex-wrap items-center gap-4 mt-6">
        <div className="flex items-center gap-2 px-4 py-2 bg-streak/10 rounded-full border border-streak/30">
          <Flame className="h-5 w-5 text-streak" />
          <span className="font-bold text-streak">{streak} dias</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-perma-m/10 rounded-full border border-perma-m/30">
          <CheckSquare className="h-5 w-5 text-perma-m" />
          <span className="font-bold text-perma-m">{completedCount} missões</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-xp/10 rounded-full border border-xp/30">
          <Trophy className="h-5 w-5 text-xp" />
          <span className="font-bold text-xp">{totalXp} XP</span>
        </div>
      </div>
    </div>
  </div>
);

// Tab Filter
type TabType = 'AVAILABLE' | 'ACTIVE' | 'COMPLETED';

const TabFilter = ({ activeTab, setActiveTab, counts }: { 
  activeTab: TabType; 
  setActiveTab: (tab: TabType) => void;
  counts: { available: number; active: number; completed: number };
}) => (
  <div className="flex gap-2 p-1 bg-secondary rounded-xl border border-border">
    {[
      { id: 'AVAILABLE' as TabType, label: 'Disponíveis', count: counts.available },
      { id: 'ACTIVE' as TabType, label: 'Em Andamento', count: counts.active },
      { id: 'COMPLETED' as TabType, label: 'Concluídas', count: counts.completed },
    ].map((tab) => (
      <button
        key={tab.id}
        onClick={() => setActiveTab(tab.id)}
        className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all
          ${activeTab === tab.id 
            ? 'bg-card text-foreground shadow-sm border border-border' 
            : 'text-muted-foreground hover:text-foreground'
          }`}
      >
        {tab.label}
        <span className={`text-xs px-1.5 py-0.5 rounded-full ${
          activeTab === tab.id ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'
        }`}>
          {tab.count}
        </span>
      </button>
    ))}
  </div>
);

export const Missions = () => {
  const { stats, completeMission } = useGamification();
  const [activeTab, setActiveTab] = useState<TabType>('AVAILABLE');
  const [activeMissions, setActiveMissions] = useState<string[]>([]);

  const completedMissions = stats.completedMissions;

  const getFilteredMissions = () => {
    if (activeTab === 'ACTIVE') {
      return MISSIONS_DB.filter(m => activeMissions.includes(m.id) && !completedMissions.includes(m.id));
    }
    if (activeTab === 'COMPLETED') {
      return MISSIONS_DB.filter(m => completedMissions.includes(m.id));
    }
    return MISSIONS_DB.filter(m => !activeMissions.includes(m.id) && !completedMissions.includes(m.id));
  };

  const handleMissionAction = (mission: Mission) => {
    if (activeTab === 'AVAILABLE') {
      setActiveMissions([...activeMissions, mission.id]);
      setActiveTab('ACTIVE');
    } else if (activeTab === 'ACTIVE') {
      completeMission(mission.id, mission.xp);
      setActiveMissions(activeMissions.filter(id => id !== mission.id));
    }
  };

  const getMissionStatus = (mission: Mission): 'available' | 'active' | 'completed' => {
    if (completedMissions.includes(mission.id)) return 'completed';
    if (activeMissions.includes(mission.id)) return 'active';
    return 'available';
  };

  const counts = {
    available: MISSIONS_DB.filter(m => !activeMissions.includes(m.id) && !completedMissions.includes(m.id)).length,
    active: activeMissions.filter(id => !completedMissions.includes(id)).length,
    completed: completedMissions.length,
  };

  const totalXpEarned = MISSIONS_DB
    .filter(m => completedMissions.includes(m.id))
    .reduce((sum, m) => sum + m.xp, 0);

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      {/* Header */}
      <MissionsHeader 
        streak={stats.streak} 
        completedCount={completedMissions.length} 
        totalXp={totalXpEarned} 
      />

      {/* Tab Filter */}
      <TabFilter activeTab={activeTab} setActiveTab={setActiveTab} counts={counts} />

      {/* Missions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {getFilteredMissions().map((mission) => (
          <MissionCard
            key={mission.id}
            mission={mission}
            status={getMissionStatus(mission)}
            onAction={() => handleMissionAction(mission)}
          />
        ))}
      </div>

      {/* Empty State */}
      {getFilteredMissions().length === 0 && (
        <div className="text-center py-16">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-secondary flex items-center justify-center">
            <CheckSquare className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-bold text-foreground mb-2">
            {activeTab === 'COMPLETED' ? 'Nenhuma missão completada ainda' : 
             activeTab === 'ACTIVE' ? 'Nenhuma missão em andamento' :
             'Todas as missões foram iniciadas!'}
          </h3>
          <p className="text-muted-foreground">
            {activeTab === 'AVAILABLE' ? 'Confira suas missões em andamento.' : 'Continue evoluindo!'}
          </p>
        </div>
      )}
    </div>
  );
};

export default Missions;
