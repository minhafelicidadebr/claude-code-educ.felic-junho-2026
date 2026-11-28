import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { compareScopedMeasures, CRITERIA_VERSION, recordAssessment, type RecordedAssessment, type ScopedMeasure } from '@/lib/demo/sua-semana/project-assessment';

type Step = 'S07' | 'S08' | 'S09' | 'S10' | 'R0';
const STEPS: Record<Step, { title: string; fields: Record<string, string>; button: string }> = {
  S07: { title: 'Planejar projeto ODS', fields: { priority: 'Prioridade da turma', action: 'Ação e recursos', owner: 'Responsável', indicator: 'Indicador e unidade', baseline: 'Medida inicial' }, button: 'Registrar plano' },
  S08: { title: 'Executar a mudança', fields: { execution: 'O que foi feito e qual é a evidência?' }, button: 'Registrar execução' },
  S09: { title: 'Verificar o que mudou', fields: { result: 'Medida final no mesmo indicador', limits: 'Limites da comparação', adaptation: 'Adaptação proposta para outra turma' }, button: 'Registrar resultado' },
  S10: { title: 'Revisar a aprendizagem', fields: { review: 'O que as evidências sustentam e o que ainda falta?' }, button: 'Registrar avaliação' },
  R0: { title: 'Preparar a continuidade', fields: { next: 'Próxima ação', nextOwner: 'Responsável pelo próximo ciclo', deadline: 'Prazo para a próxima ação' }, button: 'Registrar continuidade' },
};
const ORDER: Step[] = ['S07', 'S08', 'S09', 'S10', 'R0'];
type ProjectRecord = { fields: Record<string, string>; measure?: ScopedMeasure; assessment?: RecordedAssessment };
type Replication = { revision: number; evidence: string; status: 'enviada' | 'ajuste' | 'aceita'; feedback?: string };

const CRITERIA = {
  application: 'Aplicação da adaptação',
  comparison: 'Mudança no indicador',
} as const;

function applicationFinding(adaptationId: string, revision: number) {
  return `Aplicação revisada · ${adaptationId} · revisão ${revision}`;
}

function MeasureTrail({ initial, final, limits }: { initial?: ScopedMeasure; final?: ScopedMeasure; limits: string }) {
  return <div className="space-y-2 break-words">
    {([['S07 · Medida inicial', initial], ['S09 · Medida final', final]] as const).map(([label, measure]) => (
      <div key={label}>
        <p className="font-medium">{label}</p>
        <p>{measure?.value || 'Sem medida'} · {measure?.period || 'Período não informado'}</p>
        <p>Fonte: {measure?.source || 'não informada'} · Indicador: {measure?.indicator || 'não informado'} · Método: {measure?.method || 'não informado'}</p>
      </div>
    ))}
    <p>Limites: {limits}</p>
  </div>;
}

