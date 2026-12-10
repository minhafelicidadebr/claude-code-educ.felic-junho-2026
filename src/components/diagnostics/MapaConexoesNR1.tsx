/**
 * MapaConexoesNR1 — Sankey-like Driver ↔ COPSOQ ↔ FRPRT
 *
 * Visualização do tecido conjuntivo entre os 3 frameworks. Permite ao gestor
 * navegar das demandas/recursos COPSOQ até os fatores legais NR-1, passando
 * pelos drivers de bem-estar do Playbook 2.0.
 *
 * Referências:
 *   [docs/rag/copsoq-playbook-matrix.md]
 *   [docs/ai/super-prompt-nr1-wellbeing-master-v3.md §SEÇÃO 7]
 *
 * @author Comitê Interdisciplinar v3.0
 */
import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import * as LucideIcons from 'lucide-react';
import type { IconRegistry } from '@/lib/icon-registry';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  PLAYBOOK_DRIVERS,
  COPSOQ_DRIVER_NR1_MATRIX,
  subscalesForDriver,
  type FRPRTCategory,
} from '@/lib/driver-copsoq-nr1-map';

const CATEGORY_STYLE: Record<FRPRTCategory, { color: string; bg: string; label: string }> = {
  sobrecarga: { color: 'text-rose-700 dark:text-rose-300', bg: 'bg-rose-500/10', label: 'Sobrecarga' },
  autonomia: { color: 'text-cyan-700 dark:text-cyan-300', bg: 'bg-cyan-500/10', label: 'Autonomia' },
  relacional: { color: 'text-violet-700 dark:text-violet-300', bg: 'bg-violet-500/10', label: 'Relacional' },
  reconhecimento: { color: 'text-amber-700 dark:text-amber-300', bg: 'bg-amber-500/10', label: 'Reconhecimento' },
  organizacao: { color: 'text-blue-700 dark:text-blue-300', bg: 'bg-blue-500/10', label: 'Organização' },
  resultado: { color: 'text-emerald-700 dark:text-emerald-300', bg: 'bg-emerald-500/10', label: 'Resultado' },
};

const Icon = ({ name, className }: { name: string; className?: string }) => {
  const C = (LucideIcons as unknown as IconRegistry)[name];
  return C ? <C className={className} /> : <LucideIcons.Circle className={className} />;
};

interface Props {
  highlightSubscales?: string[]; // subescalas em vermelho — destacar
  className?: string;
}

