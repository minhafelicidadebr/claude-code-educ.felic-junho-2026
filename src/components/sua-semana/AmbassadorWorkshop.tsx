import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { NetworkExchange } from './NetworkExchange';
import { createWorkshop, PACKAGE_FIELDS, transitionWorkshop, type PackageDraft, type WorkshopRole } from '@/lib/demo/sua-semana/ambassador-workshop';

const STATUS = {
  planning: 'Plano em preparação', plan_review: 'Plano aguardando mentor', draft: 'Pacote em produção',
  in_review: 'Pacote em revisão', adjustment: 'Ajuste solicitado', reviewed: 'Pacote revisado',
};

const FIELD_CLASS = 'mt-1 block w-full rounded-md border border-input bg-background p-2 text-foreground';
const fields = Object.keys(PACKAGE_FIELDS) as (keyof typeof PACKAGE_FIELDS)[];
type Action = Parameters<typeof transitionWorkshop>[2];

function read(form: FormData, key: string) {
  return String(form.get(key) ?? '');
}

export function AmbassadorWorkshop() {
  const [workshop, setWorkshop] = useState(createWorkshop);
  const [role, setRole] = useState<WorkshopRole>('LIDER_ESTUDANTIL');
  const [message, setMessage] = useState('');
  const [edits, setEdits] = useState<Partial<PackageDraft>>({});
  const statusHeading = useRef<HTMLHeadingElement>(null);
  const stage = workshop.status === 'planning' || workshop.status === 'plan_review' ? 'S03 · E03' : 'S04 · E04';
  const latest = workshop.revisions[workshop.revisions.length - 1];
  const author = role === 'LIDER_ESTUDANTIL';
  const canWrite = author && (workshop.status === 'draft' || workshop.status === 'adjustment');
  const feedback = workshop.status === 'adjustment' ? latest?.feedback : undefined;

  useEffect(() => {
    if (workshop.status !== 'planning') statusHeading.current?.focus();
  }, [workshop.status]);

  function apply(action: Action) {
    const result = transitionWorkshop(workshop, role, action);
    if (result.ok) {
      setWorkshop(result.workshop);
      if (action.type === 'submit_package') setEdits({});
    }
    setMessage(result.ok ? '' : result.message);
  }

  function submitPackage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const draft = Object.fromEntries([...fields, 'days'].map(key => [key, read(form, key)])) as PackageDraft;
    apply({ type: 'submit_package', draft });
  }

  return (
    <>
    <details className="rounded-xl border border-border bg-card px-4 py-2">
      <summary className="min-h-11 cursor-pointer rounded py-2 font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        Oficina de Embaixadoria · S03 e S04
      </summary>
      <section aria-label="Oficina de Embaixadoria" className="space-y-4 pb-3 text-sm">
        <p className="text-muted-foreground">Simulação da turma 7A. O tema {workshop.theme} já está atribuído. Use textos fictícios. O trabalho fica nesta aba.</p>
        <label className="block max-w-sm font-medium">
          Perfil na oficina
          <select className={FIELD_CLASS} value={role} onChange={event => {
            setRole(event.target.value === 'PROFESSOR_MENTOR' ? 'PROFESSOR_MENTOR' : 'LIDER_ESTUDANTIL');
            setMessage('');
          }}>
            <option value="LIDER_ESTUDANTIL">Líder estudantil</option>
            <option value="PROFESSOR_MENTOR">Professor mentor</option>
          </select>
        </label>
        <div className="rounded-lg border border-border p-3">
          <h3 ref={statusHeading} tabIndex={-1} className="rounded font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            {stage} · {STATUS[workshop.status]}
          </h3>
          <p className="break-words text-muted-foreground">{workshop.id}{latest && ` · versão ${latest.version}`}</p>
        </div>

        {workshop.status === 'planning' && author && (
          <form className="space-y-3" onSubmit={event => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            apply({ type: 'submit_plan', plan: { contribution: read(form, 'contribution'), format: read(form, 'format') } });
          }}>
            <label className="block">Papéis da turma <input className={FIELD_CLASS} name="contribution" required maxLength={300} /></label>
            <label className="block">Formato do produto <input className={FIELD_CLASS} name="format" required maxLength={160} /></label>
            <Button type="submit" className="min-h-11">Enviar plano ao mentor</Button>
          </form>
        )}

        {workshop.status !== 'planning' && (
          <div className="break-words">
            <p><strong>Papéis da turma:</strong> {workshop.plan.contribution}</p>
            <p><strong>Formato:</strong> {workshop.plan.format}</p>
          </div>
        )}
        {workshop.status === 'planning' && !author && <p>A turma ainda está preparando o plano.</p>}
        {workshop.status === 'plan_review' && (author ? <p>Aguardando a aprovação do plano pelo mentor.</p> : (
          <Button className="min-h-11" onClick={() => apply({ type: 'approve_plan' })}>Aprovar plano e abrir S04</Button>
        ))}

        {latest && !canWrite && (
          <dl className="grid gap-3 break-words sm:grid-cols-2">
            {fields.map(key => <div key={key}><dt className="font-medium">{PACKAGE_FIELDS[key]}</dt><dd>{latest.draft[key]}</dd></div>)}
            <div><dt className="font-medium">Duração do desafio</dt><dd>{latest.draft.days} dias</dd></div>
          </dl>
        )}

        {feedback && author && (
          <div className="space-y-1 break-words rounded-lg border border-border p-3">
            <h4 className="font-semibold">Devolutiva para a próxima versão</h4>
            <p><strong>Manter</strong> {feedback.keep}</p>
            <p><strong>Ajustar</strong> {feedback.adjust}</p>
            <p><strong>Próximo passo</strong> {feedback.next}</p>
          </div>
        )}

        {canWrite && (
          <form className="space-y-3" key={latest?.version ?? 0} onSubmit={submitPackage}>
            <p>Reúna a prática da turma, a instrução para outra turma e o que o teste mostrou.</p>
            {fields.map(key => <div key={key}>
              <label htmlFor={`workshop-package-${key}`}>{PACKAGE_FIELDS[key]}</label>
              <textarea id={`workshop-package-${key}`} className={FIELD_CLASS} name={key} value={edits[key] ?? latest?.draft[key] ?? ''}
                onChange={event => setEdits({ ...edits, [key]: event.target.value })} rows={2} required maxLength={1500} />
            </div>)}
            <label className="block">Duração do desafio (3 a 7 dias)
              <input className={`${FIELD_CLASS} max-w-32`} name="days" type="number" min={3} max={7} required
                value={edits.days ?? latest?.draft.days ?? ''} onChange={event => setEdits({ ...edits, days: event.target.value })} />
            </label>
            <Button className="min-h-11" type="submit">{latest ? 'Reenviar pacote ajustado' : 'Enviar pacote para revisão'}</Button>
          </form>
        )}

        {!author && workshop.status === 'in_review' && (
          <div className="space-y-4">
            <form className="space-y-2" onSubmit={event => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              apply({ type: 'request_adjustment', feedback: { keep: read(form, 'keep'), adjust: read(form, 'adjust'), next: read(form, 'next') } });
            }}>
              <h4 className="font-semibold">Devolutiva do mentor</h4>
              {Object.entries({ keep: 'Manter', adjust: 'Ajustar', next: 'Próximo passo' }).map(([key, label]) => (
                <label className="block" key={key}>{label}<textarea className={FIELD_CLASS} name={key} required rows={2} maxLength={600} /></label>
              ))}
              <Button type="submit" variant="outline" className="min-h-11">Solicitar ajuste</Button>
            </form>
            <form key={latest?.version} className="space-y-2" onSubmit={event => {
              event.preventDefault();
              apply({ type: 'confirm_review', checked: new FormData(event.currentTarget).has('checked') });
            }}>
              <label className="flex min-h-11 items-start gap-2 py-2">
                <input className="mt-1" type="checkbox" name="checked" required /> Conferi clareza, fontes, acesso e segurança.
              </label>
              <Button className="min-h-11" type="submit">Concluir revisão</Button>
            </form>
          </div>
        )}

        {workshop.revisions.length > 0 && (
          <details className="space-y-2">
            <summary className="min-h-11 cursor-pointer rounded py-2 font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Histórico do pacote</summary>
            <ol className="space-y-2 break-words" aria-label="Versões enviadas">
              {workshop.revisions.map(({ version, feedback }) => <li key={version} className="rounded-lg border border-border p-3">
                <p className="font-medium">Versão {version}</p>
                {feedback && <p>Manter: {feedback.keep} · Ajustar: {feedback.adjust} · Próximo passo: {feedback.next}</p>}
              </li>)}
            </ol>
          </details>
        )}
        {workshop.status === 'reviewed' && <p>O pacote está revisado e disponível para o intercâmbio sintético abaixo.</p>}
        <p role="status" className="text-muted-foreground">{message}</p>
      </section>
    </details>
    {workshop.status === 'reviewed' && latest && <NetworkExchange packageId={workshop.id} version={latest.version} draft={latest.draft} />}
    </>
  );
}
