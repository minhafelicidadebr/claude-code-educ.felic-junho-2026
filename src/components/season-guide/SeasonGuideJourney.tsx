import { useRef, useState, type CSSProperties } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, BookOpen, Check, CircleHelp, ClipboardCheck, Focus, GraduationCap,
  Handshake, Info, Layers, Map, Network, School, Sprout, Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import learnersPhoto from '@/assets/landing-v2/adolescentes-escola.jpg';
import teacherPhoto from '@/assets/landing-v2/professora-alivio.jpg';
import managerPhoto from '@/assets/landing-v2/gestora-dashboard.jpg';
import type { GuideContent, GuideManual, GuideWeek } from './guide-types';
import './season-guide.css';

const phases = {
  Preparação: { icon: Map, photo: managerPhoto, color: 'var(--primary)' },
  Mensurar: { icon: ClipboardCheck, photo: managerPhoto, color: 'var(--perma-m)' },
  Educar: { icon: BookOpen, photo: teacherPhoto, color: 'var(--primary)' },
  Transformar: { icon: Handshake, photo: learnersPhoto, color: 'var(--perma-e)' },
  Evoluir: { icon: Sprout, photo: learnersPhoto, color: 'var(--accent)' },
  Reciclo: { icon: Sprout, photo: managerPhoto, color: 'var(--accent)' },
};

const roleIcons: Record<string, typeof Users> = {
  ADMIN_REDE: Network, GESTOR_ESCOLAR: School, PROFESSOR_MENTOR: BookOpen,
  LIDER_ESTUDANTIL: Users, ESTUDANTE: GraduationCap, FAMILIA: Users,
  PARCEIRO: Handshake, FUNCIONARIO: ClipboardCheck,
};

const stepLabel = (id: string) => {
  if (id === 'P0') return 'Preparação';
  if (id === 'R0') return 'Continuidade';
  return `Semana ${Number(id.slice(1))}`;
};

const story = [
  { title: 'Como começar', text: 'Uma dupla escreve “Inclua todo mundo na conversa”.', icon: BookOpen },
  { title: 'O que observar', text: 'Outra dupla testa a instrução e pergunta “Quem começa?”.', icon: CircleHelp },
  { title: 'Como melhorar', text: 'A dupla revisa a instrução. “Convide alguém a começar e ofereça a vez à próxima pessoa, que pode passar.”', icon: Check },
];

const practiceByPhase: Record<string, { situation: string; apply: string }> = {
  Preparação: {
    situation: 'Exemplo. Uma pessoa só tem acesso a um celular compartilhado. A escola combina uma ficha impressa e indica quem recebe.',
    apply: 'Qual recurso ou apoio ainda precisa estar confirmado antes de convidar a comunidade?',
  },
  Mensurar: {
    situation: 'Exemplo. A turma observa que o material chega tarde. Registra a condição e escolhe uma prioridade que consegue investigar, preservando a identidade dos colegas.',
    apply: 'Separe o que foi observado, o que ainda é interpretação e o que pode ser feito em seguida.',
  },
  Educar: {
    situation: 'Exemplo. Outra turma experimenta uma prática de escuta com uma ficha simples e muda a ordem dos passos para caber em seu horário.',
    apply: 'Que parte da prática precisa ser preservada? Que parte pode ser adaptada ao seu contexto?',
  },
  Transformar: {
    situation: 'Exemplo. A escola combina uma rota acessível para a atividade. O parceiro entrega o material pactuado. A equipe registra a mudança e a dificuldade que precisou resolver.',
    apply: 'Que observação permite demonstrar a execução ou o resultado sem depender de fotos de pessoas?',
  },
  Evoluir: {
    situation: 'Exemplo. A turma escolhe um registro que mostra como a prática mudou após receber retorno e define o que pretende aplicar de novo.',
    apply: 'Qual evidência você levaria para o portfólio e o que ela permite afirmar?',
  },
  Reciclo: {
    situation: 'Exemplo. A comissão mantém a ficha impressa, reduz um passo de envio e combina quem testará a nova versão.',
    apply: 'O que vale manter, ajustar ou retirar no próximo ciclo? Quem acompanha a mudança?',
  },
};

