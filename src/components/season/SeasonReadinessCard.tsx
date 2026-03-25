import React from 'react';
import { motion } from 'framer-motion';
import { Target, CheckCircle, TrendingUp, AlertCircle } from 'lucide-react';
import { useSeasonOperations } from '@/hooks/useSeasonOperations';

export const SeasonReadinessCard: React.FC = () => {
  const { computedReadiness, tasks, checkpoints, season, isLoading } = useSeasonOperations();

  if (isLoading || !season) return null;

  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const reachedCheckpoints = checkpoints.filter(c => c.reached).length;

  const getLevel = (score: number) => {
    if (score >= 80) return { label: 'Pronta para Avançar', color: 'text-emerald-400', bg: 'bg-emerald-500/10', barColor: 'bg-emerald-500' };
    if (score >= 50) return { label: 'Em Progresso', color: 'text-amber-400', bg: 'bg-amber-500/10', barColor: 'bg-amber-500' };
    return { label: 'Iniciando', color: 'text-sky-400', bg: 'bg-sky-500/10', barColor: 'bg-sky-500' };
  };

  const level = getLevel(computedReadiness);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-2xl border border-border p-5 space-y-4"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-primary/10">
            <Target className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-foreground">Readiness da Temporada</h3>
            <p className="text-[10px] text-muted-foreground">Fase: {season.phase}</p>
          </div>
        </div>
        <span className={`text-[10px] font-medium px-2 py-1 rounded-full ${level.bg} ${level.color}`}>
          {level.label}
        </span>
      </div>

      {/* Score bar */}
      <div>
        <div className="flex items-end justify-between mb-1">
          <span className="text-2xl font-bold text-foreground">{computedReadiness}%</span>
          <span className="text-[10px] text-muted-foreground">readiness</span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${computedReadiness}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className={`h-full rounded-full ${level.barColor}`}
          />
        </div>
      </div>

      {/* Breakdown */}
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-muted/30 rounded-lg p-2.5 text-center">
          <CheckCircle className="h-3.5 w-3.5 text-primary mx-auto mb-1" />
          <p className="text-sm font-bold text-foreground">{completedTasks}/{tasks.length}</p>
          <p className="text-[9px] text-muted-foreground">Tarefas</p>
        </div>
        <div className="bg-muted/30 rounded-lg p-2.5 text-center">
          <TrendingUp className="h-3.5 w-3.5 text-primary mx-auto mb-1" />
          <p className="text-sm font-bold text-foreground">{reachedCheckpoints}/{checkpoints.length}</p>
          <p className="text-[9px] text-muted-foreground">Checkpoints</p>
        </div>
      </div>

      {/* Missing items */}
      {tasks.filter(t => t.status !== 'completed').length > 0 && (
        <div className="space-y-1">
          <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1">
            <AlertCircle className="h-3 w-3" /> Pendente para avançar
          </p>
          {tasks.filter(t => t.status !== 'completed').slice(0, 3).map(t => (
            <div key={t.id} className="text-[11px] text-muted-foreground bg-muted/20 rounded-lg px-2.5 py-1.5">
              • {t.title}
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
};
