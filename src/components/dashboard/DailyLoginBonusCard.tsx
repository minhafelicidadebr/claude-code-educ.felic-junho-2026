import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDailyLoginBonus, BONUS_SCHEDULE } from '@/hooks/useDailyLoginBonus';
import { useReducedMotion, safeTransition } from '@/hooks/useReducedMotion';
import { Gift, Zap, Coins, Gem, Package, Check, Sparkles, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export const DailyLoginBonusCard: React.FC = () => {
  const { claimed, loading, claimBonus, currentDay } = useDailyLoginBonus();
  const prefersReduced = useReducedMotion();
  const [showReward, setShowReward] = useState(false);
  const [reward, setReward] = useState<Awaited<ReturnType<typeof claimBonus>> | null>(null);

  const handleClaim = async () => {
    const result = await claimBonus();
    if (result?.success) {
      setReward(result);
      setShowReward(true);
      toast.success(`+${result.xp} XP e +${result.coins} Moedas!`, {
        description: result.day ? BONUS_SCHEDULE[result.day - 1]?.label : undefined,
      });
    } else if (result?.error === 'already_claimed') {
      toast.info('Bônus de hoje já coletado!');
    }
  };

  if (loading) return null;

  return (
    <Card className="relative overflow-hidden border-primary/20 bg-gradient-to-br from-card to-primary/5">
      <div className="p-5">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-xl bg-primary/15">
            <Gift className="h-5 w-5 text-primary" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-bold text-foreground text-sm">Bônus Diário</h3>
            <p className="text-xs text-muted-foreground">Dia {currentDay} de 7</p>
          </div>
        </div>

        {/* Progress dots */}
        <div className="flex gap-1.5 mb-4" role="progressbar" aria-valuenow={currentDay} aria-valuemin={1} aria-valuemax={7} aria-label={`Dia ${currentDay} de 7 do bônus semanal`}>
          {BONUS_SCHEDULE.map((day, i) => (
            <div
              key={i}
              className={cn(
                'flex-1 h-2 rounded-full transition-all',
                i < currentDay && claimed ? 'bg-primary' :
                i < currentDay - 1 ? 'bg-primary/60' :
                i === currentDay - 1 && !claimed ? 'bg-primary/40 animate-pulse' :
                'bg-muted'
              )}
              title={`Dia ${i + 1}: ${day.xp} XP + ${day.coins} Moedas`}
            />
          ))}
        </div>

        {/* Today's reward preview */}
        <div className="flex items-center gap-4 mb-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><Zap className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />{BONUS_SCHEDULE[currentDay - 1]?.xp} XP</span>
          <span className="flex items-center gap-1"><Coins className="h-3.5 w-3.5 text-yellow-500" aria-hidden="true" />{BONUS_SCHEDULE[currentDay - 1]?.coins}</span>
          {BONUS_SCHEDULE[currentDay - 1]?.loot && (
            <span className="flex items-center gap-1"><Package className="h-3.5 w-3.5 text-purple-400" aria-hidden="true" />Loot</span>
          )}
          {(BONUS_SCHEDULE[currentDay - 1] as { gems?: number } | undefined)?.gems && (
            <span className="flex items-center gap-1"><Gem className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />Gem</span>
          )}
        </div>

        {claimed ? (
          <div className="flex items-center justify-center gap-2 py-2 text-sm text-primary font-semibold">
            <Check className="h-4 w-4" aria-hidden="true" /> Coletado hoje!
          </div>
        ) : (
          <Button
            onClick={handleClaim}
            disabled={loading}
            className="w-full gap-2 bg-gradient-to-r from-primary to-accent hover:brightness-95"
            aria-label={`Coletar bônus do dia ${currentDay}: ${BONUS_SCHEDULE[currentDay - 1]?.xp} XP e ${BONUS_SCHEDULE[currentDay - 1]?.coins} moedas`}
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Coletar Bônus
          </Button>
        )}
      </div>

      {/* Reward celebration */}
      <AnimatePresence>
        {showReward && reward && (
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={safeTransition(prefersReduced, { type: 'spring', damping: 15 })}
            className="absolute inset-0 bg-card/95 backdrop-blur flex flex-col items-center justify-center z-10"
            onClick={() => setShowReward(false)}
            role="dialog"
            aria-label="Recompensa coletada"
          >
            <Sparkles className="h-10 w-10 text-primary mb-3" aria-hidden="true" />
            <p className="font-bold text-lg text-foreground">Dia {reward.day}!</p>
            <p className="text-primary font-semibold">+{reward.xp} XP • +{reward.coins} Moedas</p>
            {(reward.gems ?? 0) > 0 && <p className="text-cyan-400 text-sm mt-1">+{reward.gems} Gem 💎</p>}
            {reward.loot_box && <p className="text-purple-400 text-sm mt-1">Loot Box {reward.loot_box}! 🎁</p>}
            <p className="text-xs text-muted-foreground mt-3">Toque para fechar</p>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
};
