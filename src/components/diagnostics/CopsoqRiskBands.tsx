import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { COPSOQ_FACTORS, CopsoqFactor } from '@/lib/copsoq-data';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { AlertTriangle, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { motion } from 'framer-motion';

interface CopsoqScoreRow {
  factor: string;
  avg_score: number;
  respondents: number;
  risk_level: string;
  min_score: number;
  max_score: number;
  std_dev: number;
}

const RISK_DISPLAY: Record<string, { bg: string; text: string; label: string; desc: string; icon: React.ReactNode }> = {
  high: { bg: 'bg-rose-500/20', text: 'text-rose-500', label: 'Alto Risco', desc: 'Intervenção recomendada', icon: <AlertTriangle className="h-4 w-4" /> },
  moderate: { bg: 'bg-amber-500/20', text: 'text-amber-500', label: 'Atenção', desc: 'Monitorar', icon: <AlertCircle className="h-4 w-4" /> },
  low: { bg: 'bg-emerald-500/20', text: 'text-emerald-500', label: 'Adequado', desc: '', icon: <CheckCircle2 className="h-4 w-4" /> },
};

export const CopsoqRiskBands: React.FC<{ schoolId: string; onScoresLoaded?: (scores: CopsoqScoreRow[]) => void }> = ({ schoolId, onScoresLoaded }) => {
  const { data: scores, isLoading } = useQuery({
    queryKey: ['copsoq-school-scores', schoolId],
    queryFn: async () => {
      const { data } = await (supabase as any).rpc('get_copsoq_school_scores', { p_school_id: schoolId });
      const result = data || [];
      onScoresLoaded?.(result);
      return result as CopsoqScoreRow[];
    },
    enabled: !!schoolId,
  });

  if (isLoading) {
    return <div className="space-y-3">{[...Array(7)].map((_, i) => <Skeleton key={i} className="h-16" />)}</div>;
  }

  if (!scores || scores.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <AlertCircle className="h-10 w-10 mx-auto mb-3 opacity-40" />
        <p>Aguardando respostas. Mínimo de 5 respondentes por fator para exibir.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {scores.map((s, i) => {
        const factorKey = s.factor as CopsoqFactor;
        const factorInfo = COPSOQ_FACTORS[factorKey];
        const risk = RISK_DISPLAY[s.risk_level] || RISK_DISPLAY.low;
        const progressValue = Math.min(s.avg_score, 100);

        return (
          <motion.div
            key={s.factor}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="p-4 rounded-xl bg-muted/30 border border-border/50"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className={`p-1.5 rounded-lg ${risk.bg}`}>
                  {risk.icon}
                </div>
                <div>
                  <p className="font-medium text-foreground text-sm">{factorInfo?.name || s.factor}</p>
                  <p className="text-[10px] text-muted-foreground">n={s.respondents}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-foreground text-sm">{s.avg_score}</span>
                <Badge className={`${risk.bg} ${risk.text} border-0 text-[10px]`}>{risk.label}</Badge>
                {factorInfo && (
                  <Tooltip>
                    <TooltipTrigger><Info className="h-3.5 w-3.5 text-muted-foreground" /></TooltipTrigger>
                    <TooltipContent className="max-w-xs text-xs">
                      {factorInfo.interpretation?.moderate || factorInfo.name}
                    </TooltipContent>
                  </Tooltip>
                )}
              </div>
            </div>
            <Progress
              value={progressValue}
              className={`h-2 ${s.risk_level === 'high' ? '[&>div]:bg-rose-500' : s.risk_level === 'moderate' ? '[&>div]:bg-amber-500' : '[&>div]:bg-emerald-500'}`}
            />
          </motion.div>
        );
      })}
    </div>
  );
};
