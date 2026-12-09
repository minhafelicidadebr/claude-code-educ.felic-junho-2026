// ============================================
// COMPONENTE: SeasonBanner v2.0
// Banner narrativo premium com timeline animada
// ============================================

import React from 'react';
import { Link } from 'react-router-dom';
import { useActiveSeason } from '@/hooks/useActiveSeason';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { Role } from '@/lib/types';
import { canAccessRoute } from '@/config/routePermissions';
import { Button } from '@/components/ui/button';
import { AlertTriangle, CalendarX } from 'lucide-react';
import { describeTiming, type SeasonView } from '@/lib/season-state';
import { PHASE_CONFIG } from '@/lib/season-data';
import { 
  Search, GraduationCap, Rocket, TrendingUp, 
  Sword, Calendar, ChevronRight, Sparkles,
  Flame, Shield, Target, Zap
} from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { motion, MotionConfig } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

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
    bg: 'from-[hsl(var(--perma-a))]/20 to-[hsl(var(--perma-a))]/5', 
    border: 'border-[hsl(var(--perma-a))]/30', 
    text: 'text-[hsl(var(--perma-a))]',
    glow: 'shadow-[0_0_30px_hsl(var(--perma-a)/0.2)]',
  },
  educar: { 
    bg: 'from-[hsl(var(--perma-e))]/20 to-[hsl(var(--perma-e))]/5', 
    border: 'border-[hsl(var(--perma-e))]/30', 
    text: 'text-[hsl(var(--perma-e))]',
    glow: 'shadow-[0_0_30px_hsl(var(--perma-e)/0.2)]',
  },
  transformar: { 
    bg: 'from-[hsl(var(--perma-m))]/20 to-[hsl(var(--perma-m))]/5', 
    border: 'border-[hsl(var(--perma-m))]/30', 
    text: 'text-[hsl(var(--perma-m))]',
    glow: 'shadow-[0_0_30px_hsl(var(--perma-m)/0.2)]',
  },
  evoluir: { 
    bg: 'from-[hsl(var(--perma-v))]/20 to-[hsl(var(--perma-v))]/5', 
    border: 'border-[hsl(var(--perma-v))]/30', 
    text: 'text-[hsl(var(--perma-v))]',
    glow: 'shadow-[0_0_30px_hsl(var(--perma-v)/0.2)]',
  },
};

