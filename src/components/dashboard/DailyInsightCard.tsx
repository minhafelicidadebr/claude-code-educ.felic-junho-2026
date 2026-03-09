import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Heart, Brain, Zap, Sun, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface DailyInsightCardProps {
  wellbeingState: string;
  streak: number;
  lastMood?: number;
  lastEnergy?: number;
}

const INSIGHTS = {
  THRIVING: [
    { text: 'Você está florescendo! Que tal compartilhar essa energia com um colega hoje?', icon: Sun, action: '/missoes', cta: 'Ver Missões Sociais' },
    { text: 'Seu bem-estar está alto. É o momento ideal para um desafio de crescimento!', icon: Zap, action: '/praticas', cta: 'Explorar Práticas' },
    { text: 'Quando estamos bem, aprendemos melhor. Aproveite para avançar na Academia!', icon: Brain, action: '/educar', cta: 'Estudar Agora' },
  ],
  STABLE: [
    { text: 'Estabilidade é uma base sólida. Pequenas práticas diárias fortalecem seus pilares.', icon: Shield, action: '/praticas', cta: 'Praticar' },
    { text: 'Manter a consistência é tão importante quanto os picos. Continue firme!', icon: Heart, action: '/checkin', cta: 'Check-in' },
  ],
  AT_RISK_ANXIETY: [
    { text: 'Percebemos que sua energia está alta mas o humor baixo. Que tal uma prática de respiração?', icon: Heart, action: '/praticas', cta: 'Respirar' },
    { text: 'Sua mentora IA pode ajudar com técnicas de calma e foco. Experimente!', icon: Sparkles, action: '/ia-mentora', cta: 'Conversar' },
  ],
  AT_RISK_BURNOUT: [
    { text: 'Seu corpo pede descanso. Priorize práticas de recovery e autocuidado hoje.', icon: Heart, action: '/praticas', cta: 'Autocuidado' },
    { text: 'Conversar pode ajudar. Sua mentora IA está aqui para você.', icon: Sparkles, action: '/ia-mentora', cta: 'Pedir Apoio' },
  ],
};

export const DailyInsightCard: React.FC<DailyInsightCardProps> = ({ wellbeingState, streak }) => {
  const navigate = useNavigate();

  const insight = useMemo(() => {
    const pool = INSIGHTS[wellbeingState as keyof typeof INSIGHTS] || INSIGHTS.STABLE;
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
    return pool[dayOfYear % pool.length];
  }, [wellbeingState]);

  const IconComp = insight.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25 }}
      className="relative bg-gradient-to-br from-primary/10 via-card to-accent/5 rounded-2xl p-5 border border-primary/20 overflow-hidden group cursor-pointer"
      onClick={() => navigate(insight.action)}
    >
      <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full blur-[40px] pointer-events-none" />

      <div className="relative z-10">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-primary/20 flex-shrink-0">
            <IconComp className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1">
            <p className="text-[10px] font-bold text-primary uppercase tracking-wider mb-1 flex items-center gap-1">
              <Sparkles className="h-3 w-3" /> Insight do Dia
            </p>
            <p className="text-sm text-foreground leading-relaxed">{insight.text}</p>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-end">
          <span className="text-xs font-bold text-primary group-hover:underline">{insight.cta} →</span>
        </div>
      </div>
    </motion.div>
  );
};
