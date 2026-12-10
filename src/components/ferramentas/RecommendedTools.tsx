import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Heart, Brain, Zap, Activity, ArrowRight, Shield } from 'lucide-react';
import { ALL_TOOLS, type ToolData } from '@/lib/tools-data';
import { useNavigate } from 'react-router-dom';
import { onActivateKey } from "@/lib/a11y/activate-on-key";

interface RecommendedToolsProps {
  wellbeingState: string;
}

const STATE_FACTORS: Record<string, string[]> = {
  THRIVING: ['A', 'E'],     // Challenge them with Achievement & Engagement
  STABLE: ['M', 'R'],       // Deepen Meaning & Relationships
  AT_RISK_ANXIETY: ['P', 'R'], // Positive emotions & social support
  AT_RISK_BURNOUT: ['V', 'P'], // Vitality & Positive emotions
};

export const RecommendedTools: React.FC<RecommendedToolsProps> = ({ wellbeingState }) => {
  const navigate = useNavigate();

  const recommendations = useMemo(() => {
    const factors = STATE_FACTORS[wellbeingState] || ['P', 'V'];
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);

    const relevant = ALL_TOOLS.filter(t => factors.includes(t.permaFactor));
    const pool = relevant.length >= 2 ? relevant : ALL_TOOLS;

    // Pick 2 different tools rotating daily
    const idx1 = dayOfYear % pool.length;
    const idx2 = (dayOfYear + 3) % pool.length;
    const picks = [pool[idx1]];
    if (idx1 !== idx2) picks.push(pool[idx2]);

    return picks;
  }, [wellbeingState]);

  const stateLabels: Record<string, { label: string; icon: typeof Heart }> = {
    THRIVING: { label: 'Você está florescendo! Desafie-se.', icon: Sparkles },
    STABLE: { label: 'Aprofunde suas conexões e propósito.', icon: Shield },
    AT_RISK_ANXIETY: { label: 'Cuide de si com calma e conexão.', icon: Heart },
    AT_RISK_BURNOUT: { label: 'Restaure sua energia com ferramentas leves.', icon: Activity },
  };

  const state = stateLabels[wellbeingState] || stateLabels.STABLE;
  const StateIcon = state.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="bg-gradient-to-r from-primary/5 via-card to-accent/5 rounded-2xl p-5 border border-primary/15"
    >
      <div className="flex items-center gap-2 mb-3">
        <StateIcon className="h-4 w-4 text-primary" />
        <span className="text-xs font-bold text-primary uppercase tracking-wider">Recomendado para Você</span>
      </div>
      <p className="text-sm text-muted-foreground mb-4">{state.label}</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {recommendations.map((tool) => (
          <div
            key={tool.id}
            className="flex items-center gap-3 p-3 bg-card rounded-xl border border-border cursor-pointer hover:border-primary/30 transition-all group"
            onClick={() => navigate(`/ferramentas/${tool.id}`)}
            role="link"
            tabIndex={0}
            onKeyDown={onActivateKey(() => navigate(`/ferramentas/${tool.id}`))}
          >
            <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${tool.gradient} flex items-center justify-center flex-shrink-0`}>
              <Brain className="h-5 w-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-foreground truncate group-hover:text-primary transition-colors">{tool.title}</p>
              <p className="text-[10px] text-muted-foreground flex items-center gap-2">
                {tool.duration} · <Zap className="h-3 w-3 text-xp" /> {tool.xpReward} XP
              </p>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all flex-shrink-0" />
          </div>
        ))}
      </div>
    </motion.div>
  );
};
