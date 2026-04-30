/**
 * RiskMatrix5x5 — Matriz de Risco Severidade × Probabilidade
 *
 * Componente premium para visualização da Matriz de Risco 5×5 conforme
 * exigência do GRO/PGR (NR-1 §1.5). Plota itens do Inventário de Risco
 * em grid colorido com bandas Tolerável/Moderado/Substancial/Intolerável.
 *
 * Referências:
 *   [NR-1 §1.5.4.4.4] Critérios de aceitação de risco
 *   [Guia MTE 2026 cap.8] Avaliação e classificação de riscos
 *
 * @author Comitê Interdisciplinar v3.0
 */
import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { ShieldAlert, Activity } from 'lucide-react';

export interface RiskItem {
  id: string;
  copsoqSubscale: string;
  copsoqName: string;
  severidade: 1 | 2 | 3 | 4 | 5;
  probabilidade: 1 | 2 | 3 | 4 | 5;
  gruposExpostos?: string[];
  motorGRO?: 1 | 2 | 3 | 4 | 5;
}

const SEV_LABELS = ['', 'Insignificante', 'Menor', 'Moderada', 'Maior', 'Catastrófica'];
const PROB_LABELS = ['', 'Muito Baixa', 'Baixa', 'Média', 'Alta', 'Muito Alta'];

type Band = 'toleravel' | 'moderado' | 'substancial' | 'intoleravel';

function bandOf(sev: number, prob: number): Band {
  const v = sev * prob;
  if (v <= 4) return 'toleravel';
  if (v <= 9) return 'moderado';
  if (v <= 16) return 'substancial';
  return 'intoleravel';
}

const BAND_STYLE: Record<Band, { bg: string; text: string; label: string; ring: string }> = {
  toleravel: { bg: 'bg-emerald-500/15 hover:bg-emerald-500/25', text: 'text-emerald-700 dark:text-emerald-300', label: 'Tolerável', ring: 'ring-emerald-500/40' },
  moderado: { bg: 'bg-amber-500/15 hover:bg-amber-500/25', text: 'text-amber-700 dark:text-amber-300', label: 'Moderado', ring: 'ring-amber-500/40' },
  substancial: { bg: 'bg-orange-500/20 hover:bg-orange-500/30', text: 'text-orange-700 dark:text-orange-300', label: 'Substancial', ring: 'ring-orange-500/40' },
  intoleravel: { bg: 'bg-rose-500/25 hover:bg-rose-500/35', text: 'text-rose-700 dark:text-rose-300', label: 'Intolerável', ring: 'ring-rose-500/50' },
};

interface Props {
  items?: RiskItem[];
  className?: string;
}

