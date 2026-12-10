// ============================================
// FlashcardDeck — Premium 3D Flip + SM-2 + Mastery Meter
// ============================================

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PERMA_CONFIG } from '@/lib/gamification-data';
import { BookOpen, RotateCcw, Zap, Sparkles, GraduationCap, Layers } from 'lucide-react';
import { cn } from '@/lib/utils';
import { onActivateKey } from "@/lib/a11y/activate-on-key";

interface Flashcard {
  id: string; front: string; back: string;
  example: string; permaLink: string;
  nextReview?: string; interval: number;
}

interface FlashcardDeckProps {
  currentModule: string; userName: string;
  onAskAI: (prompt: string) => void;
  onXpGain?: (xp: number) => void;
  aiResponse?: string;
}

type EaseLevel = 'again' | 'hard' | 'good' | 'easy';

const EASE_CONFIG: Record<EaseLevel, { label: string; emoji: string; days: number; gradient: string; ring: string }> = {
  again: { label: 'De novo', emoji: '🔴', days: 1, gradient: 'from-red-500/20 to-red-600/10 border-red-500/30 hover:border-red-400/50', ring: 'ring-red-500/30' },
  hard:  { label: 'Difícil', emoji: '🟡', days: 3, gradient: 'from-amber-500/20 to-amber-600/10 border-amber-500/30 hover:border-amber-400/50', ring: 'ring-amber-500/30' },
  good:  { label: 'Bom', emoji: '🟢', days: 7, gradient: 'from-emerald-500/20 to-emerald-600/10 border-emerald-500/30 hover:border-emerald-400/50', ring: 'ring-emerald-500/30' },
  easy:  { label: 'Fácil', emoji: '⭐', days: 21, gradient: 'from-primary/20 to-primary/10 border-primary/30 hover:border-primary/50', ring: 'ring-primary/30' },
};

/* ── Mastery Ring SVG ── */
const MasteryRing: React.FC<{ reviewed: number; total: number }> = ({ reviewed, total }) => {
  const pct = total > 0 ? (reviewed / total) * 100 : 0;
  const r = 20; const circ = 2 * Math.PI * r;
  return (
    <div className="flex items-center gap-2">
      <svg width="48" height="48" className="rotate-[-90deg]">
        <circle cx="24" cy="24" r={r} fill="none" stroke="hsl(var(--border))" strokeWidth="3" />
        <motion.circle cx="24" cy="24" r={r} fill="none"
          stroke="hsl(var(--primary))" strokeWidth="3" strokeLinecap="round"
          strokeDasharray={circ}
          animate={{ strokeDashoffset: circ - (pct / 100) * circ }}
          transition={{ duration: 0.5 }}
        />
      </svg>
      <div>
        <p className="text-xs font-bold text-foreground tabular-nums">{reviewed}/{total}</p>
        <p className="text-[10px] text-muted-foreground">revisados</p>
      </div>
    </div>
  );
};

