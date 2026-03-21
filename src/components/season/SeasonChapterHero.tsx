// ============================================
// SeasonChapterHero — Capítulo narrativo da semana
// ============================================

import React from 'react';
import { motion } from 'framer-motion';
import { SeasonChapter } from '@/lib/season-data';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skull, Zap, Swords, ArrowRight, Sparkles, Shield } from 'lucide-react';

interface SeasonChapterHeroProps {
  chapter: SeasonChapter;
  weekNumber: number;
  weekProgress?: number;
  onViewMissions?: () => void;
}

const PHASE_COLORS: Record<string, { badge: string; glow: string }> = {
  mensurar: { badge: 'bg-blue-500/15 text-blue-400 border-blue-500/30', glow: 'bg-blue-500/10' },
  educar: { badge: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30', glow: 'bg-emerald-500/10' },
  transformar: { badge: 'bg-amber-500/15 text-amber-400 border-amber-500/30', glow: 'bg-amber-500/10' },
  evoluir: { badge: 'bg-purple-500/15 text-purple-400 border-purple-500/30', glow: 'bg-purple-500/10' },
};

export const SeasonChapterHero: React.FC<SeasonChapterHeroProps> = ({
  chapter, weekNumber, weekProgress = 0, onViewMissions
}) => {
  const phaseStyle = PHASE_COLORS[chapter.phase] || PHASE_COLORS.mensurar;
  // Antagonist "health" decreases as week progresses
  const antagonistHealth = Math.max(0, 100 - weekProgress);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 }}
      className="relative bg-gradient-to-br from-card via-card to-primary/10 border border-border rounded-2xl overflow-hidden p-5"
    >
      {/* Background glow */}
      <div className={`absolute top-0 right-0 w-48 h-48 ${phaseStyle.glow} rounded-full blur-[60px] pointer-events-none`} />

      <div className="relative z-10">
        {/* Top row: badges */}
        <div className="flex justify-between items-start mb-3">
          <Badge variant="outline" className="text-[10px] gap-1">
            <Sparkles className="h-3 w-3" />
            Capítulo {chapter.number} · {chapter.weeks}
          </Badge>
          <Badge className={`text-[10px] border ${phaseStyle.badge}`}>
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
        <div className="bg-red-500/8 border border-red-500/20 rounded-xl p-3 mb-4">
          <div className="flex items-center gap-2 text-xs font-bold text-red-400 mb-1">
            <Skull className="h-3.5 w-3.5" />
            <span>Antagonista desta semana:</span>
          </div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-sm font-bold text-red-300">{chapter.antagonist}</span>
            <span className="text-[10px] text-red-400/70 font-mono">{antagonistHealth}% HP</span>
          </div>
          <Progress value={antagonistHealth} className="h-1.5 [&>div]:bg-red-500/60" />
        </div>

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
