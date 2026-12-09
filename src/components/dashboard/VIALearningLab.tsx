/**
 * VIALearningLab — versão premium 2.0
 * ────────────────────────────────────────────────
 * Comitê interdisciplinar (Tree of Thoughts):
 *   • Aprendizagem: Ebbinghaus, Karpicke, Bjork, Roediger, Dunlosky, Ericsson
 *   • Psicologia Positiva: Peterson & Seligman, Niemiec, Lyubomirsky
 *   • Neurociência da Felicidade: Davidson, Fredrickson, Zak
 *   • Educação Positiva: Seligman 2009, IPEN
 *   • UX/IX/Gamificação: Hamari, Csikszentmihalyi (flow), Norman
 *
 * Hero (aurora + meteoros + KPIs animados) → Filtros por ciência →
 * Bento (1 hero + 8 cards) com border-beam no hover →
 * Dialog com abas Praticar/Ciência (mini-experiência real por módulo) →
 * AlegrIA flutuante contextual → Persistência de progresso.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, MessageCircle, X, Brain, Target, ArrowRight,
  CheckCircle2, Trophy, BookOpen, Play, Beaker, Filter, RotateCcw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { useReducedMotion } from '@/hooks/useReducedMotion';

import { FEATURES, CATEGORY_META, type LearningFeature, type LearningCategory } from './via-lab/features';
import { useViaLabProgress } from './via-lab/useViaLabProgress';
import {
  AmbientGlow, AuroraText, BorderBeam, Counter, Meteors, ensureViaLabKeyframes,
} from './via-lab/effects';
import { EXPERIENCE_MAP } from './via-lab/experiences';
import { LabAIPanel } from './via-lab/LabAIPanel';

const CATEGORIES: (LearningCategory | 'all')[] = [
  'all', 'memoria', 'recuperacao', 'transferencia', 'metacognicao', 'habito', 'criatividade',
];

// ═══════════════════════════════════════════════════════════════════
// Hero card (full-width, animado)
// ═══════════════════════════════════════════════════════════════════
const Hero: React.FC<{ stats: { completed: number; total: number; percent: number; percentTouched: number } }> = ({ stats }) => (
  <div className="relative overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-card via-card to-primary/5 p-6 md:p-8 mb-6">
    <AmbientGlow />
    <Meteors number={10} />

    <div className="relative z-10 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
      <div className="max-w-2xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/30 backdrop-blur text-[10px] font-bold uppercase tracking-[0.18em] text-primary mb-3">
          <Beaker className="h-3 w-3" />
          Laboratório · Ciência do Aprendizado aplicada ao VIA
        </div>
        <h2 className="text-3xl md:text-4xl font-bold text-foreground font-display leading-tight">
          9 módulos premium para{' '}
          <AuroraText>florescer com método</AuroraText>
        </h2>
        <p className="text-sm md:text-base text-muted-foreground mt-3 leading-relaxed">
          Combinamos <strong className="text-foreground">Psicologia Positiva</strong> (Peterson &amp; Seligman) com
          técnicas validadas — Ebbinghaus, Karpicke, Bjork, Ericsson, Paivio. Cada módulo é uma
          mini-experiência interativa com a <strong className="text-primary">AlegrIA</strong> ao seu lado.
        </p>
      </div>

      {/* Progress ring */}
      <div className="flex items-center gap-5">
        <div className="relative h-24 w-24">
          <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
            <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--muted))" strokeWidth="7" />
            <motion.circle
              cx="50" cy="50" r="42" fill="none"
              stroke="url(#labGrad)" strokeWidth="7" strokeLinecap="round"
              initial={{ strokeDasharray: '0 264' }}
              animate={{ strokeDasharray: `${stats.percent * 2.64} 264` }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
            />
            <defs>
              <linearGradient id="labGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="hsl(var(--primary))" />
                <stop offset="100%" stopColor="hsl(var(--accent))" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-display font-bold text-foreground">
              <Counter to={stats.percent} suffix="%" />
            </span>
            <span className="text-[9px] uppercase tracking-wider text-muted-foreground">jornada</span>
          </div>
        </div>
        <div className="text-sm">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            <span className="font-bold text-foreground">{stats.completed}</span>
            <span className="text-muted-foreground">/ {stats.total} concluídos</span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            {stats.percentTouched}% explorados
          </p>
        </div>
      </div>
    </div>

    {/* KPIs de ciência (animados) — efeitos da LITERATURA que fundamentam
        o desenho pedagógico, não métricas medidas nesta plataforma (Onda 2). */}
    <p className="relative z-10 mt-6 text-[10px] text-muted-foreground/70 uppercase tracking-wider">
      Efeitos reportados na literatura científica (não medidos nesta plataforma)
    </p>
    <div className="relative z-10 mt-2 grid grid-cols-2 md:grid-cols-4 gap-3 pt-5 border-t border-border/30">
      {[
        { v: 200, s: '%', label: 'Retenção SM-2', ref: 'Cepeda 2008' },
        { v: 50,  s: '%', label: 'Testing effect', ref: 'Karpicke 2008' },
        { v: 43,  s: '%', label: 'Interleaving', ref: 'Rohrer 2007' },
        { v: 30,  s: '%', label: 'Metacognição', ref: 'Zimmerman 2002' },
      ].map((k) => (
        <div key={k.label} className="text-center">
          <div className="text-2xl font-display font-bold text-primary">
            +<Counter to={k.v} suffix={k.s} />
          </div>
          <p className="text-[11px] text-foreground font-semibold">{k.label}</p>
          <p className="text-[9px] text-muted-foreground italic">{k.ref}</p>
        </div>
      ))}
    </div>
  </div>
);

