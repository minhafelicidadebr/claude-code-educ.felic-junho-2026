import React, { useMemo } from 'react';
import { COPSOQ_FACTORS, CopsoqFactor } from '@/lib/copsoq-data';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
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

const ILI_WEIGHTS = { risk: 0.30, impact: 0.25, urgency: 0.20, feasibility: 0.15, evidence: 0.10 };

const FEASIBILITY: Record<string, number> = {
  satisfaction: 0.7, health: 0.8, demands: 0.6, influence: 0.7,
  community: 0.9, leadership: 0.5, insecurity: 0.4,
};

const INTERVENTIONS: Record<string, string[]> = {
  satisfaction: ['Programa de reconhecimento docente', 'Pesquisa de clima trimestral', 'Grupos de escuta ativa'],
  health: ['Pausas ativas orientadas', 'Acesso a suporte de saúde mental', 'Política de desconexão digital'],
  demands: ['Revisão de carga horária', 'Priorização de tarefas com equipe', 'Gestão de conflitos em sala'],
  influence: ['Comitê docente consultivo', 'Espaços de co-decisão pedagógica', 'Autonomia na seleção de práticas'],
  community: ['Rituais de equipe semanais', 'Projetos interdisciplinares', 'Espaço de partilha de práticas'],
  leadership: ['Formação em liderança servidora', 'Feedback 360 semestral', 'Cultura de reconhecimento público'],
  insecurity: ['Clareza sobre contrato e carreira', 'Comunicação transparente da gestão', 'Suporte em transições'],
};

export const ILIBacklog: React.FC<{ schoolId: string; scores: CopsoqScoreRow[] }> = ({ scores }) => {
  const backlog = useMemo(() => {
    return scores
      .filter(s => s.risk_level !== 'low')
      .map(s => {
        const factorKey = s.factor as CopsoqFactor;
        const riskNorm = Math.min(s.avg_score / 100, 1);
        const impactNorm = Math.min(s.respondents / 50, 1);
        const urgency = s.risk_level === 'high' ? 1 : 0.6;
        const feasibility = FEASIBILITY[factorKey] ?? 0.5;
        const alpha = COPSOQ_FACTORS[factorKey]?.alphaChronbach ?? 0.7;
        const evidenceNorm = Math.min(alpha / 0.95, 1);

        const ili = (
          riskNorm * ILI_WEIGHTS.risk +
          impactNorm * ILI_WEIGHTS.impact +
          urgency * ILI_WEIGHTS.urgency +
          feasibility * ILI_WEIGHTS.feasibility +
          evidenceNorm * ILI_WEIGHTS.evidence
        ) * 100;

        return { ...s, factorKey, ili: Math.round(ili), interventions: INTERVENTIONS[factorKey] || [] };
      })
      .sort((a, b) => b.ili - a.ili);
  }, [scores]);

  if (backlog.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <CheckCircle2 className="h-10 w-10 mx-auto mb-3 text-emerald-500 opacity-60" />
        <p className="font-medium">Todos os fatores dentro do padrão. Continue monitorando!</p>
      </div>
    );
  }

  const getPriorityBadge = (ili: number) => {
    if (ili > 70) return <Badge className="bg-rose-500/20 text-rose-400 border-0">Urgente</Badge>;
    if (ili > 40) return <Badge className="bg-amber-500/20 text-amber-400 border-0">Médio</Badge>;
    return <Badge className="bg-muted text-muted-foreground border-0">Baixo</Badge>;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <AlertTriangle className="h-5 w-5 text-amber-500" />
        <h3 className="font-bold text-foreground">Backlog de Intervenção — Índice ILI</h3>
      </div>
      {backlog.map((item, i) => {
        const factorInfo = COPSOQ_FACTORS[item.factorKey];
        return (
          <motion.div
            key={item.factor}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <Card className="border-border">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="font-bold text-foreground">{factorInfo?.name || item.factor}</p>
                    <p className="text-xs text-muted-foreground">Score: {item.avg_score} · ILI: {item.ili}/100</p>
                  </div>
                  {getPriorityBadge(item.ili)}
                </div>
                <Progress
                  value={item.ili}
                  className={`h-2 mb-4 ${item.ili > 70 ? '[&>div]:bg-rose-500' : item.ili > 40 ? '[&>div]:bg-amber-500' : '[&>div]:bg-muted-foreground'}`}
                />
                <div>
                  <p className="text-xs text-muted-foreground font-bold uppercase mb-2">Intervenções sugeridas</p>
                  <ul className="space-y-1">
                    {item.interventions.map((intervention, j) => (
                      <li key={j} className="text-sm text-muted-foreground flex items-start gap-2">
                        <span className="text-primary mt-0.5">•</span> {intervention}
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
};
