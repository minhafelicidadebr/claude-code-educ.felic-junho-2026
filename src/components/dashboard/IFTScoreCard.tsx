// ============================================
// IFT Score — Índice de Florescimento Total
// State-of-the-Art Dashboard Card v2.0
// ============================================

import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Sparkles, TrendingUp, Info, ChevronRight, Leaf, Sun, Sprout, Flower2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { DiagnosticResult } from '@/lib/types';

interface IFTScoreCardProps {
  stats: {
    xp: number;
    streak: number;
    completedMissions: string[];
  };
  diagnosticResults: DiagnosticResult[];
  practiceCount?: number;
}

const IFT_STAGES = [
  { min: 0, label: 'Semente', emoji: '🌾', icon: Sprout, tip: 'Faça seu primeiro diagnóstico PERMA+V para começar a jornada', route: '/diagnosticos', cta: 'Diagnosticar' },
  { min: 25, label: 'Broto', emoji: '🌱', icon: Leaf, tip: 'Continue praticando — cada ação fortalece seu florescimento', route: '/praticas', cta: 'Praticar' },
  { min: 50, label: 'Crescimento', emoji: '🌿', icon: Flower2, tip: 'Seus pilares estão se equilibrando. Mantenha a consistência!', route: '/missoes', cta: 'Missões' },
  { min: 70, label: 'Floração', emoji: '🌻', icon: Sun, tip: 'Quase lá! Fortaleça seu pilar mais fraco para florescer', route: '/ferramentas', cta: 'Ferramentas' },
  { min: 90, label: 'Florescendo', emoji: '🌟', icon: Sparkles, tip: 'Parabéns! Você é referência. Compartilhe com sua turma!', route: '/minha-turma', cta: 'Compartilhar' },
];

const PERMA_FACTORS = [
  { key: 'P', label: 'Positivas', fullLabel: 'Emoções Positivas', color: '--perma-p' },
  { key: 'E', label: 'Engajamento', fullLabel: 'Engajamento', color: '--perma-e' },
  { key: 'R', label: 'Relações', fullLabel: 'Relacionamentos', color: '--perma-r' },
  { key: 'M', label: 'Significado', fullLabel: 'Significado', color: '--perma-m' },
  { key: 'A', label: 'Realização', fullLabel: 'Realização', color: '--perma-a' },
  { key: 'V', label: 'Vitalidade', fullLabel: 'Vitalidade', color: '--perma-v' },
];

const DIMENSION_WEIGHTS = [
  { key: 'perma', label: 'PERMA+V', weight: 40, color: '--primary' },
  { key: 'engagement', label: 'Engajamento', weight: 35, color: '--perma-m' },
  { key: 'practice', label: 'Práticas', weight: 25, color: '--perma-e' },
];

