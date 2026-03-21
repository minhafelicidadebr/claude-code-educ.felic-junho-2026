// ============================================
// PoesiaPedagogica — Premium Serif Poetry + Ambient Particles + Reflective Journal
// ============================================

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Feather, Sparkles, ChevronDown, BookOpen, PenLine } from 'lucide-react';
import { cn } from '@/lib/utils';

/* ── Ambient Floating Particles ── */
const AmbientParticles: React.FC = () => {
  const particles = useMemo(() => Array.from({ length: 12 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 3 + 1.5,
    dur: Math.random() * 8 + 10,
    delay: Math.random() * 5,
  })), []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
      {particles.map(p => (
        <motion.div key={p.id}
          className="absolute rounded-full bg-amber-400/15"
          style={{ width: p.size, height: p.size, left: `${p.x}%`, top: `${p.y}%` }}
          animate={{ y: [0, -30, 0], opacity: [0, 0.6, 0] }}
          transition={{ duration: p.dur, repeat: Infinity, delay: p.delay }}
        />
      ))}
    </div>
  );
};

interface PoemData {
  titulo: string; autor_referencia?: string; estrofes: string[];
  pratica: { nome: string; duracao: string; passos: string[]; mecanismo: string };
  perguntas: string[];
}

interface PoesiaPedagogicaProps {
  currentModule: string; userName: string;
  onComplete: (xp: number) => void;
  onAskAI: (prompt: string) => void; aiResponse?: string;
}

