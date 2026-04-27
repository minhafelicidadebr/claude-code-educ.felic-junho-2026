/**
 * DiagnosticAvatarCardsPremium — Apple-Health "story tile" cards.
 *
 * Tree-of-Thoughts synthesis:
 *  - Branch A "Editorial cover": large display title, kicker, science citation row.
 *  - Branch B "Apple Health story": dual-state (locked/available/completed),
 *    progress micro-bar, last-result chip, ambient gradient per pillar.
 *  - Branch C "Conversational hint": avatar bubble preview with greeting line.
 *  - Synthesis: A title + B states + C avatar bubble; mobile stacks single-column,
 *    tablet 2 cols, desktop 2x2 with 1 hero spotlight.
 *
 * Accessibility: each card is a <button>, keyboard-operable, ARIA-state via
 * aria-disabled when locked. Reduced motion safe.
 */
import React from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles, Clock, MessageCircle, Lock, ArrowUpRight, CheckCircle2,
  ListChecks, BookOpen,
} from 'lucide-react';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { canAccessSurvey, getBlockedReason } from '@/lib/diagnostic-access';
import { DIAGNOSTIC_AVATARS } from './DiagnosticChatbot';
import { useReducedMotion, safeTransition } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/utils';

interface SurveyMeta {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  cta: string;
  xp: number;
  duration: string;
  questions: number;
  sciencePillar: string;
  scienceCitation: string;
  /** Token used for accent color (HSL var name without var()). */
  accentToken: string;
  /** Secondary token for gradient endpoint. */
  accentTokenAlt: string;
  tags: string[];
  /** Whether this card occupies a 2-cell wide spotlight on lg+ screens. */
  spotlight?: boolean;
}

const SURVEY_META: SurveyMeta[] = [
  {
    id: 'perma-pro',
    title: 'PERMA+V Profiler',
    subtitle: 'Mapeie seu florescimento',
    description:
      'Em poucos minutos você descobre como suas seis dimensões — Emoções Positivas, Engajamento, Relacionamentos, Significado, Realização e Vitalidade — sustentam o seu bem-estar.',
    cta: 'Quero descobrir meu perfil',
    xp: 400,
    duration: '~4 min',
    questions: 24,
    sciencePillar: 'Psicologia Positiva',
    scienceCitation: 'Butler & Kern (2016) · Seligman (2011)',
    accentToken: 'perma-p',
    accentTokenAlt: 'perma-e',
    tags: ['Bem-estar', '6 pilares', 'Florescimento'],
    spotlight: true,
  },
  {
    id: 'fib-corp',
    title: 'FIB Escolar',
    subtitle: 'Felicidade holística inspirada no Butão',
    description:
      'Adaptação brasileira do Gross National Happiness Index para contextos escolares: Padrão de Vida, Bem-Estar e Satisfação com a Escola em equilíbrio.',
    cta: 'Medir minha felicidade escolar',
    xp: 500,
    duration: '~6 min',
    questions: 32,
    sciencePillar: 'GNH Index Adaptado',
    scienceCitation: 'Furtado (FIB-T 2020)',
    accentToken: 'perma-e',
    accentTokenAlt: 'perma-m',
    tags: ['Holístico', 'Equilíbrio', '9 domínios'],
  },
  {
    id: 'via-strengths',
    title: 'Forças de Caráter VIA',
    subtitle: 'Descubra suas 24 superpotências',
    description:
      'A taxonomia VIA mapeia 24 forças universais agrupadas em 6 virtudes (Sabedoria, Coragem, Humanidade, Justiça, Temperança, Transcendência). Use o que te faz único.',
    cta: 'Descobrir minhas forças',
    xp: 350,
    duration: '~4 min',
    questions: 24,
    sciencePillar: 'VIA Classification',
    scienceCitation: 'Peterson & Seligman (2004) · Park (2006)',
    accentToken: 'primary',
    accentTokenAlt: 'accent',
    tags: ['24 forças', '6 virtudes', 'Identidade'],
  },
  {
    id: 'copsoq-iii',
    title: 'COPSOQ III Brasil',
    subtitle: 'Riscos psicossociais ocupacionais',
    description:
      'Instrumento internacional de saúde ocupacional validado para o Brasil. Restrito a docentes, gestores e funcionários — protege seu bem-estar no trabalho.',
    cta: 'Avaliar meu ambiente',
    xp: 500,
    duration: '~5 min',
    questions: 24,
    sciencePillar: 'Saúde Ocupacional',
    scienceCitation: 'Bounassar (2024) · COPSOQ III',
    accentToken: 'accent',
    accentTokenAlt: 'perma-a',
    tags: ['NR-1', 'Profissional', 'Validado BR'],
  },
];

