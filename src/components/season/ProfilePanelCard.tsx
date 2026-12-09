// ============================================
// Painel por perfil da temporada (Fase 4, sem rota pública).
// Apresentacional: recebe o ProfilePanel já derivado por deriveProfilePanel
// e mostra UMA ação primária + indicadores. Não lê banco nem contexto.
// Contrato: docs/game-felicidade/DASHBOARD_POR_PERFIL.md
// ============================================

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { DELIVERY_STATE_LABEL, type DeliveryState, type DemoRole } from '@/lib/season-delivery/delivery';
import type { NextAction, NextActionKind, ProfilePanel } from '@/lib/season-delivery/next-action';

const ROLE_LABEL: Record<DemoRole, string> = {
  ESTUDANTE: 'Estudante',
  PROFESSOR_MENTOR: 'Professor mentor',
  GESTOR_ESCOLAR: 'Gestão escolar',
};

/** Rótulo do botão primário; `null` = não há o que clicar (só aguardar). */
const ACTION_LABEL: Record<NextActionKind, string | null> = {
  ajustar_entrega: 'Ajustar entrega',
  continuar_rascunho: 'Continuar rascunho',
  continuar_leitura: 'Continuar leitura',
  iniciar_entrega: 'Começar entrega',
  aguardar_dependencia: null,
  aguardar_revisao: null,
  revisar_entrega: 'Revisar agora',
  continuar_revisao: 'Concluir revisão',
  resolver_dependencia: 'Resolver agora',
  acompanhar_escola: 'Ver entregas',
  nada_pendente: null,
};

const STATE_ORDER: DeliveryState[] = [
  'ajuste_solicitado', 'enviada', 'em_revisao', 'rascunho', 'em_leitura', 'disponivel', 'aceita',
];

export interface ProfilePanelCardProps {
  panel: ProfilePanel;
  /** Dependências abertas (mentor e gestão). `null` = sem dado; omitido = não exibir. */
  openDependencies?: number | null;
  onPrimaryAction?: (action: NextAction) => void;
}

export function ProfilePanelCard({ panel, openDependencies, onPrimaryAction }: ProfilePanelCardProps) {
  const { role, next, counts, total, requiredProgress } = panel;
  const actionLabel = ACTION_LABEL[next.kind];
  const visibleStates = STATE_ORDER.filter((s) => counts[s] > 0);
  const showReviewQueue = role !== 'ESTUDANTE';
  const progressPct = requiredProgress === null ? null : Math.round(requiredProgress * 100);

  return (
    <Card aria-labelledby="profile-panel-title">
      <CardHeader className="space-y-1 pb-3">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {ROLE_LABEL[role]} · próxima ação
        </p>
        <CardTitle id="profile-panel-title" className="text-lg leading-snug">
          {next.title}
        </CardTitle>
        <p className="text-sm text-muted-foreground">{next.detail}</p>
      </CardHeader>

      <CardContent className="space-y-5">
        {actionLabel && onPrimaryAction && (
          <Button className="w-full sm:w-auto" onClick={() => onPrimaryAction(next)}>
            {actionLabel}
          </Button>
        )}

        <div className="space-y-2">
          <div className="flex items-baseline justify-between text-sm">
            <span id="required-progress-label" className="font-medium">Entregas obrigatórias aceitas</span>
            <span className="tabular-nums text-muted-foreground">
              {progressPct === null ? 'Sem entregas obrigatórias' : `${progressPct}%`}
            </span>
          </div>
          {progressPct !== null && (
            <Progress value={progressPct} aria-labelledby="required-progress-label" />
          )}
        </div>

        <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-muted-foreground">No seu escopo</dt>
            <dd className="text-base font-semibold tabular-nums">{total}</dd>
          </div>
          {showReviewQueue && (
            <div>
              <dt className="text-muted-foreground">Fila de revisão</dt>
              <dd className="text-base font-semibold tabular-nums">{counts.enviada}</dd>
            </div>
          )}
          {showReviewQueue && openDependencies !== undefined && (
            <div>
              <dt className="text-muted-foreground">Dependências abertas</dt>
              <dd className="text-base font-semibold tabular-nums">
                {openDependencies === null ? 'Indisponível' : openDependencies}
              </dd>
            </div>
          )}
        </dl>

        {visibleStates.length > 0 ? (
          <ul className="flex flex-wrap gap-2" aria-label="Entregas por estado">
            {visibleStates.map((s) => (
              <li key={s} className="rounded-full border px-3 py-1 text-xs">
                {DELIVERY_STATE_LABEL[s]}: <span className="font-semibold tabular-nums">{counts[s]}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">Nenhuma entrega nesta etapa ainda.</p>
        )}
      </CardContent>
    </Card>
  );
}

export default ProfilePanelCard;
