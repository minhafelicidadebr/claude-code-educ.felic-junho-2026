import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStreakRepair } from '@/hooks/useStreakRepair';
import { useReducedMotion, safeTransition } from '@/hooks/useReducedMotion';
import { useGamification } from '@/contexts/GamificationContext';
import { Wrench, Coins, AlertTriangle, Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';

export const StreakRepairCard: React.FC = () => {
  const { stats } = useGamification();
  const { repairStreak, getRepairCost, loading } = useStreakRepair();
  const prefersReduced = useReducedMotion();
  const [cost, setCost] = useState(50);
  const [repaired, setRepaired] = useState(false);

  // Only show if streak is broken (streak < longest_streak means it was reset)
  const streakBroken = stats.streak === 0;

  useEffect(() => {
    getRepairCost().then(setCost);
  }, [getRepairCost]);

  const handleRepair = async () => {
    const result = await repairStreak();
    if (result?.success) {
      setRepaired(true);
      toast.success(`Streak restaurado para ${result.streak_restored} dias!`, {
        description: `${result.coins_spent} moedas gastas. ${result.repairs_remaining} reparos restantes este mês.`,
      });
    } else if (result?.error === 'insufficient_coins') {
      toast.error(`Moedas insuficientes! Custo: ${result.cost}`);
    } else if (result?.error === 'max_repairs_reached') {
      toast.error('Limite de reparos alcançado este mês (2/2)');
    }
  };

  if (!streakBroken || repaired) return null;

  return (
    <motion.div
      initial={prefersReduced ? {} : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={safeTransition(prefersReduced)}
    >
      <Card className="border-amber-500/30 bg-gradient-to-br from-card to-amber-500/5 p-5">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/15 shrink-0">
            <AlertTriangle className="h-5 w-5 text-amber-500" aria-hidden="true" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-foreground text-sm mb-1">Streak Perdido!</h3>
            <p className="text-xs text-muted-foreground mb-3">
              Seu streak foi reiniciado. Repare-o agora para manter seu progresso!
            </p>
            <Button
              onClick={handleRepair}
              disabled={loading}
              variant="outline"
              className="w-full gap-2 border-amber-500/40 hover:bg-amber-500/10"
              aria-label={`Reparar streak por ${cost} moedas`}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <Wrench className="h-4 w-4" />
                  Reparar por <Coins className="h-3.5 w-3.5 text-yellow-500 mx-1" aria-hidden="true" /> {cost}
                </>
              )}
            </Button>
            <p className="text-[10px] text-muted-foreground mt-2 text-center">
              Máx. 2 reparos/mês • Custo aumenta a cada uso
            </p>
          </div>
        </div>
      </Card>
    </motion.div>
  );
};
