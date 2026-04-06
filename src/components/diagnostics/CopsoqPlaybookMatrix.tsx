import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  getMatrixLookup,
  getMatrixSummaries,
  getInterventionsForFactor,
  getInterventionsForDriver,
  prioritizeInterventions,
  STRENGTH_LABELS,
  COPSOQ_DRIVER_MATRIX,
  INTERVENTION_CATALOG,
  type MatrixCell,
  type InterventionProposal,
  type CorrelationStrength,
} from '@/lib/copsoq-playbook-matrix';
import { WELLBEING_DRIVERS } from '@/lib/wellbeing-drivers-data';
import { COPSOQ_FACTORS, type CopsoqFactor } from '@/lib/copsoq-data';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Grid3X3,
  Lightbulb,
  ChevronDown,
  ChevronRight,
  Clock,
  DollarSign,
  Target,
  BookOpen,
  Shield,
  Zap,
  Users,
  ArrowRight,
  Beaker,
  Sparkles,
  TrendingUp,
  AlertTriangle,
} from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

// ============================================
// TYPES
// ============================================
interface CopsoqPlaybookMatrixProps {
  copsoqScores?: Partial<Record<CopsoqFactor, number>>;
}

// ============================================
// HEATMAP CELL
// ============================================
const HeatmapCell = ({
  cell,
  isSelected,
  onClick,
}: {
  cell: MatrixCell | undefined;
  isSelected: boolean;
  onClick: () => void;
}) => {
  const strength = cell?.strength ?? 0;
  const style = STRENGTH_LABELS[strength];

  const sizeClasses: Record<CorrelationStrength, string> = {
    0: 'opacity-20',
    1: 'opacity-50',
    2: 'opacity-75',
    3: 'opacity-100',
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          onClick={onClick}
          className={`
            w-full aspect-square rounded-md transition-all duration-200 
            ${style.bgColor} ${sizeClasses[strength]}
            ${isSelected ? 'ring-2 ring-primary scale-110 z-10' : 'hover:scale-105'}
            ${strength === 0 ? 'cursor-default' : 'cursor-pointer'}
            flex items-center justify-center text-xs font-bold
          `}
        >
          {strength > 0 && (
            <span className={style.color}>{strength}</span>
          )}
        </button>
      </TooltipTrigger>
      {strength > 0 && cell && (
        <TooltipContent side="top" className="max-w-xs">
          <p className="font-semibold">{style.label}</p>
          <p className="text-xs mt-1 opacity-80">{cell.mechanism}</p>
        </TooltipContent>
      )}
    </Tooltip>
  );
};

