// ============================================
// SimuladorDecisoes — Cenários com consequências
// ============================================

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Gamepad2, Brain, BookOpen, MessageSquare, ArrowRight, Loader2, RotateCcw, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

type SimStage = 'loading' | 'cenario' | 'choices' | 'reveal' | 'reflection';

interface Choice { id: string; text: string; strategy?: string }
interface RevealData {
  consequencias: string;
  mecanismo: string;
  referencia: string;
  perspectiva: string;
  reflexao: string;
}

interface SimuladorDecisoesProps {
  userName: string;
  userRole: string;
  currentModule: string;
  onComplete: (xp: number) => void;
  onAskAI: (prompt: string) => void;
  aiResponse?: string;
}

export const SimuladorDecisoes: React.FC<SimuladorDecisoesProps> = ({
  userName, userRole, currentModule, onComplete, onAskAI, aiResponse
}) => {
  const [stage, setStage] = useState<SimStage>('loading');
  const [cenario, setCenario] = useState('');
  const [choices, setChoices] = useState<Choice[]>([]);
  const [selectedChoice, setSelectedChoice] = useState<Choice | null>(null);
  const [reveal, setReveal] = useState<RevealData | null>(null);
  const [reflection, setReflection] = useState('');
  const [revealedSections, setRevealedSections] = useState(0);
  const [awaitingReveal, setAwaitingReveal] = useState(false);

  // Request scenario on mount
  useEffect(() => {
    const prompt = `Crie um cenário de simulação para um(a) ${userRole} no tema "${currentModule}".
Responda SOMENTE em JSON puro (sem markdown):
{"cenario":"É segunda-feira. ${userName}, você... (2 parágrafos descritivos e envolventes)","choices":[{"id":"A","text":"...","strategy":"..."},{"id":"B","text":"...","strategy":"..."},{"id":"C","text":"...","strategy":"..."},{"id":"D","text":"...","strategy":"..."}]}`;
    onAskAI(prompt);
  }, []);

  // Parse AI responses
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
            setTimeout(() => setStage('choices'), 2000);
          }
        }
      } else if (awaitingReveal) {
        const match = aiResponse.match(/\{[\s\S]*\}/);
        if (match) {
          const parsed = JSON.parse(match[0]);
          setReveal(parsed);
          setStage('reveal');
          setAwaitingReveal(false);
          // Progressive reveal
          let i = 0;
          const timer = setInterval(() => {
            i++;
            setRevealedSections(i);
            if (i >= 5) clearInterval(timer);
          }, 600);
        }
      }
    } catch (e) {
      console.error('Failed to parse simulator JSON:', e);
    }
  }, [aiResponse]);

  const handleChoice = (choice: Choice) => {
    setSelectedChoice(choice);
    setAwaitingReveal(true);
    const prompt = `O usuário escolheu a opção ${choice.id}: "${choice.text}".
Responda SOMENTE em JSON puro:
{"consequencias":"2 parágrafos narrativos das consequências","mecanismo":"Qual conceito psicológico PERMA+V explica isso","referencia":"Autor + ano (ex: Seligman, 2011)","perspectiva":"O que outra escolha traria de diferente","reflexao":"Uma pergunta reflexiva para ${userName} sobre sua realidade"}`;
    onAskAI(prompt);
    setStage('loading');
  };

  if (stage === 'loading' && !cenario) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4">
        <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
          <Gamepad2 className="h-10 w-10 text-violet-400" />
        </motion.div>
        <p className="text-muted-foreground text-sm">Criando cenário...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4 py-4">
      {/* Scenario Header */}
      <Badge variant="outline" className="gap-1.5">
        <Gamepad2 className="h-3 w-3" /> Simulação · {currentModule}
      </Badge>

      {/* Scenario Text */}
      {cenario && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-gradient-to-br from-card to-violet-900/10 border border-violet-500/20 rounded-2xl p-6"
        >
          <p className="text-sm text-foreground leading-relaxed whitespace-pre-line">{cenario}</p>
        </motion.div>
      )}

      {/* Choices */}
      {stage === 'choices' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 gap-3">
          {choices.map(choice => (
            <motion.button
              key={choice.id}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => handleChoice(choice)}
              className="w-full text-left p-4 rounded-xl border border-border hover:border-violet-500/50 hover:bg-violet-500/5 transition-all flex items-start gap-3"
            >
              <span className="shrink-0 w-8 h-8 rounded-lg bg-violet-500/15 text-violet-400 flex items-center justify-center font-bold text-sm">
                {choice.id}
              </span>
              <span className="text-sm text-foreground">{choice.text}</span>
            </motion.button>
          ))}
        </motion.div>
      )}

      {/* Loading reveal */}
      {stage === 'loading' && cenario && (
        <div className="flex items-center justify-center py-8 gap-3">
          <Loader2 className="h-5 w-5 animate-spin text-violet-400" />
          <span className="text-sm text-muted-foreground">Analisando consequências...</span>
        </div>
      )}

      {/* Reveal */}
      {stage === 'reveal' && reveal && (
        <div className="space-y-3">
          {revealedSections >= 1 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-card border border-border rounded-xl p-4">
              <p className="text-xs font-bold text-foreground mb-1">📖 Consequências</p>
              <p className="text-sm text-muted-foreground leading-relaxed">{reveal.consequencias}</p>
            </motion.div>
          )}
          {revealedSections >= 2 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="border-l-2 border-sky-400 bg-sky-500/5 rounded-r-xl p-4">
              <div className="flex items-center gap-2 mb-1">
                <Brain className="h-3.5 w-3.5 text-sky-400" />
                <p className="text-xs font-bold text-sky-400">Mecanismo Psicológico</p>
              </div>
              <p className="text-sm text-muted-foreground">{reveal.mecanismo}</p>
            </motion.div>
          )}
          {revealedSections >= 3 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <span className="font-mono text-xs bg-secondary rounded px-2 py-1 text-muted-foreground">
                📚 {reveal.referencia}
              </span>
            </motion.div>
          )}
          {revealedSections >= 4 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-card border border-border rounded-xl p-4">
              <p className="text-xs font-bold text-foreground mb-1">🔄 Perspectiva alternativa</p>
              <p className="text-sm text-muted-foreground">{reveal.perspectiva}</p>
            </motion.div>
          )}
          {revealedSections >= 5 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
              <p className="text-sm italic text-muted-foreground mb-3">{reveal.reflexao}</p>
              <Textarea
                value={reflection}
                onChange={e => setReflection(e.target.value)}
                placeholder="Suas reflexões ficam apenas com você..."
                className="min-h-[80px] text-sm"
              />
              <div className="flex gap-2 mt-3">
                <Button size="sm" onClick={() => { onComplete(12); setStage('reflection'); }} className="gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" /> Concluir (+12 XP)
                </Button>
                <Button size="sm" variant="outline" onClick={() => {
                  setCenario('');
                  setChoices([]);
                  setReveal(null);
                  setSelectedChoice(null);
                  setRevealedSections(0);
                  setStage('loading');
                  const prompt = `Crie um NOVO cenário de simulação DIFERENTE para ${userRole} no tema "${currentModule}". JSON puro: {"cenario":"...","choices":[...]}`;
                  onAskAI(prompt);
                }} className="gap-1.5">
                  <RotateCcw className="h-3.5 w-3.5" /> Nova Simulação
                </Button>
              </div>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
};
