// ============================================
// SimuladorDecisoes — Cinematic Decision Simulator with Progressive Reveal
// ============================================

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Gamepad2, Brain, BookOpen, ArrowRight, Loader2, RotateCcw, Sparkles, Eye, GitBranch, Lightbulb } from 'lucide-react';
import { cn } from '@/lib/utils';

type SimStage = 'loading' | 'cenario' | 'choices' | 'reveal' | 'reflection';

interface Choice { id: string; text: string; strategy?: string }
interface RevealData {
  consequencias: string; mecanismo: string;
  referencia: string; perspectiva: string; reflexao: string;
}

interface SimuladorDecisoesProps {
  userName: string; userRole: string; currentModule: string;
  onComplete: (xp: number) => void;
  onAskAI: (prompt: string) => void; aiResponse?: string;
}

/* Reveal section config */
const REVEAL_SECTIONS = [
  { key: 'consequencias', icon: <Eye className="h-3.5 w-3.5" />, label: 'Consequências', color: 'border-l-violet-400' },
  { key: 'mecanismo', icon: <Brain className="h-3.5 w-3.5" />, label: 'Mecanismo Psicológico', color: 'border-l-sky-400' },
  { key: 'referencia', icon: <BookOpen className="h-3.5 w-3.5" />, label: 'Referência', color: 'border-l-emerald-400' },
  { key: 'perspectiva', icon: <GitBranch className="h-3.5 w-3.5" />, label: 'Caminho Alternativo', color: 'border-l-amber-400' },
  { key: 'reflexao', icon: <Lightbulb className="h-3.5 w-3.5" />, label: 'Reflexão', color: 'border-l-primary' },
] as const;

