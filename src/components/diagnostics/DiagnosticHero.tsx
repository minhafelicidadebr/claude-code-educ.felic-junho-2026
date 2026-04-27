/**
 * DiagnosticHero — editorial hero for /diagnosticos.
 *
 * Design (ToT):
 *  - Branch A (Apple Health "Summary"): big number + descriptor + tiny chips.
 *  - Branch B (Editorial magazine): kicker + display title + lede paragraph.
 *  - Synthesis: A on the right (data), B on the left (story), bento on mobile (stacked).
 *
 * Fully responsive, reduced-motion safe, semantic tokens, single H1 for SEO.
 */
import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Brain, ShieldCheck, Activity } from 'lucide-react';
import { useReducedMotion, safeAnimate, safeTransition } from '@/hooks/useReducedMotion';

interface DiagnosticHeroProps {
  totalSurveys: number;
  completedSurveys: number;
  totalXpAvailable: number;
  totalResults: number;
}

export const DiagnosticHero: React.FC<DiagnosticHeroProps> = ({
  totalSurveys,
  completedSurveys,
  totalXpAvailable,
  totalResults,
}) => {
  const reduced = useReducedMotion();
  const completionPct = totalSurveys > 0 ? (completedSurveys / totalSurveys) * 100 : 0;

  return (
    <section
      aria-labelledby="diagnosticos-hero"
      className="relative overflow-hidden rounded-3xl border border-border bg-card"
    >
      {/* Ambient glows — purely decorative */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 -left-16 h-72 w-72 rounded-full blur-[100px] opacity-50"
          style={{ background: 'radial-gradient(closest-side, hsl(var(--perma-p) / 0.55), transparent)' }} />
        <div className="absolute -bottom-24 -right-16 h-72 w-72 rounded-full blur-[100px] opacity-40"
          style={{ background: 'radial-gradient(closest-side, hsl(var(--perma-e) / 0.55), transparent)' }} />
      </div>

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-6 p-6 md:p-10">
        {/* Editorial side */}
        <motion.div
          initial={safeAnimate(reduced, { opacity: 0, y: 12 })}
          animate={{ opacity: 1, y: 0 }}
          transition={safeTransition(reduced, { duration: 0.5 })}
        >
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground mb-4">
            <span className="inline-flex h-1.5 w-6 rounded-full bg-primary" />
            Ciência do bem-estar · Edição contínua
          </div>
          <h1
            id="diagnosticos-hero"
            className="font-display text-3xl md:text-4xl lg:text-5xl font-bold leading-[1.05] tracking-tight text-foreground"
          >
            Mapeie seu{' '}
            <span className="bg-gradient-to-r from-perma-p via-perma-e to-perma-m bg-clip-text text-transparent">
              florescimento
            </span>{' '}
            em minutos.
          </h1>
          <p className="mt-4 max-w-xl text-base md:text-lg text-muted-foreground leading-relaxed">
            Quatro instrumentos validados internacionalmente — PERMA+V, FIB Escolar, Forças VIA e COPSOQ III —
            traduzidos em conversas guiadas por IA. Sem alucinação: cada interpretação cita a fonte científica.
          </p>

          {/* Trust chips */}
          <ul className="mt-6 flex flex-wrap gap-2 text-xs">
            {[
              { icon: <Brain className="h-3.5 w-3.5" />, label: 'Seligman, Butler & Kern' },
              { icon: <Activity className="h-3.5 w-3.5" />, label: 'Furtado (FIB-T 2020)' },
              { icon: <ShieldCheck className="h-3.5 w-3.5" />, label: 'COPSOQ Bounassar 2024' },
            ].map((chip, i) => (
              <li
                key={i}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-background/60 backdrop-blur-sm font-medium text-foreground"
              >
                <span className="text-primary">{chip.icon}</span>
                {chip.label}
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Data side: progress orb */}
        <motion.div
          initial={safeAnimate(reduced, { opacity: 0, scale: 0.95 })}
          animate={{ opacity: 1, scale: 1 }}
          transition={safeTransition(reduced, { duration: 0.5, delay: 0.1 })}
          className="flex flex-col items-center justify-center"
        >
          <ProgressOrb
            pct={completionPct}
            label={`${completedSurveys}/${totalSurveys}`}
            sublabel="Diagnósticos"
          />
          <div className="grid grid-cols-2 gap-3 w-full max-w-[260px] mt-4">
            <MiniStat label="XP disponível" value={totalXpAvailable.toLocaleString('pt-BR')} accent="xp" icon={<Sparkles className="h-3 w-3" />} />
            <MiniStat label="Resultados" value={totalResults.toString()} accent="primary" />
          </div>
        </motion.div>
      </div>
    </section>
  );
};

const ProgressOrb: React.FC<{ pct: number; label: string; sublabel: string }> = ({ pct, label, sublabel }) => {
  const reduced = useReducedMotion();
  const r = 64;
  const c = 2 * Math.PI * r;
  const dash = c * (pct / 100);
  return (
    <div className="relative">
      <svg width={180} height={180} viewBox="0 0 180 180" className="-rotate-90">
        <defs>
          <linearGradient id="orb-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="hsl(var(--perma-p))" />
            <stop offset="100%" stopColor="hsl(var(--perma-e))" />
          </linearGradient>
        </defs>
        <circle cx="90" cy="90" r={r} fill="none" stroke="hsl(var(--border))" strokeWidth="10" />
        <motion.circle
          cx="90"
          cy="90"
          r={r}
          fill="none"
          stroke="url(#orb-grad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c}`}
          initial={reduced ? false : { strokeDasharray: `0 ${c}` }}
          animate={{ strokeDasharray: `${dash} ${c}` }}
          transition={safeTransition(reduced, { duration: 1, ease: [0.22, 1, 0.36, 1] })}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-3xl font-bold text-foreground tabular-nums">{label}</span>
        <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-bold mt-1">
          {sublabel}
        </span>
      </div>
    </div>
  );
};

const MiniStat: React.FC<{ label: string; value: string; accent: string; icon?: React.ReactNode }> = ({
  label,
  value,
  accent,
  icon,
}) => (
  <div className="rounded-2xl border border-border bg-background/50 backdrop-blur-sm p-3 text-center">
    <div className="flex items-center justify-center gap-1 text-[10px] uppercase tracking-wider font-bold text-muted-foreground mb-1">
      {icon && <span style={{ color: `hsl(var(--${accent}))` }}>{icon}</span>}
      {label}
    </div>
    <div className="font-bold text-foreground tabular-nums" style={{ color: `hsl(var(--${accent}))` }}>
      {value}
    </div>
  </div>
);

export default DiagnosticHero;
