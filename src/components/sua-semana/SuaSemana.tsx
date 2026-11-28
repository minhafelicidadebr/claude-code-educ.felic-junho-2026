// ============================================
// "Sua semana" — primeira seção útil por perfil (fatia S01→S02).
// Nesta fase alimentado SOMENTE por dados sintéticos (src/lib/demo/sua-semana).
// ============================================

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { AlertTriangle, CheckCircle2, Clock, Info, Inbox, LifeBuoy, Loader2, PauseCircle } from 'lucide-react';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { MISSION_KIND_LABEL, type RoleTask } from '@/lib/demo/sua-semana/weekly-catalog';
import type { WeekAlert } from '@/lib/demo/sua-semana/your-week';
import {
  DELIVERY_STATE_LABEL,
  availableActions,
  type Delivery,
  type DeliveryAction,
  type Dependency,
  type DemoRole,
  type RubricCriterion,
} from '@/lib/season-delivery/delivery';
import type { YourWeek } from '@/lib/demo/sua-semana/your-week';

type ReadyWeek = Extract<YourWeek, { kind: 'ready' }>;

export interface SuaSemanaProps {
  week: YourWeek | { kind: 'loading' } | { kind: 'error'; message: string };
  rubricFor: (d: Delivery) => RubricCriterion[];
  /** Resolve com mensagem de recusa, ou null quando aplicada (já recarregada). */
  onAction: (deliveryId: string, action: DeliveryAction, actor: DemoRole) => Promise<string | null>;
  onResolveDependency: (depId: string) => Promise<string | null>;
  onRetry?: () => void;
}

const fmt = (iso: string) => {
  const [, m, d] = iso.split('-');
  return `${d}/${m}`;
};

const ROLE_LABEL: Record<DemoRole, string> = {
  ESTUDANTE: 'Estudante',
  PROFESSOR_MENTOR: 'Professor mentor',
  GESTOR_ESCOLAR: 'Gestor escolar',
};

/** Anuncia mudanças de estado (região viva persistente) e move o foco para um destino estável. */
type Announce = (message: string, focusId?: string) => void;
const AnnounceContext = createContext<Announce>(() => {});
const useAnnounce = () => useContext(AnnounceContext);

export const SuaSemana: React.FC<SuaSemanaProps> = props => {
  const [message, setMessage] = useState('');
  const [focusId, setFocusId] = useState<string | null>(null);
  const announce = useCallback<Announce>((m, id) => {
    setMessage(m);
    setFocusId(id ?? null);
  }, []);
  // O destino pode surgir só após a releitura do repositório: tenta a cada render
  // até existir (o foco fica onde está enquanto isso).
  useEffect(() => {
    if (!focusId) return;
    const el = document.getElementById(focusId);
    if (!el) return;
    el.focus();
    setFocusId(null);
  }, [focusId, message, props.week]);
  return (
    <AnnounceContext.Provider value={announce}>
      <SuaSemanaBody {...props} />
      {/* Região viva sempre montada: leitores de tela anunciam atualizações de conteúdo. */}
      <p role="status" aria-live="polite" aria-atomic="true" data-testid="anuncio" className="min-h-5 px-1 text-sm text-foreground">
        {message}
      </p>
    </AnnounceContext.Provider>
  );
};

