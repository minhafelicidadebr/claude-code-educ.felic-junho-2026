/**
 * ScenarioLab · X1-SCENARIO
 * Productive Failure (Kapur) — usuário escolhe, vê consequência, recebe debrief socrático.
 * Pode tentar de novo (re-explorar) sem penalidade. IFT premia conclusão.
 */
import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, BookOpen, GitBranch, Lightbulb, RotateCcw, Trophy } from 'lucide-react';
import { ExplainWhyModal } from './ExplainWhyModal';
import { getScenarioForDriver } from '@/lib/wwp/scenario-bank';
import type { WWPDriver } from '@/lib/wwp/drivers';

type Phase = 'context' | 'choosing' | 'debrief' | 'finished';

const OUTCOME_STYLE = {
  optimal: {
    bg: 'bg-emerald-500/5 border-emerald-500/40',
    badge: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
    label: 'Decisão alinhada com a evidência',
  },
  'common-trap': {
    bg: 'bg-amber-500/5 border-amber-500/40',
    badge: 'bg-amber-500/20 text-amber-700 dark:text-amber-400 border-amber-500/30',
    label: 'Armadilha comum',
  },
  avoidance: {
    bg: 'bg-rose-500/5 border-rose-500/40',
    badge: 'bg-rose-500/20 text-rose-700 dark:text-rose-400 border-rose-500/30',
    label: 'Evitação — alto custo',
  },
};

export function ScenarioLab({
  driver,
  onComplete,
  onCancel,
}: {
  driver: WWPDriver;
  onComplete: (score: number) => void;
  onCancel: () => void;
}) {
  const scenario = useMemo(() => getScenarioForDriver(driver.slug), [driver.slug]);
  const [phase, setPhase] = useState<Phase>('context');
  const [chosenId, setChosenId] = useState<string | null>(null);
  const [explored, setExplored] = useState<Set<string>>(new Set());
  const [showWhy, setShowWhy] = useState(false);

  const chosen = scenario.choices.find((c) => c.id === chosenId);

  function pick(id: string) {
    setChosenId(id);
    setExplored((s) => new Set(s).add(id));
    setPhase('debrief');
  }

  function explore() {
    setPhase('choosing');
    setChosenId(null);
  }

  function finish() {
    setPhase('finished');
    onComplete(chosen?.outcome.score ?? 0);
  }

  return (
    <div className="space-y-3">
      <AnimatePresence mode="wait">
        {/* CONTEXT */}
        {phase === 'context' && (
          <motion.div key="ctx" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <Card className="border-border bg-gradient-to-br from-card to-card/50">
              <CardContent className="p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-purple-500/15">
                    <GitBranch className="h-4 w-4 text-purple-500" />
                  </div>
                  <Badge variant="outline" className="text-[10px]">Cenário · X1</Badge>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-foreground">{scenario.title}</h3>
                  <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{scenario.context}</p>
                </div>
                <div className="rounded-xl bg-secondary/40 border border-border p-3">
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-bold mb-1">Pergunta-chave</p>
                  <p className="text-sm font-medium text-foreground">{scenario.question}</p>
                </div>
                <div className="flex justify-between pt-1">
                  <Button variant="ghost" size="sm" onClick={onCancel}>Sair</Button>
                  <Button onClick={() => setPhase('choosing')}>Começar <ArrowRight className="h-4 w-4 ml-1" /></Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* CHOOSING */}
        {phase === 'choosing' && (
          <motion.div key="cho" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <Card className="border-border">
              <CardContent className="p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-foreground">{scenario.question}</p>
                  {explored.size > 0 && (
                    <Badge variant="outline" className="text-[10px]">{explored.size}/3 exploradas</Badge>
                  )}
                </div>
                <div className="grid gap-2">
                  {scenario.choices.map((c) => (
                    <motion.button
                      key={c.id}
                      whileHover={{ x: 2 }}
                      onClick={() => pick(c.id)}
                      className="text-left rounded-xl border border-border bg-secondary/30 hover:bg-secondary/60 hover:border-primary/40 px-3.5 py-3 transition-all"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                          {c.id.toUpperCase()}
                        </div>
                        <span className="text-sm text-foreground leading-snug">{c.text}</span>
                      </div>
                      {explored.has(c.id) && (
                        <p className="text-[10px] text-muted-foreground mt-1 pl-10 italic">já explorada</p>
                      )}
                    </motion.button>
                  ))}
                </div>
                <p className="text-[11px] text-muted-foreground italic flex items-center gap-1.5">
                  <Lightbulb className="h-3 w-3" />
                  Errar aqui é parte do método (Productive Failure). Você pode explorar todas as opções.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* DEBRIEF */}
        {phase === 'debrief' && chosen && (
          <motion.div key={`db-${chosen.id}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <Card className={OUTCOME_STYLE[chosen.outcome.label].bg}>
              <CardContent className="p-5 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Badge className={`${OUTCOME_STYLE[chosen.outcome.label].badge} text-[10px] mb-2`}>
                      {OUTCOME_STYLE[chosen.outcome.label].label}
                    </Badge>
                    <p className="text-sm font-semibold text-foreground">Você escolheu:</p>
                    <p className="text-sm text-muted-foreground italic">"{chosen.text}"</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-2xl font-bold text-foreground">{chosen.outcome.score}</p>
                    <p className="text-[10px] text-muted-foreground uppercase">maturidade</p>
                  </div>
                </div>

                <div className="rounded-lg bg-card/70 border border-border p-3">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold mb-1">O que acontece</p>
                  <p className="text-sm text-foreground leading-relaxed">{chosen.outcome.consequence}</p>
                </div>

                <div className="rounded-lg bg-primary/5 border border-primary/20 p-3">
                  <p className="text-[10px] uppercase tracking-wider text-primary font-bold mb-1">Debrief</p>
                  <p className="text-sm text-foreground leading-relaxed">{chosen.outcome.debrief}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  {scenario.evidenceId && (
                    <Button variant="ghost" size="sm" onClick={() => setShowWhy(true)}>
                      <BookOpen className="h-3.5 w-3.5 mr-1" /> Por que isto?
                    </Button>
                  )}
                  <div className="flex gap-2 ml-auto">
                    {explored.size < 3 && (
                      <Button variant="outline" size="sm" onClick={explore}>
                        <RotateCcw className="h-3.5 w-3.5 mr-1" /> Explorar outra
                      </Button>
                    )}
                    <Button size="sm" onClick={finish}>Concluir cenário</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* FINISHED */}
        {phase === 'finished' && (
          <motion.div key="fin" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="border-emerald-500/40 bg-emerald-500/5">
              <CardContent className="p-6 text-center space-y-4">
                <div className="mx-auto w-14 h-14 rounded-full bg-emerald-500/20 flex items-center justify-center">
                  <Trophy className="h-7 w-7 text-emerald-500" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-foreground">Cenário concluído</h3>
                  <p className="text-sm text-muted-foreground mt-1">Lição central:</p>
                  <p className="text-sm font-semibold text-foreground italic mt-2">"{scenario.lesson}"</p>
                </div>
                <Button onClick={onCancel}>Voltar ao DriverWorld</Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {scenario.evidenceId && (
        <ExplainWhyModal
          open={showWhy}
          onOpenChange={setShowWhy}
          conceptTitle={scenario.title}
          mechanism={scenario.lesson}
          evidenceIds={[scenario.evidenceId]}
          driverSlug={driver.slug}
        />
      )}
    </div>
  );
}