export const SimuladorDecisoes: React.FC<SimuladorDecisoesProps> = ({
  userName, userRole, currentModule, onComplete, onAskAI, aiResponse,
}) => {
  const [stage, setStage] = useState<SimStage>('loading');
  const [cenario, setCenario] = useState('');
  const [choices, setChoices] = useState<Choice[]>([]);
  const [selectedChoice, setSelectedChoice] = useState<Choice | null>(null);
  const [reveal, setReveal] = useState<RevealData | null>(null);
  const [reflection, setReflection] = useState('');
  const [revealedSections, setRevealedSections] = useState(0);
  const [awaitingReveal, setAwaitingReveal] = useState(false);
  const [hoveredChoice, setHoveredChoice] = useState<string | null>(null);

  useEffect(() => {
    const prompt = `Crie um cenário de simulação para um(a) ${userRole} no tema "${currentModule}".
Responda SOMENTE em JSON puro (sem markdown):
{"cenario":"É segunda-feira. ${userName}, você... (2 parágrafos descritivos e envolventes)","choices":[{"id":"A","text":"...","strategy":"..."},{"id":"B","text":"...","strategy":"..."},{"id":"C","text":"...","strategy":"..."},{"id":"D","text":"...","strategy":"..."}]}`;
    onAskAI(prompt);
  }, []);

  useEffect(() => {
    if (!aiResponse) return;
    try {
      if (stage === 'loading' || stage === 'cenario') {
        const match = aiResponse.match(/\{[\s\S]*\}/);
        if (match) {
          const parsed = JSON.parse(match[0]);
          if (parsed.cenario && parsed.choices) {
            setCenario(parsed.cenario);
            setChoices(parsed.choices);
            setStage('cenario');
            setTimeout(() => setStage('choices'), 1800);
          }
        }
      } else if (awaitingReveal) {
        const match = aiResponse.match(/\{[\s\S]*\}/);
        if (match) {
          const parsed = JSON.parse(match[0]);
          setReveal(parsed); setStage('reveal'); setAwaitingReveal(false);
          let i = 0;
          const timer = setInterval(() => { i++; setRevealedSections(i); if (i >= 5) clearInterval(timer); }, 700);
        }
      }
    } catch (e) { console.error('Failed to parse simulator JSON:', e); }
  }, [aiResponse]);

  const handleChoice = (choice: Choice) => {
    setSelectedChoice(choice); setAwaitingReveal(true);
    const prompt = `O usuário escolheu a opção ${choice.id}: "${choice.text}".
Responda SOMENTE em JSON puro:
{"consequencias":"2 parágrafos narrativos das consequências","mecanismo":"Qual conceito psicológico PERMA+V explica isso","referencia":"Autor + ano (ex: Seligman, 2011)","perspectiva":"O que outra escolha traria de diferente","reflexao":"Uma pergunta reflexiva para ${userName} sobre sua realidade"}`;
    onAskAI(prompt); setStage('loading');
  };

  /* ── Loading (initial) ── */
  if (stage === 'loading' && !cenario) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-5">
        <motion.div className="relative" animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
          <div className="absolute inset-0 rounded-full bg-violet-500/20 blur-xl" />
          <Gamepad2 className="h-12 w-12 text-violet-400 relative z-10" />
        </motion.div>
        <div className="text-center space-y-1">
          <p className="text-sm font-medium text-foreground">Criando cenário</p>
          <p className="text-[11px] text-muted-foreground">Construindo uma simulação imersiva...</p>
        </div>
        <div className="flex gap-1.5">
          {[0, 1, 2].map(i => (
            <motion.div key={i} className="w-2 h-2 rounded-full bg-violet-400"
              animate={{ scale: [1, 1.4, 1] }} transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4 py-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Badge variant="outline" className="gap-1.5 border-violet-500/30 text-violet-400">
          <Gamepad2 className="h-3 w-3" /> Simulação
        </Badge>
        <Badge variant="outline" className="text-[10px]">{currentModule}</Badge>
        {selectedChoice && (
          <Badge className="bg-violet-500/15 text-violet-300 border-violet-500/30 text-[10px] ml-auto">
            Escolha {selectedChoice.id}
          </Badge>
        )}
      </div>

      {/* Scenario with typewriter feel */}
      {cenario && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="relative bg-gradient-to-br from-card via-card to-violet-900/[0.08] border border-violet-500/15 rounded-2xl p-6 overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-violet-500/50 via-primary/30 to-transparent" />
          <p className="text-sm text-foreground leading-relaxed whitespace-pre-line">{cenario}</p>
        </motion.div>
      )}

      {/* Choices with hover strategy reveal */}
      {stage === 'choices' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 gap-2.5">
          {choices.map((choice, idx) => (
            <motion.button key={choice.id}
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.08 }}
              whileHover={{ scale: 1.01, x: 6 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => handleChoice(choice)}
              onMouseEnter={() => setHoveredChoice(choice.id)}
              onMouseLeave={() => setHoveredChoice(null)}
              className="w-full text-left p-4 rounded-xl border border-border hover:border-violet-500/40 bg-card hover:bg-violet-500/[0.04] transition-all group"
            >
              <div className="flex items-start gap-3">
                <span className="shrink-0 w-9 h-9 rounded-lg bg-gradient-to-br from-violet-500/20 to-violet-600/10 text-violet-400 flex items-center justify-center font-bold text-sm border border-violet-500/20 group-hover:border-violet-400/40 transition-colors">
                  {choice.id}
                </span>
                <div className="flex-1 min-w-0">
                  <span className="text-sm text-foreground leading-relaxed">{choice.text}</span>
                  <AnimatePresence>
                    {hoveredChoice === choice.id && choice.strategy && (
                      <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="text-[10px] text-violet-400/70 mt-1.5 italic">
                        Estratégia: {choice.strategy}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.button>
          ))}
        </motion.div>
      )}

      {/* Loading consequence */}
      {stage === 'loading' && cenario && (
        <div className="flex items-center justify-center py-8 gap-3">
          <Loader2 className="h-5 w-5 animate-spin text-violet-400" />
          <span className="text-sm text-muted-foreground">Analisando consequências...</span>
        </div>
      )}

      {/* Progressive Reveal */}
      {stage === 'reveal' && reveal && (
        <div className="space-y-3">
          {REVEAL_SECTIONS.map((section, idx) => {
            if (revealedSections <= idx) return null;
            const value = reveal[section.key as keyof RevealData];

            if (section.key === 'referencia') {
              return (
                <motion.div key={section.key} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}>
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs bg-secondary rounded-lg px-3 py-1.5 text-muted-foreground border border-border">
                    {section.icon} {value}
                  </span>
                </motion.div>
              );
            }

            if (section.key === 'reflexao') {
              return (
                <motion.div key={section.key} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                  className="bg-gradient-to-br from-amber-500/10 to-primary/5 border border-amber-500/20 rounded-xl p-5 space-y-3">
                  <div className="flex items-center gap-2 mb-1">
                    {section.icon}
                    <p className="text-xs font-bold text-amber-400">{section.label}</p>
                  </div>
                  <p className="text-sm italic text-muted-foreground">{value}</p>
                  <Textarea value={reflection} onChange={e => setReflection(e.target.value)}
                    placeholder="Suas reflexões ficam apenas com você..."
                    className="min-h-[80px] text-sm bg-background/50" />
                  <div className="flex gap-2 pt-1">
                    <Button size="sm" onClick={() => { onComplete(12); setStage('reflection'); }} className="gap-1.5">
                      <Sparkles className="h-3.5 w-3.5" /> Concluir (+12 XP)
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => {
                      setCenario(''); setChoices([]); setReveal(null); setSelectedChoice(null);
                      setRevealedSections(0); setHoveredChoice(null); setStage('loading');
                      onAskAI(`Crie um NOVO cenário de simulação DIFERENTE para ${userRole} no tema "${currentModule}". JSON puro: {"cenario":"...","choices":[...]}`);
                    }} className="gap-1.5">
                      <RotateCcw className="h-3.5 w-3.5" /> Nova Simulação
                    </Button>
                  </div>
                </motion.div>
              );
            }

            return (
              <motion.div key={section.key} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className={cn("bg-card border border-border rounded-xl p-4 border-l-2", section.color)}>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-muted-foreground">{section.icon}</span>
                  <p className="text-xs font-bold text-foreground">{section.label}</p>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{value}</p>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};