const SuaSemanaBody: React.FC<SuaSemanaProps> = ({ week, rubricFor, onAction, onResolveDependency, onRetry }) => {
  const [activityOpen, setActivityOpen] = useState(false);
  const activityHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (activityOpen) activityHeading.current?.focus();
  }, [activityOpen]);

  if (week.kind === 'loading') {
    return (
      <section aria-labelledby="sua-semana-title" aria-busy="true" className="rounded-2xl border border-border bg-card p-5">
        <h2 id="sua-semana-title" className="text-lg font-bold">Sua semana</h2>
        <p role="status" className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" /> Carregando suas tarefas…
        </p>
      </section>
    );
  }
  if (week.kind === 'error') {
    return (
      <section aria-labelledby="sua-semana-title" className="rounded-2xl border border-border bg-card p-5">
        <h2 id="sua-semana-title" className="text-lg font-bold">Sua semana</h2>
        <div role="alert" className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
          <p className="flex-1 text-sm text-muted-foreground">Não foi possível carregar suas tarefas. {week.message}</p>
          {onRetry && <Button type="button" variant="outline" className="min-h-11 h-auto whitespace-normal py-2" onClick={onRetry}>Tentar novamente</Button>}
        </div>
      </section>
    );
  }
  if (week.kind !== 'ready') {
    const message = week.kind === 'no_season' ? 'Sem temporada utilizável: veja o aviso acima.' : week.message;
    return (
      <section aria-labelledby="sua-semana-title" className="rounded-2xl border border-border bg-card p-5">
        <h2 id="sua-semana-title" className="text-lg font-bold">Sua semana</h2>
        <p role="status" className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
          <Inbox className="h-4 w-4" aria-hidden="true" /> {message}
        </p>
      </section>
    );
  }

  const w = week;
  const openActivity = () => {
    if (activityOpen) activityHeading.current?.focus();
    else setActivityOpen(true);
  };
  return (
    <section aria-labelledby="sua-semana-title" className="rounded-2xl border border-border bg-card p-5 space-y-4" data-testid="sua-semana">
      <header className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="sua-semana-title" className="text-lg font-bold">Sua semana</h2>
          <Badge variant="outline" data-testid="sua-semana-stage">Etapa {w.stage} · {w.content.deliverableId}</Badge>
          <span className="text-xs text-muted-foreground">{ROLE_LABEL[w.role]}</span>
        </div>
        <p className="text-sm text-muted-foreground" data-testid="sua-semana-posicao">
          {w.pedagogicalWeek ? `Semana pedagógica ${w.pedagogicalWeek} de 10 · ` : ''}
          {fmt(w.window.startDate)} a {fmt(w.window.endDate)} · {w.content.title}
          {w.chapters.length > 0 ? ` · capítulo ${w.chapters.join(' e ')}` : ''}
          {w.inInterval && w.nextStageStartsOn ? ` · intervalo; próxima etapa em ${fmt(w.nextStageStartsOn)}` : ''}
        </p>
        <p className="text-sm text-foreground">{w.content.objective}</p>
      </header>

      {w.alerts.length > 0 && <WeekAlerts alerts={w.alerts} onAction={openActivity} />}

      {/* Ação principal: primeira coisa depois dos avisos, também no celular. */}
      <div className="space-y-3 rounded-xl border border-primary/40 bg-primary/5 p-4" data-testid="acao-principal">
        <dl className="space-y-2">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Próxima ação</dt>
            <dd className="mt-1 text-base font-medium text-foreground">{w.task.nextAction}</dd>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            <div className="flex items-center gap-1">
              <dt className="sr-only">Prazo</dt>
              <dd>
                {w.paused
                  ? <span className="inline-flex items-center gap-1"><PauseCircle className="h-4 w-4" aria-hidden="true" /> Prazo suspenso durante a pausa</span>
                  : <span className="inline-flex items-center gap-1"><Clock className="h-4 w-4" aria-hidden="true" /> Prazo: {w.due.label}</span>}
              </dd>
            </div>
            <div className="flex items-center gap-1">
              <dt className="sr-only">Tempo estimado</dt>
              <dd className="text-muted-foreground">{w.content.time}</dd>
            </div>
          </div>
          {/* Estado da entrega: separado da posição no calendário. */}
          {w.role === 'ESTUDANTE' && w.deliveries[0] && (
            <div className="flex items-center gap-1 text-sm" data-testid="estado-entrega">
              <dt>Sua entrega {w.deliveries[0].deliverableId}:</dt>
              <dd><strong>{DELIVERY_STATE_LABEL[w.deliveries[0].state]}</strong></dd>
            </div>
          )}
          {!w.paused && w.due.overdue && <p className="text-xs text-muted-foreground">Prazo passou. Combine uma nova data com quem apoia; o objetivo continua o mesmo.</p>}
        </dl>
        <Button type="button" className="min-h-11 h-auto whitespace-normal py-2 w-full sm:w-auto" aria-controls="atividade" aria-expanded={activityOpen} onClick={() => setActivityOpen(true)}>
          {w.task.ctaLabel}
        </Button>
      </div>

      {w.task.help && <HelpRow task={w.task} />}

      <StageStripView week={w} />

      <dl className="grid gap-3 sm:grid-cols-2">
        <Field label="Quem apoia">
          <span className="inline-flex items-center gap-1"><LifeBuoy className="h-4 w-4" aria-hidden="true" /> {w.task.support}</span>
        </Field>
        <Field label={<span className="inline-flex items-center gap-1">Boa entrega <InfoToggle text={`Critério da etapa: ${w.content.acceptance} Fonte: Caderno da Temporada (proposta).`} /></span>}>
          {w.task.goodDelivery}
        </Field>
        <Field label="Execução da etapa">
          <ExecutionMeter week={w} />
        </Field>
      </dl>

      {w.task.missions && w.task.missions.length > 0 && <StageMissions task={w.task} stage={w.stage} />}

      {w.pendingPrevious.length > 0 && (
        <div className="rounded-xl border border-border p-3" data-testid="pendencias-anteriores">
          <h3 className="text-sm font-semibold">Pendências de etapas anteriores</h3>
          <ul className="mt-1 space-y-1 text-sm">
            {w.pendingPrevious.map(d => (
              <li key={d.id}>{d.stageId} · {d.deliverableId} · {d.studentLabel}: <strong>{DELIVERY_STATE_LABEL[d.state]}</strong> <span className="text-xs text-muted-foreground">({d.id})</span></li>
            ))}
          </ul>
        </div>
      )}

      {activityOpen && (
        <section id="atividade" aria-labelledby="atividade-title" className="rounded-xl border border-primary/40 p-4 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <h3 id="atividade-title" ref={activityHeading} tabIndex={-1} className="font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring rounded">
              {(t => t.charAt(0).toUpperCase() + t.slice(1))(w.task.ctaLabel.replace('Abrir ', ''))}
            </h3>
            <Button type="button" variant="ghost" className="min-h-11 h-auto whitespace-normal py-2" onClick={() => setActivityOpen(false)}>Fechar</Button>
          </div>
          <Materials week={w} />
          {w.role === 'ESTUDANTE' && <StudentActivity week={w} onAction={onAction} />}
          {w.role === 'PROFESSOR_MENTOR' && <TeacherQueue week={w} rubricFor={rubricFor} onAction={onAction} />}
          {w.role === 'GESTOR_ESCOLAR' && <ManagerView week={w} onResolveDependency={onResolveDependency} />}
        </section>
      )}
    </section>
  );
};

