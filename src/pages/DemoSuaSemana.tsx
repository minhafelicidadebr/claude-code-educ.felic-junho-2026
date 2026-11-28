// ============================================
// DEMONSTRAÇÃO LOCAL — "Sua semana" S01→S02 (somente build de desenvolvimento).
// Dados sintéticos no adaptador EM MEMÓRIA do SeasonDeliveryRepository;
// nenhuma consulta ao Supabase, nenhuma persistência fora da aba. Rota registrada apenas com
// import.meta.env.DEV (ver AppRoutes).
// ============================================

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SeasonBanner } from '@/components/season/SeasonBanner';
import { SeasonChapterHero } from '@/components/season/SeasonChapterHero';
import { SuaSemana } from '@/components/sua-semana/SuaSemana';
import { SeasonFrameworkPreview } from '@/components/sua-semana/SeasonFrameworkPreview';
import { AmbassadorWorkshop } from '@/components/sua-semana/AmbassadorWorkshop';
import { SeasonEnvironmentProvider, useActiveSeason } from '@/hooks/useActiveSeason';
import { useCurrentChapter } from '@/hooks/useCurrentChapter';
import { describeTiming } from '@/lib/season-state';
import type { SeasonCalendar } from '@/lib/season-calendar';
import type { Delivery, DeliveryAction, Dependency, DemoRole } from '@/lib/season-delivery/delivery';
import type { MemorySeasonDeliveryRepository } from '@/lib/season-delivery/memory-repository';
import {
  DEMO_ACTORS, DEMO_CALENDAR, DEMO_DEADLINE_CHANGE, DEMO_MOMENTS, DEMO_SEASON_ROW, createDemoRepository,
} from '@/lib/demo/sua-semana/fixtures';
import { deriveYourWeek } from '@/lib/demo/sua-semana/your-week';
import { getDemoCatalogStage } from '@/lib/demo/sua-semana/weekly-catalog';

/** Instantâneo lido do repositório para um perfil. */
interface Snapshot {
  role: DemoRole;
  deliveries: Delivery[];
  dependencies: Dependency[];
}

async function readSnapshot(repo: MemorySeasonDeliveryRepository, role: DemoRole): Promise<Snapshot> {
  const actor = DEMO_ACTORS[role];
  const [deliveries, dependencies] = await Promise.all([
    repo.list(actor, DEMO_SEASON_ROW.id),
    repo.listDependencies(actor, DEMO_SEASON_ROW.id),
  ]);
  return { role, deliveries, dependencies };
}

const ROLES: { value: DemoRole; label: string }[] = [
  { value: 'ESTUDANTE', label: 'Estudante' },
  { value: 'PROFESSOR_MENTOR', label: 'Professor mentor' },
  { value: 'GESTOR_ESCOLAR', label: 'Gestor escolar' },
];

type Simulation = 'normal' | 'loading' | 'error' | 'empty' | 'deadline';

const ChapterHero: React.FC = () => {
  const { currentChapter, weekNumber, stage, timing } = useCurrentChapter();
  if (!currentChapter) return null;
  return (
    <SeasonChapterHero
      chapter={currentChapter}
      weekNumber={weekNumber}
      stage={stage}
      timingLabel={timing ? describeTiming(timing) : undefined}
      stageDay={timing?.stageDay}
      stageDays={timing?.stageDays}
    />
  );
};

const WeekSection: React.FC<{
  role: DemoRole; now: Date; calendar: SeasonCalendar; snapshot: Snapshot | null; simulation: Simulation;
  repo: MemorySeasonDeliveryRepository; reload: () => Promise<void>; onRetry: () => void;
}> = ({ role, now, calendar, snapshot, simulation, repo, reload, onRetry }) => {
  const { view } = useActiveSeason();
  const week = useMemo(() => {
    if (simulation === 'loading' || !snapshot || snapshot.role !== role) return { kind: 'loading' as const };
    if (simulation === 'error') return { kind: 'error' as const, message: 'Falha simulada de conexão.' };
    const derived = deriveYourWeek({ role, view, calendar, deliveries: snapshot.deliveries, dependencies: snapshot.dependencies, now, deadlineChange: simulation === 'deadline' ? DEMO_DEADLINE_CHANGE : null });
    if (simulation === 'empty' && derived.kind === 'ready') {
      return { kind: 'no_task' as const, stage: derived.stage, message: 'Não há tarefa definida para o seu perfil nesta etapa.' };
    }
    return derived;
  }, [role, view, calendar, snapshot, simulation, now]);

  const onAction = useCallback(async (id: string, action: DeliveryAction, actor: DemoRole) => {
    const result = await repo.apply(DEMO_ACTORS[actor], id, action);
    if (!result.ok) return result.reason;
    await reload();
    return null;
  }, [repo, reload]);

  const onResolveDependency = useCallback(async (depId: string) => {
    const result = await repo.resolveDependency(DEMO_ACTORS[role], depId);
    if (!result.ok) return result.reason;
    await reload();
    return null;
  }, [repo, reload, role]);

  return (
    <SuaSemana
      week={week}
      rubricFor={d => getDemoCatalogStage(d.stageId)?.rubric ?? []}
      onAction={onAction}
      onResolveDependency={onResolveDependency}
      onRetry={onRetry}
    />
  );
};