// ═══════════════════════════════════════════════════════════════════
// Module card (com border-beam no hover + progresso)
// ═══════════════════════════════════════════════════════════════════
const ModuleCard: React.FC<{
  f: LearningFeature;
  idx: number;
  featured?: boolean;
  completed: boolean;
  touched: number;
  onOpen: () => void;
  reduced: boolean;
}> = ({ f, idx, featured, completed, touched, onOpen, reduced }) => {
  const [hover, setHover] = useState(false);
  const Icon = f.icon;
  const cat = CATEGORY_META[f.category];

  return (
    <motion.button
      onClick={onOpen}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      initial={reduced ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: idx * 0.04, duration: 0.4 }}
      whileHover={reduced ? undefined : { y: -4 }}
      className={cn(
        'group relative text-left rounded-3xl border bg-gradient-to-br backdrop-blur transition-all overflow-hidden',
        'focus:outline-none focus:ring-2 focus:ring-primary/40',
        featured ? 'p-6 md:p-7 col-span-1 sm:col-span-2 lg:row-span-2' : 'p-5',
        f.accent,
      )}
      style={hover && !reduced ? { boxShadow: `0 18px 40px -16px ${f.glow}` } : {}}
      aria-label={`Abrir módulo: ${f.title}`}
    >
      {hover && !reduced && <BorderBeam size={featured ? 280 : 180} duration={10} />}

      {/* Status pill */}
      <div className="absolute top-3 right-3 flex items-center gap-1.5">
        {completed && (
          <span className="text-[9px] font-bold uppercase tracking-wider bg-emerald-500 text-emerald-950 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
            <CheckCircle2 className="h-2.5 w-2.5" /> Concluído
          </span>
        )}
        <span className={cn('text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border', cat.color)}>
          {cat.label}
        </span>
      </div>

      <div className="flex items-start gap-3 mb-3">
        <div
          className={cn(
            'h-12 w-12 rounded-2xl flex items-center justify-center text-primary-foreground shadow-lg transition-transform group-hover:scale-110 group-hover:rotate-3',
            'bg-gradient-to-br',
            featured ? 'h-14 w-14' : '',
          )}
          style={{ background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--accent)))' }}
        >
          <Icon className={cn(featured ? 'h-7 w-7' : 'h-5 w-5')} />
        </div>
      </div>

      <div className="text-[10px] font-mono text-muted-foreground mb-1">
        Módulo {String(idx + 1).padStart(2, '0')} · {f.duration}
      </div>
      <h3 className={cn(
        'font-display font-bold text-foreground leading-tight',
        featured ? 'text-2xl md:text-3xl' : 'text-base',
      )}>
        {f.title}
      </h3>
      <p className={cn('text-muted-foreground leading-relaxed mt-2', featured ? 'text-sm' : 'text-xs')}>
        {f.pitch}
      </p>

      {/* Uplift científico */}
      {featured && (
        <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-background/70 border border-border/40 backdrop-blur">
          <Sparkles className="h-3 w-3 text-primary" />
          <span className="text-xs">
            <strong className="text-primary">+{f.uplift.pct}%</strong>
            <span className="text-muted-foreground"> {f.uplift.metric} · {f.uplift.ref}</span>
          </span>
        </div>
      )}

      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-xp bg-xp/15 px-2 py-0.5 rounded-full">
            +{f.xp} XP
          </span>
          {touched > 0 && !completed && (
            <span className="text-[10px] text-muted-foreground">
              {touched}× praticado
            </span>
          )}
        </div>
        <span className="text-[11px] font-bold text-primary inline-flex items-center gap-1 group-hover:gap-2 transition-all">
          <Play className="h-3 w-3" /> Praticar
          <ArrowRight className="h-3 w-3" />
        </span>
      </div>
    </motion.button>
  );
};