const Field: React.FC<{ label: React.ReactNode; children: React.ReactNode }> = ({ label, children }) => (
  <div className="rounded-xl bg-muted/40 p-3">
    <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</dt>
    <dd className="mt-1 text-sm text-foreground">{children}</dd>
  </div>
);

const InfoToggle: React.FC<{ text: string }> = ({ text }) => {
  const [open, setOpen] = useState(false);
  return (
    <span className="relative inline-flex">
      <button
        type="button"
        aria-label="Sobre o critério de boa entrega"
        aria-expanded={open}
        onClick={() => setOpen(o => !o)}
        onKeyDown={e => { if (e.key === 'Escape') setOpen(false); }}
        className="inline-flex h-6 w-6 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Info className="h-4 w-4" aria-hidden="true" />
      </button>
      {open && <span role="note" className="absolute left-0 top-7 z-10 w-64 rounded-lg border border-border bg-popover p-2 text-xs normal-case tracking-normal text-popover-foreground shadow">{text}</span>}
    </span>
  );
};

const ExecutionMeter: React.FC<{ week: ReadyWeek }> = ({ week }) => {
  if (!week.execution) return <span>Sem denominador definido para esta etapa.</span>;
  const { accepted, required } = week.execution;
  const pct = Math.round((accepted / required) * 100);
  const label = week.role === 'ESTUDANTE'
    ? `${accepted} de ${required} entrega obrigatória aceita`
    : `${accepted} de ${required} entregas obrigatórias aceitas`;
  return (
    <span className="block" data-testid="execucao">
      <span>{label}</span>
      <Progress value={pct} aria-label={label} className="mt-1 h-1.5" />
    </span>
  );
};

