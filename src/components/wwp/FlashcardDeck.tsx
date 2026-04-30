/**
 * D2-FLASH · Flashcards com flip 3D + SM-2 (Spaced Repetition)
 * Ciência: Ebbinghaus / Roediger & Karpicke (testing effect)
 */
import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Lucide from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { flashcardsByDriver, sm2, type Flashcard, type SM2State } from '@/lib/wwp/flashcard-bank';
import type { WWPDriver } from '@/lib/wwp/drivers';

type CardState = SM2State & { card: Flashcard; lastQuality?: number };

const QUALITY_LABELS: Array<{ q: 0 | 1 | 2 | 3 | 4 | 5; label: string; tone: string; hint: string }> = [
  { q: 1, label: 'Não lembrei', tone: 'bg-rose-500/10 text-rose-600 border-rose-500/30', hint: 'Recomeça em 1 dia' },
  { q: 3, label: 'Difícil',     tone: 'bg-amber-500/10 text-amber-600 border-amber-500/30', hint: 'Próxima revisão curta' },
  { q: 4, label: 'Bom',         tone: 'bg-sky-500/10 text-sky-600 border-sky-500/30',       hint: 'Intervalo cresce' },
  { q: 5, label: 'Fácil',       tone: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30', hint: 'Maior espaçamento' },
];

export function FlashcardDeck({
  driver,
  onComplete,
  onCancel,
}: {
  driver: WWPDriver;
  onComplete: (mastery: number) => void;
  onCancel: () => void;
}) {
  const initial = useMemo<CardState[]>(
    () =>
      flashcardsByDriver(driver.slug).slice(0, 6).map((c) => ({
        card: c, repetitions: 0, ef: 2.5, intervalDays: 0,
      })),
    [driver.slug],
  );
  const [deck, setDeck] = useState<CardState[]>(initial);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [reviewed, setReviewed] = useState(0);

  const total = deck.length;
  const current = deck[idx];

  function rate(q: 0 | 1 | 2 | 3 | 4 | 5) {
    if (!current) return;
    const next = sm2(current, q);
    const updated: CardState = { ...current, ...next, lastQuality: q };
    const newDeck = [...deck];
    newDeck[idx] = updated;
    setDeck(newDeck);
    setReviewed((r) => r + 1);
    setFlipped(false);
    if (idx + 1 >= total) {
      // calcular mastery: média ponderada das qualidades (3+) sobre total
      const goods = newDeck.filter((c) => (c.lastQuality ?? 0) >= 3).length;
      const mastery = Math.round((goods / total) * 100);
      setTimeout(() => onComplete(mastery), 400);
    } else {
      setIdx(idx + 1);
    }
  }

  if (!current) return null;
  const progress = (reviewed / total) * 100;

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-card to-primary/5">
      <CardContent className="p-5 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-[10px]">
              <Lucide.Layers className="h-3 w-3 mr-1" /> SM-2 Spaced Repetition
            </Badge>
            <Badge variant="secondary" className="text-[10px]">{current.card.tag}</Badge>
          </div>
          <span className="text-[11px] text-muted-foreground">
            {idx + 1} / {total}
          </span>
        </div>
        <Progress value={progress} className="h-1.5" />

        {/* Card flip 3D */}
        <div className="relative h-[260px] [perspective:1200px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${idx}-${flipped ? 'b' : 'f'}`}
              initial={{ rotateY: flipped ? -90 : 90, opacity: 0 }}
              animate={{ rotateY: 0, opacity: 1 }}
              exit={{ rotateY: flipped ? 90 : -90, opacity: 0 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="absolute inset-0 [transform-style:preserve-3d]"
            >
              <Card
                className={`h-full cursor-pointer ${
                  flipped ? 'bg-primary/5 border-primary/40' : 'bg-card border-border'
                }`}
                onClick={() => setFlipped((f) => !f)}
              >
                <CardContent className="h-full p-6 flex flex-col items-center justify-center text-center gap-3">
                  <Badge variant="outline" className="text-[10px]">
                    {flipped ? 'Resposta · aplicação' : 'Pergunta · recupere da memória'}
                  </Badge>
                  <p className="text-base md:text-lg font-medium text-foreground leading-snug max-w-xl">
                    {flipped ? current.card.back : current.card.front}
                  </p>
                  {!flipped && current.card.hint && (
                    <p className="text-[11px] text-muted-foreground italic">💡 {current.card.hint}</p>
                  )}
                  {flipped && (
                    <p className="text-[10px] text-muted-foreground">{current.card.source}</p>
                  )}
                  <p className="text-[10px] text-muted-foreground/70 mt-2">
                    {flipped ? '↑ Clique para voltar' : '↓ Clique para revelar'}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Avaliação SM-2 */}
        {flipped ? (
          <div>
            <p className="text-xs text-muted-foreground mb-2 text-center">
              Como foi recordar? Sua resposta calibra o próximo intervalo de revisão.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {QUALITY_LABELS.map(({ q, label, tone, hint }) => (
                <button
                  key={q}
                  onClick={() => rate(q)}
                  className={`p-2.5 rounded-lg border text-xs font-medium transition-all hover:scale-[1.02] ${tone}`}
                >
                  <div>{label}</div>
                  <div className="text-[10px] opacity-70 mt-0.5">{hint}</div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <Button onClick={() => setFlipped(true)} size="sm">
              <Lucide.Eye className="h-3.5 w-3.5 mr-1.5" /> Revelar resposta
            </Button>
          </div>
        )}

        <div className="flex justify-between pt-1">
          <Button variant="ghost" size="sm" onClick={onCancel} className="text-xs">
            <Lucide.X className="h-3 w-3 mr-1" /> Sair
          </Button>
          <span className="text-[10px] text-muted-foreground self-center">
            EF atual: {current.ef.toFixed(2)} · próx. intervalo: {current.intervalDays}d
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