const DemoSuaSemana: React.FC = () => {
  const [role, setRole] = useState<DemoRole>('ESTUDANTE');
  const [momentKey, setMomentKey] = useState<string>(DEMO_MOMENTS[0].key);
  const [simulation, setSimulation] = useState<Simulation>('normal');
  const moment = DEMO_MOMENTS.find(m => m.key === momentKey) ?? DEMO_MOMENTS[0];
  const now = useMemo(() => new Date(moment.iso), [moment.iso]);
  const clock = useCallback(() => now, [now]);
  // Repositório em memória: mesma porta que o futuro adaptador Supabase.
  const repoRef = useRef<MemorySeasonDeliveryRepository | null>(null);
  if (!repoRef.current) repoRef.current = createDemoRepository(clock);
  const [repoVersion, setRepoVersion] = useState(0);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  useEffect(() => { repoRef.current?.setClock(clock); }, [clock]);
  const reload = useCallback(async () => {
    if (repoRef.current) setSnapshot(await readSnapshot(repoRef.current, role));
  }, [role]);
  useEffect(() => { void reload(); }, [reload, repoVersion]);
  const reset = () => { repoRef.current = createDemoRepository(clock); setRepoVersion(v => v + 1); };
  const rows = useMemo(() => [DEMO_SEASON_ROW], []);
  // Pausa explícita da escola: mesmo calendário com paused=true (prazos suspensos).
  const calendar = useMemo<SeasonCalendar>(() => (moment.paused ? { ...DEMO_CALENDAR, paused: true } : DEMO_CALENDAR), [moment.paused]);

  return (
    <main className="mx-auto max-w-4xl space-y-4 px-4 py-6">
      <div role="note" className="rounded-xl border-2 border-dashed border-primary/60 bg-primary/5 p-3 text-sm">
        <strong>Demonstração com dados sintéticos.</strong> Nenhuma pessoa, escola ou resposta real. Nada é salvo nem enviado.
        Conteúdo do Caderno da Temporada (proposta, não ratificada).
      </div>

      <form className="grid gap-3 rounded-xl border border-border bg-card p-4 lg:grid-cols-3" onSubmit={e => e.preventDefault()} aria-label="Controles da demonstração">
        <fieldset>
          <legend className="text-xs font-semibold uppercase text-muted-foreground">Perfil</legend>
          {ROLES.map(r => (
            <label key={r.value} className="flex min-h-11 items-center gap-2 text-sm">
              <input type="radio" className="h-4 w-4 min-h-0 min-w-0 shrink-0 accent-primary" /* alvo de toque de 44px é o label (min-h-11) */ name="perfil" value={r.value} checked={role === r.value} onChange={() => setRole(r.value)} /> {r.label}
            </label>
          ))}
        </fieldset>
        <label className="text-sm">
          <span className="block text-xs font-semibold uppercase text-muted-foreground">Momento (horário de Brasília)</span>
          <select className="mt-1 min-h-11 w-full rounded-md border border-input bg-background px-2" value={momentKey} onChange={e => setMomentKey(e.target.value)}>
            {DEMO_MOMENTS.map(m => <option key={m.key} value={m.key}>{m.label}</option>)}
          </select>
        </label>
        <div className="space-y-2">
          <label className="block text-sm">
            <span className="block text-xs font-semibold uppercase text-muted-foreground">Simular estado</span>
            <select className="mt-1 min-h-11 w-full rounded-md border border-input bg-background px-2" value={simulation} onChange={e => setSimulation(e.target.value as Simulation)}>
              <option value="normal">Normal</option>
              <option value="loading">Carregando</option>
              <option value="error">Erro recuperável</option>
              <option value="empty">Sem tarefa</option>
              <option value="deadline">Prazo remarcado (S02)</option>
            </select>
          </label>
          <button type="button" className="min-h-11 text-sm underline" onClick={reset}>Reiniciar dados sintéticos</button>
        </div>
      </form>

      <SeasonFrameworkPreview role={role} />

      <SeasonEnvironmentProvider now={clock} calendar={calendar} rows={rows}>
        <SeasonBanner variant="compact" />
        <WeekSection role={role} now={now} calendar={calendar} snapshot={snapshot} simulation={simulation} repo={repoRef.current} reload={reload} onRetry={() => setSimulation('normal')} />
        <ChapterHero />
      </SeasonEnvironmentProvider>
      <AmbassadorWorkshop key={repoVersion} />
    </main>
  );
};

export default DemoSuaSemana;