function WorkedExample() {
  const [position, setPosition] = useState(0);
  const [readAll, setReadAll] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const panel = (item: (typeof story)[number]) => (
    <article key={item.title} className="flex gap-3 rounded-2xl border border-border bg-card p-4">
      <item.icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
      <div><h4 className="font-semibold">{item.title}</h4><p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.text}</p></div>
    </article>
  );
  return (
    <section className="space-y-3" aria-label="Exemplo fictício de teste de uma instrução">
      <div className="flex flex-wrap items-center justify-between gap-x-2">
        <h3 className="font-semibold">Exemplo · Testar uma instrução</h3>
        <Button type="button" variant="ghost" className="min-h-11" aria-pressed={readAll}
          onClick={() => setReadAll(value => !value)}>{readAll ? 'Ver um quadro por vez' : 'Ler todos os quadros'}</Button>
      </div>
      {readAll ? <div className="space-y-2">{story.map(panel)}</div> : (
        <>
          <div aria-live="polite"><div className="guide-scene" key={position}>{panel(story[position])}</div></div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button type="button" size="icon" variant="outline" className="h-11 w-11"
              aria-label="Quadro anterior" aria-disabled={position === 0}
              onClick={() => setPosition(value => Math.max(0, value - 1))}><ArrowLeft aria-hidden="true" /></Button>
            <span className="text-sm text-muted-foreground" role="status">{position + 1} de {story.length}</span>
            <Button type="button" size="icon" variant="outline" className="h-11 w-11"
              aria-label="Próximo quadro" aria-disabled={position === story.length - 1}
              onClick={() => setPosition(value => Math.min(story.length - 1, value + 1))}><ArrowRight aria-hidden="true" /></Button>
          </div>
        </>
      )}
      <p className="text-sm">Que trecho da sua instrução ficou mais claro depois do teste?</p>
      <Button type="button" variant="outline" className="min-h-11 whitespace-normal text-left" aria-expanded={revealed}
        aria-controls="guide-example-feedback" onClick={() => setRevealed(value => !value)}>
        {revealed ? 'Ocultar resposta comentada' : 'Ver resposta comentada'}
      </Button>
      <p id="guide-example-feedback" hidden={!revealed} className="rounded-xl border border-border bg-primary/5 p-3 text-sm">
        A versão revisada indica quem pode começar e o que fazer depois. Experimente o mesmo princípio em uma instrução para um jogo ou atividade de outra turma.
      </p>
    </section>
  );
}

