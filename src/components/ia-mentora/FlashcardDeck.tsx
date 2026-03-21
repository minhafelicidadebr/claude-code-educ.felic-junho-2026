// ============================================
// FlashcardDeck — Spaced Repetition SM-2 simplificado
// ============================================

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { PERMA_CONFIG } from '@/lib/gamification-data';
import { BookOpen, RotateCcw, Zap, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Flashcard {
  id: string;
  front: string;
  back: string;
  example: string;
  permaLink: string;
  nextReview?: string;
  interval: number;
}

interface FlashcardDeckProps {
  currentModule: string;
  userName: string;
  onAskAI: (prompt: string) => void;
  onXpGain?: (xp: number) => void;
  aiResponse?: string;
}

type EaseLevel = 'again' | 'hard' | 'good' | 'easy';

const EASE_CONFIG: Record<EaseLevel, { label: string; emoji: string; days: number; color: string }> = {
  again: { label: 'De novo', emoji: '❌', days: 1, color: 'text-red-400 border-red-500/30 hover:bg-red-500/10' },
  hard: { label: 'Difícil', emoji: '😐', days: 3, color: 'text-amber-400 border-amber-500/30 hover:bg-amber-500/10' },
  good: { label: 'Bom', emoji: '👍', days: 7, color: 'text-green-400 border-green-500/30 hover:bg-green-500/10' },
  easy: { label: 'Fácil', emoji: '⭐', days: 21, color: 'text-primary border-primary/30 hover:bg-primary/10' },
};

export const FlashcardDeck: React.FC<FlashcardDeckProps> = ({
  currentModule, userName, onAskAI, onXpGain, aiResponse
}) => {
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [reviewedCount, setReviewedCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Load from localStorage or request from AI
  useEffect(() => {
    const storageKey = `rbe_flashcards_${currentModule}`;
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Flashcard[];
        // Filter cards due for review
        const now = new Date().toISOString();
        const dueCards = parsed.filter(c => !c.nextReview || c.nextReview <= now);
        if (dueCards.length > 0) {
          setCards(dueCards);
          setIsLoading(false);
          return;
        }
      } catch { /* ignore */ }
    }

    const prompt = `Gere 8 flashcards sobre "${currentModule}" em JSON puro (sem markdown):
[{"id":"f1","front":"Conceito em 1 frase","back":"Explicação clara","example":"Exemplo prático","permaLink":"P - Emoções Positivas"}]
Responda SOMENTE com o JSON array.`;
    onAskAI(prompt);
  }, [currentModule]);

  // Parse AI response
  useEffect(() => {
    if (!aiResponse || cards.length > 0) return;
    try {
      const match = aiResponse.match(/\[[\s\S]*\]/);
      if (match) {
        const parsed = JSON.parse(match[0]).map((c: any) => ({ ...c, interval: 1 }));
        setCards(parsed);
        setIsLoading(false);

        // Save to localStorage
        localStorage.setItem(`rbe_flashcards_${currentModule}`, JSON.stringify(parsed));
      }
    } catch (e) {
      console.error('Failed to parse flashcard JSON:', e);
    }
  }, [aiResponse]);

  const currentCard = cards[currentIndex];

  const handleRate = (ease: EaseLevel) => {
    if (!currentCard) return;
    const config = EASE_CONFIG[ease];
    const nextReview = new Date();
    nextReview.setDate(nextReview.getDate() + config.days);

    // Update card
    const updatedCards = cards.map(c =>
      c.id === currentCard.id ? { ...c, interval: config.days, nextReview: nextReview.toISOString() } : c
    );

    // Save to localStorage
    const storageKey = `rbe_flashcards_${currentModule}`;
    const allCards = JSON.parse(localStorage.getItem(storageKey) || '[]') as Flashcard[];
    const merged = allCards.map(c => updatedCards.find(u => u.id === c.id) || c);
    localStorage.setItem(storageKey, JSON.stringify(merged));

    setReviewedCount(prev => prev + 1);
    onXpGain?.(3);
    setIsFlipped(false);

    if (currentIndex + 1 < cards.length) {
      setTimeout(() => setCurrentIndex(prev => prev + 1), 200);
    } else {
      setCards([]);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4">
        <motion.div animate={{ rotateY: [0, 180, 360] }} transition={{ duration: 2, repeat: Infinity }}>
          <BookOpen className="h-10 w-10 text-primary" />
        </motion.div>
        <p className="text-muted-foreground text-sm">Preparando flashcards...</p>
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="text-center py-12 space-y-4">
        <BookOpen className="h-12 w-12 text-primary mx-auto" />
        <h3 className="text-lg font-bold text-foreground">Revisão Completa! 🎉</h3>
        <p className="text-sm text-muted-foreground">
          Você revisou {reviewedCount} cards e ganhou <span className="font-bold text-xp">+{reviewedCount * 3} XP</span>
        </p>
        <Button variant="outline" onClick={() => {
          localStorage.removeItem(`rbe_flashcards_${currentModule}`);
          setIsLoading(true);
          setReviewedCount(0);
          setCurrentIndex(0);
          const prompt = `Gere 8 flashcards NOVOS sobre "${currentModule}" em JSON puro:
[{"id":"f1","front":"...","back":"...","example":"...","permaLink":"..."}]`;
          onAskAI(prompt);
        }} className="gap-1.5">
          <RotateCcw className="h-3.5 w-3.5" /> Novo Deck
        </Button>
      </div>
    );
  }

  if (!currentCard) return null;

  // Extract PERMA pillar letter from permaLink
  const pillarKey = currentCard.permaLink?.charAt(0) || 'P';
  const pillarConfig = PERMA_CONFIG[pillarKey];

  return (
    <div className="max-w-md mx-auto py-4 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Badge variant="outline" className="text-[10px] gap-1">
          <BookOpen className="h-3 w-3" /> Card {currentIndex + 1} de {cards.length}
        </Badge>
        <span className="text-xs text-muted-foreground">
          {reviewedCount} revisados · <span className="text-xp font-bold">+{reviewedCount * 3} XP</span>
        </span>
      </div>

      <Progress value={((currentIndex) / cards.length) * 100} className="h-1.5" />

      {/* Flashcard with 3D flip */}
      <div className="relative w-full h-64 cursor-pointer" style={{ perspective: '1000px' }} onClick={() => setIsFlipped(!isFlipped)}>
        <motion.div
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.5 }}
          style={{ transformStyle: 'preserve-3d' }}
          className="relative w-full h-full"
        >
          {/* Front */}
          <div
            className="absolute inset-0 bg-gradient-to-br from-card to-primary/10 rounded-2xl border border-border p-6 flex flex-col items-center justify-center text-center"
            style={{ backfaceVisibility: 'hidden' }}
          >
            {pillarConfig && (
              <Badge className={cn("mb-4 text-[10px]", pillarConfig.bgColor, pillarConfig.color)}>
                {pillarConfig.label}
              </Badge>
            )}
            <p className="text-lg font-bold text-foreground leading-relaxed">{currentCard.front}</p>
            <p className="text-[10px] text-muted-foreground mt-4">Toque para virar</p>
          </div>

          {/* Back */}
          <div
            className="absolute inset-0 bg-gradient-to-br from-card to-emerald-900/20 rounded-2xl border border-border p-5 flex flex-col justify-center overflow-y-auto"
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
          >
            <p className="text-sm text-foreground leading-relaxed mb-3">{currentCard.back}</p>
            <div className="bg-secondary/50 rounded-lg p-3 border border-border">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Exemplo</p>
              <p className="text-xs text-foreground/80">{currentCard.example}</p>
            </div>
            <Badge variant="outline" className="mt-3 self-start text-[10px]">
              {currentCard.permaLink}
            </Badge>
          </div>
        </motion.div>
      </div>

      {/* Rating buttons (only visible when flipped) */}
      <AnimatePresence>
        {isFlipped && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-4 gap-2"
          >
            {(Object.entries(EASE_CONFIG) as [EaseLevel, typeof EASE_CONFIG[EaseLevel]][]).map(([key, config]) => (
              <Button
                key={key}
                variant="outline"
                size="sm"
                onClick={(e) => { e.stopPropagation(); handleRate(key); }}
                className={cn("flex-col h-auto py-2 gap-0.5", config.color)}
              >
                <span className="text-base">{config.emoji}</span>
                <span className="text-[10px]">{config.label}</span>
                <span className="text-[9px] text-muted-foreground">{config.days}d</span>
              </Button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
