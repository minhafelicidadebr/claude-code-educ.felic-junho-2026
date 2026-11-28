import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { SeasonProject } from './SeasonProject';
import type { PackageDraft } from '@/lib/demo/sua-semana/ambassador-workshop';

const ORIGINS = [
  { id: 'escola-a-8b', name: 'Turma 8B · Escola A', title: 'Gratidão', guide: 'Escreva um agradecimento a alguém que ajudou a turma e conte o que aprendeu.' },
  { id: 'escola-b-9a', name: 'Turma 9A · Escola B', title: 'Autocuidado', guide: 'Teste uma pausa breve antes da próxima atividade e registre o que funcionou.' },
];

type Application = { evidence: string; status: 'enviada' | 'ajuste' | 'aceita'; feedback?: string };

export function NetworkExchange({ packageId, version, draft }: { packageId: string; version: number; draft: PackageDraft }) {
  const [shared, setShared] = useState(false);
  const [mentor, setMentor] = useState(false);
  const [applications, setApplications] = useState<Record<string, Application>>({});
  const [message, setMessage] = useState('');
  const practices = [...ORIGINS, { id: packageId, name: 'Turma 7A · Escola A', title: `Atenção · versão ${version}`, guide: draft.guide }];
  const accepted = practices.filter(({ id }) => applications[id]?.status === 'aceita').length;

  return (
    <section aria-label="Intercâmbio e prova de rede" className="space-y-4 rounded-xl border border-border bg-card p-4 text-sm">
      <h2 className="text-base font-semibold">S05–S06 · Intercâmbio e prova de rede</h2>
      <p>Simulação em memória. A turma 8A da Escola B aplica práticas de três turmas de origem, com revisão do mentor.</p>
      {!shared ? <Button onClick={() => setShared(true)}>Compartilhar pacote na simulação</Button> : (
        <>
          <p>Pacote compartilhado pela turma 7A · {packageId} · versão {version}</p>
          <label className="block">Perfil no intercâmbio
            <select className="mt-1 block min-h-11 w-full max-w-sm rounded border border-input bg-background p-2" value={mentor ? 'mentor' : 'turma'} onChange={event => setMentor(event.target.value === 'mentor')}>
              <option value="turma">Turma aplicadora</option>
              <option value="mentor">Professor mentor da turma aplicadora</option>
            </select>
          </label>
          <p className="font-semibold" role="status">{accepted === 3 ? 'Prova de rede concluída' : `${accepted} de 3 origens aceitas`}</p>
          {practices.map((practice, index) => {
            const entry = applications[practice.id];
            const available = index < 2 || practices.slice(0, 2).every(item => applications[item.id]?.status === 'aceita');
            return (
              <article key={practice.id} className="space-y-2 break-words rounded-lg border border-border p-3">
                <h3 className="font-semibold">{index < 2 ? 'S05' : 'S06'} · {practice.title}</h3>
                <p>Origem: {practice.name}</p>
                {!available ? <p>A terceira prática fica disponível após o aceite das duas práticas de S05 nesta simulação.</p> : (
                  <>
                    <p>{practice.guide}</p>
                    {entry && <p>Evidência {entry.status === 'ajuste' ? 'com ajuste solicitado' : entry.status}: {entry.evidence}</p>}
                    {entry?.feedback && <p>Devolutiva: {entry.feedback}</p>}
                    {!mentor && (!entry || entry.status === 'ajuste') && (
                      <form key={entry?.status ?? 'nova'} className="space-y-2" onSubmit={event => {
                        event.preventDefault();
                        const evidence = String(new FormData(event.currentTarget).get('evidence') ?? '').trim();
                        if (!evidence) { setMessage('Descreva a aplicação e o que a turma observou.'); return; }
                        setApplications(current => {
                          const previous = current[practice.id];
                          if (previous && previous.status !== 'ajuste') return current;
                          return { ...current, [practice.id]: { ...previous, evidence, status: 'enviada' } };
                        });
                        setMessage(`Evidência de ${practice.title} enviada para revisão.`);
                      }}>
                        <label className="block">Como a turma aplicou esta prática e o que observou?
                          <textarea name="evidence" required maxLength={1200} defaultValue={entry?.evidence} className="mt-1 block w-full rounded border border-input bg-background p-2" />
                        </label>
                        <Button type="submit">{entry ? 'Reenviar evidência' : 'Enviar evidência'}</Button>
                      </form>
                    )}
                    {mentor && entry?.status === 'enviada' && (
                      <form className="space-y-2" onSubmit={event => {
                        event.preventDefault();
                        const data = new FormData(event.currentTarget);
                        const feedback = String(data.get('feedback') ?? '').trim();
                        const adjust = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value') === 'ajuste';
                        if (!feedback) { setMessage('Registre uma devolutiva para a turma.'); return; }
                        setApplications(current => current[practice.id]?.status === 'enviada'
                          ? { ...current, [practice.id]: { ...current[practice.id], feedback, status: adjust ? 'ajuste' : 'aceita' } }
                          : current);
                        setMessage(adjust ? 'Ajuste solicitado à turma.' : `Evidência de ${practice.title} aceita.`);
                      }}>
                        <label className="block">Devolutiva do mentor
                          <textarea name="feedback" required maxLength={600} className="mt-1 block w-full rounded border border-input bg-background p-2" />
                        </label>
                        <div className="flex flex-wrap gap-2">
                          <Button type="submit" value="aceita">Aceitar aplicação</Button>
                          <Button type="submit" value="ajuste" variant="outline">Pedir ajuste</Button>
                        </div>
                      </form>
                    )}
                  </>
                )}
              </article>
            );
          })}
          <p role="status">{message}</p>
          {accepted === 3 && <SeasonProject key={JSON.stringify([packageId, version])} origin={packageId} version={version} evidence={applications[packageId].evidence} />}
        </>
      )}
    </section>
  );
}
