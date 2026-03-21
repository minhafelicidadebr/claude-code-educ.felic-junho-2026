// ============================================
// IFT Score — Índice de Florescimento Total
// Proprietário, calculado 100% client-side
// ============================================

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, Sparkles } from 'lucide-react';

interface IFTScoreCardProps {
  stats: {
    xp: number;
    streak: number;
    completedMissions: string[];
  };
  diagnosticResults: any[];
  practiceCount?: number;
}

const IFT_LABELS: { min: number; label: string; emoji: string; color: string }[] = [
  { min: 90, label: 'Florescendo', emoji: '🌟', color: 'text-primary' },
  { min: 70, label: 'Em Crescimento', emoji: '🌿', color: 'text-emerald-400' },
  { min: 50, label: 'Desenvolvendo', emoji: '🌱', color: 'text-amber-400' },
  { min: 0, label: 'Iniciando Jornada', emoji: '🌾', color: 'text-muted-foreground' },
];

export const IFTScoreCard: React.FC<IFTScoreCardProps> = ({
  stats, diagnosticResults, practiceCount = 0
}) => {
  const { score, permaScore, engagementScore, practiceScore } = useMemo(() => {
    // 1. PERMA Score (40%) - avg of 6 factors from last diagnostic / 10
    let perma = 0;
    const lastDiag = diagnosticResults?.[0];
    if (lastDiag?.scores) {
      const scores = typeof lastDiag.scores === 'string' ? JSON.parse(lastDiag.scores) : lastDiag.scores;
      const values = Object.values(scores).filter(v => typeof v === 'number') as number[];
      if (values.length > 0) {
        perma = (values.reduce((a, b) => a + b, 0) / values.length) / 10;
      }
    }

    // 2. Engagement Score (25%) - streak/21 + missions/10
    const streakPart = Math.min(stats.streak / 21, 1);
    const missionPart = Math.min(stats.completedMissions.length / 10, 1);
    const engagement = (streakPart + missionPart) / 2;

    // 3. Practice Score (15%)
    const practice = Math.min(practiceCount / 7, 1);

    // 4. Composite
    const ift = Math.round((perma * 0.40 + engagement * 0.35 + practice * 0.25) * 100);

    return {
      score: Math.min(100, Math.max(0, ift)),
      permaScore: Math.round(perma * 100),
      engagementScore: Math.round(engagement * 100),
      practiceScore: Math.round(practice * 100),
    };
  }, [stats, diagnosticResults, practiceCount]);

  const label = IFT_LABELS.find(l => score >= l.min) || IFT_LABELS[3];

  // SVG gauge arc
  const radius = 44;
  const circumference = Math.PI * radius; // half circle
  const offset = circumference - (score / 100) * circumference;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="bg-gradient-to-br from-card to-primary/5 rounded-2xl p-5 border border-border relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-[50px] pointer-events-none" />

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <h3 className="font-bold text-foreground text-sm">IFT Score</h3>
          </div>
          <Badge variant="outline" className={`text-[10px] ${label.color}`}>
            {label.emoji} {label.label}
          </Badge>
        </div>

        <div className="flex items-center gap-4">
          {/* Gauge */}
          <div className="relative w-24 h-14 shrink-0">
            <svg viewBox="0 0 100 55" className="w-full h-full">
              <path
                d="M 6 50 A 44 44 0 0 1 94 50"
                fill="none"
                stroke="hsl(var(--muted))"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <path
                d="M 6 50 A 44 44 0 0 1 94 50"
                fill="none"
                stroke="hsl(var(--primary))"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-center">
              <span className="text-2xl font-bold text-foreground">{score}</span>
            </div>
          </div>

          {/* Breakdown */}
          <div className="flex-1 space-y-1.5">
            {[
              { label: 'PERMA+V', value: permaScore, color: 'bg-primary' },
              { label: 'Engajamento', value: engagementScore, color: 'bg-emerald-500' },
              { label: 'Práticas', value: practiceScore, color: 'bg-amber-500' },
            ].map(item => (
              <div key={item.label} className="flex items-center gap-2">
                <span className="text-[10px] text-muted-foreground w-20 shrink-0">{item.label}</span>
                <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${item.value}%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className={`h-full rounded-full ${item.color}`}
                  />
                </div>
                <span className="text-[10px] font-mono text-muted-foreground w-8 text-right">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
