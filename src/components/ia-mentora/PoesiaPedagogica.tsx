// ============================================
// PoesiaPedagogica — Poema + prática reflexiva
// ============================================

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Feather, Sparkles, ChevronDown, FileText, Loader2 } from 'lucide-react';

interface PoemData {
  titulo: string;
  autor_referencia?: string;
  estrofes: string[];
  pratica: { nome: string; duracao: string; passos: string[]; mecanismo: string };
  perguntas: string[];
}

interface PoesiaPedagogicaProps {
  currentModule: string;
  userName: string;
  onComplete: (xp: number) => void;
  onAskAI: (prompt: string) => void;
  aiResponse?: string;
}

export const PoesiaPedagogica: React.FC<PoesiaPedagogicaProps> = ({
  currentModule, userName, onComplete, onAskAI, aiResponse
}) => {
  const [poem, setPoem] = useState<PoemData | null>(null);
  const [revealedStanzas, setRevealedStanzas] = useState(0);
  const [journalAnswers, setJournalAnswers] = useState<string[]>(['', '', '']);
  const [isLoading, setIsLoading] = useState(true);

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
        setPoem(parsed);
        setIsLoading(false);

        // Progressive reveal
        let count = 0;
        const timer = setInterval(() => {
          count++;
          setRevealedStanzas(count);
          if (count >= (parsed.estrofes?.length || 4)) clearInterval(timer);
        }, 1500);
        return () => clearInterval(timer);
      }
    } catch (e) {
      console.error('Failed to parse poem JSON:', e);
    }
  }, [aiResponse]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4">
        <motion.div animate={{ rotate: [0, 5, -5, 0] }} transition={{ duration: 3, repeat: Infinity }}>
          <Feather className="h-10 w-10 text-amber-400" />
        </motion.div>
        <p className="text-muted-foreground text-sm">Compondo poema...</p>
      </div>
    );
  }

  if (!poem) return null;

  return (
    <div className="max-w-xl mx-auto py-4 space-y-6">
      {/* Poem Container */}
      <div className="bg-amber-950/10 rounded-2xl border border-amber-500/15 p-8">
        <Badge variant="outline" className="mb-4 gap-1.5 text-amber-400 border-amber-500/30">
          <Feather className="h-3 w-3" /> Poesia Pedagógica
        </Badge>

        <h2 className="text-2xl font-bold text-amber-300 text-center mb-2" style={{ fontFamily: 'Georgia, serif' }}>
          {poem.titulo}
        </h2>
        {poem.autor_referencia && (
          <p className="text-xs text-muted-foreground text-center mb-6 italic">{poem.autor_referencia}</p>
        )}

        {/* Stanzas with progressive reveal */}
        <div className="space-y-6">
          <AnimatePresence>
            {poem.estrofes?.slice(0, revealedStanzas).map((estrofe, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="text-center"
              >
                <p className="text-base text-foreground/90 leading-relaxed whitespace-pre-line" style={{ fontFamily: 'Georgia, serif' }}>
                  {estrofe}
                </p>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Practice Section */}
      {revealedStanzas >= (poem.estrofes?.length || 4) && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
          <Collapsible>
            <CollapsibleTrigger className="w-full flex items-center justify-between bg-card rounded-xl border border-border p-4 hover:bg-secondary/50 transition-colors">
              <span className="text-sm font-medium text-foreground">Ver Prática Reflexiva 🕯️</span>
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="bg-card rounded-b-xl border border-t-0 border-border p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-foreground text-sm">{poem.pratica.nome}</h4>
                  <Badge variant="outline" className="text-[10px]">{poem.pratica.duracao}</Badge>
                </div>
                <ol className="space-y-1.5">
                  {poem.pratica.passos?.map((passo, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <span className="shrink-0 w-5 h-5 rounded-full bg-primary/15 text-primary text-[10px] flex items-center justify-center font-bold">{idx + 1}</span>
                      {passo}
                    </li>
                  ))}
                </ol>
                <p className="text-xs text-muted-foreground italic border-l-2 border-primary/30 pl-3">
                  {poem.pratica.mecanismo}
                </p>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </motion.div>
      )}

      {/* Journal Questions */}
      {revealedStanzas >= (poem.estrofes?.length || 4) && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="space-y-4">
          <h4 className="text-sm font-bold text-foreground flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-primary" /> Diário Reflexivo
          </h4>
          {poem.perguntas?.map((pergunta, idx) => (
            <div key={idx}>
              <label className="text-xs italic text-muted-foreground mb-1 block">{pergunta}</label>
              <Textarea
                value={journalAnswers[idx] || ''}
                onChange={e => {
                  const updated = [...journalAnswers];
                  updated[idx] = e.target.value;
                  setJournalAnswers(updated);
                }}
                placeholder="Suas reflexões ficam apenas com você..."
                className="min-h-[60px] text-sm"
              />
            </div>
          ))}

          <Button onClick={() => onComplete(10)} className="gap-1.5 w-full">
            <Sparkles className="h-3.5 w-3.5" /> Concluir Poesia (+10 XP)
          </Button>
        </motion.div>
      )}
    </div>
  );
};
