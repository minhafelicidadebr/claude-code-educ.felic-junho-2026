// ============================================
// COMPONENTE: SeasonBanner
// Banner narrativo da temporada "Brasília Viva"
// ============================================

import React from 'react';
import { useActiveSeason } from '@/hooks/useActiveSeason';
import { PHASE_CONFIG } from '@/lib/season-data';
import { 
  Search, GraduationCap, Rocket, TrendingUp, 
  Sword, Calendar, ChevronRight, Sparkles,
  Flame, Shield, Target, Zap
} from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

// Phase icon mapping
const PhaseIcon: Record<string, React.ElementType> = {
  Search: Search,
  GraduationCap: GraduationCap,
  Rocket: Rocket,
  TrendingUp: TrendingUp,
};

// Phase color classes
const phaseColors: Record<string, { bg: string; border: string; text: string; glow: string }> = {
  mensurar: { 
    bg: 'from-perma-a/20 to-perma-a/5', 
    border: 'border-perma-a/30', 
    text: 'text-perma-a',
    glow: 'shadow-[0_0_30px_hsl(var(--perma-a)/0.2)]',
  },
  educar: { 
    bg: 'from-perma-e/20 to-perma-e/5', 
    border: 'border-perma-e/30', 
    text: 'text-perma-e',
    glow: 'shadow-[0_0_30px_hsl(var(--perma-e)/0.2)]',
  },
  transformar: { 
    bg: 'from-perma-m/20 to-perma-m/5', 
    border: 'border-perma-m/30', 
    text: 'text-perma-m',
    glow: 'shadow-[0_0_30px_hsl(var(--perma-m)/0.2)]',
  },
  evoluir: { 
    bg: 'from-perma-v/20 to-perma-v/5', 
    border: 'border-perma-v/30', 
    text: 'text-perma-v',
    glow: 'shadow-[0_0_30px_hsl(var(--perma-v)/0.2)]',
  },
};

interface SeasonBannerProps {
  variant?: 'full' | 'compact' | 'minimal';
  className?: string;
}

