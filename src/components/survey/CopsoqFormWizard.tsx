import { useMemo, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Label } from '@/components/ui/label';
import { getCopsoqQuestions, COPSOQ_II_SCALES, type CopsoqIIQuestion } from '@/lib/copsoq2-data';
import { COPSOQ_INSTRUMENTS, type CopsoqVersion } from '@/lib/instruments/copsoq-registry';
import { ChevronLeft, ChevronRight, Info } from 'lucide-react';

interface Props {
  version: CopsoqVersion;
  draftKey: string;
  onSubmit: (answers: Record<string, number>, durationSec: number) => Promise<void>;
}

const QUESTIONS_PER_PAGE = 6;
const SKIP_VALUE = -1;

export function CopsoqFormWizard({ version, draftKey, onSubmit }: Props) {
  // Versão indisponível (ex.: Longa, sem banco validado) cai para a Curta
  // TAMBÉM no rótulo — o cabeçalho nunca anuncia versão diferente da
  // respondida. O banco servido vem SEMPRE da mesma versão do rótulo.
  const requested = COPSOQ_INSTRUMENTS[version];
  const instrument = requested.available ? requested : COPSOQ_INSTRUMENTS.short;
  const questions: CopsoqIIQuestion[] = getCopsoqQuestions(instrument.version);

  const [answers, setAnswers] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem(draftKey);
      return raw ? JSON.parse(raw) : {};
    } catch { return {}; }
  });
  const [page, setPage] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [startedAt] = useState(Date.now());

  const totalPages = Math.ceil(questions.length / QUESTIONS_PER_PAGE);
  const pageQuestions = useMemo(
    () => questions.slice(page * QUESTIONS_PER_PAGE, (page + 1) * QUESTIONS_PER_PAGE),
    [page, questions]
  );

  useEffect(() => {
    try { localStorage.setItem(draftKey, JSON.stringify(answers)); } catch {
      // The form remains usable when the browser blocks local storage.
    }
  }, [answers, draftKey]);

  const pageAnswered = pageQuestions.every((q) => answers[q.id] !== undefined);
  const allAnswered = questions.filter((q) => answers[q.id] !== undefined).length;
  const progressPct = Math.round((allAnswered / questions.length) * 100);

  const handleAnswer = (qid: string, value: number) => {
    setAnswers((prev) => ({ ...prev, [qid]: value }));
  };

  const handleNext = async () => {
    if (page < totalPages - 1) {
      setPage((p) => p + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setSubmitting(true);
    const duration = Math.round((Date.now() - startedAt) / 1000);
    // Remove valores -1 (puladas) do payload
    const clean: Record<string, number> = {};
    for (const [k, v] of Object.entries(answers)) {
      if (v !== SKIP_VALUE) clean[k] = v;
    }
    try {
      await onSubmit(clean, duration);
      try { localStorage.removeItem(draftKey); } catch {
        // Submission has already succeeded.
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-muted/30 px-4 py-6">
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>{instrument.label}</span>
            <span>Página {page + 1} de {totalPages}</span>
          </div>
          <Progress value={progressPct} className="h-2" />
          <p className="text-xs text-muted-foreground text-right">{allAnswered} de {questions.length} respostas</p>
        </div>

        <details className="rounded-lg border bg-card px-3 text-sm">
          <summary className="flex min-h-11 cursor-pointer items-center gap-2 font-medium focus-visible:outline focus-visible:outline-2">
            <Info aria-hidden="true" className="h-4 w-4 shrink-0" /> Sobre este questionário
          </summary>
          <p className="pb-3 leading-relaxed text-muted-foreground">
            Responda de acordo com a frequência ou intensidade indicada em cada pergunta e com a sua experiência de trabalho.
            A equipe responsável consulta os resultados da campanha em grupo, após o encerramento da coleta.
          </p>
        </details>

        <Card>
          <CardContent className="p-6 space-y-8">
            {pageQuestions.map((q, idx) => {
              const scale = COPSOQ_II_SCALES[q.scale] ?? COPSOQ_II_SCALES.frequency;
              return (
                <fieldset key={q.id} className="space-y-3">
                  {q.introContext && (
                    <p className="text-sm font-semibold text-muted-foreground border-l-2 border-primary/40 pl-3">
                      {q.introContext}
                    </p>
                  )}
                  <legend className="text-base font-medium leading-snug">
                    {page * QUESTIONS_PER_PAGE + idx + 1}. {q.text}
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                    {scale.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => handleAnswer(q.id, opt.value)}
                        className={`min-h-[44px] rounded-md border px-3 py-2 text-sm transition ${
                          answers[q.id] === opt.value
                            ? 'border-primary bg-primary text-primary-foreground font-medium'
                            : 'border-border bg-card hover:border-primary/60'
                        }`}
                        aria-pressed={answers[q.id] === opt.value}
                      >
                        {opt.shortLabel}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAnswer(q.id, SKIP_VALUE)}
                    className={`text-xs underline-offset-2 hover:underline ${
                      answers[q.id] === SKIP_VALUE ? 'text-primary font-medium' : 'text-muted-foreground'
                    }`}
                  >
                    Prefiro não responder
                  </button>
                </fieldset>
              );
            })}
          </CardContent>
        </Card>

        <div className="flex justify-between gap-2 pb-8">
          <Button
            variant="outline"
            onClick={() => { setPage((p) => Math.max(0, p - 1)); window.scrollTo({ top: 0 }); }}
            disabled={page === 0 || submitting}
          >
            <ChevronLeft className="h-4 w-4 mr-1" /> Voltar
          </Button>
          <Button onClick={handleNext} disabled={!pageAnswered || submitting} className="min-w-[140px]">
            {submitting ? 'Enviando...' : page === totalPages - 1 ? 'Enviar respostas' : (<>Próxima <ChevronRight className="h-4 w-4 ml-1" /></>)}
          </Button>
        </div>
      </div>
    </div>
  );
}