// ═══════════════════════════════════════════════════════════════════
// Celebração ao concluir
// ═══════════════════════════════════════════════════════════════════
const CompletionBurst: React.FC<{ show: boolean; xp: number; title: string }> = ({ show, xp, title }) => (
  <AnimatePresence>
    {show && (
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.95 }}
        className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[70] rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground px-5 py-3 shadow-2xl flex items-center gap-3"
        role="status"
      >
        <Trophy className="h-6 w-6" />
        <div>
          <p className="font-bold text-sm">Concluído: {title}</p>
          <p className="text-xs opacity-90">+{xp} XP conquistados 🌟</p>
        </div>
      </motion.div>
    )}
  </AnimatePresence>
);

// ═══════════════════════════════════════════════════════════════════
// Componente principal
// ═══════════════════════════════════════════════════════════════════
export const VIALearningLab: React.FC = () => {
  const reduced = useReducedMotion();
  const { get, touch, complete, stats, reset } = useViaLabProgress();
  const [selected, setSelected] = useState<LearningFeature | null>(null);
  const [chatFeature, setChatFeature] = useState<LearningFeature | null>(null);
  const [filter, setFilter] = useState<LearningCategory | 'all'>('all');
  const [burst, setBurst] = useState<{ xp: number; title: string } | null>(null);

  useEffect(() => { ensureViaLabKeyframes(); }, []);

  const visible = useMemo(
    () => (filter === 'all' ? FEATURES : FEATURES.filter((f) => f.category === filter)),
    [filter],
  );

  const totalStats = stats(FEATURES.length);

  const handleComplete = (f: LearningFeature) => {
    const already = !!get(f.id).completedAt;
    complete(f.id);
    if (!already) {
      setBurst({ xp: f.xp, title: f.title });
      setTimeout(() => setBurst(null), 3500);
    }
  };

  return (
    <section aria-labelledby="via-lab-heading" className="relative mt-8">
      <h2 id="via-lab-heading" className="sr-only">Laboratório de aprendizado VIA</h2>

      <Hero stats={totalStats} />

      {/* Filtros */}
      <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-1 scrollbar-thin">
        <Filter className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
        {CATEGORIES.map((c) => {
          const meta = c === 'all' ? null : CATEGORY_META[c];
          const active = filter === c;
          return (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={cn(
                'text-xs font-semibold px-3 py-1.5 rounded-full border transition whitespace-nowrap',
                active
                  ? 'bg-primary text-primary-foreground border-primary shadow-md shadow-primary/30'
                  : 'bg-secondary/50 border-border/50 text-muted-foreground hover:border-primary/40 hover:text-foreground',
              )}
            >
              {c === 'all' ? 'Todos' : meta!.label}
            </button>
          );
        })}
        {totalStats.completed > 0 && (
          <button
            onClick={() => { if (confirm('Resetar progresso local do laboratório?')) reset(); }}
            className="ml-auto text-[10px] text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
            aria-label="Resetar progresso"
          >
            <RotateCcw className="h-3 w-3" /> Resetar
          </button>
        )}
      </div>

      {/* Bento grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 auto-rows-min">
        {visible.map((f, idx) => (
          <ModuleCard
            key={f.id}
            f={f}
            idx={idx}
            featured={filter === 'all' && idx === 0}
            completed={!!get(f.id).completedAt}
            touched={get(f.id).practiceCount}
            onOpen={() => setSelected(f)}
            reduced={reduced}
          />
        ))}
      </div>

      {/* Dialog: Praticar | Ciência */}
      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-xl max-h-[92vh] overflow-y-auto">
          {selected && (() => {
            const ExpComponent = EXPERIENCE_MAP[selected.experienceId];
            const cat = CATEGORY_META[selected.category];
            return (
              <>
                <DialogHeader className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div
                      className="h-12 w-12 rounded-2xl flex items-center justify-center text-primary-foreground shadow-lg"
                      style={{ background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--accent)))' }}
                    >
                      {React.createElement(selected.icon, { className: 'h-6 w-6' })}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={cn('text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border', cat.color)}>
                          {cat.label}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                          {selected.duration} · +{selected.xp} XP
                        </span>
                      </div>
                    </div>
                  </div>
                  <DialogTitle className="font-display text-2xl">{selected.title}</DialogTitle>
                  <DialogDescription className="text-sm leading-relaxed text-foreground/80">
                    {selected.pitch}
                  </DialogDescription>
                </DialogHeader>

                <Tabs defaultValue="practice" className="mt-3">
                  <TabsList className="w-full grid grid-cols-2">
                    <TabsTrigger value="practice" className="gap-1.5">
                      <Play className="h-3.5 w-3.5" /> Praticar
                    </TabsTrigger>
                    <TabsTrigger value="science" className="gap-1.5">
                      <Brain className="h-3.5 w-3.5" /> Ciência
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="practice" className="mt-4">
                    <ExpComponent
                      onPractice={() => touch(selected.id)}
                      onComplete={() => handleComplete(selected)}
                    />
                  </TabsContent>

                  <TabsContent value="science" className="mt-4 space-y-4">
                    <div className="rounded-2xl bg-secondary/40 border border-border/40 p-4">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center gap-1.5">
                        <Brain className="h-3 w-3 text-primary" /> Por que funciona
                      </p>
                      <p className="text-sm text-foreground/90 leading-relaxed">{selected.science}</p>
                      <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/30">
                        <Sparkles className="h-3 w-3 text-primary" />
                        <span className="text-xs">
                          <strong className="text-primary">+{selected.uplift.pct}%</strong>
                          <span className="text-muted-foreground"> {selected.uplift.metric} · {selected.uplift.ref}</span>
                        </span>
                      </div>
                    </div>

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
                        <Target className="h-3 w-3 text-primary" /> Dinâmica passo a passo
                      </p>
                      <ol className="space-y-2">
                        {selected.steps.map((s, i) => (
                          <li key={i} className="flex gap-3 text-sm text-foreground/90">
                            <span className="flex-shrink-0 h-6 w-6 rounded-full bg-primary/15 text-primary text-xs font-bold flex items-center justify-center">
                              {i + 1}
                            </span>
                            <span className="leading-relaxed pt-0.5">{s}</span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    <p className="text-[10px] text-muted-foreground text-center pt-2 border-t border-border/30">
                      Referências: Peterson &amp; Seligman (2004) · Karpicke &amp; Roediger (2008) ·
                      Ericsson (1993) · Brown, Roediger &amp; McDaniel (2014).
                    </p>
                  </TabsContent>
                </Tabs>

                <div className="flex flex-col sm:flex-row gap-2 pt-3 mt-3 border-t border-border/30">
                  <Button
                    onClick={() => { setChatFeature(selected); setSelected(null); }}
                    className="flex-1 bg-gradient-to-r from-primary to-accent hover:brightness-95"
                  >
                    <MessageCircle className="mr-2 h-4 w-4" />
                    Conversar com AlegrIA
                  </Button>
                  <Button variant="outline" onClick={() => setSelected(null)}>
                    Fechar
                  </Button>
                </div>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>

      <LabAIPanel open={!!chatFeature} onClose={() => setChatFeature(null)} feature={chatFeature} />
      <CompletionBurst show={!!burst} xp={burst?.xp || 0} title={burst?.title || ''} />
    </section>
  );
};

export default VIALearningLab;
