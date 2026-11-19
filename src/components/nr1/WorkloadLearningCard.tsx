import { useId, useState } from 'react';
import { BookOpen, Download, Info, ListChecks } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import type { SubscaleScore } from '@/lib/nr1/copsoq-scoring';

export const WORKLOAD_SOURCE = 'https://worldwellbeingmovement.org/wp-content/uploads/2025/12/Workload-Pressures.pdf#page=6';
const GUIDE_VERSION = 'carga-2026.1';
const responsibleRoles = ['Direção', 'Coordenação pedagógica', 'Coordenação de turno', 'RH e SST'];

const options = [
  { id: 'time', label: 'Oferecer uma formação sobre gestão do tempo.', feedback: 'Uma formação pode apoiar a equipe. Antes, descubra quais tarefas, prazos ou recursos do trabalho estão causando o acúmulo.' },
  { id: 'listen', label: 'Reconstituir a semana com docentes e pessoal de apoio.', feedback: 'Essa escolha ajuda a localizar tarefas repetidas, prazos concorrentes e recursos em falta. Ouça quem realiza cada etapa.' },
  { id: 'meetings', label: 'Reduzir todas as reuniões da semana.', feedback: 'Algumas reuniões sustentam decisões pedagógicas. Descubra primeiro onde o tempo se perde e quais atividades precisam ser preservadas.' },
] as const;

const changes = {
  meetings: { label: 'Reuniões com pautas repetidas', action: 'Consolidar as pautas sobrepostas com a equipe e proteger o tempo de preparação por quatro semanas.', indicator: 'Comparar minutos em reuniões e minutos de trabalho fora da jornada com a linha de base. Verificar se decisões pedagógicas ficaram pendentes.' },
  records: { label: 'Mesmo registro exigido em dois sistemas', action: 'Mapear as exigências de registro e testar um fluxo único quando as regras permitirem.', indicator: 'Comparar tempo de registro e retrabalho com a linha de base. Verificar a completude dos registros obrigatórios.' },
  staffing: { label: 'Falta de cobertura nos dias de maior demanda', action: 'Revisar a cobertura e redistribuir tarefas com a equipe nos períodos de pico.', indicator: 'Comparar horas sem cobertura e trabalho fora da jornada. Conferir se a carga foi transferida para outro grupo.' },
} as const;

