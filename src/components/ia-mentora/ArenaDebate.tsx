// ============================================
// ArenaDebate — Debate socrático mapeado
// ============================================

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Swords, Send, Loader2, ArrowRight, Brain } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DebateMap {
  userPosition: string;
  mainArg: string;
  counterArg: string;
  tension: string;
  insight: string;
}

interface DebateEntry {
  rodada: number;
  tipo: 'tese' | 'user' | 'ia' | 'mapa';
  texto: string;
}

interface ArenaDebateProps {
  currentModule: string;
  userName: string;
  onComplete: (xp: number) => void;
  onAskAI: (prompt: string) => void;
  aiResponse?: string;
}

export const ArenaDebate: React.FC<ArenaDebateProps> = ({
  currentModule, userName, onComplete, onAskAI, aiResponse
}) => {
  const [rodada, setRodada] = useState(0);
  const [entries, setEntries] = useState<DebateEntry[]>([]);
  const [userInput, setUserInput] = useState('');
  const [mapaDebate, setMapaDebate] = useState<DebateMap | null>(null);
  const [isWaitingAI, setIsWaitingAI] = useState(true);
  const [isComplete, setIsComplete] = useState(false);

  // Generate thesis
  useEffect(() => {
    const prompt = `Gere uma tese controversa mas educativa sobre "${currentModule}" para debate socrático.
Responda SOMENTE o texto da tese, sem JSON, sem aspas.`;
    onAskAI(prompt);
  }, []);

  // Handle AI responses
  useEffect(() => {
    if (!aiResponse) return;

    if (rodada === 0 && entries.length === 0) {
      // First response = thesis
      setEntries([{ rodada: 0, tipo: 'tese', texto: aiResponse.trim() }]);
      setRodada(1);
      setIsWaitingAI(false);
      return;
    }

    if (rodada >= 5) {
      // Final round - parse debate map
      try {
        const match = aiResponse.match(/\{[\s\S]*\}/);
        if (match) {
          const map = JSON.parse(match[0]) as DebateMap;
          setMapaDebate(map);
          setIsComplete(true);
        }
      } catch {
        setEntries(prev => [...prev, { rodada, tipo: 'ia', texto: aiResponse.trim() }]);
        setIsComplete(true);
      }
      setIsWaitingAI(false);
      return;
    }

    // Normal round - IA response
    setEntries(prev => [...prev, { rodada, tipo: 'ia', texto: aiResponse.trim() }]);
    setRodada(prev => prev + 1);
    setIsWaitingAI(false);
  }, [aiResponse]);

  const handleSubmit = () => {
    if (!userInput.trim() || isWaitingAI) return;

    setEntries(prev => [...prev, { rodada, tipo: 'user', texto: userInput.trim() }]);
    setIsWaitingAI(true);

    const nextRodada = rodada + 1;
    if (nextRodada >= 5) {
      // Request map
      const allArgs = entries.filter(e => e.tipo === 'user').map(e => e.texto).join('; ');
      const prompt = `Rodada final do debate sobre "${currentModule}". Argumento do usuário: "${userInput.trim()}". Histórico dos argumentos do usuário: "${allArgs}".
Gere o mapa do debate em JSON puro:
{"userPosition":"posição principal do usuário","mainArg":"argumento mais forte","counterArg":"contra-argumento mais relevante","tension":"ponto de tensão principal","insight":"insight pedagógico sobre o tema"}`;
      onAskAI(prompt);
      setRodada(nextRodada);
    } else {
      const prompt = `Debate socrático sobre "${currentModule}", rodada ${rodada} de 5.
O usuário disse: "${userInput.trim()}".
Responda com um questionamento socrático ou contra-argumento. Seja provocativo mas respeitoso. 2-3 frases máximo.`;
      onAskAI(prompt);
    }
    setUserInput('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4 py-4">
      {/* Main Area */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1.5">
            <Swords className="h-3 w-3" /> Arena de Debate
          </Badge>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map(r => (
              <div key={r} className={cn(
                "w-2 h-2 rounded-full",
                r <= rodada ? "bg-primary" : "bg-muted"
              )} />
            ))}
          </div>
          <span className="text-xs text-muted-foreground">Rodada {Math.min(rodada, 5)}/5</span>
        </div>

        {/* Entries */}
        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
          <AnimatePresence>
            {entries.map((entry, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "rounded-xl p-4 border",
                  entry.tipo === 'tese' && "bg-rose-500/10 border-rose-500/30 italic text-center",
                  entry.tipo === 'user' && "bg-primary/10 border-primary/30 ml-8",
                  entry.tipo === 'ia' && "bg-card border-border mr-8"
                )}
              >
                {entry.tipo === 'tese' && (
                  <p className="text-xs font-bold text-rose-400 mb-1">📜 Tese</p>
                )}
                {entry.tipo === 'user' && (
                  <p className="text-[10px] font-bold text-primary mb-1">{userName} · R{entry.rodada}</p>
                )}
                {entry.tipo === 'ia' && (
                  <p className="text-[10px] font-bold text-muted-foreground mb-1">🧠 Sócrates IA · R{entry.rodada}</p>
                )}
                <p className="text-sm text-foreground leading-relaxed">{entry.texto}</p>
              </motion.div>
            ))}
          </AnimatePresence>

          {isWaitingAI && (
            <div className="flex items-center gap-2 py-3 px-4">
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Pensando...</span>
            </div>
          )}
        </div>

        {/* Input */}
        {!isComplete && !isWaitingAI && rodada > 0 && rodada <= 5 && (
          <div className="flex gap-2">
            <Textarea
              value={userInput}
              onChange={e => setUserInput(e.target.value)}
              placeholder="Seu argumento..."
              className="min-h-[60px] text-sm"
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(); } }}
            />
            <Button size="icon" aria-label="Enviar argumento" onClick={handleSubmit} disabled={!userInput.trim()} className="shrink-0 h-14 w-14">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        )}

        {isComplete && (
          <Button onClick={() => onComplete(12)} className="gap-1.5">
            Concluir Debate (+12 XP) <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>

      {/* Debate Map Panel */}
      <Card className="h-fit sticky top-4">
        <CardContent className="p-4 space-y-3">
          <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
            <Brain className="h-3.5 w-3.5 text-primary" /> Mapa do Debate
          </h4>

          {mapaDebate ? (
            <div className="space-y-2.5">
              {[
                { label: 'Sua Posição', text: mapaDebate.userPosition, color: 'bg-primary' },
                { label: 'Argumento Forte', text: mapaDebate.mainArg, color: 'bg-emerald-500' },
                { label: 'Contra-argumento', text: mapaDebate.counterArg, color: 'bg-rose-500' },
                { label: 'Tensão', text: mapaDebate.tension, color: 'bg-amber-500' },
                { label: 'Insight', text: mapaDebate.insight, color: 'bg-violet-500' },
              ].map(item => (
                <div key={item.label} className="flex items-start gap-2">
                  <div className={cn("w-2 h-2 rounded-full mt-1.5 shrink-0", item.color)} />
                  <div>
                    <p className="text-[10px] font-bold text-muted-foreground">{item.label}</p>
                    <p className="text-xs text-foreground line-clamp-2">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground italic">
              O mapa será gerado ao final das 5 rodadas
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
