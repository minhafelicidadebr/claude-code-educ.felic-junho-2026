/**
 * useGroRoadmap — fonte única de verdade do Roteiro de Execução GRO.
 *
 * Reúne os sinais reais (org, campanha, respondentes k≥5, motores, ações) e
 * devolve o roteiro já computado pela lógica pura de @/lib/nr1/gro-roadmap.
 * Consumido pelo roteiro completo (GroExecutionRoadmap) e pelo card compacto
 * do Centro de Comando — mesma computação, zero divergência.
 */
import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { useOrganization } from '@/hooks/useOrganization';
import { useNr1Campaigns } from '@/hooks/useNr1Campaigns';
import { useComplianceScore } from '@/hooks/useComplianceScore';
import { useNR1ActionPlans } from '@/hooks/useNR1ActionPlans';
import { useProductAnalytics } from '@/hooks/useProductAnalytics';
import { ALL_COPSOQ_SURVEY_IDS, ANONYMIZATION_MIN_N } from '@/lib/copsoq-constants';
import { groMilestoneEvents } from '@/lib/analytics/groFunnel';
import {
  computeGroRoadmap,
  roadmapProgress,
  currentStep,
  type GroStep,
} from '@/lib/nr1/gro-roadmap';

export interface GroRoadmapState {
  steps: GroStep[];
  progress: { done: number; total: number; pct: number };
  next: GroStep | null;
}

export function useGroRoadmap(): GroRoadmapState {
  const { user } = useSupabaseAuth();
  const { org } = useOrganization();
  const campaigns = useNr1Campaigns(org?.id ?? null);
  const compliance = useComplianceScore();
  const actions = useNR1ActionPlans(user?.schoolId ?? null);

  // Respondentes ÚNICOS COPSOQ — sinal preciso do passo "escuta com k≥5".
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
    documentsGenerated: 0, // conservador: o relatório é a chamada de ação, nunca falso-done
  });

  // Emite os marcos do funil GRO para cada passo concluído. trackEvent deduplica
  // por usuário+evento, então é seguro chamar a cada render (dispara 1x/sessão).
  const { trackEvent } = useProductAnalytics();
  const milestonesKey = groMilestoneEvents(steps).join(',');
  useEffect(() => {
    for (const event of milestonesKey ? milestonesKey.split(',') : []) {
      void trackEvent(event, { source: 'gro_roadmap' });
    }
  }, [milestonesKey, trackEvent]);

  return {
    steps,
    progress: roadmapProgress(steps),
    next: currentStep(steps),
  };
}