export const IFTScoreCard: React.FC<IFTScoreCardProps> = ({
  stats, diagnosticResults, practiceCount = 0
}) => {
  const navigate = useNavigate();
  const [showDetail, setShowDetail] = useState(false);

  const { score, permaScore, engagementScore, practiceScore, permaFactors, weakest } = useMemo(() => {
    let perma = 0;
    let factors: Record<string, number> = {};
    const lastDiag = diagnosticResults?.[0];
    if (lastDiag?.scores) {
      const scores = typeof lastDiag.scores === 'string' ? JSON.parse(lastDiag.scores) : lastDiag.scores;
      const values = Object.values(scores).filter(v => typeof v === 'number') as number[];
      if (values.length > 0) {
        perma = (values.reduce((a, b) => a + b, 0) / values.length) / 10;
      }
      factors = scores;
    }

    const streakPart = Math.min(stats.streak / 21, 1);
    const missionPart = Math.min(stats.completedMissions.length / 10, 1);
    const engagement = (streakPart + missionPart) / 2;
    const practice = Math.min(practiceCount / 7, 1);
    const ift = Math.round((perma * 0.40 + engagement * 0.35 + practice * 0.25) * 100);
    const finalScore = Math.min(100, Math.max(0, ift));

    // Find weakest PERMA factor
    let weakestKey = 'P';
    let weakestVal = Infinity;
    for (const f of PERMA_FACTORS) {
      const v = (factors[f.key] as number) ?? 0;
      if (v < weakestVal) { weakestVal = v; weakestKey = f.key; }
    }

    return {
      score: finalScore,
      permaScore: Math.round(perma * 100),
      engagementScore: Math.round(engagement * 100),
      practiceScore: Math.round(practice * 100),
      permaFactors: factors,
      weakest: weakestKey,
    };
  }, [stats, diagnosticResults, practiceCount]);

  const stage = [...IFT_STAGES].reverse().find(s => score >= s.min) || IFT_STAGES[0];
  const stageIndex = IFT_STAGES.indexOf(stage);
  const StageIcon = stage.icon;

  // Radial gauge — full 270° arc
  const radius = 54;
  const arcAngle = 270;
  const circumference = (arcAngle / 360) * 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;
  const startAngle = 135; // starts at bottom-left

  const describeArc = (r: number): string => {
    const start = (startAngle * Math.PI) / 180;
    const end = ((startAngle + arcAngle) * Math.PI) / 180;
    const cx = 64, cy = 64;
    const x1 = cx + r * Math.cos(start);
    const y1 = cy + r * Math.sin(start);
    const x2 = cx + r * Math.cos(end);
    const y2 = cy + r * Math.sin(end);
    return `M ${x1} ${y1} A ${r} ${r} 0 1 1 ${x2} ${y2}`;
  };

  const dimensionScores = [
    { ...DIMENSION_WEIGHTS[0], value: permaScore },
    { ...DIMENSION_WEIGHTS[1], value: engagementScore },
    { ...DIMENSION_WEIGHTS[2], value: practiceScore },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15, duration: 0.5 }}
      className="relative rounded-2xl border border-border bg-card overflow-hidden"
    >
      {/* Ambient glow layers */}
      <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-primary/8 blur-[60px] pointer-events-none" />
      <div className="absolute -bottom-12 -left-12 w-36 h-36 rounded-full bg-perma-v/6 blur-[50px] pointer-events-none" />

      {/* Dot pattern overlay */}
      <div className="absolute inset-0 bg-dots-pattern opacity-[0.03] pointer-events-none" />

      <div className="relative z-10 p-5">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-primary/15">
              <Sparkles className="h-4 w-4 text-primary" />
            </div>
            <div>
              <h3 className="font-bold text-foreground text-sm leading-none">Índice de Florescimento</h3>
              <span className="text-[10px] text-muted-foreground">IFT Score</span>
            </div>
          </div>
          <button
            onClick={() => setShowDetail(!showDetail)}
            className="p-1.5 rounded-lg hover:bg-secondary transition-colors"
            aria-label="Ver detalhes do IFT"
          >
            <Info className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        </div>

        {/* Main gauge + stage */}
        <div className="flex items-center gap-5">
          {/* Radial Gauge */}
          <div className="relative w-[128px] h-[128px] shrink-0">
            <svg viewBox="0 0 128 128" className="w-full h-full">
              <defs>
                <linearGradient id="ift-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="hsl(var(--perma-v))" />
                  <stop offset="35%" stopColor="hsl(var(--primary))" />
                  <stop offset="100%" stopColor="hsl(var(--perma-e))" />
                </linearGradient>
                <filter id="ift-glow">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Track */}
              <path
                d={describeArc(radius)}
                fill="none"
                stroke="hsl(var(--muted))"
                strokeWidth="10"
                strokeLinecap="round"
              />

              {/* Progress */}
              <motion.path
                d={describeArc(radius)}
                fill="none"
                stroke="url(#ift-gradient)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: circumference - progress }}
                transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
                filter="url(#ift-glow)"
              />

              {/* Tick marks */}
              {[0, 25, 50, 75, 100].map((tick) => {
                const angle = ((startAngle + (tick / 100) * arcAngle) * Math.PI) / 180;
                const inner = radius - 7;
                const outer = radius + 7;
                return (
                  <line
                    key={tick}
                    x1={64 + inner * Math.cos(angle)}
                    y1={64 + inner * Math.sin(angle)}
                    x2={64 + outer * Math.cos(angle)}
                    y2={64 + outer * Math.sin(angle)}
                    stroke={score >= tick ? 'hsl(var(--primary) / 0.5)' : 'hsl(var(--muted-foreground) / 0.2)'}
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                );
              })}
            </svg>

            {/* Center content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <motion.span
                key={score}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.8, type: 'spring' }}
                className="text-3xl font-bold text-foreground font-display leading-none"
              >
                {score}
              </motion.span>
              <span className="text-[9px] text-muted-foreground font-medium mt-0.5">de 100</span>
            </div>
          </div>

          {/* Stage & Narrative */}
          <div className="flex-1 min-w-0">
            {/* Stage badge */}
            <div className="flex items-center gap-2 mb-2.5">
              <motion.div
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="text-lg"
              >
                {stage.emoji}
              </motion.div>
              <div>
                <Badge
                  variant="outline"
                  className="text-[10px] font-bold border-primary/30 text-primary px-2 py-0.5"
                >
                  {stage.label}
                </Badge>
              </div>
            </div>

            {/* Stage journey indicator */}
            <div className="flex items-center gap-1 mb-3">
              {IFT_STAGES.map((s, i) => (
                <div key={s.label} className="flex items-center">
                  <motion.div
                    className={`w-2 h-2 rounded-full transition-colors ${
                      i <= stageIndex
                        ? 'bg-primary shadow-glow-sm'
                        : 'bg-muted'
                    }`}
                    animate={i === stageIndex ? { scale: [1, 1.3, 1] } : {}}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                  {i < IFT_STAGES.length - 1 && (
                    <div className={`w-4 h-px mx-0.5 ${i < stageIndex ? 'bg-primary/50' : 'bg-muted'}`} />
                  )}
                </div>
              ))}
            </div>

            {/* Contextual tip */}
            <p className="text-[11px] text-muted-foreground leading-relaxed mb-3">
              {stage.tip}
            </p>

            {/* Dimension mini-bars */}
            <div className="space-y-1.5">
              {dimensionScores.map((dim, i) => (
                <div key={dim.key} className="flex items-center gap-2">
                  <span className="text-[9px] text-muted-foreground w-[68px] shrink-0 font-medium truncate">
                    {dim.label}
                    <span className="text-[8px] opacity-60 ml-0.5">({dim.weight}%)</span>
                  </span>
                  <div className="flex-1 h-[5px] bg-muted/60 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${dim.value}%` }}
                      transition={{ duration: 1, delay: 0.5 + i * 0.15, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full"
                      style={{ background: `hsl(var(${dim.color}))` }}
                    />
                  </div>
                  <span className="text-[9px] font-mono text-muted-foreground w-7 text-right font-medium">
                    {dim.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Expandable PERMA detail */}
        <AnimatePresence>
          {showDetail && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="mt-4 pt-4 border-t border-border/50">
                <div className="flex items-center gap-1.5 mb-3">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                    Fatores PERMA+V
                  </span>
                  {Object.keys(permaFactors).length === 0 && (
                    <span className="text-[9px] text-muted-foreground italic">
                      — faça um diagnóstico para ver seus fatores
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-6 gap-1.5">
                  {PERMA_FACTORS.map((f) => {
                    const val = (permaFactors[f.key] as number) ?? 0;
                    const pct = Math.round((val / 5) * 100);
                    const isWeakest = f.key === weakest && Object.keys(permaFactors).length > 0;

                    return (
                      <div
                        key={f.key}
                        className={`relative flex flex-col items-center p-2 rounded-lg border transition-all ${
                          isWeakest
                            ? 'border-destructive/30 bg-destructive/5'
                            : 'border-border/50 bg-secondary/30'
                        }`}
                      >
                        {/* Vertical fill bar */}
                        <div className="w-full h-10 bg-muted/40 rounded-md overflow-hidden mb-1.5 relative">
                          <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: `${pct}%` }}
                            transition={{ duration: 0.8, delay: 0.6 }}
                            className="absolute bottom-0 left-0 right-0 rounded-md"
                            style={{ background: `hsl(var(${f.color}))` }}
                          />
                        </div>
                        <span
                          className="text-[10px] font-bold"
                          style={{ color: `hsl(var(${f.color}))` }}
                        >
                          {f.key}
                        </span>
                        <span className="text-[8px] text-muted-foreground font-mono">
                          {val > 0 ? val.toFixed(1) : '–'}
                        </span>
                        {isWeakest && (
                          <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-destructive border border-card" />
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Formula transparency */}
                <div className="mt-3 p-2.5 rounded-lg bg-secondary/40 border border-border/30">
                  <div className="flex items-start gap-2">
                    <TrendingUp className="h-3 w-3 text-muted-foreground mt-0.5 shrink-0" />
                    <div className="text-[9px] text-muted-foreground leading-relaxed">
                      <span className="font-bold text-foreground/70">IFT = </span>
                      <span style={{ color: 'hsl(var(--primary))' }}>PERMA×40%</span>
                      {' + '}
                      <span style={{ color: 'hsl(var(--perma-m))' }}>Engajamento×35%</span>
                      {' + '}
                      <span style={{ color: 'hsl(var(--perma-e))' }}>Práticas×25%</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* CTA footer */}
        <motion.button
          onClick={() => navigate(stage.route)}
          className="w-full mt-4 pt-3 border-t border-border/50 flex items-center justify-between group cursor-pointer"
          whileHover={{ x: 2 }}
        >
          <div className="flex items-center gap-2">
            <StageIcon className="h-3.5 w-3.5 text-primary" />
            <span className="text-[11px] font-bold text-muted-foreground group-hover:text-foreground transition-colors">
              {stage.cta}
            </span>
          </div>
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
        </motion.button>
      </div>
    </motion.div>
  );
};