// ============================================
// ANIMATED TIMELINE COMPONENT
// ============================================
const PhaseTimeline: React.FC<{ currentPhase: string }> = ({ currentPhase }) => {
  const phases = ['mensurar', 'educar', 'transformar', 'evoluir'];
  const currentIdx = phases.indexOf(currentPhase);

  return (
    <div className="flex items-center justify-between gap-1 mt-4">
      {phases.map((phase, idx) => {
        const config = PHASE_CONFIG[phase];
        const isActive = idx === currentIdx;
        const isPast = idx < currentIdx;
        const isFuture = idx > currentIdx;
        const colors = phaseColors[phase];

        return (
          <React.Fragment key={phase}>
            {/* Phase node */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: idx * 0.15 }}
              className="flex flex-col items-center gap-1.5 flex-shrink-0"
            >
              <motion.div
                animate={isActive ? { 
                  boxShadow: ['0 0 0px hsl(var(--primary)/0)', '0 0 20px hsl(var(--primary)/0.4)', '0 0 0px hsl(var(--primary)/0)'],
                } : {}}
                transition={{ duration: 2, repeat: Infinity }}
                className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center border transition-all",
                  isActive ? `bg-primary/20 border-primary/50 ${colors.text}` :
                  isPast ? `bg-primary/10 border-primary/20 text-primary/60` :
                  "bg-secondary border-border text-muted-foreground/40"
                )}
              >
                {isPast ? (
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.5 }}>
                    <Sparkles className="h-4 w-4" />
                  </motion.div>
                ) : (
                  <span className="text-xs font-bold">{idx + 1}</span>
                )}
              </motion.div>
              <span className={cn(
                "text-[9px] font-bold uppercase tracking-wider",
                isActive ? colors.text : isPast ? "text-primary/60" : "text-muted-foreground/40"
              )}>
                {config.label}
              </span>
            </motion.div>

            {/* Connector line */}
            {idx < phases.length - 1 && (
              <div className="flex-1 h-0.5 rounded-full relative overflow-hidden bg-border">
                <motion.div
                  initial={{ width: '0%' }}
                  animate={{ width: isPast ? '100%' : isActive ? '50%' : '0%' }}
                  transition={{ duration: 1, delay: idx * 0.2 }}
                  className="absolute inset-y-0 left-0 bg-primary rounded-full"
                />
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

interface SeasonBannerProps {
  variant?: 'full' | 'compact' | 'minimal';
  className?: string;
}

const SEASON_ADMIN_ROUTE = '/admin/temporadas';

type NoticeView = Exclude<SeasonView, { kind: 'loading' } | { kind: 'ready' }>;

/** Estado explícito quando não há temporada utilizável. Recursos independentes seguem acessíveis. */
export const SeasonStatusNotice: React.FC<{ view: NoticeView; role?: Role; onRetry?: () => void; className?: string }> = ({
  view, role, onRetry, className,
}) => {
  const canConfigure = !!role && canAccessRoute(role, SEASON_ADMIN_ROUTE);
  const whoToContact = role === Role.GESTOR_ESCOLAR
    ? 'Procure a administração da rede para configurar a temporada.'
    : 'Procure a coordenação ou a gestão da sua escola.';

  let title: string;
  let body: string;
  if (view.kind === 'none') {
    title = 'Sem temporada configurada';
    body = canConfigure
      ? 'Nenhuma temporada está ativa. Cadastre ou ative uma temporada para que as etapas apareçam aqui.'
      : `Ainda não há uma temporada ativa. ${whoToContact}`;
  } else if (view.kind === 'multiple') {
    title = 'Configuração da temporada inconsistente';
    body = canConfigure
      ? 'Há mais de uma temporada marcada como ativa. Deixe apenas uma ativa para que a etapa vigente seja exibida.'
      : `A etapa vigente não pode ser exibida no momento. ${whoToContact}`;
  } else if (view.kind === 'invalid') {
    title = 'Configuração da temporada inválida';
    body = canConfigure
      ? `Revise a temporada ativa: ${view.reasons.join('; ')}.`
      : `A etapa vigente não pode ser exibida no momento. ${whoToContact}`;
  } else {
    title = 'Não foi possível carregar a temporada';
    body = 'Verifique sua conexão e tente novamente. Os demais recursos continuam disponíveis.';
  }
  const Icon = view.kind === 'none' ? CalendarX : AlertTriangle;

  return (
    <section
      role={view.kind === 'error' ? 'alert' : 'status'}
      aria-labelledby="season-status-title"
      className={cn('rounded-xl border border-border bg-card p-4 flex flex-col sm:flex-row sm:items-center gap-3', className)}
    >
      <Icon className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <div className="flex-1">
        <h2 id="season-status-title" className="font-semibold text-foreground">{title}</h2>
        <p className="text-sm text-muted-foreground">{body}</p>
      </div>
      {view.kind === 'error' && onRetry && (
        <Button type="button" variant="outline" className="min-h-11" onClick={onRetry}>Tentar novamente</Button>
      )}
      {view.kind !== 'error' && canConfigure && (
        <Button asChild variant="outline" className="min-h-11">
          <Link to={SEASON_ADMIN_ROUTE}>Abrir gestão de temporadas</Link>
        </Button>
      )}
    </section>
  );
};

const SeasonBannerInner: React.FC<SeasonBannerProps> = ({ variant = 'full', className }) => {
  const reducedMotion = useReducedMotion();
  const { view, season, chapter, progress, phaseConfig, stage, refresh } = useActiveSeason();
  const { user } = useSupabaseAuth();

  if (view.kind === 'loading') {
    return (
      <div
        role="status"
        aria-label="Carregando temporada"
        className={cn(
        "bg-card rounded-2xl border border-border p-6 animate-pulse",
        className
      )}>
        <div className="h-6 w-48 bg-muted rounded mb-4" />
        <div className="h-4 w-full bg-muted rounded mb-2" />
        <div className="h-4 w-3/4 bg-muted rounded" />
      </div>
    );
  }

  if (view.kind !== 'ready') {
    if (variant === 'minimal') return null;
    return <SeasonStatusNotice view={view} role={user?.role} onRetry={refresh} className={className} />;
  }

  if (!season || !chapter || !phaseConfig) return null;
  const stageLabel = stage ? `Etapa ${stage} · ` : '';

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
        initial={reducedMotion ? false : { opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          "bg-gradient-to-r rounded-xl border p-4 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center sm:gap-4",
          colors.bg, colors.border, colors.glow,
          className
        )}
      >
        <div className="flex min-w-0 max-w-full items-center gap-3">
          <div className={cn("shrink-0 p-2 rounded-lg bg-card/50 border", colors.border)}>
            <IconComponent className={cn("h-5 w-5", colors.text)} />
          </div>
          <div className="min-w-0 break-words">
            <div className="flex flex-wrap items-center gap-2">
              <span className="min-w-0 font-bold text-foreground [overflow-wrap:anywhere]">{season.name}</span>
              <span className={cn("text-xs font-bold uppercase px-2 py-0.5 rounded-full", colors.text, "bg-card/50 border", colors.border)}>
                {phaseConfig.label}
              </span>
            </div>
            <span className="block text-xs text-muted-foreground" data-testid="season-banner-chapter">
              {stageLabel}Capítulo {chapter.number}: {chapter.title}
            </span>
            {progress && (
              <span className="block text-xs text-muted-foreground" data-testid="season-banner-timing">{describeTiming(progress)}</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground">
            <Sword className="h-3 w-3 text-destructive" />
            <span>vs {chapter.antagonist}</span>
          </div>
          {progress && (
            <div className="flex items-center gap-2">
              <span className="sr-only sm:not-sr-only text-xs text-muted-foreground">Tempo decorrido</span>
              <Progress value={progress.timeElapsedPct} aria-label={`Tempo decorrido da temporada: ${progress.timeElapsedPct}%`} className="w-24 h-2" />
              <span className="text-xs font-mono text-muted-foreground">{progress.timeElapsedPct}%</span>
            </div>
          )}
        </div>
      </motion.div>
    );
  }

  // Full variant - rich narrative banner with animated timeline
  return (
    <motion.div 
      initial={reducedMotion ? false : { opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={cn(
        "relative bg-gradient-to-br rounded-3xl border p-6 md:p-8 overflow-hidden",
        colors.bg, colors.border, colors.glow,
        className
      )}
    >
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent/10 rounded-full blur-[60px] pointer-events-none" />
      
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
                <span className="text-[0.625rem] font-bold text-muted-foreground uppercase tracking-widest">
                  Temporada Ativa
                </span>
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Sparkles className="h-3 w-3 text-[hsl(var(--xp-gold))]" />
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
                  <span className="text-[0.625rem] font-bold text-destructive uppercase tracking-wider block">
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

        {/* Animated Phase Timeline */}
        <PhaseTimeline currentPhase={season.phase} />

        {/* Progress and stats */}
        {progress && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-card/60 backdrop-blur-sm rounded-xl p-4 border border-border/50">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Semana</span>
              </div>
              <span className="text-2xl font-bold text-foreground">
                {progress.currentWeek ?? '—'}<span className="text-sm text-muted-foreground">/{progress.totalWeeks}</span>
              </span>
            </div>

            <div className="bg-card/60 backdrop-blur-sm rounded-xl p-4 border border-border/50">
              <div className="flex items-center gap-2 mb-2">
                <Flame className="h-4 w-4 text-[hsl(var(--streak-orange))]" />
                <span className="text-xs text-muted-foreground">Dias restantes</span>
              </div>
              <span className="text-2xl font-bold text-foreground">
                {progress.daysRemaining}
              </span>
            </div>

            <div className="col-span-2 bg-card/60 backdrop-blur-sm rounded-xl p-4 border border-border/50">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-muted-foreground">Tempo decorrido da temporada</span>
                <span className="text-sm font-bold text-foreground">{progress.timeElapsedPct}%</span>
              </div>
              <Progress value={progress.timeElapsedPct} aria-label={`Tempo decorrido da temporada: ${progress.timeElapsedPct}%`} className="h-2.5" />
              <p className="mt-2 text-[0.6875rem] text-muted-foreground">Mede o calendário, não a conclusão das entregas.</p>
            </div>
          </div>
        )}

        {/* Combat phrase */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-6 flex items-center justify-center gap-2 text-center"
        >
          <Zap className={cn("h-4 w-4", colors.text)} />
          <span className={cn("text-sm font-medium italic", colors.text)}>
            "{chapter.phraseCombat}"
          </span>
        </motion.div>
      </div>
    </motion.div>
  );
};


/** Respeita prefers-reduced-motion e o painel de acessibilidade: desliga transformações animadas. */
export const SeasonBanner: React.FC<SeasonBannerProps> = props => {
  const reduced = useReducedMotion();
  return (
    <MotionConfig reducedMotion={reduced ? 'always' : 'user'}>
      <SeasonBannerInner {...props} />
    </MotionConfig>
  );
};

export default SeasonBanner;
