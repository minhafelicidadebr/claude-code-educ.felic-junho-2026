/**
 * ComplianceMotorPanel — Painel detalhado de um motor GRO
 *
 * Mostra score, componentes ponderados, tendência e alertas para um motor.
 * Substitui valores hardcoded por dados do hook useComplianceScore.
 *
 * @author Comitê Interdisciplinar v3.0
 */
import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus, AlertTriangle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import type { MotorScore, Trend } from '@/hooks/useComplianceScore';

const TrendIcon = ({ t }: { t: Trend }) => {
  if (t === 'up') return <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />;
  if (t === 'down') return <TrendingDown className="h-3.5 w-3.5 text-rose-500" />;
  return <Minus className="h-3.5 w-3.5 text-muted-foreground" />;
};

const trendLabel = (t: Trend) => (t === 'up' ? 'crescendo' : t === 'down' ? 'caindo' : 'estável');

export function ComplianceMotorPanel({ motor }: { motor: MotorScore }) {
  const scoreColor =
    motor.score >= 80 ? 'text-emerald-500' :
    motor.score >= 50 ? 'text-amber-500' : 'text-rose-500';

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Score atual
        </span>
        <div className="flex items-center gap-2">
          <span className={`text-2xl font-bold ${scoreColor}`}>{motor.score}</span>
          <span className="text-xs text-muted-foreground">/ 100</span>
          <Badge variant="outline" className="text-[10px] gap-1">
            <TrendIcon t={motor.tendencia} />
            {trendLabel(motor.tendencia)}
          </Badge>
        </div>
      </div>

      <Progress value={motor.score} className="h-2" />

      <div>
        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">
          Componentes (cálculo ponderado)
        </p>
        <div className="space-y-2">
          {motor.componentes.map((c, i) => (
            <motion.div
              key={c.nome}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              className="rounded-md border border-border/50 bg-card/40 p-2"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-medium text-foreground truncate">{c.nome}</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[10px] text-muted-foreground">peso {Math.round(c.peso * 100)}%</span>
                  <span className="text-xs font-bold text-foreground tabular-nums">{Math.round(c.valor)}</span>
                </div>
              </div>
              <Progress value={c.valor} className="h-1" />
              <p className="text-[9px] text-muted-foreground mt-1 italic">fonte: {c.fonte}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {motor.alertas.length > 0 && (
        <div className="rounded-md border border-amber-500/30 bg-amber-500/5 p-2 space-y-1">
          {motor.alertas.map((a, i) => (
            <div key={i} className="flex items-start gap-1.5 text-[11px] text-amber-700 dark:text-amber-300">
              <AlertTriangle className="h-3 w-3 mt-0.5 shrink-0" />
              <span>{a}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ComplianceMotorPanel;