interface DiagnosticAvatarCardsPremiumProps {
  onSelect: (surveyId: string) => void;
  /** Map of surveyId -> last overall score (1..5) for completion chip. */
  lastScores?: Record<string, number | undefined>;
  /** Set of surveyIds completed at least once. */
  completedIds?: Set<string>;
}

export const DiagnosticAvatarCardsPremium: React.FC<DiagnosticAvatarCardsPremiumProps> = ({
  onSelect,
  lastScores = {},
  completedIds = new Set(),
}) => {
  const { user } = useSupabaseAuth();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
      {SURVEY_META.map((meta, idx) => {
        const avatar = DIAGNOSTIC_AVATARS.find((a) => a.surveyId === meta.id);
        const blocked = user?.role ? !canAccessSurvey(user.role, meta.id) : false;
        const blockedReason = blocked && user?.role ? getBlockedReason(user.role, meta.id) : null;
        const completed = completedIds.has(meta.id);
        const lastScore = lastScores[meta.id];

        return (
          <AvatarCard
            key={meta.id}
            meta={meta}
            avatar={avatar}
            blocked={blocked}
            blockedReason={blockedReason}
            completed={completed}
            lastScore={lastScore}
            onSelect={() => !blocked && onSelect(meta.id)}
            index={idx}
          />
        );
      })}
    </div>
  );
};

interface AvatarCardProps {
  meta: SurveyMeta;
  avatar?: { name: string; image: string; greeting: string };
  blocked: boolean;
  blockedReason: string | null;
  completed: boolean;
  lastScore?: number;
  onSelect: () => void;
  index: number;
}

