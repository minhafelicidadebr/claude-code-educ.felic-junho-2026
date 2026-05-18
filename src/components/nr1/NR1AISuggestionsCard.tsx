/**
 * NR1AISuggestionsCard — Fase G
 * Card de sugestões de próximas ações geradas por IA, baseado em
 * scores COPSOQ agregados (N≥5). Apresenta lista priorizada com
 * rationale técnico, evidência esperada e flag de validação humana.
 */
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Loader2, ShieldAlert, Clock, FileCheck2, Wand2, ChevronRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  useNr1ActionSuggestions,
  type Nr1SuggestedAction,
} from '@/hooks/useNr1ActionSuggestions';
import type { CopsoqAggregatedRow } from '@/hooks/useCopsoqAggregated';

const PRIORITY_STYLES: Record<Nr1SuggestedAction['priority'], { bg: string; text: string; label: string }> = {
  critica: { bg: 'bg-red-500/15 border-red-500/40', text: 'text-red-500', label: 'Crítica' },
  alta:    { bg: 'bg-amber-500/15 border-amber-500/40', text: 'text-amber-500', label: 'Alta' },
  media:   { bg: 'bg-yellow-500/15 border-yellow-500/40', text: 'text-yellow-600 dark:text-yellow-400', label: 'Média' },
  baixa:   { bg: 'bg-emerald-500/15 border-emerald-500/40', text: 'text-emerald-500', label: 'Baixa' },
};

const OWNER_LABEL: Record<Nr1SuggestedAction['owner_role'], string> = {
  gestor_escolar: 'Gestor(a) Escolar',
  professor_mentor: 'Professor(a) Mentor(a)',
  rh: 'RH',
  sesmt: 'SESMT',
  direcao: 'Direção',
};

interface Props {
  schoolId: string | null;
  rows: CopsoqAggregatedRow[];
}

export function NR1AISuggestionsCard({ schoolId, rows }: Props) {
  const { suggestions, generate, isGenerating, error } = useNr1ActionSuggestions(schoolId, rows);
  const [expanded, setExpanded] = useState<number | null>(0);

  const usableRows = rows.filter((r) => r.meets_min_n && r.risk_level !== 'low' && r.risk_level !== 'insufficient_n');
  const canRun = !!schoolId && usableRows.length > 0;

  return (
    <Card className="border-amber-300/30 bg-gradient-to-br from-card via-card to-amber-500/[0.04] overflow-hidden">
      <CardContent className="p-5 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shrink-0">
              <Wand2 className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-foreground flex items-center gap-2">
                Próximas ações sugeridas
                <Badge className="bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/40 text-[10px]">
                  ✦ IA
                </Badge>
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Gerado a partir dos scores COPSOQ agregados (N≥5, sem PII) · Prevenção primária
              </p>
            </div>
          </div>
          <Button
            size="sm"
            onClick={() => generate()}
            disabled={!canRun || isGenerating}
            className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white"
          >
            {isGenerating ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Sparkles className="w-4 h-4 mr-1.5" />}
            {suggestions ? 'Regerar' : 'Gerar sugestões'}
          </Button>
        </div>

        {/* States */}
        {!canRun && (
          <div className="text-xs text-muted-foreground bg-muted/40 border border-border rounded-lg p-3">
            Nenhuma subescala COPSOQ em risco médio/alto disponível com N≥5. As sugestões aparecerão quando houver dados suficientes.
          </div>
        )}

        {error && (
          <div className="text-xs text-red-500 bg-red-500/10 border border-red-500/30 rounded-lg p-3">
            Não foi possível gerar sugestões agora. Tente novamente em instantes.
          </div>
        )}

        {suggestions?.summary && (
          <div className="text-sm text-foreground/90 bg-amber-500/[0.08] border border-amber-500/30 rounded-lg p-3 leading-relaxed">
            {suggestions.summary}
          </div>
        )}

        {/* Actions list */}
        {suggestions?.actions && suggestions.actions.length > 0 && (
          <ScrollArea className="max-h-[440px] pr-2">
            <div className="space-y-2">
              <AnimatePresence initial={false}>
                {suggestions.actions.map((a, idx) => {
                  const p = PRIORITY_STYLES[a.priority] ?? PRIORITY_STYLES.media;
                  const isOpen = expanded === idx;
                  return (
                    <motion.div
                      key={`${a.factor}-${idx}`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.04 }}
                      className={`rounded-xl border ${p.bg} overflow-hidden`}
                    >
                      <button
                        onClick={() => setExpanded(isOpen ? null : idx)}
                        className="w-full flex items-start gap-3 p-3 text-left hover:bg-foreground/[0.02] transition"
                      >
                        <div className={`mt-0.5 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide ${p.text} bg-background/60 border border-current/30 shrink-0`}>
                          {p.label}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-semibold text-foreground leading-snug">{a.title}</h4>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-[11px] text-muted-foreground">
                            <span>{a.factor}</span>
                            <span>·</span>
                            <span>{OWNER_LABEL[a.owner_role] ?? a.owner_role}</span>
                            <span>·</span>
                            <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" />{a.horizon_days}d</span>
                            {a.human_validation_required && (
                              <Badge variant="outline" className="text-[9px] border-red-500/40 text-red-500 ml-1">
                                <ShieldAlert className="w-2.5 h-2.5 mr-0.5" /> validação humana
                              </Badge>
                            )}
                          </div>
                        </div>
                        <ChevronRight className={`w-4 h-4 text-muted-foreground transition-transform shrink-0 ${isOpen ? 'rotate-90' : ''}`} />
                      </button>

                      <AnimatePresence>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="px-3 pb-3 border-t border-current/10 overflow-hidden"
                          >
                            <div className="pt-3 space-y-2.5 text-xs text-foreground/80">
                              <div>
                                <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Rationale</span>
                                <p className="mt-0.5 leading-relaxed">{a.rationale}</p>
                              </div>
                              <div>
                                <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Driver Playbook</span>
                                <p className="mt-0.5 leading-relaxed">{a.driver}</p>
                              </div>
                              <div className="flex items-start gap-2 p-2 rounded-lg bg-background/50 border border-border/60">
                                <FileCheck2 className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" />
                                <div>
                                  <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Evidência esperada</span>
                                  <p className="mt-0.5 leading-relaxed">{a.expected_evidence}</p>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </ScrollArea>
        )}

        {suggestions?.skipped && (
          <p className="text-xs text-muted-foreground italic">{suggestions.summary}</p>
        )}

        <p className="text-[10px] text-muted-foreground/80 leading-relaxed pt-2 border-t border-border/40">
          Sugestões geradas por IA são apoio decisório. Validação humana é obrigatória antes de inserir no plano oficial NR-1.
        </p>
      </CardContent>
    </Card>
  );
}