/** Faixa curta (anterior · atual · próxima) + cronograma completo sob demanda. */
const StageStripView: React.FC<{ week: ReadyWeek }> = ({ week }) => {
  const [open, setOpen] = useState(false);
  const { previous, current, next, schedule } = week.strip;
  const items = [
    previous && { w: previous, tag: 'anterior' },
    { w: current, tag: 'etapa atual' },
    next && { w: next, tag: 'próxima' },
  ].filter(Boolean) as { w: typeof current; tag: string }[];
  return (
    <div className="space-y-2">
      <ol aria-label="Etapas: anterior, atual e próxima" className="grid grid-cols-3 gap-1 sm:gap-2">
        {items.map(({ w, tag }) => {
          const isCurrent = w.stageId === current.stageId;
          return (
            <li
              key={w.stageId}
              aria-current={isCurrent ? 'step' : undefined}
              className={cn('rounded-lg border px-2 py-1.5 text-xs sm:px-3', isCurrent ? 'border-primary bg-primary/10 font-semibold text-foreground' : 'border-border text-muted-foreground')}
            >
              <span className="block">{w.stageId}</span>
              <span className="block">{tag}</span>
              <span className="block font-normal">{fmt(w.startDate)} a {fmt(w.endDate)}</span>
            </li>
          );
        })}
      </ol>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="cronograma-completo"
        onClick={() => setOpen(o => !o)}
        className="min-h-11 rounded text-sm underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {open ? 'Ocultar cronograma completo' : 'Ver cronograma completo'}
      </button>
      {open && (
        <div id="cronograma-completo" className="space-y-2">
          <p className="text-sm text-muted-foreground">A demonstração inclui as atividades de S01 e S02. As demais etapas exibem as datas previstas.</p>
          <ol aria-label="Cronograma completo da temporada" className="grid gap-2 text-sm sm:grid-cols-2">
            {schedule.map(s => {
              const isCurrent = s.stageId === current.stageId;
              return (
                <li key={s.stageId} aria-current={isCurrent ? 'step' : undefined} className={cn('min-w-0 space-y-1 rounded-lg border p-3', isCurrent ? 'border-primary bg-primary/10' : 'border-border')}>
                  <p className="font-semibold">{s.stageId}{s.preview && ` · ${s.preview.title}`}{isCurrent && ' (etapa atual)'}</p>
                  <p className="text-muted-foreground">{fmt(s.startDate)} a {fmt(s.endDate)}</p>
                  {s.preview && <p>{s.preview.action}</p>}
                  {isCurrent && week.deadlineChange && (
                    <p className="font-medium">{week.paused ? 'Prazo suspenso durante a pausa' : `Prazo remarcado para ${week.due.label}`}</p>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </div>
  );
};

/** Avisos da semana: o que mudou e a ação disponível. */
const WeekAlerts: React.FC<{ alerts: WeekAlert[]; onAction: () => void }> = ({ alerts, onAction }) => (
  <section aria-label="Avisos da semana" data-testid="avisos" className="space-y-2">
    {alerts.map(a => (
      <div key={a.id} className={cn('flex flex-col gap-2 rounded-xl border p-3 sm:flex-row sm:items-center', a.tone === 'warning' ? 'border-destructive/50' : 'border-primary/40')}>
        <div className="flex-1 text-sm">
          <p className="flex items-center gap-1 font-semibold">
            {a.id === 'paused'
              ? <PauseCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              : a.tone === 'warning' ? <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" /> : <Info className="h-4 w-4 shrink-0" aria-hidden="true" />}
            {a.title}
          </p>
          <p className="text-muted-foreground">{a.detail}</p>
        </div>
        {a.action && <Button type="button" variant="outline" className="min-h-11 h-auto whitespace-normal py-2" onClick={onAction}>{a.action.label}</Button>}
      </div>
    ))}
  </section>
);

/** Ajuda sob demanda: curta no cartão; exemplo em diálogo. */
const HelpRow: React.FC<{ task: RoleTask }> = ({ task }) => {
  const help = task.help!;
  return (
    <div className="space-y-2" data-testid="ajuda">
      <div className="flex flex-wrap gap-2">
        <Disclosure id="como-fazer" label="Como fazer">
          <ol className="list-decimal space-y-1 pl-5">{help.howTo.map(s => <li key={s}>{s}</li>)}</ol>
        </Disclosure>
        <ExampleDialog task={task} />
        <Disclosure id="como-avaliada" label="Como a entrega será avaliada">
          <ul className="list-disc space-y-1 pl-5">{help.evaluation.map(s => <li key={s}>{s}</li>)}</ul>
          <p className="mt-1 text-xs text-muted-foreground">Critério proposto (Caderno §5, R1); não ratificado.</p>
        </Disclosure>
      </div>
      {/* Material longo vai para o Guia (fora da demo, exige login). */}
      <Link
        to="/guia-da-temporada"
        state={{ from: '/demo/sua-semana' }}
        className="inline-flex min-h-11 items-center rounded text-sm underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        Material completo no Guia da Temporada
      </Link>
    </div>
  );
};

/** Botão que expande conteúdo curto logo abaixo, no próprio cartão. */
const Disclosure: React.FC<{ id: string; label: string; children: React.ReactNode }> = ({ id, label, children }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="w-full sm:w-auto">
      <Button type="button" variant="outline" className="min-h-11 h-auto whitespace-normal py-2" aria-expanded={open} aria-controls={id} onClick={() => setOpen(o => !o)}>
        {label}
      </Button>
      {open && <div id={id} className="mt-2 rounded-lg border border-border bg-muted/30 p-3 text-sm">{children}</div>}
    </div>
  );
};

/** Diálogo do exemplo: propósito, exemplo resolvido, critério e volta à atividade. */
const ExampleDialog: React.FC<{ task: RoleTask }> = ({ task }) => {
  const ex = task.help!.example;
  const title = useRef<HTMLHeadingElement>(null);
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" className="min-h-11 h-auto whitespace-normal py-2">Ver um exemplo</Button>
      </DialogTrigger>
      <DialogContent
        closeLabel="Fechar exemplo"
        className="max-h-[90vh] overflow-y-auto"
        onOpenAutoFocus={e => { e.preventDefault(); title.current?.focus(); }}
      >
        <DialogTitle ref={title} tabIndex={-1} className="rounded outline-none focus-visible:ring-2 focus-visible:ring-ring">{ex.title}</DialogTitle>
        <DialogDescription>{ex.purpose}</DialogDescription>
        <ol className="list-decimal space-y-1 pl-5 text-sm">{ex.steps.map(s => <li key={s}>{s}</li>)}</ol>
        <p className="rounded-lg bg-muted/40 p-3 text-sm"><strong>O que torna a entrega boa:</strong> {ex.quality}</p>
        <DialogClose asChild>
          <Button type="button" className="min-h-11 h-auto whitespace-normal py-2 justify-self-start">Voltar à atividade</Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
};

/** Missões vinculadas à etapa, com rótulo de tipo. */
const StageMissions: React.FC<{ task: RoleTask; stage: string }> = ({ task, stage }) => {
  const [open, setOpen] = useState(false);
  const missions = task.missions!;
  return (
    <div>
      <Button type="button" variant="secondary" className="min-h-11 h-auto whitespace-normal py-2" aria-expanded={open} aria-controls="missoes-etapa" onClick={() => setOpen(o => !o)}>
        Missões desta etapa ({missions.length})
      </Button>
      {open && (
        <ul id="missoes-etapa" aria-label={`Missões da etapa ${stage}`} className="mt-2 grid gap-2 sm:grid-cols-2">
          {missions.map(m => (
            <li key={m.id} className="rounded-lg border border-border p-3 text-sm">
              <Badge variant={m.kind === 'pedagogica' ? 'default' : 'outline'}>{MISSION_KIND_LABEL[m.kind]}</Badge>
              <p className="mt-1 font-semibold">{m.title}</p>
              <p className="text-muted-foreground">{m.objective}</p>
            </li>
          ))}
          <li className="text-xs text-muted-foreground sm:col-span-2">Na versão integrada, abre /missoes filtrado pela etapa {stage}. Hoje o catálogo de missões não tem etapa (proposta).</li>
        </ul>
      )}
    </div>
  );
};

/** Retomada de uma ideia da etapa anterior: tentar lembrar antes de consultar. Não é pontuada nem salva. */
const RetrievalPractice: React.FC<{ task: RoleTask }> = ({ task }) => {
  const r = task.retrieval!;
  const [attempt, setAttempt] = useState('');
  const [revealed, setRevealed] = useState(false);
  return (
    <div className="space-y-2 rounded-lg border border-border p-3" data-testid="retomada">
      <h4 className="text-sm font-semibold">Retomada de {r.fromStage} (1 min)</h4>
      <label htmlFor="retomada-tentativa" className="block text-sm">{r.prompt}</label>
      <textarea id="retomada-tentativa" rows={2} value={attempt} onChange={e => setAttempt(e.target.value)}
        className="w-full rounded-md border border-input bg-background p-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
      <Button type="button" variant="outline" className="min-h-11 h-auto whitespace-normal py-2" aria-expanded={revealed} aria-controls="retomada-resposta" onClick={() => setRevealed(true)}>
        Comparar com a resposta
      </Button>
      {revealed && (
        <p id="retomada-resposta" className="rounded-lg bg-muted/40 p-3 text-sm">
          <strong>Resposta de referência:</strong> {r.answer} Use essa distinção na sua justificativa.
        </p>
      )}
      <p className="text-xs text-muted-foreground">Só para você: não vale nota e não é enviado.</p>
    </div>
  );
};

const Materials: React.FC<{ week: ReadyWeek }> = ({ week }) => (
  <div className="grid gap-3 md:grid-cols-2">
    {week.task.materials.map(m => (
      <article key={m.title} className="min-w-0 break-words rounded-lg border border-border p-3">
        <h4 className="text-sm font-semibold">{m.title}</h4>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          {m.points.map(p => <li key={p}>{p}</li>)}
        </ul>
      </article>
    ))}
  </div>
);

const StudentActivity: React.FC<{ week: ReadyWeek; onAction: SuaSemanaProps['onAction'] }> = ({ week, onAction }) => {
  const delivery = week.deliveries[0];
  const [text, setText] = useState(delivery?.draft ?? '');
  const announce = useAnnounce();
  useEffect(() => { setText(delivery?.draft ?? ''); }, [delivery?.id, delivery?.draft]);
  if (!delivery) return <p className="text-sm">Nenhuma entrega sua nesta etapa.</p>;
  const actions = availableActions(delivery, 'ESTUDANTE', week.dependencies);
  const dep = week.dependencies.find(d => d.id === delivery.dependsOn && !d.resolved);
  const run = async (a: DeliveryAction) => {
    const error = await onAction(delivery.id, a, 'ESTUDANTE');
    if (error) return announce(error);
    if (a.type === 'iniciar_leitura') announce('Leitura iniciada. Escreva seu rascunho.', `rascunho-${delivery.id}`);
    else if (a.type === 'salvar_rascunho') announce('Rascunho salvo. Ainda não foi enviado.');
    else if (a.type === 'enviar') announce('Entrega enviada ao professor. Estado: Enviada.', `estado-${delivery.id}`);
  };

  return (
    <div className="space-y-3" data-testid="atividade-estudante">
      <p id={`estado-${delivery.id}`} tabIndex={-1} className="rounded text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">Entrega <code>{delivery.id}</code> · estado: <strong>{DELIVERY_STATE_LABEL[delivery.state]}</strong></p>
      {dep && (
        <div role="status" className="rounded-lg border border-border p-3 text-sm">
          <p><strong>Aguardando:</strong> {dep.label}. Quem resolve: gestão escolar.</p>
          <p className="mt-1 text-muted-foreground">Enquanto aguarda: releia o exemplo de prioridade bem justificada e anote uma situação que você observou na escola, sem citar colegas.</p>
        </div>
      )}
      {week.task.retrieval && delivery.state !== 'aceita' && <RetrievalPractice task={week.task} />}
      {delivery.state === 'ajuste_solicitado' && delivery.feedback && (
        <p className="rounded-lg bg-muted p-3 text-sm"><strong>Retorno do professor:</strong> {delivery.feedback}</p>
      )}
      {delivery.state === 'aceita' && <p className="flex items-center gap-1 text-sm"><CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Entrega aceita.</p>}
      {actions.includes('iniciar_leitura') && <Button type="button" className="min-h-11 h-auto whitespace-normal py-2" onClick={() => run({ type: 'iniciar_leitura' })}>Comecei a leitura</Button>}
      {actions.includes('salvar_rascunho') && (
        <div className="space-y-2">
          <label htmlFor={`rascunho-${delivery.id}`} className="text-sm font-medium">Seu rascunho</label>
          <textarea id={`rascunho-${delivery.id}`} value={text} onChange={e => setText(e.target.value)} rows={3}
            className="w-full rounded-md border border-input bg-background p-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" className="min-h-11 h-auto whitespace-normal py-2" onClick={() => run({ type: 'salvar_rascunho', text })}>Salvar rascunho</Button>
            {actions.includes('enviar') && <Button type="button" className="min-h-11 h-auto whitespace-normal py-2" onClick={() => run({ type: 'enviar' })}>Enviar ao professor</Button>}
          </div>
        </div>
      )}
      {['enviada', 'em_revisao'].includes(delivery.state) && <p className="text-sm text-muted-foreground">Enviada. Enquanto o professor revisa, você pode reler o material.</p>}
    </div>
  );
};

const TeacherQueue: React.FC<{ week: ReadyWeek; rubricFor: SuaSemanaProps['rubricFor']; onAction: SuaSemanaProps['onAction'] }> = ({ week, rubricFor, onAction }) => {
  const queue = [...week.pendingPrevious, ...week.deliveries].filter(d => d.state === 'enviada' || d.state === 'em_revisao');
  return (
    <div className="space-y-2">
      <h4 id="fila-titulo" tabIndex={-1} className="rounded text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring">
        Fila de revisão · {queue.length} {queue.length === 1 ? 'entrega' : 'entregas'}
      </h4>
      {queue.length === 0
        ? <p className="text-sm">Nenhuma entrega aguardando sua revisão.</p>
        : (
          <ul className="space-y-3" data-testid="fila-professor">
            {queue.map(d => <TeacherItem key={d.id} delivery={d} criteria={rubricFor(d)} onAction={onAction} />)}
          </ul>
        )}
    </div>
  );
};

const TeacherItem: React.FC<{ delivery: Delivery; criteria: RubricCriterion[]; onAction: SuaSemanaProps['onAction'] }> = ({ delivery, criteria, onAction }) => {
  const [rubric, setRubric] = useState<Record<string, number>>({});
  const [feedback, setFeedback] = useState('');
  const announce = useAnnounce();
  const actions = availableActions(delivery, 'PROFESSOR_MENTOR');
  const run = async (a: DeliveryAction) => {
    const error = await onAction(delivery.id, a, 'PROFESSOR_MENTOR');
    if (error) return announce(error);
    const who = delivery.studentLabel;
    if (a.type === 'iniciar_revisao') announce(`Revisão iniciada: ${who}. Avalie a rubrica.`, `rubrica-${delivery.id}`);
    else if (a.type === 'pedir_ajuste') announce(`Ajuste solicitado a ${who}. A entrega saiu da fila até o reenvio.`, 'fila-titulo');
    else if (a.type === 'aceitar') announce(`Entrega de ${who} aceita.`, 'fila-titulo');
  };
  return (
    <li className="rounded-lg border border-border p-3 space-y-2">
      <p className="text-sm"><strong>{delivery.stageId} · {delivery.studentLabel}</strong> · {DELIVERY_STATE_LABEL[delivery.state]} <span className="text-xs text-muted-foreground">({delivery.id})</span></p>
      <p className="text-sm text-muted-foreground">“{delivery.draft}”</p>
      {actions.includes('iniciar_revisao') && <Button type="button" className="min-h-11 h-auto whitespace-normal py-2" onClick={() => run({ type: 'iniciar_revisao' })}>Iniciar revisão</Button>}
      {delivery.state === 'em_revisao' && (
        <fieldset className="space-y-2">
          <legend id={`rubrica-${delivery.id}`} tabIndex={-1} className="rounded text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring">Rubrica (0–3; aceite a partir de 2)</legend>
          {criteria.map(c => (
            <label key={c.key} className="flex items-center justify-between gap-2 text-sm">
              {c.label}
              <select className="min-h-11 rounded-md border border-input bg-background px-2" value={rubric[c.key] ?? ''}
                onChange={e => setRubric(r => ({ ...r, [c.key]: Number(e.target.value) }))}>
                <option value="" disabled>—</option>
                {[0, 1, 2, 3].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
          ))}
          <label htmlFor={`fb-${delivery.id}`} className="text-sm font-medium">Retorno para ajuste</label>
          <p id={`fb-ajuda-${delivery.id}`} className="text-xs text-muted-foreground">Modelo F04: o que manter · o que ajustar · próximo passo, ligado a um critério da rubrica.</p>
          <textarea id={`fb-${delivery.id}`} rows={3} value={feedback} onChange={e => setFeedback(e.target.value)}
            aria-describedby={`fb-ajuda-${delivery.id}`}
            placeholder={'Manter: …\nAjustar: …\nPróximo passo: …'}
            className="w-full rounded-md border border-input bg-background p-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" className="min-h-11 h-auto whitespace-normal py-2" onClick={() => run({ type: 'pedir_ajuste', feedback })}>Pedir ajuste</Button>
            <Button type="button" className="min-h-11 h-auto whitespace-normal py-2" onClick={() => run({ type: 'aceitar', rubric })}>Aceitar</Button>
          </div>
        </fieldset>
      )}
    </li>
  );
};

const ManagerView: React.FC<{ week: ReadyWeek; onResolveDependency: SuaSemanaProps['onResolveDependency'] }> = ({ week, onResolveDependency }) => {
  const announce = useAnnounce();
  return (
  <div className="space-y-3" data-testid="vista-gestao">
    <div>
      <h4 className="text-sm font-semibold">Estado agregado da turma · {week.stage}</h4>
      <ul className="mt-1 flex flex-wrap gap-2 text-sm">
        {Object.entries(week.byState ?? {}).map(([state, n]) => (
          <li key={state} className="rounded-md bg-muted px-2 py-1">{DELIVERY_STATE_LABEL[state as keyof typeof DELIVERY_STATE_LABEL]}: {n}</li>
        ))}
      </ul>
      <p className="mt-1 text-xs text-muted-foreground">Contagens sem conteúdo das respostas.</p>
    </div>
    {week.pendingPrevious.length > 0 && (
      <p className="text-sm">{week.pendingPrevious.length} entrega(s) de etapa anterior ainda não aceita(s). Quem resolve: professor mentor.</p>
    )}
    {week.dependencies.map((dep: Dependency) => (
      <div key={dep.id} className="rounded-lg border border-border p-3 text-sm">
        <p id={`dep-${dep.id}`} tabIndex={-1} className="flex items-center gap-1 rounded outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {dep.resolved ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : <AlertTriangle className="h-4 w-4" aria-hidden="true" />}
          <strong>Dependência:</strong> {dep.label} · {dep.resolved ? 'resolvida' : 'pendente'}
        </p>
        <p className="text-muted-foreground">Quem pode resolver: gestão escolar (você).</p>
        {!dep.resolved && <Button type="button" className="mt-2 min-h-11" onClick={async () => {
          const error = await onResolveDependency(dep.id);
          announce(error ?? 'Devolutiva autorizada. Os estudantes já podem iniciar a E02.', error ? undefined : `dep-${dep.id}`);
        }}>Autorizar devolutiva agregada</Button>}
      </div>
    ))}
  </div>
  );
};