export function WorkloadLearningCard({ score, version }: { score?: SubscaleScore; version?: 'short' | 'medium' }) {
  const id = useId();
  const [choice, setChoice] = useState('');
  const [cause, setCause] = useState<keyof typeof changes | ''>('');
  const [responsibleRole, setResponsibleRole] = useState('');
  const [status, setStatus] = useState('');
  const selected = cause ? changes[cause] : null;
  const elevated = score?.band === 'high';
  const feedback = options.find((option) => option.id === choice)?.feedback;

  function downloadProposal() {
    if (!selected || !elevated || !responsibleRole) return;
    const content = [
      'Proposta para revisão técnica — carga de trabalho',
      'Origem: dimensão coletiva de exigências quantitativas (COPSOQ II).',
      'Versão do roteiro: ' + GUIDE_VERSION,
      'Condição a verificar: ' + selected.label,
      'Mudança em discussão: ' + selected.action,
      'Papel responsável proposto: ' + responsibleRole,
      'Como acompanhar: ' + selected.indicator,
      'Data de reavaliação a pactuar com a equipe: ____ / ____ / ______.',
      'Antes de iniciar, confirmar a condição com os trabalhadores e encaminhar a proposta para revisão técnica.',
      'Referência sobre desenho de reuniões: ' + WORKLOAD_SOURCE,
      'As demais propostas são exemplos autorais para discussão local.',
    ].join('\n\n');
    const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'proposta-carga-de-trabalho.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1_000);
    setStatus('Proposta preparada para levar à revisão da equipe.');
  }

  return (
    <Card className="overflow-hidden border-primary/25">
      <CardContent className="space-y-5 p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 space-y-1">
            <h3 className="text-lg font-semibold">Carga de trabalho</h3>
            <p className="max-w-prose text-sm text-muted-foreground">
              {elevated
                ? 'O resultado coletivo em exigências quantitativas merece investigação. Converse com a equipe para identificar onde as tarefas se acumulam.'
                : score
                  ? 'Use este caso para praticar como investigar a carga de trabalho. A dimensão da campanha segue disponível na leitura geral.'
                  : 'Pratique com um caso fictício de fechamento de bimestre.'}
            </p>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" className="min-h-11 gap-2">
                <Info aria-hidden="true" className="h-4 w-4" /> Entender esta orientação
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[85dvh] w-[calc(100%-1.5rem)] overflow-y-auto rounded-lg motion-reduce:animate-none">
              <DialogHeader className="pr-6">
                <DialogTitle>Como ligamos o resultado à ação</DialogTitle>
                <DialogDescription>Entenda o método, a referência e o que precisa ser verificado na escola.</DialogDescription>
              </DialogHeader>
              <dl className="space-y-3 text-sm">
                <div><dt className="font-semibold">Como foi medido</dt><dd>{score && version
                  ? `COPSOQ II, versão ${version === 'short' ? 'curta' : 'média'}. A pontuação coletiva de 0 a 100 resume respostas válidas em todos os itens da dimensão. Valores maiores indicam mais exigências percebidas.`
                  : 'Este caso fictício está disponível para qualquer equipe com acesso à trilha.'}</dd></div>
                <div><dt className="font-semibold">Por que investigar a carga</dt><dd>O vínculo entre a dimensão e o tema é uma hipótese de trabalho. A conversa com a equipe indica quais condições precisam mudar.</dd></div>
                <div><dt className="font-semibold">Referência</dt><dd>O capítulo sobre pressões de carga de trabalho discute o desenho de reuniões. O caso escolar e as demais propostas foram criados para apoiar a discussão local.</dd></div>
              </dl>
              <a href={WORKLOAD_SOURCE} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline underline-offset-4 focus-visible:outline focus-visible:outline-2">
                Abrir capítulo oficial, página 6 (nova aba)
              </a>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid items-start gap-4 lg:grid-cols-2">
          <section className="min-w-0 space-y-3 rounded-xl border bg-muted/30 p-4" aria-labelledby={`${id}-learn`}>
            <h4 id={`${id}-learn`} className="flex items-center gap-2 font-semibold">
              <BookOpen aria-hidden="true" className="h-4 w-4 text-primary" /> Educar
            </h4>
            <p id={`${id}-case`} className="text-sm">No conselho de classe, os registros ficaram para depois do expediente. Qual seria seu primeiro passo?</p>
            <RadioGroup value={choice} onValueChange={setChoice} aria-labelledby={`${id}-case`}>
              {options.map(({ id: option, label }) => (
                <Label key={option} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border bg-background p-2.5 leading-snug">
                  <RadioGroupItem value={option} className="shrink-0" /> {label}
                </Label>
              ))}
            </RadioGroup>
            <div aria-live="polite">{feedback && (
              <div className="space-y-2 text-sm leading-relaxed">
                <p>{feedback}</p>
                <p className="font-medium">Se dois sistemas pedirem o mesmo registro, o que você mudaria no fluxo?</p>
              </div>
            )}</div>
          </section>
          {elevated && (
            <section className="min-w-0 space-y-3 rounded-xl border bg-card p-4" aria-labelledby={`${id}-act`}>
              <h4 id={`${id}-act`} className="flex items-center gap-2 font-semibold">
                <ListChecks aria-hidden="true" className="h-4 w-4 text-primary" /> Transformar
              </h4>
              <Label htmlFor={`${id}-cause`}>O que a equipe identificou ao revisar a rotina?</Label>
              <select id={`${id}-cause`} className="min-h-11 w-full rounded-lg border bg-background px-2 text-sm focus-visible:outline focus-visible:outline-2"
                value={cause} onChange={(event) => { setCause(event.target.value as typeof cause); setStatus(''); }}>
                <option value="">Selecione uma condição observada</option>
                {Object.entries(changes).map(([key, change]) => <option key={key} value={key}>{change.label}</option>)}
              </select>
              {selected ? (
                <div className="space-y-2 text-sm leading-relaxed">
                  <p>{selected.action}</p>
                  <p><strong>Acompanhamento.</strong> {selected.indicator}</p>
                  <Label htmlFor={`${id}-owner`}>Papel responsável proposto</Label>
                  <select id={`${id}-owner`} className="min-h-11 w-full rounded-lg border bg-background px-2 focus-visible:outline focus-visible:outline-2"
                    value={responsibleRole} onChange={(event) => { setResponsibleRole(event.target.value); setStatus(''); }}>
                    <option value="">Selecione um papel</option>
                    {responsibleRoles.map((role) => <option key={role}>{role}</option>)}
                  </select>
                </div>
              ) : <p className="text-sm text-muted-foreground">Se a causa ainda estiver aberta, mapeie a situação com as pessoas que realizam o trabalho.</p>}
              <Button disabled={!selected || !responsibleRole} onClick={downloadProposal} className="min-h-11 w-full whitespace-normal sm:w-auto">
                <Download aria-hidden="true" className="mr-2 h-4 w-4 shrink-0" /> Baixar proposta para revisão
              </Button>
              <p role="status" className="text-sm text-muted-foreground">{status}</p>
            </section>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
