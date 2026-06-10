/**
 * FoundationTrail — Trilho do Modo Fundação (Fluxo 1)
 *
 * Guia o usuário novo ao primeiro valor em <5min. Renderiza apenas com a
 * flag `foundation-mode` ativa. Recomenda sem trancar (anti-dark-pattern C3):
 * todos os passos são clicáveis; o atual é destacado.
 */

import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import * as LucideIcons from 'lucide-react';
import { cn } from '@/lib/utils';
import { isFlagEnabled } from '@/lib/flags';
import { useFoundationTrail } from '@/hooks/useFoundationTrail';
import { useProductAnalytics } from '@/hooks/useProductAnalytics';
import { ANALYTICS_EVENTS } from '@/lib/analytics/events';
import type { FoundationStepId } from '@/lib/foundation-trail';

const Icon = ({ name, className }: { name: string; className?: string }) => {
  // @ts-ignore — lookup dinâmico, mesmo padrão do Sidebar
  const IconComponent = LucideIcons[name];
  return IconComponent ? <IconComponent className={className} /> : <LucideIcons.Circle className={className} />;
};

const INFORMATIVE_STEPS: FoundationStepId[] = ['wwp', 'nr1'];

export const FoundationTrail: React.FC = () => {
  const enabled = isFlagEnabled('foundation-mode');
  const { trail, markStepVisited } = useFoundationTrail();
  const { trackEvent } = useProductAnalytics();
  const completionFired = useRef(false);

  useEffect(() => {
    if (enabled && trail?.isComplete && !completionFired.current) {
      completionFired.current = true;
      trackEvent(ANALYTICS_EVENTS.FOUNDATION_TRAIL_COMPLETED, {
        total_steps: trail.totalSteps,
      });
    }
  }, [enabled, trail?.isComplete, trail?.totalSteps, trackEvent]);

  if (!enabled || !trail) return null;

  const handleStepClick = (id: FoundationStepId) => {
    trackEvent(ANALYTICS_EVENTS.FOUNDATION_STEP_CLICKED, { step: id });
    if (INFORMATIVE_STEPS.includes(id)) markStepVisited(id);
  };

  return (
    <section
      aria-label="Trilho da Fundação"
      className="rounded-2xl border border-primary/20 bg-primary/5 p-5"
    >
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-primary/80">
            Comece por aqui
          </p>
          <h2 className="text-lg font-bold text-foreground font-display">
            {trail.isComplete ? 'Fundação completa — você está no caminho!' : 'Seu trilho de bem-estar'}
          </h2>
        </div>
        <span className="text-xs font-bold text-muted-foreground bg-secondary border border-border px-2.5 py-1 rounded-full">
          {trail.completedCount}/{trail.totalSteps} concluídos
        </span>
      </div>

      <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {trail.steps.map((step, index) => (
          <li key={step.id}>
            <Link
              to={step.to}
              onClick={() => handleStepClick(step.id)}
              title={step.science}
              className={cn(
                'flex flex-col gap-2 h-full rounded-xl border p-3.5 transition-all duration-200 group',
                step.status === 'completed' &&
                  'border-emerald-500/30 bg-emerald-500/5 hover:bg-emerald-500/10',
                step.status === 'current' &&
                  'border-primary/40 bg-primary/10 ring-1 ring-primary/30 hover:bg-primary/15',
                step.status === 'pending' &&
                  'border-border bg-background/60 opacity-80 hover:opacity-100 hover:bg-secondary/60',
              )}
            >
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg',
                    step.status === 'completed' && 'bg-emerald-500/20 text-emerald-500',
                    step.status === 'current' && 'bg-primary/20 text-primary',
                    step.status === 'pending' && 'bg-secondary text-muted-foreground',
                  )}
                >
                  {step.status === 'completed' ? (
                    <LucideIcons.Check className="h-4 w-4" />
                  ) : (
                    <Icon name={step.icon} className="h-4 w-4" />
                  )}
                </span>
                <span className="text-[10px] font-bold text-muted-foreground">
                  PASSO {index + 1}
                </span>
                {step.status === 'current' && (
                  <span className="ml-auto text-[10px] font-bold text-primary uppercase tracking-wider">
                    Agora
                  </span>
                )}
              </div>
              <p className="text-sm font-semibold text-foreground leading-tight">{step.label}</p>
              <p className="text-xs text-muted-foreground leading-snug">{step.description}</p>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
};

export default FoundationTrail;
