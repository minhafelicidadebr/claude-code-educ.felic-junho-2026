import { useState } from 'react';
import { FRAMEWORK_ROLES, FRAMEWORK_VERSION, getFrameworkJourney } from '@/lib/demo/sua-semana/season-framework';
import type { DemoRole } from '@/lib/season-delivery/delivery';

export function SeasonFrameworkPreview({ role }: { role: DemoRole }) {
  const [previewRole, setPreviewRole] = useState('');
  const journey = getFrameworkJourney(previewRole || role);

  return (
    <details className="rounded-xl border border-border bg-card px-4 py-2">
      <summary className="min-h-11 cursor-pointer rounded py-2 font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        Explorar a temporada por perfil
      </summary>
      <div className="space-y-3 pb-2" role="region" aria-label="Consulta ao framework da temporada">
        <p id="framework-preview-help" className="text-sm text-muted-foreground">
          Contrato {FRAMEWORK_VERSION} em proposta. A consulta mostra a contribuição de cada perfil e mantém o perfil de operação da demo.
        </p>
        <label className="block max-w-sm space-y-1 text-sm font-medium">
          <span>Perfil para consulta</span>
          <select
            aria-describedby="framework-preview-help"
            className="min-h-11 w-full rounded-md border border-input bg-background px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            value={previewRole}
            onChange={event => setPreviewRole(event.target.value)}
          >
            <option value="">Acompanhar perfil da demo</option>
            {FRAMEWORK_ROLES.map(profile => <option key={profile.key} value={profile.key}>{profile.label}</option>)}
          </select>
        </label>
        <ol aria-label="Etapas do framework por perfil" className="grid gap-2 sm:grid-cols-2">
          {journey.map(stage => (
            <li key={stage.id} className="min-w-0 space-y-2 rounded-lg border border-border p-3 text-sm">
              <header>
                <p className="text-muted-foreground">{stage.id} · {stage.phase}</p>
                <h3 className="font-semibold">{stage.title}</h3>
              </header>
              <p>{stage.action}</p>
              <dl className="space-y-1">
                <dt className="font-medium">Objetivo da etapa</dt>
                <dd>{stage.objective}</dd>
                <dt className="font-medium">Marco {stage.milestone}</dt>
                <dd>{stage.deliverable}</dd>
              </dl>
              <p className="text-muted-foreground">{stage.hasDemoActivity ? 'Atividade disponível na demo' : 'Consulta ao framework'}</p>
            </li>
          ))}
        </ol>
      </div>
    </details>
  );
}