export function RiskMatrix5x5({ items = [], className = '' }: Props) {
  // Agrupa itens por célula (sev, prob)
  const cellMap = useMemo(() => {
    const m = new Map<string, RiskItem[]>();
    for (const it of items) {
      const k = `${it.severidade}-${it.probabilidade}`;
      const arr = m.get(k) ?? [];
      arr.push(it);
      m.set(k, arr);
    }
    return m;
  }, [items]);

  const totals = useMemo(() => {
    const t = { toleravel: 0, moderado: 0, substancial: 0, intoleravel: 0 };
    for (const it of items) t[bandOf(it.severidade, it.probabilidade)]++;
    return t;
  }, [items]);

  return (
    <Card className={`border-border ${className}`}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <ShieldAlert className="h-5 w-5 text-primary" />
          Matriz de Risco Psicossocial 5×5
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Severidade × Probabilidade · [NR-1 §1.5.4.4.4 · Guia MTE 2026 cap.8]
        </p>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Legenda de totais */}
        <div className="flex flex-wrap gap-2">
          {(Object.entries(BAND_STYLE) as [Band, typeof BAND_STYLE[Band]][]).map(([band, style]) => (
            <Badge key={band} variant="outline" className={`${style.text} border-current/30 gap-1.5`}>
              <span className={`inline-block w-2 h-2 rounded-full ${style.bg.replace('hover:bg-', 'bg-').replace('/25', '/60').replace('/30', '/70').replace('/35', '/70').replace('/15', '/60').replace('/20', '/70')}`} />
              {style.label}: <strong>{totals[band]}</strong>
            </Badge>
          ))}
        </div>

        {/* Grid 5×5 */}
        <TooltipProvider delayDuration={150}>
          <div className="flex gap-2">
            {/* Eixo Y · Severidade */}
            <div className="flex flex-col-reverse justify-between pr-1 pb-6">
              <span className="text-[9px] font-semibold text-muted-foreground rotate-[-90deg] origin-bottom-left translate-y-6 whitespace-nowrap">
                ← Severidade
              </span>
              {[1, 2, 3, 4, 5].map((s) => (
                <div key={s} className="h-12 flex items-center text-[10px] text-muted-foreground font-medium pr-1">
                  {s}
                </div>
              ))}
            </div>

            <div className="flex-1 space-y-1">
              {/* Linhas (sev de 5 no topo até 1 embaixo) */}
              {[5, 4, 3, 2, 1].map((sev) => (
                <div key={sev} className="grid grid-cols-5 gap-1">
                  {[1, 2, 3, 4, 5].map((prob) => {
                    const band = bandOf(sev, prob);
                    const style = BAND_STYLE[band];
                    const cellItems = cellMap.get(`${sev}-${prob}`) ?? [];
                    const count = cellItems.length;

                    return (
                      <Tooltip key={prob}>
                        <TooltipTrigger asChild>
                          <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: (5 - sev) * 0.04 + prob * 0.02 }}
                            className={`relative h-12 rounded-md ${style.bg} ${style.text} flex items-center justify-center cursor-pointer transition-all ${count > 0 ? `ring-2 ${style.ring}` : ''}`}
                            tabIndex={0}
                            role="gridcell"
                            aria-label={`Sev ${sev}, Prob ${prob}: ${style.label}, ${count} risco(s)`}
                          >
                            <span className="text-xs font-bold">{sev * prob}</span>
                            {count > 0 && (
                              <span className="absolute top-1 right-1 inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full bg-card border border-border text-[9px] font-bold">
                                {count}
                              </span>
                            )}
                          </motion.div>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="max-w-xs">
                          <div className="space-y-1">
                            <p className="text-xs font-bold">
                              {style.label} ({sev * prob})
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                              Severidade <strong>{SEV_LABELS[sev]}</strong> × Probabilidade <strong>{PROB_LABELS[prob]}</strong>
                            </p>
                            {cellItems.length > 0 && (
                              <ul className="text-[10px] space-y-0.5 mt-1 pt-1 border-t border-border">
                                {cellItems.slice(0, 5).map((it) => (
                                  <li key={it.id} className="flex items-center gap-1">
                                    <Activity className="h-2.5 w-2.5" />
                                    {it.copsoqName}
                                  </li>
                                ))}
                                {cellItems.length > 5 && (
                                  <li className="text-muted-foreground">+{cellItems.length - 5} mais</li>
                                )}
                              </ul>
                            )}
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    );
                  })}
                </div>
              ))}

              {/* Eixo X · Probabilidade */}
              <div className="grid grid-cols-5 gap-1 pt-1">
                {[1, 2, 3, 4, 5].map((p) => (
                  <div key={p} className="text-center text-[10px] text-muted-foreground font-medium">
                    {p}
                  </div>
                ))}
              </div>
              <p className="text-[9px] font-semibold text-muted-foreground text-center pt-0.5">
                Probabilidade →
              </p>
            </div>
          </div>
        </TooltipProvider>

        {/* Empty state */}
        {items.length === 0 && (
          <div className="text-center py-3 px-4 rounded-lg border border-dashed border-border bg-muted/20">
            <p className="text-xs text-muted-foreground">
              Nenhum risco mapeado ainda. Após a primeira campanha COPSOQ II, os fatores em vermelho
              (média ≥ 3,67) serão classificados automaticamente nesta matriz.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default RiskMatrix5x5;
