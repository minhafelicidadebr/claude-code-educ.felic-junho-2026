// ============================================
// SeasonChapterHero — Capítulo narrativo da semana
// ============================================

import React from 'react';
import { motion, MotionConfig } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { SeasonChapter } from '@/lib/season-data';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skull, Zap, Swords, ArrowRight, Sparkles, Shield } from 'lucide-react';

interface SeasonChapterHeroProps {
  chapter: SeasonChapter;
  /** Semana do calendário (null fora do período). */
  weekNumber: number | null;
  /** Etapa do calendário operacional, quando houver. */
  stage?: string | null;
  /** Texto de tempo decorrido produzido pela mesma resolução do banner. */
  timingLabel?: string;
  /** Dia corrente / total da etapa (somente com calendário operacional). */
  stageDay?: number | null;
  stageDays?: number | null;
  onViewMissions?: () => void;
}

const PHASE_COLORS: Record<string, { badge: string; glow: string }> = {
  mensurar: { badge: 'bg-blue-500/15 text-blue-400 border-blue-500/30', glow: 'bg-blue-500/10' },
  educar: { badge: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30', glow: 'bg-emerald-500/10' },
  transformar: { badge: 'bg-amber-500/15 text-amber-400 border-amber-500/30', glow: 'bg-amber-500/10' },
  evoluir: { badge: 'bg-purple-500/15 text-purple-400 border-purple-500/30', glow: 'bg-purple-500/10' },
};

const SeasonChapterHeroInner: React.FC<SeasonChapterHeroProps> = ({
  chapter, stage, timingLabel, stageDay, stageDays, onViewMissions
}) => {
  const reducedMotion = useReducedMotion();
  const phaseStyle = PHASE_COLORS[chapter.phase] || PHASE_COLORS.mensurar;
  // Tempo decorrido da etapa; não representa conclusão nem "vitória" sobre o antagonista.
  const stageElapsed = stageDay && stageDays ? Math.round((stageDay / stageDays) * 100) : null;

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 }}
      className="relative bg-gradient-to-br from-card via-card to-primary/10 border border-border rounded-2xl overflow-hidden p-5"
    >
      {/* Background glow */}
      <div className={`absolute top-0 right-0 w-48 h-48 ${phaseStyle.glow} rounded-full blur-[60px] pointer-events-none`} />

      <div className="relative z-10">
        {/* Top row: badges */}
        <div className="flex justify-between items-start mb-3">
          <Badge variant="outline" className="text-[0.625rem] gap-1" data-testid="season-hero-chapter">
            <Sparkles className="h-3 w-3" />
            {stage ? `Etapa ${stage} · ` : ''}Capítulo {chapter.number} · {chapter.weeks}
          </Badge>
          <Badge className={`text-[0.625rem] border ${phaseStyle.badge}`}>
            {chapter.phase.charAt(0).toUpperCase() + chapter.phase.slice(1)}
          </Badge>
        </div>

        {/* Title + Arc */}
        <h3 className="text-xl md:text-2xl font-bold text-foreground font-display mb-1">
          {chapter.title}
        </h3>
        <p className="text-xs text-muted-foreground italic mb-4">
          {chapter.arcEmocional}
        </p>

        {/* Antagonist card */}
        <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-3 mb-4">
          <div className="flex items-center gap-2 text-xs font-bold text-destructive mb-1">
            <Skull className="h-3.5 w-3.5" />
            <span>Antagonista desta semana:</span>
          </div>
          <span className="text-sm font-bold text-foreground">{chapter.antagonist}</span>
        </div>

        {/* Tempo decorrido — mesma fonte do banner */}
        {timingLabel && (
          <div className="mb-4">
            <p className="text-xs text-muted-foreground" data-testid="season-hero-timing">
              {timingLabel}{stageDay && stageDays ? ` · dia ${stageDay} de ${stageDays} da etapa` : ''}
            </p>
            {stageElapsed !== null && (
              <Progress value={stageElapsed} aria-label={`Tempo decorrido da etapa: ${stageElapsed}%`} className="mt-1.5 h-1.5" />
            )}
            <p className="mt-1 text-[0.6875rem] text-muted-foreground">Progresso das entregas: aguardando evidência definida para a etapa.</p>
          </div>
        )}

        {/* Phrase of combat */}
        <div className="bg-primary/10 border border-primary/20 rounded-xl p-3 italic text-primary text-sm font-medium text-center mb-4 flex items-center justify-center gap-2">
          <Shield className="h-4 w-4 shrink-0" />
          "{chapter.phraseCombat}"
        </div>

        {/* Mission hint */}
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-4">
          <Swords className="h-3.5 w-3.5 text-primary shrink-0" />
          <span className="line-clamp-2">{chapter.missionHint}</span>
        </div>

        {/* CTA */}
        {onViewMissions && (
          <Button size="sm" onClick={onViewMissions} className="gap-1.5 w-full sm:w-auto">
            Ver Missões da Semana <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>
    </motion.div>
  );
};

/** Respeita prefers-reduced-motion e o painel de acessibilidade: desliga transformações animadas. */
export const SeasonChapterHero: React.FC<SeasonChapterHeroProps> = props => {
  const reduced = useReducedMotion();
  return (
    <MotionConfig reducedMotion={reduced ? 'always' : 'user'}>
      <SeasonChapterHeroInner {...props} />
    </MotionConfig>
  );
};