const AvatarCard: React.FC<AvatarCardProps> = ({
  meta, avatar, blocked, blockedReason, completed, lastScore, onSelect, index,
}) => {
  const reduced = useReducedMotion();

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      disabled={blocked}
      aria-disabled={blocked}
      aria-label={`${meta.title}. ${blocked ? `Restrito: ${blockedReason}` : meta.subtitle}. ${meta.duration}, ${meta.questions} perguntas. Recompensa ${meta.xp} XP.`}
      initial={reduced ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={safeTransition(reduced, { duration: 0.45, delay: index * 0.06 })}
      whileHover={!reduced && !blocked ? { y: -4 } : undefined}
      whileTap={!reduced && !blocked ? { scale: 0.98 } : undefined}
      className={cn(
        'group relative flex flex-col text-left rounded-3xl border overflow-hidden p-5 md:p-6',
        'transition-shadow duration-300',
        blocked
          ? 'border-border bg-muted/20 cursor-not-allowed opacity-70'
          : 'border-border bg-card hover:shadow-xl hover:border-foreground/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60',
        meta.spotlight && 'sm:col-span-2 lg:col-span-2'
      )}
      style={{
        background: blocked
          ? undefined
          : `radial-gradient(140% 100% at 0% 0%, hsl(var(--${meta.accentToken}) / 0.18), transparent 55%), linear-gradient(180deg, hsl(var(--card)), hsl(var(--card)))`,
      }}
    >
      {/* Top row: avatar + science chip + lock/check */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3 min-w-0">
          {avatar?.image ? (
            <img
              src={avatar.image}
              alt={`Avatar ${avatar.name}`}
              className="h-12 w-12 rounded-2xl object-cover ring-1 ring-border"
              loading="lazy"
              onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
            />
          ) : (
            <div
              className="h-12 w-12 rounded-2xl flex items-center justify-center"
              style={{
                background: `linear-gradient(135deg, hsl(var(--${meta.accentToken}) / 0.6), hsl(var(--${meta.accentTokenAlt}) / 0.6))`,
                color: 'hsl(var(--background))',
              }}
            >
              <Sparkles className="h-5 w-5" />
            </div>
          )}
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground truncate">
              {meta.sciencePillar}
            </div>
            {avatar?.name && (
              <div className="text-xs font-semibold text-foreground truncate">com {avatar.name}</div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {completed && (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold"
              style={{ backgroundColor: `hsl(var(--perma-m) / 0.15)`, color: `hsl(var(--perma-m))` }}
            >
              <CheckCircle2 className="h-3 w-3" /> Completo
            </span>
          )}
          {blocked ? (
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <Lock className="h-3.5 w-3.5" />
            </span>
          ) : (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold"
              style={{ backgroundColor: `hsl(var(--xp) / 0.15)`, color: `hsl(var(--xp))` }}
            >
              <Sparkles className="h-3 w-3" /> +{meta.xp} XP
            </span>
          )}
        </div>
      </div>

      {/* Title + subtitle */}
      <h3 className="font-display text-xl md:text-2xl font-bold leading-tight text-foreground">
        {meta.title}
      </h3>
      <p className="mt-1 text-sm md:text-[15px] text-muted-foreground leading-snug">
        {meta.subtitle}
      </p>

      {/* Body description */}
      <p className="mt-3 text-sm text-foreground/80 leading-relaxed line-clamp-3">
        {meta.description}
      </p>

      {/* Avatar greeting bubble (only on spotlight to keep card heights) */}
      {meta.spotlight && avatar && !blocked && (
        <div
          className="hidden lg:flex mt-4 items-start gap-2 rounded-2xl border border-border bg-background/50 px-3 py-2 text-xs text-muted-foreground"
        >
          <MessageCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" style={{ color: `hsl(var(--${meta.accentToken}))` }} />
          <span className="line-clamp-2 italic">"{avatar.greeting}"</span>
        </div>
      )}

      {/* Last result micro-bar */}
      {completed && lastScore != null && (
        <div className="mt-4">
          <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-1.5">
            <span className="font-bold uppercase tracking-wider">Último resultado</span>
            <span className="tabular-nums font-bold text-foreground">{lastScore.toFixed(1)}/5</span>
          </div>
          <div className="h-1.5 rounded-full bg-muted/50 overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{
                width: `${(lastScore / 5) * 100}%`,
                backgroundColor: `hsl(var(--${meta.accentToken}))`,
              }}
            />
          </div>
        </div>
      )}

      {/* Footer: meta + CTA */}
      <div className="mt-auto pt-5 flex items-end justify-between gap-3">
        <div className="flex items-center gap-3 text-[11px] text-muted-foreground font-medium">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" />{meta.duration}
          </span>
          <span className="inline-flex items-center gap-1">
            <ListChecks className="h-3 w-3" />{meta.questions}q
          </span>
          <span className="hidden md:inline-flex items-center gap-1">
            <BookOpen className="h-3 w-3" />{meta.scienceCitation.split('·')[0].trim()}
          </span>
        </div>
        <span
          className={cn(
            'inline-flex items-center gap-1.5 text-xs font-bold rounded-full px-3 py-1.5 transition-all',
            blocked
              ? 'bg-muted text-muted-foreground'
              : 'bg-foreground text-background group-hover:translate-x-0.5'
          )}
        >
          {blocked ? 'Restrito' : completed ? 'Refazer' : meta.cta.split(' ').slice(0, 2).join(' ')}
          {!blocked && <ArrowUpRight className="h-3.5 w-3.5" />}
        </span>
      </div>

      {/* Blocked tooltip line */}
      {blocked && blockedReason && (
        <p className="absolute bottom-2 right-3 left-3 text-[10px] text-muted-foreground italic text-right">
          {blockedReason}
        </p>
      )}
    </motion.button>
  );
};

export default DiagnosticAvatarCardsPremium;
