import React from 'react';
import { motion } from 'framer-motion';
import { CollectiveMissionsPanel } from '@/components/missions/CollectiveMissionsPanel';
import { useClassTeam } from '@/hooks/useClassTeam';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { useCollectiveMissions } from '@/hooks/useCollectiveMissions';
import { Role } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import {
  Network, Target, Loader2, Users, Zap, Trophy,
  Shield, Swords, Flame, Star, Sparkles, CheckCircle,
  TrendingUp, Award, Activity
} from 'lucide-react';
import { SEASON_CHAPTERS, PHASE_CONFIG, TEAM_LEVELS, calculateTeamLevel } from '@/lib/season-data';

// ============================================
// HERO BANNER - Team Mission Command Center
// ============================================
const MissionHeroBanner: React.FC<{ team: any; activeSeason: any; missionStats: any }> = ({ team, activeSeason, missionStats }) => {
  const phase = activeSeason?.phase || 'mensurar';
  const phaseConfig = PHASE_CONFIG[phase] || PHASE_CONFIG.mensurar;
  const chapterNum = activeSeason?.chapter_number || 1;
  const chapter = SEASON_CHAPTERS.find(c => c.number === chapterNum) || SEASON_CHAPTERS[0];
  const teamLevel = calculateTeamLevel(team.collective_xp);
  const levelInfo = TEAM_LEVELS[teamLevel.level - 1] || TEAM_LEVELS[0];
  const progressPercent = teamLevel.maxXp > 0
    ? Math.min(((team.collective_xp - teamLevel.currentXp) / (teamLevel.maxXp - teamLevel.currentXp)) * 100, 100)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative bg-gradient-to-br from-card via-secondary/50 to-primary/5 rounded-3xl p-6 md:p-10 border border-border overflow-hidden"
    >
      {/* Glow effects */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent/10 rounded-full blur-[80px] pointer-events-none" />

      {/* Floating battle icons */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[Swords, Shield, Target, Star, Flame].map((Icon, i) => (
          <motion.div
            key={i}
            className="absolute opacity-[0.08]"
            style={{ left: `${10 + i * 20}%`, top: `${15 + (i % 3) * 30}%` }}
            animate={{ y: [0, -10, 0], rotate: [0, 6, -6, 0] }}
            transition={{ duration: 4 + i, repeat: Infinity, delay: i * 0.5 }}
          >
            <Icon className="h-8 w-8 text-primary" />
          </motion.div>
        ))}
      </div>

      <div className="relative z-10 space-y-5">
        {/* Top badges */}
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className={cn("gap-1.5 text-xs font-bold uppercase tracking-wider", phaseConfig.color, "border-current/30")}>
            <Activity className="h-3 w-3" />
            Fase: {phaseConfig.label}
          </Badge>
          <Badge variant="outline" className="text-xs text-muted-foreground">
            Cap. {chapterNum}
          </Badge>
        </div>

        {/* Title */}
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground font-display flex items-center gap-3">
            <Target className="h-8 w-8 text-primary shrink-0" />
            Missões Coletivas
          </h1>
          <p className="text-muted-foreground mt-1 max-w-xl">
            {team.name} — Unam forças para derrotar <span className="text-destructive font-semibold">{chapter.antagonist}</span> e conquistar XP coletivo!
          </p>
        </div>

        {/* Team Level Progress */}
        <div className="bg-card/60 backdrop-blur-sm rounded-2xl p-4 border border-border">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
                <Shield className="h-4 w-4 text-primary-foreground" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Nível da Turma</p>
                <p className="font-bold text-foreground text-sm">{levelInfo?.title || `Nível ${teamLevel.level}`}</p>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-1">
                <Zap className="h-3 w-3 text-xp" />
                <span className="font-bold text-xp text-sm">{team.collective_xp.toLocaleString()}</span>
              </div>
              <p className="text-[10px] text-muted-foreground">XP Coletivo</p>
            </div>
          </div>
          <Progress value={progressPercent} className="h-2" />
          <p className="text-[10px] text-muted-foreground mt-1 text-right">
            {teamLevel.maxXp > 0 ? `${(teamLevel.maxXp - team.collective_xp).toLocaleString()} XP para o próximo nível` : 'Nível máximo!'}
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-4 gap-2">
          {[
            { icon: Target, label: 'Ativas', value: missionStats.active, color: 'text-primary' },
            { icon: CheckCircle, label: 'Concluídas', value: missionStats.completed, color: 'text-green-500' },
            { icon: Trophy, label: 'XP Ganho', value: missionStats.totalXpEarned, color: 'text-xp' },
            { icon: Users, label: 'Total', value: missionStats.total, color: 'text-muted-foreground' },
          ].map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + idx * 0.08 }}
              className="text-center"
            >
              <div className={cn("mx-auto mb-1", stat.color)}>
                <stat.icon className="h-4 w-4 mx-auto" />
              </div>
              <p className="text-lg font-bold text-foreground">
                {typeof stat.value === 'number' && stat.value > 999
                  ? `${(stat.value / 1000).toFixed(1)}k`
                  : stat.value}
              </p>
              <p className="text-[10px] text-muted-foreground uppercase">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

// ============================================
// ACHIEVEMENT MILESTONES
// ============================================
const AchievementMilestones: React.FC<{ stats: any }> = ({ stats }) => {
  const milestones = [
    { target: 1, label: 'Primeira Missão', icon: Star, achieved: stats.completed >= 1 },
    { target: 3, label: 'Trio de Vitórias', icon: Trophy, achieved: stats.completed >= 3 },
    { target: 5, label: 'Força Coletiva', icon: Shield, achieved: stats.completed >= 5 },
    { target: 10, label: 'Esquadrão Elite', icon: Award, achieved: stats.completed >= 10 },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
    >
      <Card className="border-border bg-card/80">
        <CardContent className="p-4">
          <h3 className="font-bold text-sm text-foreground mb-3 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-accent" />
            Marcos Coletivos
          </h3>
          <div className="grid grid-cols-4 gap-2">
            {milestones.map((m, idx) => (
              <motion.div
                key={m.label}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.5 + idx * 0.1 }}
                className={cn(
                  "flex flex-col items-center p-3 rounded-xl border text-center transition-all",
                  m.achieved
                    ? "bg-primary/10 border-primary/30"
                    : "bg-secondary/50 border-border opacity-50"
                )}
              >
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center mb-2",
                  m.achieved ? "bg-primary/20" : "bg-muted"
                )}>
                  <m.icon className={cn("h-5 w-5", m.achieved ? "text-primary" : "text-muted-foreground")} />
                </div>
                <p className="text-[10px] font-bold text-foreground leading-tight">{m.label}</p>
                <p className="text-[10px] text-muted-foreground">{m.target} missões</p>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

// ============================================
// MAIN PAGE
// ============================================
const MissoesColetivas: React.FC = () => {
  const { team, activeSeason, isLoading: teamLoading } = useClassTeam();
  const { user } = useSupabaseAuth();
  const { stats: missionStats, isLoading: missionsLoading } = useCollectiveMissions();
  const navigate = useNavigate();

  const isMentor = user?.role === Role.PROFESSOR_MENTOR || user?.role === Role.GESTOR_ESCOLAR || user?.role === Role.ADMIN_REDE;

  if (teamLoading || missionsLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="h-10 w-10 animate-spin text-primary mb-3" />
        <p className="text-sm text-muted-foreground">Carregando missões...</p>
      </div>
    );
  }

  if (!team) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center mb-6 border border-primary/20"
        >
          <Network className="h-10 w-10 text-primary" />
        </motion.div>
        <h2 className="text-xl font-bold text-foreground mb-2">Sem turma vinculada</h2>
        <p className="text-sm text-muted-foreground text-center max-w-sm mb-6">
          Missões coletivas requerem que você participe de uma turma. Junte-se a uma para desbloquear missões em grupo!
        </p>
        <Button onClick={() => navigate('/turma')} className="gap-2">
          <Users className="h-4 w-4" /> Ver Minha Turma
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in pb-20 md:pb-0">
      {/* Hero Banner */}
      <MissionHeroBanner team={team} activeSeason={activeSeason} missionStats={missionStats} />

      {/* Achievement Milestones */}
      <AchievementMilestones stats={missionStats} />

      {/* Main Panel */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <CollectiveMissionsPanel isMentor={isMentor} />
      </motion.div>
    </div>
  );
};

export default MissoesColetivas;
