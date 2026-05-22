import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGamification } from '@/contexts/GamificationContext';
import { MISSIONS_DB, PERMA_CONFIG } from '@/lib/gamification-data';
import { Mission } from '@/lib/types';
import {
  Flame, Trophy, Calendar, CheckSquare, Target,
  ChevronRight, Sparkles, Clock, Star, Play, Check,
  Filter, Zap, ArrowRight, Lightbulb,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import * as LucideIcons from 'lucide-react';
import { toast } from 'sonner';
import { MissionRunner } from '@/components/missions/MissionRunner';
import { PermaRadar } from '@/components/missions/PermaRadar';

const Icon = ({ name, className }: { name: string; className?: string }) => {
  // @ts-ignore
  const IconComponent = LucideIcons[name];
  return IconComponent ? <IconComponent className={className} /> : <Target className={className} />;
};

// ─── Daily Mission Rotation ───
const getDailyMissions = (): Mission[] => {
  const today = new Date();
  const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000);
  const dailyMissions = MISSIONS_DB.filter(m => m.category === 'DAILY');
  
  // Rotate 3 daily missions based on day
  const shuffled = [...dailyMissions].sort((a, b) => {
    const hashA = (dayOfYear * 7 + a.id.charCodeAt(1)) % 100;
    const hashB = (dayOfYear * 7 + b.id.charCodeAt(1)) % 100;
    return hashA - hashB;
  });
  
  return shuffled.slice(0, 3);
};

const getWeeklyMissions = (): Mission[] => MISSIONS_DB.filter(m => m.category === 'WEEKLY');
const getSpecialMissions = (): Mission[] => MISSIONS_DB.filter(m => m.category === 'SPECIAL');