export const SeasonBanner: React.FC<SeasonBannerProps> = ({ variant = 'full', className }) => {
  const { season, chapter, progress, phaseConfig, isLoading } = useActiveSeason();

  if (isLoading) {
    return (
      <div className={cn(
        "bg-card rounded-2xl border border-border p-6 animate-pulse",
        className
      )}>
        <div className="h-6 w-48 bg-muted rounded mb-4" />
        <div className="h-4 w-full bg-muted rounded mb-2" />
        <div className="h-4 w-3/4 bg-muted rounded" />
      </div>
    );
  }

  if (!season || !chapter || !phaseConfig) return null;

  const colors = phaseColors[season.phase] || phaseColors.mensurar;
  const IconComponent = PhaseIcon[phaseConfig.icon] || Search;

  // Minimal variant - just phase indicator
  if (variant === 'minimal') {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        <div className={cn("p-1.5 rounded-lg bg-gradient-to-br", colors.bg, colors.border, "border")}>
          <IconComponent className={cn("h-4 w-4", colors.text)} />
        </div>
        <div>
          <span className={cn("text-xs font-bold uppercase tracking-wider", colors.text)}>
            {phaseConfig.label}
          </span>
          <span className="text-xs text-muted-foreground ml-2">
            Cap. {chapter.number}
          </span>
        </div>
      </div>
    );
  }

  // Compact variant - horizontal strip
  if (variant === 'compact') {
    return (
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          "bg-gradient-to-r rounded-xl border p-4 flex items-center justify-between gap-4",
          colors.bg, colors.border, colors.glow,
          className
        )}
      >
        <div className="flex items-center gap-3">
          <div className={cn("p-2 rounded-lg bg-card/50 border", colors.border)}>
            <IconComponent className={cn("h-5 w-5", colors.text)} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-foreground">{season.name}</span>
              <span className={cn("text-xs font-bold uppercase px-2 py-0.5 rounded-full", colors.text, "bg-card/50 border", colors.border)}>
                {phaseConfig.label}
              </span>
            </div>
            <span className="text-xs text-muted-foreground">
              Capítulo {chapter.number}: {chapter.title}
            </span>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground">
            <Sword className="h-3 w-3 text-destructive" />
            <span>vs {chapter.antagonist}</span>
          </div>
          {progress && (
            <div className="flex items-center gap-2">
              <Progress value={progress.overallProgress} className="w-24 h-2" />
              <span className="text-xs font-mono text-muted-foreground">{progress.overallProgress}%</span>
            </div>
          )}
        </div>
      </motion.div>
    );
  }

  // Full variant - rich narrative banner
  return (
    <motion.div 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={cn(
        "relative bg-gradient-to-br rounded-3xl border p-6 md:p-8 overflow-hidden",
        colors.bg, colors.border, colors.glow,
        className
      )}
    >
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-radial from-primary/10 to-transparent rounded-full blur-[80px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-radial from-accent/10 to-transparent rounded-full blur-[60px] pointer-events-none" />
      
      {/* Floating icons */}
      <motion.div 
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 3, repeat: Infinity }}
        className="absolute top-4 right-4 opacity-20"
      >
        <Shield className="h-16 w-16 text-foreground" />
      </motion.div>

      <div className="relative z-10">
        {/* Season header */}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
          <div className="flex items-start gap-4">
            <motion.div 
              whileHover={{ scale: 1.05, rotate: 5 }}
              className={cn(
                "p-3 rounded-2xl bg-card/80 border backdrop-blur-sm",
                colors.border
              )}
            >
              <IconComponent className={cn("h-8 w-8", colors.text)} />
            </motion.div>
            
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                  Temporada Ativa
                </span>
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Sparkles className="h-3 w-3 text-xp" />
                </motion.div>
              </div>
              <h2 className="text-2xl md:text-3xl font-bold text-foreground font-display">
                {season.name}
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                {season.description || 'A Rede que Conecta'}
              </p>
            </div>
          </div>

          {/* Phase badge */}
          <div className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-full bg-card/80 border backdrop-blur-sm",
            colors.border
          )}>
            <IconComponent className={cn("h-4 w-4", colors.text)} />
            <span className={cn("font-bold uppercase tracking-wider text-sm", colors.text)}>
              {phaseConfig.label}
            </span>
          </div>
        </div>

        {/* Chapter info */}
        <div className="bg-card/60 backdrop-blur-sm rounded-2xl border border-border/50 p-5 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className={cn("text-xs font-bold uppercase tracking-wider", colors.text)}>
                  Capítulo {chapter.number}
                </span>
                <span className="text-xs text-muted-foreground">•</span>
                <span className="text-xs text-muted-foreground">{chapter.weeks}</span>
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">{chapter.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
                {chapter.description}
              </p>
            </div>

            {/* Antagonist */}
            <div className="flex-shrink-0">
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-destructive/10 border border-destructive/20">
                <Sword className="h-5 w-5 text-destructive" />
                <div>
                  <span className="text-[10px] font-bold text-destructive uppercase tracking-wider block">
                    Antagonista
                  </span>
                  <span className="text-sm font-bold text-foreground">
                    {chapter.antagonist}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Mission hint */}
          <div className="mt-4 pt-4 border-t border-border/50">
            <div className="flex items-start gap-3">
              <Target className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
              <div>
                <span className="text-xs font-bold text-primary uppercase tracking-wider block mb-1">
                  Missão do Capítulo
                </span>
                <p className="text-sm text-muted-foreground">{chapter.missionHint}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Progress and stats */}
        {progress && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-card/60 backdrop-blur-sm rounded-xl p-4 border border-border/50">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Semana</span>
              </div>
              <span className="text-2xl font-bold text-foreground">
                {progress.currentWeek}<span className="text-sm text-muted-foreground">/{progress.totalWeeks}</span>
              </span>
            </div>

            <div className="bg-card/60 backdrop-blur-sm rounded-xl p-4 border border-border/50">
              <div className="flex items-center gap-2 mb-2">
                <Flame className="h-4 w-4 text-streak" />
                <span className="text-xs text-muted-foreground">Dias restantes</span>
              </div>
              <span className="text-2xl font-bold text-foreground">
                {progress.daysRemaining}
              </span>
            </div>

            <div className="col-span-2 bg-card/60 backdrop-blur-sm rounded-xl p-4 border border-border/50">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-muted-foreground">Progresso da Temporada</span>
                <span className="text-sm font-bold text-foreground">{progress.overallProgress}%</span>
              </div>
              <Progress value={progress.overallProgress} className="h-2" />
              
              {/* Phase indicators */}
              <div className="flex justify-between mt-3">
                {['mensurar', 'educar', 'transformar', 'evoluir'].map((phase, idx) => {
                  const config = PHASE_CONFIG[phase];
                  const isActive = phase === season.phase;
                  const isPast = ['mensurar', 'educar', 'transformar', 'evoluir'].indexOf(phase) < 
                                 ['mensurar', 'educar', 'transformar', 'evoluir'].indexOf(season.phase);
                  
                  return (
                    <div 
                      key={phase}
                      className={cn(
                        "flex flex-col items-center gap-1",
                        isActive ? "opacity-100" : isPast ? "opacity-60" : "opacity-30"
                      )}
                    >
                      <div className={cn(
                        "w-2 h-2 rounded-full",
                        isActive ? "bg-primary animate-pulse" : isPast ? "bg-primary" : "bg-muted"
                      )} />
                      <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                        {config.label.slice(0, 3)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Combat phrase */}
        <div className="mt-6 flex items-center justify-center gap-2 text-center">
          <Zap className={cn("h-4 w-4", colors.text)} />
          <span className={cn("text-sm font-medium italic", colors.text)}>
            "{chapter.phraseCombat}"
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default SeasonBanner;