export const PoesiaPedagogica: React.FC<PoesiaPedagogicaProps> = ({
  currentModule, userName, onComplete, onAskAI, aiResponse,
}) => {
  const [poem, setPoem] = useState<PoemData | null>(null);
  const [revealedStanzas, setRevealedStanzas] = useState(0);
  const [journalAnswers, setJournalAnswers] = useState<string[]>(['', '', '']);
  const [isLoading, setIsLoading] = useState(true);
  const [practiceOpen, setPracticeOpen] = useState(false);

  useEffect(() => {
    const prompt = `Gere um poema pedagógico sobre "${currentModule}" em JSON puro (sem markdown):
{"titulo":"Título poético","autor_referencia":"Inspirado em [autor]","estrofes":["estrofe 1 com 4 versos","estrofe 2","estrofe 3","estrofe 4"],"pratica":{"nome":"Nome da prática","duracao":"10 minutos","passos":["passo 1","passo 2","passo 3"],"mecanismo":"Por que funciona cientificamente"},"perguntas":["Pergunta reflexiva 1?","Pergunta reflexiva 2?","Pergunta reflexiva 3?"]}`;
    onAskAI(prompt);
  }, []);

  useEffect(() => {
    if (!aiResponse) return;
    try {
      const match = aiResponse.match(/\{[\s\S]*\}/);
      if (match) {
        const parsed = JSON.parse(match[0]) as PoemData;
        setPoem(parsed); setIsLoading(false);
        let count = 0;
        const timer = setInterval(() => {
          count++; setRevealedStanzas(count);
          if (count >= (parsed.estrofes?.length || 4)) clearInterval(timer);
        }, 2000);
        return () => clearInterval(timer);
      }
    } catch (e) { console.error('Failed to parse poem JSON:', e); }
  }, [aiResponse]);

  const allRevealed = poem ? revealedStanzas >= (poem.estrofes?.length || 4) : false;
  const hasAnswers = journalAnswers.some(a => a.trim().length > 0);

  /* ── Loading ── */
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-5">
        <motion.div className="relative"
          animate={{ rotate: [0, 5, -5, 0] }} transition={{ duration: 4, repeat: Infinity }}>
          <div className="absolute inset-0 rounded-full bg-amber-400/15 blur-xl" />
          <Feather className="h-12 w-12 text-amber-400 relative z-10" />
        </motion.div>
        <div className="text-center space-y-1">
          <p className="text-sm font-medium text-foreground" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
            Compondo poema...
          </p>
          <p className="text-[11px] text-muted-foreground">A musa da pedagogia inspira versos</p>
        </div>
      </div>
    );
  }

  if (!poem) return null;

  return (
    <div className="max-w-xl mx-auto py-4 space-y-6">
      {/* ── Poem Container ── */}
      <div className="relative bg-gradient-to-b from-amber-950/15 via-card to-card rounded-2xl border border-amber-500/10 overflow-hidden">
        <AmbientParticles />
        {/* Top accent line */}
        <div className="h-0.5 bg-gradient-to-r from-transparent via-amber-500/40 to-transparent" />

        <div className="relative z-10 p-8">
          <Badge variant="outline" className="mb-5 gap-1.5 text-amber-400 border-amber-500/25 bg-amber-500/5">
            <Feather className="h-3 w-3" /> Poesia Pedagógica
          </Badge>

          <h2 className="text-2xl font-bold text-amber-300 text-center mb-1"
            style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
            {poem.titulo}
          </h2>
          {poem.autor_referencia && (
            <p className="text-[11px] text-muted-foreground/60 text-center mb-8 italic">{poem.autor_referencia}</p>
          )}

          {/* Stanzas — verse by verse with stagger */}
          <div className="space-y-8">
            <AnimatePresence>
              {poem.estrofes?.slice(0, revealedStanzas).map((estrofe, idx) => (
                <motion.div key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className="text-center"
                >
                  {estrofe.split('\n').map((verse, vIdx) => (
                    <motion.p key={vIdx}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: vIdx * 0.3, duration: 0.6 }}
                      className="text-base text-foreground/85 leading-loose"
                      style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                    >
                      {verse}
                    </motion.p>
                  ))}
                  {/* Stanza separator */}
                  {idx < (poem.estrofes?.length || 1) - 1 && (
                    <div className="flex justify-center mt-4">
                      <div className="w-6 h-px bg-amber-500/20" />
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Bottom accent */}
        <div className="h-0.5 bg-gradient-to-r from-transparent via-amber-500/20 to-transparent" />
      </div>

      {/* ── Practice Section ── */}
      {allRevealed && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Collapsible open={practiceOpen} onOpenChange={setPracticeOpen}>
            <CollapsibleTrigger className="w-full flex items-center justify-between bg-card rounded-xl border border-border p-4 hover:bg-secondary/40 transition-colors group">
              <span className="text-sm font-medium text-foreground flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary" /> Prática Reflexiva
              </span>
              <motion.div animate={{ rotate: practiceOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              </motion.div>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="bg-card rounded-b-xl border border-t-0 border-border p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-foreground text-sm">{poem.pratica.nome}</h4>
                  <Badge variant="outline" className="text-[10px] gap-1">⏱ {poem.pratica.duracao}</Badge>
                </div>
                <ol className="space-y-2">
                  {poem.pratica.passos?.map((passo, idx) => (
                    <motion.li key={idx} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="flex items-start gap-2.5 text-sm text-muted-foreground">
                      <span className="shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary text-[10px] flex items-center justify-center font-bold mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed">{passo}</span>
                    </motion.li>
                  ))}
                </ol>
                <p className="text-xs text-muted-foreground/70 italic border-l-2 border-primary/20 pl-3 leading-relaxed">
                  🧠 {poem.pratica.mecanismo}
                </p>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </motion.div>
      )}

      {/* ── Journal Questions ── */}
      {allRevealed && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
          className="space-y-4">
          <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
            <PenLine className="h-4 w-4 text-primary" /> Diário Reflexivo
          </h4>
          {poem.perguntas?.map((pergunta, idx) => (
            <motion.div key={idx} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 + idx * 0.1 }}>
              <label className="text-xs italic text-muted-foreground/70 mb-1.5 block">{pergunta}</label>
              <Textarea
                value={journalAnswers[idx] || ''}
                onChange={e => {
                  const updated = [...journalAnswers];
                  updated[idx] = e.target.value;
                  setJournalAnswers(updated);
                }}
                placeholder="Suas reflexões ficam apenas com você..."
                className="min-h-[60px] text-sm bg-secondary/20 border-border/50 focus:border-amber-500/30"
              />
            </motion.div>
          ))}

          <Button onClick={() => onComplete(10)}
            disabled={!hasAnswers}
            className={cn("gap-1.5 w-full transition-all", hasAnswers && "shadow-[0_0_20px_hsl(var(--primary)/0.15)]")}>
            <Sparkles className="h-3.5 w-3.5" /> Concluir Poesia (+10 XP)
          </Button>
        </motion.div>
      )}
    </div>
  );
};
