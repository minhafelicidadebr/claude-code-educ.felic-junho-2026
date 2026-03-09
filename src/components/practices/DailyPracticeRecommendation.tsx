import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Clock, Zap, ArrowRight } from 'lucide-react';
import { getAllPractices, PERMA_FACTOR_CONFIG, type Practice } from '@/lib/practices-data';

export const DailyPracticeRecommendation: React.FC<{
  onSelect: (practice: Practice) => void;
  completedIds: Set<string>;
}> = ({ onSelect, completedIds }) => {
  const recommendation = useMemo(() => {
    const all = getAllPractices().filter(p => !completedIds.has(p.id));
    if (all.length === 0) return null;
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
    // Rotate through PERMA factors by day
    const factors = ['P', 'E', 'R', 'M', 'A', 'V'] as const;
    const todayFactor = factors[dayOfYear % 6];
    const factorPractices = all.filter(p => p.permaFactor === todayFactor);
    const pool = factorPractices.length > 0 ? factorPractices : all;
    return pool[dayOfYear % pool.length];
  }, [completedIds]);

  if (!recommendation) return null;

  const factorConfig = PERMA_FACTOR_CONFIG[recommendation.permaFactor];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 }}
      className="relative bg-gradient-to-r from-primary/10 via-card to-accent/5 rounded-2xl p-5 border border-primary/20 overflow-hidden cursor-pointer group"
      onClick={() => onSelect(recommendation)}
    >
      <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full blur-[40px] pointer-events-none" />

      <div className="relative z-10 flex items-center gap-4">
        <div className="p-3 rounded-xl bg-primary/20 flex-shrink-0">
          <Sparkles className="h-5 w-5 text-primary" />
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-bold text-primary uppercase tracking-wider mb-0.5">
            ✨ Prática do Dia — {factorConfig.fullName}
          </p>
          <h3 className="font-bold text-foreground text-sm truncate">{recommendation.title}</h3>
          <p className="text-xs text-muted-foreground truncate">{recommendation.description}</p>
          <div className="flex items-center gap-3 mt-1">
            <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
              <Clock className="h-3 w-3" /> {recommendation.duration}
            </span>
            <span className="flex items-center gap-1 text-[10px] font-bold text-xp">
              <Zap className="h-3 w-3" /> +{recommendation.xpReward} XP
            </span>
          </div>
        </div>

        <ArrowRight className="h-5 w-5 text-primary group-hover:translate-x-1 transition-transform flex-shrink-0" />
      </div>
    </motion.div>
  );
};
