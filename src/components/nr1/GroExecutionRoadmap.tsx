/**
 * GroExecutionRoadmap — Roteiro de Execução do ciclo GRO (educ.felic).
 *
 * Inspirado no roadmap operacional do app-lente01, adaptado às 4 lentes e ao
 * schema real. Mostra onde a escola está no ciclo NR-1 e qual a próxima ação,
 * com estado derivado de DADOS REAIS (org, campanha, respostas k≥5, motores,
 * ações). Lógica pura e invariantes em @/lib/nr1/gro-roadmap.
 */
import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { useOrganization } from '@/hooks/useOrganization';
import { useNr1Campaigns } from '@/hooks/useNr1Campaigns';
import { useComplianceScore } from '@/hooks/useComplianceScore';
import { useNR1ActionPlans } from '@/hooks/useNR1ActionPlans';
import { ALL_COPSOQ_SURVEY_IDS, ANONYMIZATION_MIN_N } from '@/lib/copsoq-constants';
import { computeGroRoadmap, roadmapProgress, currentStep, type GroStepStatus } from '@/lib/nr1/gro-roadmap';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Check, Circle, Lock, ArrowRight, Route } from 'lucide-react';

const STATUS_RING: Record<GroStepStatus, string> = {
  done: 'bg-emerald-500 text-white border-emerald-500',
  current: 'bg-primary text-primary-foreground border-primary ring-2 ring-primary/30',
  blocked: 'bg-muted text-muted-foreground border-border',
  pending: 'bg-card text-muted-foreground border-border',
};

const LENS_LABEL: Record<string, string> = {
  mensurar: 'Mensurar', entender: 'Entender', transformar: 'Transformar', governar: 'Governar',
};

export const GroExecutionRoadmap: React.FC = () => {
  const { user } = useSupabaseAuth();
  const { org } = useOrganization();
  const campaigns = useNr1Campaigns(org?.id ?? null);
  const compliance = useComplianceScore();
  const actions = useNR1ActionPlans(user?.schoolId ?? null);

  // Respondentes ÚNICOS COPSOQ — sinal preciso para o passo "escuta com k≥5".
  const respondents = useQuery({
    queryKey: ['copsoq-respondents', org?.id ?? 'none'],
    queryFn: async () => {
      const { data } = await supabase
        .from('diagnostic_results')
        .select('user_id')
        .in('survey_id', ALL_COPSOQ_SURVEY_IDS as unknown as string[])
        .limit(1000);
      return new Set((data ?? []).map((r) => r.user_id)).size;
    },
    staleTime: 5 * 60 * 1000,
  });

  const steps = computeGroRoadmap({
    hasOrg: !!org,
    campaignCount: campaigns.data?.length ?? 0,
    responsesMeetK: (respondents.data ?? 0) >= ANONYMIZATION_MIN_N,
    riskComputed: compliance.hasData,
    actionsDefined: actions.isMock ? 0 : actions.items.length,
    documentsGenerated: 0, // conservador: o relatório é a chamada de ação, nunca marcado falso-done
  });

  const progress = roadmapProgress(steps);
  const next = currentStep(steps);

  return (
    <Card className="border-primary/30">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Route className="h-5 w-5 text-primary" /> Roteiro de Execução GRO
          <Badge variant="outline" className="ml-auto text-2xs">{progress.done}/{progress.total} · {progress.pct}%</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Progress value={progress.pct} className="h-2" />

        <ol className="space-y-2">
          {steps.map((s) => (
            <li
              key={s.id}
              className={`flex items-start gap-3 rounded-lg border p-3 ${
                s.status === 'current' ? 'border-primary/40 bg-primary/5' : 'border-border'
              }`}
            >
              <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border text-xs font-bold ${STATUS_RING[s.status]}`}>
                {s.status === 'done' ? <Check className="h-4 w-4" />
                  : s.status === 'blocked' ? <Lock className="h-3.5 w-3.5" />
                  : s.status === 'current' ? s.n
                  : <Circle className="h-2.5 w-2.5" />}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className={`text-sm font-semibold ${s.status === 'pending' || s.status === 'blocked' ? 'text-muted-foreground' : 'text-foreground'}`}>
                    {s.title}
                  </p>
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{LENS_LABEL[s.lens]}</span>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">{s.hint}</p>
                {s.guard && (s.status === 'current' || s.status === 'blocked') && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-primary/80">
                    <Lock className="h-3 w-3 shrink-0" /> {s.guard}
                  </p>
                )}
              </div>
              {s.status === 'current' && (
                <Button asChild size="sm" className="shrink-0">
                  <Link to={s.route}>Ir <ArrowRight className="ml-1 h-3.5 w-3.5" /></Link>
                </Button>
              )}
            </li>
          ))}
        </ol>

        {next ? (
          <p className="text-xs text-muted-foreground">
            <strong className="text-foreground">Próxima ação:</strong> {next.title} — {next.hint}
          </p>
        ) : (
          <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
            Ciclo GRO completo neste período. Reavalie no próximo ciclo para manter a evidência viva.
          </p>
        )}
      </CardContent>
    </Card>
  );
};