// ============================================
// INTERVENTION CARD
// ============================================
const InterventionCard = ({ intervention }: { intervention: InterventionProposal }) => {
  const [isOpen, setIsOpen] = useState(false);

  const evidenceColors = {
    strong: 'bg-emerald-500/20 text-emerald-400',
    moderate: 'bg-amber-500/20 text-amber-400',
    emerging: 'bg-blue-500/20 text-blue-400',
  };

  const timeLabels = { short: '2-4 sem', medium: '1-3 meses', long: '3-6 meses' };
  const costLabels = { low: 'Baixo', medium: 'Médio', high: 'Alto' };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <Card className={`border-border transition-all ${isOpen ? 'ring-1 ring-primary/30' : ''}`}>
          <CollapsibleTrigger className="w-full text-left">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="outline" className="text-[10px] font-mono">
                      {intervention.id}
                    </Badge>
                    <Badge className={evidenceColors[intervention.evidenceLevel]}>
                      {intervention.evidenceLevel === 'strong' ? '🔬 Forte' : intervention.evidenceLevel === 'moderate' ? '📊 Moderada' : '🌱 Emergente'}
                    </Badge>
                    <Badge variant="outline" className="text-[10px]">
                      P{intervention.priority}
                    </Badge>
                  </div>
                  <CardTitle className="text-sm leading-tight">
                    {intervention.title}
                  </CardTitle>
                </div>
                {isOpen ? (
                  <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0 mt-1" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 mt-1" />
                )}
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {timeLabels[intervention.timeframe]}
                </div>
                <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                  <DollarSign className="h-3 w-3" />
                  {costLabels[intervention.cost]}
                </div>
                <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                  <Users className="h-3 w-3" />
                  {intervention.targetAudience.join(', ')}
                </div>
              </div>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="pt-0 space-y-4">
              <p className="text-sm text-muted-foreground">
                {intervention.description}
              </p>

              {/* Drivers linked */}
              <div>
                <p className="text-xs font-semibold text-foreground mb-2 flex items-center gap-1">
                  <Sparkles className="h-3 w-3 text-primary" /> Drivers do Playbook
                </p>
                <div className="flex flex-wrap gap-1">
                  {intervention.driverSlugs.map(slug => {
                    const driver = WELLBEING_DRIVERS.find(d => d.slug === slug);
                    return driver ? (
                      <Badge key={slug} variant="outline" className="text-[10px]">
                        {driver.namePt}
                      </Badge>
                    ) : null;
                  })}
                </div>
              </div>

              {/* COPSOQ factors */}
              <div>
                <p className="text-xs font-semibold text-foreground mb-2 flex items-center gap-1">
                  <Target className="h-3 w-3 text-primary" /> Fatores COPSOQ Impactados
                </p>
                <div className="flex flex-wrap gap-1">
                  {intervention.copsoqFactors.map(f => (
                    <Badge key={f} variant="outline" className={`text-[10px] ${COPSOQ_FACTORS[f].color}`}>
                      {COPSOQ_FACTORS[f].shortName}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Expected Impact */}
              <div className="p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/20">
                <p className="text-xs font-semibold text-emerald-400 mb-1 flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" /> Impacto Esperado
                </p>
                <p className="text-xs text-muted-foreground">{intervention.expectedImpact}</p>
              </div>

              {/* KPIs */}
              <div>
                <p className="text-xs font-semibold text-foreground mb-2">📊 KPIs de Acompanhamento</p>
                <ul className="space-y-1">
                  {intervention.kpis.map((kpi, i) => (
                    <li key={i} className="text-xs text-muted-foreground flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full bg-primary shrink-0" />
                      {kpi}
                    </li>
                  ))}
                </ul>
              </div>

              {/* NR-1 Compliance */}
              <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/20">
                <p className="text-xs font-semibold text-amber-400 mb-1 flex items-center gap-1">
                  <Shield className="h-3 w-3" /> Conformidade NR-1
                </p>
                <ul className="space-y-1">
                  {intervention.nr1Compliance.map((ref, i) => (
                    <li key={i} className="text-[10px] text-muted-foreground">• {ref}</li>
                  ))}
                </ul>
              </div>

              {/* Playbook Reference */}
              <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                <BookOpen className="h-3 w-3 text-primary" />
                <span>Playbook: {intervention.playboookRef}</span>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>
    </motion.div>
  );
};

// ============================================
// MAIN COMPONENT
// ============================================
export const CopsoqPlaybookMatrix: React.FC<CopsoqPlaybookMatrixProps> = ({
  copsoqScores,
}) => {
  const [selectedCell, setSelectedCell] = useState<{ factor: CopsoqFactor; driver: string } | null>(null);
  
  const matrixLookup = useMemo(() => getMatrixLookup(), []);
  const summaries = useMemo(() => getMatrixSummaries(), []);
  
  const prioritizedInterventions = useMemo(() => {
    if (copsoqScores && Object.keys(copsoqScores).length > 0) {
      return prioritizeInterventions(copsoqScores);
    }
    return INTERVENTION_CATALOG.sort((a, b) => b.priority - a.priority);
  }, [copsoqScores]);

  const factors: CopsoqFactor[] = ['satisfaction', 'health', 'demands', 'influence', 'community', 'leadership', 'insecurity'];
  const drivers = WELLBEING_DRIVERS;

  const selectedCellData = selectedCell
    ? matrixLookup[selectedCell.factor]?.[selectedCell.driver]
    : null;

  const selectedInterventions = selectedCell
    ? INTERVENTION_CATALOG.filter(
        i => i.copsoqFactors.includes(selectedCell.factor) || i.driverSlugs.includes(selectedCell.driver)
      )
    : [];

  return (
    <div className="space-y-6">
      <Tabs defaultValue="matrix" className="space-y-6">
        <TabsList className="bg-muted">
          <TabsTrigger value="matrix" className="gap-1">
            <Grid3X3 className="h-3.5 w-3.5" />
            Matriz
          </TabsTrigger>
          <TabsTrigger value="interventions" className="gap-1">
            <Lightbulb className="h-3.5 w-3.5" />
            Intervenções
          </TabsTrigger>
          <TabsTrigger value="summary" className="gap-1">
            <Beaker className="h-3.5 w-3.5" />
            Síntese
          </TabsTrigger>
        </TabsList>

        {/* ─── MATRIX TAB ─── */}
        <TabsContent value="matrix" className="space-y-6">
          <Card className="border-border overflow-hidden">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Grid3X3 className="h-5 w-5 text-primary" />
                Matriz COPSOQ × Playbook Drivers
              </CardTitle>
              <CardDescription>
                Mapeamento científico entre os 7 fatores COPSOQ III e os 12 drivers do Work Wellbeing Playbook 2.0 (Oxford/Indeed).
                Clique em uma célula para ver o mecanismo e intervenções relacionadas.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="w-full">
                <div className="min-w-[800px]">
                  {/* Header row */}
                  <div className="grid gap-1" style={{ gridTemplateColumns: `140px repeat(${drivers.length}, 1fr)` }}>
                    <div className="p-1" /> {/* Empty corner */}
                    {drivers.map(driver => (
                      <div
                        key={driver.slug}
                        className="text-[9px] font-medium text-muted-foreground text-center px-0.5 leading-tight"
                        title={driver.namePt}
                      >
                        {driver.namePt.split(' ')[0]}
                      </div>
                    ))}
                  </div>

                  {/* Data rows */}
                  {factors.map(factor => (
                    <div
                      key={factor}
                      className="grid gap-1 mt-1"
                      style={{ gridTemplateColumns: `140px repeat(${drivers.length}, 1fr)` }}
                    >
                      <div className="flex items-center gap-1 pr-2">
                        <div className={`w-1.5 h-6 rounded-full ${COPSOQ_FACTORS[factor].bgColor.replace('/20', '')}`} />
                        <span className="text-[10px] font-medium text-foreground truncate">
                          {COPSOQ_FACTORS[factor].shortName}
                        </span>
                      </div>
                      {drivers.map(driver => {
                        const cell = matrixLookup[factor]?.[driver.slug];
                        const isSelected = selectedCell?.factor === factor && selectedCell?.driver === driver.slug;
                        return (
                          <HeatmapCell
                            key={`${factor}-${driver.slug}`}
                            cell={cell}
                            isSelected={isSelected}
                            onClick={() => {
                              if (cell && cell.strength > 0) {
                                setSelectedCell(isSelected ? null : { factor, driver: driver.slug });
                              }
                            }}
                          />
                        );
                      })}
                    </div>
                  ))}

                  {/* Legend */}
                  <div className="flex items-center gap-4 mt-4 pt-4 border-t border-border">
                    <span className="text-[10px] text-muted-foreground">Força:</span>
                    {([0, 1, 2, 3] as CorrelationStrength[]).map(s => (
                      <div key={s} className="flex items-center gap-1">
                        <div className={`w-4 h-4 rounded ${STRENGTH_LABELS[s].bgColor}`} />
                        <span className={`text-[10px] ${STRENGTH_LABELS[s].color}`}>
                          {STRENGTH_LABELS[s].label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Selected cell detail */}
          <AnimatePresence>
            {selectedCellData && selectedCell && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <Card className="border-primary/30 bg-gradient-to-br from-card to-primary/5">
                  <CardHeader>
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Zap className="h-4 w-4 text-primary" />
                      {COPSOQ_FACTORS[selectedCell.factor].shortName}
                      <ArrowRight className="h-3 w-3 text-muted-foreground" />
                      {WELLBEING_DRIVERS.find(d => d.slug === selectedCell.driver)?.namePt}
                    </CardTitle>
                    <Badge className={STRENGTH_LABELS[selectedCellData.strength].bgColor + ' ' + STRENGTH_LABELS[selectedCellData.strength].color}>
                      Correlação {STRENGTH_LABELS[selectedCellData.strength].label}
                    </Badge>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <p className="text-xs font-semibold text-foreground mb-1">Mecanismo Científico</p>
                      <p className="text-sm text-muted-foreground">{selectedCellData.mechanism}</p>
                    </div>
                    {selectedCellData.nr1Reference && (
                      <div className="flex items-center gap-2 text-xs text-amber-400">
                        <Shield className="h-3 w-3" />
                        NR-1 Ref: {selectedCellData.nr1Reference}
                      </div>
                    )}
                    {selectedInterventions.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-foreground mb-2">
                          {selectedInterventions.length} Intervenções Relacionadas
                        </p>
                        <div className="space-y-2">
                          {selectedInterventions.slice(0, 3).map(intervention => (
                            <div
                              key={intervention.id}
                              className="p-2 rounded-lg bg-secondary/50 text-xs"
                            >
                              <span className="font-medium text-foreground">{intervention.id}</span>
                              <span className="text-muted-foreground ml-2">{intervention.title}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </TabsContent>

        {/* ─── INTERVENTIONS TAB ─── */}
        <TabsContent value="interventions" className="space-y-4">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-amber-400" />
                Catálogo de Intervenções Baseadas em Evidências
              </CardTitle>
              <CardDescription>
                {copsoqScores && Object.keys(copsoqScores).length > 0
                  ? '🎯 Priorizadas com base nos resultados COPSOQ III da sua organização.'
                  : 'Ordenadas por prioridade estática. Aplique o COPSOQ III para priorização dinâmica.'}
              </CardDescription>
            </CardHeader>
          </Card>

          {copsoqScores && Object.keys(copsoqScores).length > 0 && (
            <Card className="border-amber-500/30 bg-gradient-to-r from-amber-500/5 to-transparent">
              <CardContent className="p-4 flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0" />
                <p className="text-xs text-muted-foreground">
                  <strong className="text-amber-400">Priorização Dinâmica Ativa:</strong> As intervenções estão ordenadas pela fórmula 
                  <code className="mx-1 px-1 py-0.5 bg-muted rounded text-[10px]">
                    P = (prioridade × 0.4 + risco × 0.6) × evidência × viabilidade
                  </code>
                </p>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {prioritizedInterventions.map(intervention => (
              <InterventionCard key={intervention.id} intervention={intervention} />
            ))}
          </div>
        </TabsContent>

        {/* ─── SUMMARY TAB ─── */}
        <TabsContent value="summary" className="space-y-4">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Beaker className="h-5 w-5 text-primary" />
                Síntese por Fator COPSOQ
              </CardTitle>
              <CardDescription>
                Para cada fator de risco psicossocial, os drivers do Playbook com maior correlação e número de intervenções disponíveis.
              </CardDescription>
            </CardHeader>
          </Card>

          <div className="space-y-3">
            {summaries.map((summary, i) => (
              <motion.div
                key={summary.copsoqFactor}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="border-border">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-8 rounded-full ${COPSOQ_FACTORS[summary.copsoqFactor].bgColor.replace('/20', '')}`} />
                        <div>
                          <h4 className="font-semibold text-foreground text-sm">{summary.copsoqFactorName}</h4>
                          <p className="text-[10px] text-muted-foreground">
                            α = {COPSOQ_FACTORS[summary.copsoqFactor].alphaChronbach.toFixed(3)}
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-[10px]">
                        {summary.interventionCount} intervenções
                      </Badge>
                    </div>

                    <div className="space-y-1.5">
                      {summary.topDrivers.map(driver => (
                        <div
                          key={driver.slug}
                          className="flex items-center gap-2"
                        >
                          <div className={`w-6 h-2 rounded-full ${STRENGTH_LABELS[driver.strength].bgColor}`} />
                          <span className="text-xs text-foreground flex-1">{driver.name}</span>
                          <span className={`text-[10px] ${STRENGTH_LABELS[driver.strength].color}`}>
                            {STRENGTH_LABELS[driver.strength].label}
                          </span>
                        </div>
                      ))}
                    </div>

                    {copsoqScores?.[summary.copsoqFactor] && (
                      <div className="mt-3 pt-3 border-t border-border">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-muted-foreground">Score atual</span>
                          <span className="text-sm font-bold text-foreground">
                            {copsoqScores[summary.copsoqFactor]?.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Scientific Footer */}
      <Card className="border-border bg-muted/50">
        <CardContent className="p-4">
          <p className="text-[10px] text-muted-foreground text-center leading-relaxed">
            <strong>Fundamentação:</strong> Matriz construída com base na análise de sobreposição de construtos entre o COPSOQ III 
            (Bounassar, 2024; Kristensen et al., 2005) e o Work Wellbeing Playbook 2.0 (Regier et al., 2025 — Oxford/Indeed). 
            Intervenções referenciadas ao Manual MTE 2026 (GRO/NR-1 Cap. 1.5). 
            Modelo teórico: JD-R (Demerouti, 2001), ERI (Siegrist, 1996), Segurança Psicológica (Edmondson, 1999).
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default CopsoqPlaybookMatrix;