export function MapaConexoesNR1({ highlightSubscales = [], className = '' }: Props) {
  const [selectedDriver, setSelectedDriver] = useState<number | null>(null);

  const filtered = useMemo(() => {
    if (selectedDriver === null) return COPSOQ_DRIVER_NR1_MATRIX;
    return subscalesForDriver(selectedDriver);
  }, [selectedDriver]);

  const highlightSet = useMemo(() => new Set(highlightSubscales), [highlightSubscales]);

  return (
    <Card className={`border-border ${className}`}>
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <LucideIcons.Network className="h-5 w-5 text-primary" />
              Mapa de Conexões — Bem-Estar × COPSOQ × NR-1
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              12 drivers Playbook 2.0 ↔ 26 subescalas COPSOQ II ↔ Fatores NR-1
            </p>
          </div>
          {selectedDriver !== null && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSelectedDriver(null)}
              className="text-xs"
            >
              <LucideIcons.X className="h-3.5 w-3.5 mr-1" />
              Limpar filtro
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Linha de Drivers (filtros) */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">
            Drivers Playbook 2.0
          </p>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
            {PLAYBOOK_DRIVERS.map((d) => {
              const isActive = selectedDriver === d.id;
              return (
                <motion.button
                  key={d.id}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setSelectedDriver(isActive ? null : d.id)}
                  className={`flex flex-col items-center gap-1 p-2 rounded-lg border transition-all ${
                    isActive
                      ? 'border-primary bg-primary/10 ring-2 ring-primary/30'
                      : 'border-border bg-card hover:border-primary/30'
                  }`}
                  aria-pressed={isActive}
                  aria-label={`Filtrar por driver ${d.name}`}
                >
                  <div className={`p-1.5 rounded-md ${d.bgColor}`}>
                    <Icon name={d.icon} className={`h-3.5 w-3.5 ${d.color}`} />
                  </div>
                  <span className="text-[10px] font-semibold text-foreground text-center leading-tight">
                    {d.name}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Conexões */}
        <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
          {filtered.map((node, idx) => {
            const cat = CATEGORY_STYLE[node.frprtCategory];
            const isHighlighted = highlightSet.has(node.copsoqSubscale);

            return (
              <motion.div
                key={node.copsoqSubscale}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: Math.min(idx * 0.02, 0.4) }}
                className={`rounded-lg border p-3 transition-all ${
                  isHighlighted
                    ? 'border-rose-500/40 bg-rose-500/5 ring-1 ring-rose-500/20'
                    : 'border-border bg-card/60 hover:bg-card'
                }`}
              >
                <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-2">
                  {/* Subescala COPSOQ */}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <Badge variant="outline" className="text-[9px]">COPSOQ</Badge>
                      {isHighlighted && (
                        <Badge className="bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-500/30 text-[9px] gap-1">
                          <LucideIcons.AlertTriangle className="h-2.5 w-2.5" />
                          Crítico
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-foreground mt-0.5 truncate">
                      {node.copsoqName}
                    </p>
                  </div>

                  {/* Drivers */}
                  <div className="flex items-center gap-1 justify-center">
                    <LucideIcons.ArrowRight className="h-3 w-3 text-muted-foreground hidden md:block" />
                    <div className="flex flex-wrap gap-1">
                      {node.drivers.map((dr) => {
                        const driver = PLAYBOOK_DRIVERS.find((d) => d.id === dr.driverId);
                        if (!driver) return null;
                        return (
                          <Badge
                            key={dr.driverId}
                            variant="outline"
                            className={`text-[9px] gap-1 ${driver.color} border-current/30`}
                          >
                            <Icon name={driver.icon} className="h-2.5 w-2.5" />
                            {driver.name}
                            <span className="opacity-60">{Math.round(dr.weight * 100)}%</span>
                          </Badge>
                        );
                      })}
                    </div>
                    <LucideIcons.ArrowRight className="h-3 w-3 text-muted-foreground hidden md:block" />
                  </div>

                  {/* FRPRT */}
                  <div className="min-w-0 md:text-right">
                    <Badge variant="outline" className="text-[9px]">NR-1 FRPRT</Badge>
                    <p className={`text-sm font-semibold mt-0.5 ${cat.color}`}>{node.frprtNR1}</p>
                    <Badge className={`text-[9px] mt-0.5 ${cat.bg} ${cat.color} border-current/20`}>
                      {cat.label}
                    </Badge>
                  </div>
                </div>

                {/* Quest + Intervenção (expandível visualmente) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2 pt-2 border-t border-border/50">
                  <div className="flex items-start gap-1.5 text-[10px] text-muted-foreground">
                    <LucideIcons.User className="h-3 w-3 mt-0.5 shrink-0 text-emerald-500" />
                    <span><strong className="text-foreground">Colaborador:</strong> {node.questSuggestion}</span>
                  </div>
                  <div className="flex items-start gap-1.5 text-[10px] text-muted-foreground">
                    <LucideIcons.Building2 className="h-3 w-3 mt-0.5 shrink-0 text-primary" />
                    <span><strong className="text-foreground">Gestor:</strong> {node.interventionSuggestion}</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-6 px-4 rounded-lg border border-dashed border-border bg-muted/20">
            <p className="text-xs text-muted-foreground">
              Nenhuma conexão encontrada para este filtro.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default MapaConexoesNR1;
