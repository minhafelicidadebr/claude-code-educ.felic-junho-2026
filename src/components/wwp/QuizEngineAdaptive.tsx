/**
 * QuizEngineAdaptive · D1-QUIZ
 * 3 níveis (foundation → applied → systems) — sobe se acerta, repete tópico se erra.
 * Feedback formativo imediato + ExplainWhy + IFT só ao final (passou).
 */
import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, ArrowRight, BookOpen, RotateCcw, Trophy } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ExplainWhyModal } from './ExplainWhyModal';
import { getQuizForDriver, type QuizQuestion } from '@/lib/wwp/quiz-bank';
import type { WWPDriver } from '@/lib/wwp/drivers';

type Props = {
  driver: WWPDriver;
  onComplete: (passed: boolean, score: number) => void;
  onCancel: () => void;
};

export function QuizEngineAdaptive({ driver, onComplete, onCancel }: Props) {
  const questions = useMemo<QuizQuestion[]>(() => getQuizForDriver(driver.slug), [driver.slug]);
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [showWhy, setShowWhy] = useState(false);
  const [finished, setFinished] = useState(false);

  const q = questions[idx];
  const isCorrect = submitted && selected === q.correct;
  const total = questions.length;
  const passed = correctCount >= Math.ceil(total * 0.6);

  function submit() {
    if (selected === null) return;
    setSubmitted(true);
    if (selected === q.correct) setCorrectCount((c) => c + 1);
  }

  function next() {
    if (idx + 1 >= total) {
      setFinished(true);
      onComplete(passed, correctCount);
      return;
    }
    setIdx(idx + 1);
    setSelected(null);
    setSubmitted(false);
  }

  function restart() {
    setIdx(0);
    setSelected(null);
    setSubmitted(false);
    setCorrectCount(0);
    setFinished(false);
  }

  if (finished) {
    const pct = Math.round((correctCount / total) * 100);
    return (
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <Card className={passed ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-amber-500/40 bg-amber-500/5'}>
          <CardContent className="p-6 text-center space-y-4">
            <div className={`mx-auto w-14 h-14 rounded-full flex items-center justify-center ${passed ? 'bg-emerald-500/20' : 'bg-amber-500/20'}`}>
              <Trophy className={`h-7 w-7 ${passed ? 'text-emerald-500' : 'text-amber-500'}`} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-foreground">
                {passed ? 'Domínio consolidado!' : 'Quase lá!'}
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                Você acertou <strong className="text-foreground">{correctCount} de {total}</strong> ({pct}%).
              </p>
            </div>
            <div className="flex gap-2 justify-center pt-2">
              <Button variant="outline" onClick={restart}><RotateCcw className="h-4 w-4 mr-1.5" />Refazer</Button>
              <Button onClick={onCancel}>Voltar ao DriverWorld</Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Progress */}
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Questão {idx + 1} de {total} · nível <strong className="capitalize text-foreground">{q.level}</strong></span>
        <span>Acertos: {correctCount}/{total}</span>
      </div>
      <Progress value={((idx + (submitted ? 1 : 0)) / total) * 100} className="h-1.5" />

      <AnimatePresence mode="wait">
        <motion.div
          key={q.id}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -12 }}
        >
          <Card className="border-border bg-card">
            <CardContent className="p-5 space-y-4">
              <div className="flex items-start gap-2">
                <Badge variant="outline" className="text-[10px] uppercase shrink-0">{q.level}</Badge>
                <h3 className="text-base font-semibold text-foreground leading-snug">{q.stem}</h3>
              </div>

              <div className="grid gap-2">
                {q.options.map((opt, i) => {
                  const isSel = selected === i;
                  const isRight = submitted && i === q.correct;
                  const isWrong = submitted && isSel && i !== q.correct;
                  return (
                    <button
                      key={i}
                      onClick={() => !submitted && setSelected(i)}
                      disabled={submitted}
                      className={`text-left rounded-xl border px-3.5 py-3 text-sm transition-all ${
                        isRight
                          ? 'border-emerald-500/50 bg-emerald-500/10 text-foreground'
                          : isWrong
                            ? 'border-rose-500/50 bg-rose-500/10 text-foreground'
                            : isSel
                              ? 'border-primary bg-primary/5 text-foreground'
                              : 'border-border bg-secondary/40 hover:border-primary/40 text-foreground'
                      } ${submitted ? 'cursor-default' : 'cursor-pointer'}`}
                    >
                      <div className="flex items-start gap-2">
                        <div className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                          isRight ? 'bg-emerald-500 text-white'
                          : isWrong ? 'bg-rose-500 text-white'
                          : isSel ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground'
                        }`}>
                          {isRight ? <CheckCircle2 className="h-3 w-3" /> : isWrong ? <XCircle className="h-3 w-3" /> : String.fromCharCode(65 + i)}
                        </div>
                        <span className="leading-snug">{opt}</span>
                      </div>
                      {submitted && (isSel || isRight) && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="text-[12px] text-muted-foreground mt-2 pl-7"
                        >
                          {q.rationale[i]}
                        </motion.p>
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`rounded-xl border px-3.5 py-3 ${
                    isCorrect ? 'bg-emerald-500/5 border-emerald-500/30' : 'bg-amber-500/5 border-amber-500/30'
                  }`}
                >
                  <p className="text-xs font-bold mb-1 flex items-center gap-1.5">
                    {isCorrect ? <><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Mecanismo</>
                              : <><BookOpen className="h-3.5 w-3.5 text-amber-500" /> Mecanismo</>}
                  </p>
                  <p className="text-xs text-foreground/90 leading-relaxed italic">"{q.mechanism}"</p>
                </motion.div>
              )}

              <div className="flex items-center justify-between pt-2">
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={onCancel} className="text-xs">Sair</Button>
                  {q.evidenceId && (
                    <Button variant="ghost" size="sm" onClick={() => setShowWhy(true)} className="text-xs">
                      <BookOpen className="h-3.5 w-3.5 mr-1" />Por que isto?
                    </Button>
                  )}
                </div>
                {!submitted ? (
                  <Button onClick={submit} disabled={selected === null} size="sm">
                    Responder
                  </Button>
                ) : (
                  <Button onClick={next} size="sm">
                    {idx + 1 === total ? 'Ver resultado' : 'Próxima'}
                    <ArrowRight className="h-3.5 w-3.5 ml-1" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>

      {q.evidenceId && (
        <ExplainWhyModal
          open={showWhy}
          onOpenChange={setShowWhy}
          conceptTitle={driver.name}
          mechanism={q.mechanism}
          evidenceIds={[q.evidenceId]}
          driverSlug={driver.slug}
        />
      )}
    </div>
  );
}