export const FlashcardDeck: React.FC<FlashcardDeckProps> = ({
  currentModule, userName, onAskAI, onXpGain, aiResponse,
}) => {
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [reviewedCount, setReviewedCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [totalCards, setTotalCards] = useState(0);

  useEffect(() => {
    const storageKey = `rbe_flashcards_${currentModule}`;
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Flashcard[];
        const now = new Date().toISOString();
        const dueCards = parsed.filter(c => !c.nextReview || c.nextReview <= now);
        if (dueCards.length > 0) {
          setCards(dueCards); setTotalCards(dueCards.length); setIsLoading(false); return;
        }
      } catch { /* ignore */ }
    }
    const prompt = `Gere 8 flashcards sobre "${currentModule}" em JSON puro (sem markdown):
[{"id":"f1","front":"Conceito em 1 frase","back":"Explicação clara","example":"Exemplo prático","permaLink":"P - Emoções Positivas"}]
Responda SOMENTE com o JSON array.`;
    onAskAI(prompt);
  }, [currentModule]);

  useEffect(() => {
    if (!aiResponse || cards.length > 0) return;
    try {
      const match = aiResponse.match(/\[[\s\S]*\]/);
      if (match) {
        const parsed = (JSON.parse(match[0]) as Omit<Flashcard, 'interval'>[]).map((c) => ({ ...c, interval: 1 }));
        setCards(parsed); setTotalCards(parsed.length); setIsLoading(false);
        localStorage.setItem(`rbe_flashcards_${currentModule}`, JSON.stringify(parsed));
      }
    } catch (e) { console.error('Failed to parse flashcard JSON:', e); }
  }, [aiResponse]);

  const currentCard = cards[currentIndex];
  const pillarKey = currentCard?.permaLink?.charAt(0) || 'P';
  const pillarConfig = PERMA_CONFIG[pillarKey];

  const handleRate = (ease: EaseLevel) => {
    if (!currentCard) return;
    const config = EASE_CONFIG[ease];
    const nextReview = new Date();
    nextReview.setDate(nextReview.getDate() + config.days);

    const updatedCards = cards.map(c =>
      c.id === currentCard.id ? { ...c, interval: config.days, nextReview: nextReview.toISOString() } : c
    );
    const storageKey = `rbe_flashcards_${currentModule}`;
    const allCards = JSON.parse(localStorage.getItem(storageKey) || '[]') as Flashcard[];
    const merged = allCards.map(c => updatedCards.find(u => u.id === c.id) || c);
    localStorage.setItem(storageKey, JSON.stringify(merged));

    setReviewedCount(p => p + 1);
    onXpGain?.(3);
    setIsFlipped(false);

    if (currentIndex + 1 < cards.length) {
      setTimeout(() => setCurrentIndex(p => p + 1), 250);
    } else {
      setCards([]);
    }
  };

  /* ── Loading ── */
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-5">
        <motion.div className="relative" animate={{ rotateY: [0, 180, 360] }} transition={{ duration: 2.5, repeat: Infinity }}>
          <div className="absolute inset-0 rounded-xl bg-primary/15 blur-lg" />
          <Layers className="h-12 w-12 text-primary relative z-10" />
        </motion.div>
        <p className="text-sm text-muted-foreground">Preparando flashcards...</p>
      </div>
    );
  }

  /* ── Complete ── */
  if (cards.length === 0) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="text-center py-12 space-y-5 max-w-sm mx-auto">
        <div className="relative mx-auto w-20 h-20 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-primary/10 animate-pulse" />
          <GraduationCap className="h-10 w-10 text-primary relative z-10" />
        </div>
        <h3 className="text-xl font-bold text-foreground">Revisão Completa! 🎉</h3>
        <div className="bg-card border border-border rounded-xl p-4 space-y-1">
          <p className="text-2xl font-bold text-xp tabular-nums">+{reviewedCount * 3} XP</p>
          <p className="text-xs text-muted-foreground">{reviewedCount} cards revisados</p>
        </div>
        <Button variant="outline" onClick={() => {
          localStorage.removeItem(`rbe_flashcards_${currentModule}`);
          setIsLoading(true); setReviewedCount(0); setCurrentIndex(0);
          const prompt = `Gere 8 flashcards NOVOS sobre "${currentModule}" em JSON puro:
[{"id":"f1","front":"...","back":"...","example":"...","permaLink":"..."}]`;
          onAskAI(prompt);
        }} className="gap-1.5">
          <RotateCcw className="h-3.5 w-3.5" /> Novo Deck
        </Button>
      </motion.div>
    );
  }

  if (!currentCard) return null;

  /* ── Card View ── */
  return (
    <div className="max-w-md mx-auto py-4 space-y-5">
      {/* Header with mastery ring */}
      <div className="flex items-center justify-between">
        <MasteryRing reviewed={reviewedCount} total={totalCards} />
        <Badge className="bg-xp/15 text-xp border-xp/30 gap-1 text-[10px]">
          <Zap className="h-3 w-3" /> +{reviewedCount * 3} XP
        </Badge>
      </div>

      {/* Progress dots */}
      <div className="flex gap-1 justify-center">
        {Array.from({ length: totalCards }).map((_, i) => (
          <motion.div key={i}
            className={cn("h-1.5 rounded-full transition-all duration-300",
              i < reviewedCount ? "bg-primary w-4" :
              i === currentIndex ? "bg-primary/50 w-3" : "bg-border w-1.5"
            )} />
        ))}
      </div>

      {/* 3D Flashcard */}
      <div className="relative w-full aspect-[4/3] cursor-pointer select-none"
        style={{ perspective: '1200px' }}
        role="button" tabIndex={0} aria-pressed={isFlipped}
        aria-label={isFlipped ? 'Mostrar pergunta' : 'Virar cartão e ver resposta'}
        onKeyDown={onActivateKey(() => setIsFlipped(!isFlipped))}
        onClick={() => setIsFlipped(!isFlipped)}>
        <motion.div
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.55, type: 'spring', stiffness: 200, damping: 25 }}
          style={{ transformStyle: 'preserve-3d' }}
          className="relative w-full h-full"
        >
          {/* Front */}
          <div className="absolute inset-0 rounded-2xl border border-border overflow-hidden"
            style={{ backfaceVisibility: 'hidden' }}>
            <div className="absolute inset-0 bg-gradient-to-br from-card via-card to-primary/[0.08]" />
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/50 via-accent/30 to-transparent" />
            <div className="relative h-full flex flex-col items-center justify-center p-6 text-center">
              {pillarConfig && (
                <Badge className={cn("mb-4 text-[10px]", pillarConfig.bgColor, pillarConfig.color)}>
                  {pillarConfig.label}
                </Badge>
              )}
              <p className="text-lg font-bold text-foreground leading-relaxed">{currentCard.front}</p>
              <motion.p className="text-[10px] text-muted-foreground/60 mt-6 flex items-center gap-1"
                animate={{ opacity: [0.4, 0.8, 0.4] }} transition={{ duration: 2, repeat: Infinity }}>
                <RotateCcw className="h-2.5 w-2.5" /> Toque para virar
              </motion.p>
            </div>
          </div>

          {/* Back */}
          <div className="absolute inset-0 rounded-2xl border border-border overflow-hidden"
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
            <div className="absolute inset-0 bg-gradient-to-br from-card via-card to-emerald-500/[0.06]" />
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500/50 via-primary/30 to-transparent" />
            <div className="relative h-full flex flex-col justify-center p-6 overflow-y-auto">
              <p className="text-sm text-foreground leading-relaxed mb-4">{currentCard.back}</p>
              <div className="bg-secondary/40 rounded-xl p-3 border border-border/50">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">💡 Exemplo</p>
                <p className="text-xs text-foreground/80 leading-relaxed">{currentCard.example}</p>
              </div>
              <Badge variant="outline" className="mt-3 self-start text-[10px]">{currentCard.permaLink}</Badge>
            </div>
          </div>
        </motion.div>
      </div>

      {/* SM-2 Rating Buttons */}
      <AnimatePresence>
        {isFlipped && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
            className="grid grid-cols-4 gap-2">
            {(Object.entries(EASE_CONFIG) as [EaseLevel, typeof EASE_CONFIG[EaseLevel]][]).map(([key, config], idx) => (
              <motion.button key={key}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06 }}
                onClick={(e) => { e.stopPropagation(); handleRate(key); }}
                className={cn(
                  "flex flex-col items-center gap-1 py-3 px-2 rounded-xl border bg-gradient-to-b transition-all active:scale-95",
                  config.gradient
                )}
              >
                <span className="text-lg leading-none">{config.emoji}</span>
                <span className="text-[10px] font-medium text-foreground">{config.label}</span>
                <span className="text-[9px] text-muted-foreground">{config.days}d</span>
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