function InstructionDialog({ week, manual, roleLabel }: { week: GuideWeek; manual: GuideManual; roleLabel: string }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const practice = practiceByPhase[week.phase];
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" type="button" className="min-h-11 gap-2" aria-label={`Como preparar a entrega de ${stepLabel(week.id).toLowerCase()}`}>
          <Info aria-hidden="true" className="h-4 w-4" /> Como fazer
        </Button>
      </DialogTrigger>
      <DialogContent closeLabel="Fechar explicação" onOpenAutoFocus={event => {
        event.preventDefault();
        heading.current?.focus();
      }} className="guide-dialog max-h-[calc(100dvh-1rem)] max-w-2xl overflow-y-auto rounded-2xl p-5 pt-11 sm:p-7 sm:pt-10">
        <DialogTitle ref={heading} tabIndex={-1}>{week.title}</DialogTitle>
        <DialogDescription>{roleLabel} · {week.deliverable_id} · {week.deliverable}</DialogDescription>
        <div className="space-y-4">
          <section><h3 className="font-semibold">O que conta como boa entrega</h3><p className="mt-1 text-sm leading-relaxed text-muted-foreground">{week.acceptance}</p></section>
          {week.id === 'S04' || week.id === 'S05' ? (
            <>
              {week.id === 'S05' && <p className="text-sm font-medium">Antes de abrir o exemplo, recorde o que mudou quando alguém testou sua instrução na semana 4.</p>}
              <WorkedExample />
            </>
          ) : practice && (
            <section className="rounded-2xl border border-border bg-card p-4">
              <h3 className="font-semibold">Experimente a ideia</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{practice.situation}</p>
              <p className="mt-2 text-sm font-medium">{practice.apply}</p>
            </section>
          )}
          <section><h3 className="font-semibold">Se surgir uma barreira</h3><p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Combine com o responsável um formato equivalente, como explicação oral, demonstração ou ficha impressa. Confirme quem vai receber o registro e quando haverá retorno.
          </p></section>
          <details className="rounded-xl border border-border p-3 text-sm">
            <summary className="min-h-11 cursor-pointer py-3 font-medium">Agenda, limites e fonte</summary>
            <p className="mb-2"><strong>Tempo de referência da etapa.</strong> {week.time}</p>
            <p className="mb-2"><strong>Fora das atribuições deste perfil.</strong> {manual.limits}</p>
            <p className="break-words text-muted-foreground">Caderno da Temporada · {week.id} / {week.deliverable_id}<br />{manual.manual.replace(/_/g, ' ')}</p>
          </details>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function SeasonGuideJourney({
  content, initialRole,
}: { content: GuideContent; initialRole?: string }) {
  const { contract, guides } = content;
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const requestedRole = params.get('perfil') ?? initialRole;
  const role = contract.roles.find(item => item.key === requestedRole) ?? contract.roles.find(item => item.key === 'ESTUDANTE') ?? contract.roles[0];
  const weekIndex = Math.max(0, contract.weeks.findIndex(item => item.id === params.get('etapa')));
  const week = contract.weeks[weekIndex];
  const manual = guides[role.key];
  const [focused, setFocused] = useState(false);
  const design = phases[week.phase as keyof typeof phases] ?? phases.Preparação;
  const RoleIcon = roleIcons[role.key] ?? Users;
  const update = (key: 'perfil' | 'etapa', value: string) =>
    setParams(current => {
      const next = new URLSearchParams(current);
      next.set(key, value);
      return next;
    }, { replace: true, state: location.state });
  return (
    <div style={{ '--guide-phase': design.color } as CSSProperties} className="season-guide space-y-6">
      <section className="guide-orientation rounded-3xl border border-border bg-card p-4 sm:p-6" aria-label="Escolhas do guia">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="w-full sm:w-auto">
            <label className="mb-2 block text-sm font-semibold" htmlFor="guide-role">Qual perfil você quer consultar?</label>
            <select id="guide-role" value={role.key} onChange={event => update('perfil', event.target.value)}
              className="guide-select w-full sm:min-w-64">
              {contract.roles.map(item => <option key={item.key} value={item.key}>{item.label}</option>)}
            </select>
          </div>
          <Button type="button" variant={focused ? 'default' : 'outline'} className="min-h-11 gap-2"
            aria-pressed={focused} onClick={() => setFocused(value => !value)}>
            <Focus className="h-4 w-4" aria-hidden="true" /> Modo foco
          </Button>
        </div>
        {!focused && (
          <div className="mt-5 flex gap-3 border-t border-border pt-4">
            <RoleIcon className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
            <div><h2 className="font-semibold">Sua missão · {role.label}</h2><p className="mt-1 text-sm leading-relaxed text-muted-foreground">{manual.mission}</p></div>
          </div>
        )}
      </section>
      <div className="grid min-w-0 gap-5 lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start">
        <div className="min-w-0 lg:hidden">
          <label htmlFor="guide-stage" className="mb-2 block text-sm font-semibold">Escolher etapa</label>
          <select id="guide-stage" value={week.id} className="guide-select w-full" onChange={event => update('etapa', event.target.value)}>
            {contract.weeks.map(item => <option key={item.id} value={item.id}>{stepLabel(item.id)} · {item.title}</option>)}
          </select>
        </div>
        <nav aria-label="Etapas da temporada" className="hidden rounded-3xl border border-border bg-card p-3 lg:block">
          <ol className="guide-rail space-y-1">
            {contract.weeks.map(item => (
              <li key={item.id}>
                <button type="button" onClick={() => update('etapa', item.id)} aria-current={item.id === week.id ? 'step' : undefined}
                  className="guide-step flex min-h-12 w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm">
                  <span className="guide-node shrink-0" aria-hidden="true" />
                  <span className="min-w-0"><strong className="block text-xs">{stepLabel(item.id)}</strong><span className="text-muted-foreground">{item.title}</span></span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
        <div className="min-w-0 space-y-5">
          <article className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm" aria-labelledby="guide-current-title">
            <div role="status" aria-atomic="true" className="sr-only">{stepLabel(week.id)} · {week.title} · {role.label}</div>
            {!focused && (
              <div className="guide-photo relative h-32 overflow-hidden sm:h-48" key={week.phase}>
                <img src={design.photo} width="960" height="540" loading="lazy" decoding="async" alt=""
                  className="guide-scene h-full w-full object-cover" />
              </div>
            )}
            <div className="guide-scene space-y-5 p-5 sm:p-7" key={`${week.id}:${role.key}`}>
              <div>
                <p className="flex items-center gap-2 text-sm font-semibold text-primary">
                  <design.icon className="h-4 w-4" aria-hidden="true" /> {stepLabel(week.id)} · {week.phase}
                </p>
                <h2 id="guide-current-title" className="mt-2 font-display text-2xl font-bold leading-tight sm:text-4xl">{week.title}</h2>
                {!focused && <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted-foreground sm:text-base">{week.objective}</p>}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <section className="guide-action rounded-2xl border border-border p-4">
                  <h3 className="font-semibold">Sua parte</h3>
                  <p className="mt-2 text-sm leading-relaxed">{week.actions[role.key]}</p>
                </section>
                <section className="rounded-2xl border border-border p-4">
                  <h3 className="font-semibold">Entrega da etapa · {week.deliverable_id}</h3>
                  <p className="mt-2 text-sm leading-relaxed">{week.deliverable}</p>
                </section>
              </div>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="max-w-prose"><h3 className="text-sm font-semibold">Quem acompanha seu perfil</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{manual.reviewer}</p></div>
                <InstructionDialog week={week} manual={manual} roleLabel={role.label} />
              </div>
              {!focused && <details className="rounded-xl border border-border px-3 pb-1 text-sm">
                <summary className="min-h-11 cursor-pointer py-3 font-semibold">Responsabilidades e qualidade da contribuição</summary>
                <p className="pb-2 text-muted-foreground">{manual.contribution}</p>
                <p className="pb-2 text-muted-foreground">{manual.quality}</p>
              </details>}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-background/40 p-4 sm:px-7">
              <Button type="button" variant="outline" aria-disabled={weekIndex === 0} className="min-h-11 gap-2"
                onClick={() => weekIndex > 0 && update('etapa', contract.weeks[weekIndex - 1].id)}><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Anterior</Button>
              <span className="text-sm text-muted-foreground">{weekIndex + 1} de {contract.weeks.length}</span>
              <Button type="button" variant="outline" aria-disabled={weekIndex === contract.weeks.length - 1} className="min-h-11 gap-2"
                onClick={() => weekIndex < contract.weeks.length - 1 && update('etapa', contract.weeks[weekIndex + 1].id)}>Próxima <ArrowRight className="h-4 w-4" aria-hidden="true" /></Button>
            </div>
          </article>
          {!focused && (
            <details className="rounded-3xl border border-border bg-card px-4 py-1 sm:px-6">
              <summary className="flex min-h-12 cursor-pointer items-center gap-2 font-semibold">
                <Layers className="h-4 w-4 text-primary" aria-hidden="true" /> Como os perfis colaboram nesta etapa
              </summary>
              <div className="grid gap-2 pb-4 sm:grid-cols-2">
                {contract.roles.filter(item => item.key !== role.key).map(item => (
                  <button key={item.key} type="button" onClick={() => {
                    update('perfil', item.key);
                    document.getElementById('guide-role')?.focus();
                  }} className="guide-peer rounded-xl border border-border bg-background px-3 py-3 text-left">
                    <span className="flex items-center justify-between gap-2 text-sm font-semibold">{item.label}<ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></span>
                    <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{week.actions[item.key]}</span>
                  </button>
                ))}
              </div>
            </details>
          )}
        </div>
      </div>
      <p className="text-sm leading-relaxed text-muted-foreground">Roteiro de referência · v{contract.document_version}. Confirme as datas, os recursos e o canal de entrega com sua escola.</p>
    </div>
  );
}