export function SeasonProject({ origin, version, evidence }: { origin: string; version: number; evidence: string }) {
  const [records, setRecords] = useState<Partial<Record<Step, ProjectRecord>>>({});
  const [error, setError] = useState('');
  const [replication, setReplication] = useState<Replication>();
  const [reviewer, setReviewer] = useState(false);
  const [previousReplications, setPreviousReplications] = useState<Replication[]>([]);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const focusAfterSave = useRef(false);
  const step = ORDER.find(id => !records[id]);
  const current = step && STEPS[step];
  const awaitingReplication = step === 'S10' && replication?.status !== 'aceita';
  useEffect(() => {
    if (focusAfterSave.current) {
      focusAfterSave.current = false;
      statusRef.current?.focus();
    }
  }, [step, awaitingReplication]);
  const adaptationId = `${origin}-v${version}-ods-adaptacao-9b`;
  const scope = { origin, version, adaptationId };
  const initial = records.S07?.measure;
  const final = records.S09?.measure;
  const limits = records.S09?.fields.limits ?? '';
  const comparison = compareScopedMeasures(scope, initial, final);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!step || !current || awaitingReplication) return;
    const submitted = new FormData(event.currentTarget);
    const values = Object.fromEntries(Object.keys(current.fields).map(key => [key, String(submitted.get(key) ?? '').trim()]));
    if (Object.entries(values).some(([key, value]) => key !== 'baseline' && key !== 'result' && !value)) { setError('Preencha os campos obrigatórios para concluir esta etapa.'); return; }
    const record: ProjectRecord = { fields: values };
    if (step === 'S10' && replication?.status === 'aceita') {
      record.assessment = recordAssessment(scope, CRITERIA_VERSION, {
        application: { revision: replication.revision, evidence: replication.evidence, feedback: replication.feedback ?? '' },
        initial,
        final,
        limits,
      });
    }
    if (step === 'R0') {
      const criterion = submitted.get('criterion');
      const assessment = records.S10?.assessment;
      if (!assessment || (criterion !== 'comparison' && criterion !== 'application')) return;
      values.criterion = CRITERIA[criterion];
      values.assessmentRef = `S10 · ${assessment.scope.adaptationId} · ${assessment.criteriaVersion}`;
      values.assessmentFinding = criterion === 'comparison' ? assessment.comparison : applicationFinding(assessment.scope.adaptationId, assessment.application.revision);
      values.assessmentId = assessment.id;
    }
    if (step === 'S07' || step === 'S09') {
      record.measure = {
        scope,
        stage: step,
        value: values[step === 'S07' ? 'baseline' : 'result'],
        period: String(submitted.get('period') ?? '').trim(),
        source: String(submitted.get('source') ?? '').trim(),
        indicator: step === 'S07' ? values.indicator : String(submitted.get('observedIndicator') ?? '').trim(),
        method: String(submitted.get('method') ?? '').trim(),
      };
    }
    focusAfterSave.current = true;
    setRecords(previous => previous[step] ? previous : { ...previous, [step]: record });
    setError('');
  }

  function saveReplication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get('observation') ?? '').trim();
    if (!value) { setError('Registre uma observação antes de enviar.'); return; }
    const adjust = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value') === 'ajuste';
    if (!reviewer && replication?.status === 'ajuste') {
      setPreviousReplications(previous => previous.some(item => item.revision === replication.revision) ? previous : [...previous, replication]);
    }
    if (reviewer && replication?.status === 'enviada' && !adjust) focusAfterSave.current = true;
    setReplication(previous => {
      if (reviewer && previous?.status === 'enviada') return { ...previous, feedback: value, status: adjust ? 'ajuste' : 'aceita' };
      if (!reviewer && (!previous || previous.status === 'ajuste')) return { revision: (previous?.revision ?? 0) + 1, evidence: value, status: 'enviada' };
      return previous;
    });
    setError('');
  }

  return (
    <section aria-label="Projeto ODS e continuidade" className="space-y-4 rounded-xl border border-border bg-card p-4 text-sm">
      <h2 className="text-base font-semibold">Projeto ODS e continuidade</h2>
      <p className="break-words">Prática de origem: turma 7A, Escola A · {origin} · versão {version}</p>
      <details className="space-y-2 break-words">
        <summary className="cursor-pointer font-medium">Evidência aceita na prova de rede</summary>
        <p>{evidence}</p>
      </details>
      {ORDER.map(id => {
        const record = records[id];
        if (!record) return null;
        const { fields, assessment } = record;
        return <details key={id} className="space-y-2 break-words rounded border border-border p-3">
          <summary className="cursor-pointer font-medium">{id} · {STEPS[id].title}</summary>
          <dl>{Object.entries(STEPS[id].fields).map(([key, label]) => <div key={key} className="mt-2"><dt className="font-medium">{label}</dt><dd>{fields[key]}</dd></div>)}</dl>
          {assessment && <div data-assessment-id={assessment.id}>
            <p>Critérios {assessment.criteriaVersion}</p>
            <p>{applicationFinding(assessment.scope.adaptationId, assessment.application.revision)}</p>
            <p>Evidência da aplicação: {assessment.application.evidence}</p>
            <p>Parecer: {assessment.application.feedback}</p>
            <p>{assessment.comparison}</p>
            <MeasureTrail initial={assessment.initial} final={assessment.final} limits={assessment.limits} />
          </div>}
          {id === 'R0' && <p data-assessment-id={fields.assessmentId}>{fields.assessmentRef} · {fields.criterion} · {fields.assessmentFinding}</p>}
        </details>;
      })}
      {records.S09 && <section aria-label="Replicação da prática" className="space-y-2 break-words rounded border border-border p-3">
        <h3 className="font-semibold">Replicação pela turma 9B · Escola B</h3>
        <p>{adaptationId}</p>
        <p>Adaptação proposta: {records.S09.fields.adaptation}</p>
        <p role="status">{replication?.status === 'aceita' ? 'Aplicação validada' : replication?.status === 'enviada' ? 'Aguardando revisão' : replication?.status === 'ajuste' ? 'Ajuste solicitado' : 'Aguardando aplicação'}</p>
        {replication && <p>Evidência da turma 9B: {replication.evidence}</p>}
        {replication?.feedback && <p>Devolutiva do mentor: {replication.feedback}</p>}
        {previousReplications.length > 0 && <details>
          <summary className="cursor-pointer">Revisões anteriores da aplicação</summary>
          {previousReplications.map(item => <div key={item.revision} className="mt-2">
            <p>Revisão {item.revision} · ajuste solicitado</p>
            <p>Evidência: {item.evidence}</p>
            <p>Parecer: {item.feedback}</p>
          </div>)}
        </details>}
        {awaitingReplication && <>
          <label className="block">Perfil na replicação
            <select className="mt-1 block min-h-11 w-full max-w-sm rounded border border-input bg-background p-2" value={reviewer ? 'mentor' : 'turma'} onChange={event => { setReviewer(event.target.value === 'mentor'); setError(''); }}>
              <option value="turma">Turma 9B</option><option value="mentor">Mentor da turma 9B</option>
            </select>
          </label>
          {(reviewer ? replication?.status === 'enviada' : replication?.status !== 'enviada') && (
            <form key={`${reviewer}-${replication?.status}`} className="space-y-2" onSubmit={saveReplication}>
              <label className="block" htmlFor="replication-observation">{reviewer ? 'Parecer sobre a aplicação' : 'Como a turma aplicou a adaptação?'}</label>
              <textarea id="replication-observation" name="observation" required maxLength={1000} defaultValue={reviewer ? '' : replication?.evidence} className="block w-full rounded border border-input bg-background p-2" />
              <div className="flex flex-wrap gap-2">
                <Button type="submit">{reviewer ? 'Validar aplicação' : 'Enviar aplicação'}</Button>
                {reviewer && <Button type="submit" value="ajuste" variant="outline">Solicitar ajuste da aplicação</Button>}
              </div>
            </form>
          )}
        </>}
      </section>}
      <p ref={statusRef} tabIndex={-1} role="status" className="font-semibold">{awaitingReplication ? 'S10 aguarda a validação da aplicação nesta simulação.' : current ? `${step} · ${current.title}` : 'Plano de continuidade registrado na simulação'}</p>
      {step && current && !awaitingReplication && <form key={step} className="space-y-3" onSubmit={save}>
        {step === 'S09' && <p className="break-words">Referência inicial: {initial?.value} · {initial?.indicator}</p>}
        {(step === 'S07' || step === 'S09') && <label className="block">{step === 'S07' ? 'Período da medida inicial (opcional)' : 'Período da medida final (opcional)'}
          <input name="period" maxLength={150} className="mt-1 block min-h-11 w-full rounded border border-input bg-background p-2" />
        </label>}
        {(step === 'S07' || step === 'S09') && <label className="block">{step === 'S07' ? 'Fonte da medida inicial (opcional)' : 'Fonte da medida final (opcional)'}
          <input name="source" maxLength={150} className="mt-1 block min-h-11 w-full rounded border border-input bg-background p-2" />
        </label>}
        {(step === 'S07' || step === 'S09') && <p>A medida é opcional. Se estiver disponível, informe um número e use % para percentuais.</p>}
        {step === 'S09' && <label className="block">Definição e unidade do indicador observado (opcional)
          <input name="observedIndicator" maxLength={1000} className="mt-1 block min-h-11 w-full rounded border border-input bg-background p-2" />
        </label>}
        {(step === 'S07' || step === 'S09') && <label className="block">Método de coleta (opcional)
          <input name="method" maxLength={300} className="mt-1 block min-h-11 w-full rounded border border-input bg-background p-2" />
        </label>}
        {step === 'S10' && <div className="space-y-2 break-words">
          <p>Critérios {CRITERIA_VERSION}</p>
          <p>Aplicação revisada · {adaptationId} · revisão {replication?.revision}</p>
          <p>{comparison}</p>
          <MeasureTrail initial={initial} final={final} limits={limits} />
        </div>}
        {step === 'R0' && <label className="block">Conclusão ou lacuna que orienta a próxima ação
          <select name="criterion" defaultValue="comparison" className="mt-1 block min-h-11 w-full rounded border border-input bg-background p-2">
            <option value="comparison">{CRITERIA.comparison}</option>
            <option value="application">{CRITERIA.application}</option>
          </select>
        </label>}
        {Object.entries(current.fields).map(([key, label]) => <label key={key} className="block">
          {label}
          {key === 'deadline' ? <input type="date" name={key} required className="mt-1 block min-h-11 max-w-full rounded border border-input bg-background p-2" />
            : <textarea name={key} required={key !== 'baseline' && key !== 'result'} rows={2} maxLength={1000} className="mt-1 block w-full rounded border border-input bg-background p-2" />}
        </label>)}
        <Button type="submit">{current.button}</Button>
      </form>}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
