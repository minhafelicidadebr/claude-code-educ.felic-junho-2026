/**
 * FunnelCard — Renderiza qualquer funil de `funnelDefinitions.ts` a partir
 * dos eventos reais em `activation_events`.
 *
 * Conversão calculada usuário-a-usuário (distinct user_id por etapa), não por
 * contagem de linhas — contagem bruta infla etapas repetíveis e mentiria o
 * funil (anti-Goodhart, regra C6/V5).
 */

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingDown } from 'lucide-react';
import type { FunnelDefinition } from '@/lib/analytics/funnelDefinitions';

interface FunnelCardProps {
  funnel: FunnelDefinition;
}

export const FunnelCard: React.FC<FunnelCardProps> = ({ funnel }) => {
  const eventTypes = funnel.steps.map((s) => s.event);

  const { data: stepCounts = [], isLoading } = useQuery({
    queryKey: ['funnel-card', funnel.id],
    staleTime: 60 * 1000,
    queryFn: async () => {
      const { data } = await (supabase as any)
        .from('activation_events')
        .select('event_type, user_id')
        .in('event_type', eventTypes);

      const usersByEvent: Record<string, Set<string>> = {};
      for (const row of (data ?? []) as Array<{ event_type: string; user_id: string }>) {
        (usersByEvent[row.event_type] ??= new Set()).add(row.user_id);
      }
      return funnel.steps.map((step) => ({
        ...step,
        users: usersByEvent[step.event]?.size ?? 0,
      }));
    },
  });

  const first = stepCounts[0]?.users ?? 0;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <TrendingDown className="h-4 w-4 text-primary" />
          {funnel.name}
        </CardTitle>
        <p className="text-xs text-muted-foreground">{funnel.description}</p>
      </CardHeader>
      <CardContent className="space-y-2">
        {isLoading && <p className="text-xs text-muted-foreground">Carregando…</p>}
        {!isLoading && first === 0 && (
          <p className="text-xs text-muted-foreground">
            Sem eventos ainda — o funil aparece quando os primeiros usuários percorrerem a jornada.
          </p>
        )}
        {!isLoading &&
          first > 0 &&
          stepCounts.map((step, i) => {
            const pctOfFirst = Math.round((step.users / first) * 100);
            const prev = i > 0 ? stepCounts[i - 1].users : step.users;
            const pctOfPrev = prev > 0 ? Math.round((step.users / prev) * 100) : 0;

            return (
              <div key={step.event} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-foreground">{step.label}</span>
                  <span className="text-muted-foreground">
                    {step.users} usuários
                    {i > 0 && <span className="ml-2 text-[10px]">({pctOfPrev}% da etapa anterior)</span>}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-secondary overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${Math.max(pctOfFirst, 2)}%` }}
                  />
                </div>
              </div>
            );
          })}
      </CardContent>
    </Card>
  );
};

export default FunnelCard;
