import React from 'react';
import { motion } from 'framer-motion';
import { useActiveSeason } from '@/hooks/useActiveSeason';
import { Shield, Swords, BookOpen, Sparkles, AlertTriangle, Flame } from 'lucide-react';
import { cn } from '@/lib/utils';

const ANTAGONISTS: Record<string, { name: string; icon: React.ReactNode; description: string; color: string; combatPhrase: string }> = {
  'ruido': { name: 'O Ruído', icon: <AlertTriangle className="h-5 w-5" />, description: 'Excesso de informação e sobrecarga que paralisa a ação', color: 'text-destructive', combatPhrase: 'Pausar não é parar. É cuidar.' },
  'desanimo': { name: 'O Desânimo', icon: <Shield className="h-5 w-5" />, description: 'Sensação de impotência que sussurra "não adianta"', color: 'text-amber-400', combatPhrase: 'Cada passo conta. Nenhum esforço é perdido.' },
  'comparacao': { name: 'A Comparação', icon: <Swords className="h-5 w-5" />, description: 'Competição destrutiva que corrói autoestima', color: 'text-purple-400', combatPhrase: 'Minha escola tem forças únicas.' },
  'conflito': { name: 'O Conflito', icon: <Flame className="h-5 w-5" />, description: 'Violência e fragmentação que destroem vínculos', color: 'text-red-400', combatPhrase: 'Conflito faz parte. Violência, não.' },
  'fadiga': { name: 'A Fadiga', icon: <AlertTriangle className="h-5 w-5" />, description: 'Cansaço crônico que consome energia vital', color: 'text-orange-400', combatPhrase: 'Descanso é resistência.' },
  'desconfianca': { name: 'A Desconfiança', icon: <Shield className="h-5 w-5" />, description: 'Barreira entre escola, família e comunidade', color: 'text-slate-400', combatPhrase: 'Abrir a porta é o primeiro ato de coragem.' },
};

const PHASE_NARRATIVE: Record<string, { title: string; quote: string; icon: React.ReactNode }> = {
  'mensurar': { title: 'O Espelho da Rede', quote: 'Para cuidar, é preciso enxergar.', icon: <BookOpen className="h-5 w-5" /> },
  'educar': { title: 'A Academia da Rede', quote: 'Conhecimento que transforma vira prática que liberta.', icon: <Sparkles className="h-5 w-5" /> },
  'transformar': { title: 'Mãos à Obra', quote: 'Pequenas ações, grande impacto.', icon: <Swords className="h-5 w-5" /> },
  'evoluir': { title: 'O Conselho da Rede', quote: 'O que cresce, se mede. O que se mede, se governa.', icon: <Shield className="h-5 w-5" /> },
};

export const SeasonNarrativeCard: React.FC = () => {
  const { season } = useActiveSeason();

  if (!season) return null;

  const phase = PHASE_NARRATIVE[season.phase] || PHASE_NARRATIVE['mensurar'];
  const antagonist = season.antagonist ? ANTAGONISTS[season.antagonist] : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-card to-secondary/50 rounded-2xl border border-border overflow-hidden"
    >
      {/* Phase header */}
      <div className="p-5 pb-3">
        <div className="flex items-center gap-2 mb-2">
          <div className="p-1.5 rounded-lg bg-primary/10 text-primary">{phase.icon}</div>
          <span className="text-[10px] font-bold text-primary uppercase tracking-widest">
            Capítulo {season.chapter_number || 1} — {season.phase}
          </span>
        </div>
        <h3 className="text-lg font-bold text-foreground font-display">
          {season.chapter_title || phase.title}
        </h3>
        <p className="text-sm text-muted-foreground italic mt-1">"{phase.quote}"</p>
      </div>

      {/* Antagonist */}
      {antagonist && (
        <div className="mx-5 mb-5 p-4 rounded-xl bg-destructive/5 border border-destructive/20">
          <div className="flex items-center gap-3 mb-2">
            <div className={cn("p-2 rounded-lg bg-destructive/10", antagonist.color)}>
              {antagonist.icon}
            </div>
            <div>
              <p className="text-xs font-bold text-destructive uppercase tracking-wider">Antagonista Ativo</p>
              <p className="font-bold text-foreground">{antagonist.name}</p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mb-2">{antagonist.description}</p>
          <p className="text-xs font-bold text-primary italic">⚡ "{antagonist.combatPhrase}"</p>
        </div>
      )}
    </motion.div>
  );
};
