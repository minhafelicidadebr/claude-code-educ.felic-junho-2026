/**
 * NR1CommandCenter — orquestrador do Centro de Comando NR-1.
 * Junta:
 *  - JourneyConnector (Bem-Estar → Psicossocial → NR-1)
 *  - Próximas melhores ações (motor determinístico)
 *  - Hint de Plano de Ação (Fase C.1)
 *
 * Recebe scores agregados (já vindos da RPC com N≥5) + role + schoolId.
 * Fase B.1 do plano NR-1 Wellbeing OS.
 */
import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ShieldCheck, Info } from 'lucide-react';
import { NR1NextBestActions } from './NR1NextBestActions';
import { NR1JourneyConnector } from './NR1JourneyConnector';
import {
  computeNR1Recommendation,
  type AggregatedCopsoqInput,
  type RecommendationContext,
} from '@/lib/recommendation/nr1PlaybookRecommendationEngine';
import { CONFIDENTIALITY_LABELS } from '@/lib/nr1/confidentialityCopy';

interface Props {
  schoolId: string;
  role: RecommendationContext['role'];
  aggregatedScores: AggregatedCopsoqInput[];
  completedTrails?: string[];
  existingActionIds?: string[];
  onOpenAction?: (actionId: string) => void;
  onPromoteAction?: (
    action: ReturnType<typeof computeNR1Recommendation>['recommendedActions'][number],
  ) => void;
}

export function NR1CommandCenter({
  schoolId,
  role,
  aggregatedScores,
  completedTrails,
  existingActionIds,
  onOpenAction,
  onPromoteAction,
}: Props) {
  const recommendation = useMemo(
    () =>
      computeNR1Recommendation(aggregatedScores, {
        role,
        schoolId,
        completedTrails,
        existingActionIds,
      }),
    [aggregatedScores, role, schoolId, completedTrails, existingActionIds],
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-5"
    >
      {/* Header — abandona "conformidade garantida" */}
      <Card className="border-primary/30 bg-gradient-to-br from-primary/[0.05] via-card to-accent/[0.05]">
        <CardContent className="p-5 flex items-start gap-4">
          <div className="p-3 rounded-xl bg-primary/10">
            <ShieldCheck className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h2 className="text-lg font-bold text-foreground">Centro de Comando NR-1</h2>
              <Badge variant="outline" className="text-[10px]">
                Prontidão NR-1 (não é certificação)
              </Badge>
              <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 text-[10px]">
                {CONFIDENTIALITY_LABELS.short}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed max-w-3xl">
              Visão integrada de risco psicossocial → driver Playbook → ação preventiva → evidência.
              Recomendações são <strong>determinísticas e auditáveis</strong>; nenhuma decisão automática
              substitui revisão humana qualificada (SESMT, médico do trabalho, psicólogo organizacional).
            </p>
          </div>
        </CardContent>
      </Card>

      <NR1JourneyConnector currentStage="nr1" />

      <NR1NextBestActions
        recommendation={recommendation}
        onOpenAction={onOpenAction}
        onPromoteAction={onPromoteAction}
      />

      {/* Transparency footer */}
      <Card className="border-dashed border-border bg-card/60">
        <CardContent className="p-4 flex items-start gap-3">
          <Info className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
          <p className="text-[11px] text-muted-foreground leading-relaxed">
            <strong className="text-foreground">Confidencialidade:</strong>{' '}
            {CONFIDENTIALITY_LABELS.longExplainer}
          </p>
        </CardContent>
      </Card>
    </motion.div>
  );
}
