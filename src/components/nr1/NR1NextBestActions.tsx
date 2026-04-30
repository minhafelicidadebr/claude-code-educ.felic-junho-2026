/**
 * NR1NextBestActions — Cartões "próximas melhores ações" gerados pelo motor
 * determinístico de recomendação. Sempre acompanhados de:
 *  - rationale auditável
 *  - flag de validação humana quando aplicável
 *  - link para evidência esperada
 *
 * Fase B.1 do plano NR-1 Wellbeing OS.
 */
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertTriangle, ArrowRight, FileCheck, Sparkles, ShieldAlert } from 'lucide-react';
import type { NR1Recommendation } from '@/lib/recommendation/nr1PlaybookRecommendationEngine';

interface Props {
  recommendation: NR1Recommendation;
  /** Abrir o cartão correspondente no board (após promovido) */
  onOpenAction?: (actionId: string) => void;
  /** Abrir diálogo para promover a recomendação a uma ação real persistida */
  onPromoteAction?: (action: NR1Recommendation['recommendedActions'][number]) => void;
}

export function NR1NextBestActions({ recommendation, onOpenAction, onPromoteAction }: Props) {
  const { topDrivers, recommendedActions, humanValidationFlags, engineVersion } = recommendation;

  if (recommendedActions.length === 0) {
    return (
      <Card className="border-dashed border-border bg-card/60">
        <CardContent className="p-6 text-center text-sm text-muted-foreground">
          Sem dados COPSOQ II suficientes (mínimo N≥5) para gerar recomendações neste segmento.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Top Drivers (rationale auditável) */}
      <Card className="border-primary/20 bg-gradient-to-br from-primary/[0.04] via-card to-accent/[0.04]">
        <CardContent className="p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-bold text-foreground">Drivers prioritários nesta janela</h3>
            <Badge variant="outline" className="ml-auto text-[9px]">
              motor v{engineVersion} · determinístico
            </Badge>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            {topDrivers.map((d, i) => (
              <motion.div
                key={d.driverId}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="rounded-xl border border-border bg-card p-3"
              >
                <div className="flex items-baseline justify-between mb-1">
                  <p className="text-xs font-bold text-foreground">{d.driverName}</p>
                  <span className="text-base font-bold text-primary">{d.priorityScore}</span>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed">{d.rationale}</p>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Human-validation flags */}
      {humanValidationFlags.length > 0 && (
        <Card className="border-amber-500/30 bg-amber-500/[0.05]">
          <CardContent className="p-4 space-y-2">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-amber-500" />
              <h4 className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wide">
                Validação humana necessária
              </h4>
            </div>
            <ul className="text-[12px] text-muted-foreground space-y-1.5">
              {humanValidationFlags.map((f) => (
                <li key={f.subscale} className="flex items-start gap-2">
                  <AlertTriangle className="h-3 w-3 text-amber-500 mt-0.5 shrink-0" />
                  <span>
                    {f.reason} <em className="text-foreground/80">→ {f.suggestedRoles.join(' · ')}</em>
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Action cards */}
      <div className="space-y-2">
        <h3 className="text-sm font-bold text-foreground">Próximas melhores ações</h3>
        <div className="grid md:grid-cols-2 gap-3">
          {recommendedActions.map((a, i) => (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="border-border bg-card hover:border-primary/40 transition-colors h-full">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold text-foreground leading-snug">{a.title}</p>
                    <Badge variant="outline" className="text-[9px] shrink-0">
                      prio {a.priority}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{a.description}</p>
                  <div className="flex items-start gap-2 rounded-lg bg-secondary/50 p-2">
                    <FileCheck className="h-3.5 w-3.5 text-emerald-500 mt-0.5 shrink-0" />
                    <p className="text-[11px] text-muted-foreground">
                      <span className="font-semibold text-foreground">Evidência esperada:</span>{' '}
                      {a.expectedEvidence}
                    </p>
                  </div>
                  {a.requiresHumanValidation && (
                    <Badge className="bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30 text-[10px]">
                      <ShieldAlert className="h-3 w-3 mr-1" />
                      requer revisão humana
                    </Badge>
                  )}
                  <div className="flex gap-2">
                    {onPromoteAction && (
                      <Button
                        size="sm"
                        className="flex-1 text-xs"
                        onClick={() => onPromoteAction(a)}
                      >
                        Promover ao Plano
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="flex-1 justify-between text-xs"
                      onClick={() => onOpenAction?.(a.id)}
                    >
                      Ver no Plano <ArrowRight className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
