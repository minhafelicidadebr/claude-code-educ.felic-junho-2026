/**
 * BaseCientificaSection
 * ---------------------
 * Bloco editorial "Credibilidade rastreável" — alinhado à identidade
 * visual do app (teal/floral, semantic tokens). Inspirado em layouts
 * editorial-luxury (números display + label minimalista), mantendo
 * acessibilidade WCAG AAA e contagem animada.
 */
import React, { useMemo } from 'react';
import { motion, useInView } from 'framer-motion';
import { BookOpen, GraduationCap, Globe2, TrendingUp, ShieldCheck, ExternalLink } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/utils';

interface Stat {
  value: string;
  numeric?: number;
  suffix?: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  source: string;
}

const STATS: Stat[] = [
  {
    value: '3.000+',
    numeric: 3000,
    suffix: '+',
    label: 'Artigos científicos curados e revisados',
    icon: BookOpen,
    source: 'Wellbeing Research Centre · University of Oxford',
  },
  {
    value: '15+',
    numeric: 15,
    suffix: '+',
    label: 'Estudos verificados no acervo do Playbook',
    icon: GraduationCap,
    source: 'Work Wellbeing Playbook 2.0 · Regier et al. (2025)',
  },
  {
    value: '160+',
    numeric: 160,
    suffix: '+',
    label: 'Países representados nas amostras',
    icon: Globe2,
    source: 'Indeed Hiring Lab × Oxford · 2023-2025',
  },
  {
    value: '4:1',
    label: 'ROI médio comprovado em saúde mental',
    icon: TrendingUp,
    source: 'OMS · Mental Health & Workplace Productivity Report',
  },
];

const Counter: React.FC<{ target: number; suffix?: string; reduced: boolean }> = ({ target, suffix = '', reduced }) => {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-15%' });
  const [val, setVal] = React.useState(reduced ? target : 0);

  React.useEffect(() => {
    if (!inView || reduced) return;
    let raf: number;
    const start = performance.now();
    const dur = 1600;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduced, target]);

  return (
    <span ref={ref}>
      {val.toLocaleString('pt-BR')}
      {suffix}
    </span>
  );
};

export const BaseCientificaSection: React.FC = () => {
  const reduced = useReducedMotion();

  const fadeUp = useMemo(() => ({
    initial: reduced ? false : { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-10%' },
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const },
  }), [reduced]);

  return (
    <section
      aria-labelledby="base-cientifica-heading"
      className="relative py-24 md:py-32 overflow-hidden bg-gradient-to-b from-background via-secondary/30 to-background"
    >
      {/* aurora + grid */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute top-10 left-1/3 h-[420px] w-[420px] rounded-full bg-primary/8 blur-[120px]" />
        <div className="absolute bottom-10 right-1/4 h-[360px] w-[360px] rounded-full bg-accent/8 blur-[120px]" />
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage: 'radial-gradient(hsl(var(--foreground)) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Eyebrow + Headline */}
        <motion.div {...fadeUp} className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-[11px] font-bold uppercase tracking-[0.2em] text-primary mb-6">
            <ShieldCheck className="h-3.5 w-3.5" />
            Base Científica
          </div>
          <h2
            id="base-cientifica-heading"
            className="font-display text-3xl md:text-5xl lg:text-6xl font-bold leading-[1.05] text-foreground"
          >
            Credibilidade{' '}
            <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent italic">
              rastreável
            </span>
          </h2>
          <p className="mt-6 text-base md:text-lg text-muted-foreground leading-relaxed">
            Baseado em revisão sistemática de{' '}
            <strong className="text-foreground">3.000+ artigos científicos</strong> com chancela da{' '}
            <strong className="text-foreground">University of Oxford</strong> —{' '}
            <span className="text-primary font-semibold">Wellbeing Research Centre</span>.
          </p>
        </motion.div>

        {/* Divisor floral sutil */}
        <motion.div
          {...fadeUp}
          transition={{ ...fadeUp.transition, delay: 0.1 }}
          className="my-12 flex items-center justify-center gap-3"
        >
          <div className="h-px w-16 md:w-32 bg-gradient-to-r from-transparent to-border" />
          <div className="h-1.5 w-1.5 rounded-full bg-primary/40" />
          <div className="h-px w-3 bg-border" />
          <div className="h-1.5 w-1.5 rounded-full bg-accent/40" />
          <div className="h-px w-16 md:w-32 bg-gradient-to-l from-transparent to-border" />
        </motion.div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
          {STATS.map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.article
                key={s.label}
                initial={reduced ? false : { opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-10%' }}
                transition={{ duration: 0.6, delay: 0.08 * i, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  'group relative overflow-hidden rounded-2xl border border-border/60',
                  'bg-card/70 backdrop-blur-md p-6 md:p-7',
                  'hover:border-primary/40 hover:bg-card/90 transition-all duration-500',
                  'hover:-translate-y-1'
                )}
              >
                {/* halo on hover */}
                <div className="absolute -top-16 -right-16 h-40 w-40 rounded-full bg-primary/0 group-hover:bg-primary/15 blur-[60px] transition-all duration-700" />

                <div className="relative">
                  <div className="inline-flex items-center justify-center h-10 w-10 rounded-xl bg-gradient-to-br from-primary/15 to-accent/15 border border-border/50 text-primary mb-5">
                    <Icon className="h-5 w-5" />
                  </div>

                  <div className="font-display text-4xl md:text-5xl lg:text-6xl font-bold leading-none bg-gradient-to-br from-primary via-accent to-primary bg-clip-text text-transparent">
                    {s.numeric !== undefined ? (
                      <Counter target={s.numeric} suffix={s.suffix} reduced={reduced} />
                    ) : (
                      s.value
                    )}
                  </div>

                  <p className="mt-4 text-sm font-semibold text-foreground leading-snug">
                    {s.label}
                  </p>

                  <div className="mt-4 pt-4 border-t border-border/40">
                    <p className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground leading-relaxed">
                      Fonte · {s.source}
                    </p>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Trust strip */}
        <motion.div
          {...fadeUp}
          transition={{ ...fadeUp.transition, delay: 0.2 }}
          className="mt-12 flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8 text-xs text-muted-foreground"
        >
          <div className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-bold uppercase tracking-wider">Atualização contínua</span>
          </div>
          <span className="hidden md:inline opacity-40">·</span>
          <span>Revisão sistemática trimestral · CC BY-NC-ND 4.0</span>
          <span className="hidden md:inline opacity-40">·</span>
          <a
            href="https://wellbeing.hmc.ox.ac.uk/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-primary hover:underline font-semibold"
          >
            Wellbeing Research Centre
            <ExternalLink className="h-3 w-3" />
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default BaseCientificaSection;