// ─── PERMA Filter Chips ───
const PermaFilterChips = ({ selected, onSelect }: { selected: string | null; onSelect: (f: string | null) => void }) => {
  const factors = [
    { key: null, label: 'Todos', icon: <Filter className="h-3 w-3" /> },
    ...Object.entries(PERMA_CONFIG).map(([key, config]) => ({
      key,
      label: key,
      icon: <Icon name={config.icon} className="h-3 w-3" />,
    })),
  ];

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
      {factors.map((f) => (
        <motion.button
          key={f.key || 'all'}
          whileTap={{ scale: 0.95 }}
          onClick={() => onSelect(f.key)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap border ${
            selected === f.key
              ? f.key ? `${PERMA_CONFIG[f.key]?.bgColor} ${PERMA_CONFIG[f.key]?.color} border-current`
                : 'bg-primary/20 text-primary border-primary/30'
              : 'bg-card text-muted-foreground border-border hover:border-muted-foreground/50'
          }`}
        >
          {f.icon}
          {f.label}
        </motion.button>
      ))}
    </div>
  );
};

// ─── Completion Celebration ───
const CompletionCelebration = ({ mission, onClose }: { mission: Mission; onClose: () => void }) => {
  const permaStyle = PERMA_CONFIG[mission.permaFactor];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        transition={{ type: 'spring', damping: 15 }}
        className="relative bg-card rounded-3xl border border-border p-8 max-w-sm mx-4 text-center shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Animated particles */}
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 rounded-full"
            style={{
              background: `hsl(var(--${['perma-p', 'perma-e', 'perma-r', 'perma-m', 'perma-a', 'perma-v'][i % 6]}))`,
              left: '50%', top: '50%',
            }}
            initial={{ x: 0, y: 0, scale: 0 }}
            animate={{
              x: Math.cos(i * 30 * Math.PI / 180) * (80 + Math.random() * 40),
              y: Math.sin(i * 30 * Math.PI / 180) * (80 + Math.random() * 40),
              scale: [0, 1.5, 0],
              opacity: [0, 1, 0],
            }}
            transition={{ duration: 1.2, delay: i * 0.05, ease: 'easeOut' }}
          />
        ))}

        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', delay: 0.2 }}
          className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-perma-m to-perma-p flex items-center justify-center shadow-glow-lg"
        >
          <Trophy className="h-10 w-10 text-white" />
        </motion.div>

        <motion.h3
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-2xl font-bold text-foreground mb-2 font-display"
        >
          Missão Completa!
        </motion.h3>

        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-muted-foreground mb-4"
        >
          {mission.title}
        </motion.p>

        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.6, type: 'spring' }}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-xp/10 rounded-full border border-xp/30 mb-4"
        >
          <Zap className="h-5 w-5 text-xp fill-xp" />
          <span className="text-xl font-bold text-xp">+{mission.xp} XP</span>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="flex items-center justify-center gap-2 text-xs text-muted-foreground"
        >
          <span className={`px-2 py-0.5 rounded-full ${permaStyle.bgColor} ${permaStyle.color} font-bold`}>
            {permaStyle.label}
          </span>
          <span>fortalecido!</span>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.9 }}
        >
          <Button onClick={onClose} className="mt-6 w-full" size="lg">
            Continuar <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

// ─── Mission Card ───
interface MissionCardProps {
  mission: Mission;
  status: 'available' | 'active' | 'completed';
  onAction: () => void;
  index: number;
}

const MissionCard: React.FC<MissionCardProps> = ({ mission, status, onAction, index }) => {
  const permaStyle = PERMA_CONFIG[mission.permaFactor];
  const isCompleted = status === 'completed';
  const isActive = status === 'active';

  const diffConfig = {
    EASY: { label: 'Fácil', color: 'text-perma-m', stars: 1 },
    MEDIUM: { label: 'Médio', color: 'text-perma-e', stars: 2 },
    HARD: { label: 'Difícil', color: 'text-perma-r', stars: 3 },
  };
  const diff = diffConfig[mission.difficulty];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      whileHover={!isCompleted ? { y: -3 } : {}}
      className={`relative p-5 rounded-2xl border transition-all duration-300 group cursor-pointer
        ${isCompleted
          ? 'bg-secondary/30 border-border opacity-50'
          : isActive
            ? 'bg-gradient-to-br from-card to-primary/5 border-primary/30 ring-2 ring-primary/20 shadow-lg'
            : 'bg-card border-border hover:border-primary/30 hover:shadow-md'
        }`}
      onClick={!isCompleted ? onAction : undefined}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2.5 rounded-xl ${permaStyle.bgColor} ${permaStyle.color}`}>
          <Icon name={mission.icon || 'Target'} className="h-5 w-5" />
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-0.5">
            {[...Array(diff.stars)].map((_, i) => (
              <Star key={i} className={`h-3 w-3 ${diff.color} fill-current`} />
            ))}
          </div>
          <span className={`text-[10px] font-bold uppercase ${diff.color}`}>{diff.label}</span>
        </div>
      </div>

      {/* Content */}
      <h3 className={`font-bold mb-1 text-lg ${isCompleted ? 'text-muted-foreground line-through' : 'text-foreground group-hover:text-primary transition-colors'}`}>
        {mission.title}
      </h3>
      <p className="text-sm text-muted-foreground mb-4 line-clamp-2 leading-relaxed">{mission.description}</p>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${permaStyle.bgColor} ${permaStyle.color}`}>
            {permaStyle.label}
          </span>
          <span className="text-xs font-bold text-xp flex items-center gap-1">
            <Zap className="h-3 w-3 fill-current" /> {mission.xp} XP
          </span>
        </div>

        <div className={`h-8 w-8 rounded-full flex items-center justify-center transition-all
          ${isCompleted ? 'bg-perma-m/20 text-perma-m' :
            isActive ? 'bg-primary text-primary-foreground shadow-neon' :
            'bg-secondary text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground'
          }`}>
          {isCompleted ? <Check className="h-4 w-4" /> :
           isActive ? <Play className="h-4 w-4" /> :
           <ChevronRight className="h-4 w-4" />}
        </div>
      </div>

      {/* Status badges */}
      {isActive && (
        <div className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-[10px] font-bold px-2.5 py-1 rounded-full shadow-neon animate-pulse">
          EM ANDAMENTO
        </div>
      )}
      {isCompleted && (
        <div className="absolute -top-2 -right-2 bg-perma-m text-background text-[10px] font-bold px-2.5 py-1 rounded-full">
          ✓ COMPLETA
        </div>
      )}
    </motion.div>
  );
};

// ─── Section Header ───
const SectionHeader = ({ icon, title, count, color }: { icon: React.ReactNode; title: string; count: number; color: string }) => (
  <div className="flex items-center justify-between mb-4">
    <div className="flex items-center gap-2">
      {icon}
      <h2 className="text-lg font-bold text-foreground font-display">{title}</h2>
    </div>
    <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full border ${color}`}>
      {count} missões
    </span>
  </div>
);

// ─── Stats Header ───
const MissionsHeader = ({
  streak, completedCount, totalXp, permaBreakdown, onPillarClick, weeklyDots,
}: {
  streak: number; completedCount: number; totalXp: number;
  permaBreakdown: Record<string, number>;
  onPillarClick: (k: string) => void;
  weeklyDots: boolean[];
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="relative bg-gradient-to-br from-card to-secondary rounded-3xl p-6 md:p-8 border border-border overflow-hidden"
  >
    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />

    <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[1.1fr,1fr] gap-6">
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Target className="h-5 w-5 text-primary" />
          <span className="text-xs font-bold text-primary uppercase tracking-widest">Missões da Semana</span>
        </div>
        <h1 className="text-3xl font-bold text-foreground mb-2 font-display">
          Jornada de <span className="gradient-text-primary">Florescimento</span>
        </h1>
        <p className="text-muted-foreground">
          Cada missão é um ciclo curto de <strong>intenção → ação → reflexão</strong>, baseado em ciência da aprendizagem.
        </p>

        <div className="flex flex-wrap items-center gap-3 mt-5">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-streak/10 rounded-full border border-streak/30">
            <Flame className="h-4 w-4 text-streak" />
            <span className="font-bold text-streak text-sm">{streak} dias</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-perma-m/10 rounded-full border border-perma-m/30">
            <CheckSquare className="h-4 w-4 text-perma-m" />
            <span className="font-bold text-perma-m text-sm">{completedCount} feitas</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-xp/10 rounded-full border border-xp/30">
            <Zap className="h-4 w-4 text-xp" />
            <span className="font-bold text-xp text-sm">{totalXp} XP</span>
          </div>
        </div>

        {/* Weekly streak dots */}
        <div className="mt-5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Últimos 7 dias</div>
          <div className="flex gap-1.5">
            {weeklyDots.map((on, i) => (
              <div
                key={i}
                className={`h-8 flex-1 rounded-md border ${
                  on
                    ? 'bg-gradient-to-b from-streak/40 to-streak/10 border-streak/60'
                    : 'bg-muted/40 border-border'
                }`}
                aria-label={on ? 'Dia ativo' : 'Dia inativo'}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Radar adaptativo */}
      <PermaRadar breakdown={permaBreakdown} onPillarClick={onPillarClick} />
    </div>
  </motion.div>
);

// ─── Main Missions Page ───
export const Missions = () => {
  const { stats, completeMission } = useGamification();
  const [permaFilter, setPermaFilter] = useState<string | null>(null);
  const [activeMissions, setActiveMissions] = useState<string[]>([]);
  const [celebratingMission, setCelebratingMission] = useState<Mission | null>(null);

  const completedMissions = stats.completedMissions;

  const dailyMissions = useMemo(() => getDailyMissions(), []);
  const weeklyMissions = getWeeklyMissions();
  const specialMissions = getSpecialMissions();

  const allMissions = [...dailyMissions, ...weeklyMissions, ...specialMissions];

  // PERMA breakdown of completed missions
  const permaBreakdown = useMemo(() => {
    const breakdown: Record<string, number> = {};
    MISSIONS_DB.filter(m => completedMissions.includes(m.id)).forEach(m => {
      breakdown[m.permaFactor] = (breakdown[m.permaFactor] || 0) + 1;
    });
    return breakdown;
  }, [completedMissions]);

  const filterMissions = (missions: Mission[]) => {
    if (!permaFilter) return missions;
    return missions.filter(m => m.permaFactor === permaFilter);
  };

  const getMissionStatus = (mission: Mission): 'available' | 'active' | 'completed' => {
    if (completedMissions.includes(mission.id)) return 'completed';
    if (activeMissions.includes(mission.id)) return 'active';
    return 'available';
  };

  const handleMissionAction = async (mission: Mission) => {
    const status = getMissionStatus(mission);
    if (status === 'completed') return;

    if (status === 'available') {
      setActiveMissions(prev => [...prev, mission.id]);
      toast.success('Missão iniciada!', { description: mission.title });
    } else if (status === 'active') {
      await completeMission(mission.id, mission.xp);
      setActiveMissions(prev => prev.filter(id => id !== mission.id));
      setCelebratingMission(mission);
    }
  };

  const totalXpEarned = MISSIONS_DB
    .filter(m => completedMissions.includes(m.id))
    .reduce((sum, m) => sum + m.xp, 0);

  const renderMissionGrid = (missions: Mission[]) => {
    const filtered = filterMissions(missions);
    if (filtered.length === 0) return (
      <div className="text-center py-8 text-sm text-muted-foreground">
        Nenhuma missão disponível para este pilar.
      </div>
    );
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((mission, i) => (
          <MissionCard
            key={mission.id}
            mission={mission}
            status={getMissionStatus(mission)}
            onAction={() => handleMissionAction(mission)}
            index={i}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in pb-20">
      <MissionsHeader
        streak={stats.streak}
        completedCount={completedMissions.length}
        totalXp={totalXpEarned}
        permaBreakdown={permaBreakdown}
      />

      <PermaFilterChips selected={permaFilter} onSelect={setPermaFilter} />

      {/* Daily Missions */}
      <section>
        <SectionHeader
          icon={<Calendar className="h-5 w-5 text-primary" />}
          title="Missões Diárias"
          count={filterMissions(dailyMissions).length}
          color="text-primary bg-primary/10 border-primary/20"
        />
        {renderMissionGrid(dailyMissions)}
      </section>

      {/* Weekly Missions */}
      {filterMissions(weeklyMissions).length > 0 && (
        <section>
          <SectionHeader
            icon={<Clock className="h-5 w-5 text-perma-e" />}
            title="Missões Semanais"
            count={filterMissions(weeklyMissions).length}
            color="text-perma-e bg-perma-e/10 border-perma-e/20"
          />
          {renderMissionGrid(weeklyMissions)}
        </section>
      )}

      {/* Special Missions */}
      {filterMissions(specialMissions).length > 0 && (
        <section>
          <SectionHeader
            icon={<Sparkles className="h-5 w-5 text-xp" />}
            title="Missões Especiais"
            count={filterMissions(specialMissions).length}
            color="text-xp bg-xp/10 border-xp/20"
          />
          {renderMissionGrid(specialMissions)}
        </section>
      )}

      {/* Celebration Overlay */}
      <AnimatePresence>
        {celebratingMission && (
          <CompletionCelebration
            mission={celebratingMission}
            onClose={() => setCelebratingMission(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Missions;
