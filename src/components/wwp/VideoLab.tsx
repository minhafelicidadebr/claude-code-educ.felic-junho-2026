/**
 * D3-VIDEOLAB · TED + Multimodal Learning (Mayer)
 * Estágios: pré-prompt → vídeo → pause-prompt 50% → pós-quiz → ActionLog
 */
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Video, X, Brain, Play, PauseCircle, Lightbulb, CheckCircle2,
  HelpCircle, Check, Target, Sparkles,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { videosByDriver, type VideoLesson } from '@/lib/wwp/video-bank';
import type { WWPDriver } from '@/lib/wwp/drivers';

type Stage = 'pick' | 'pre' | 'watch-1' | 'mid' | 'watch-2' | 'quiz' | 'action' | 'done';

export function VideoLab({
  driver,
  onComplete,
  onCancel,
}: {
  driver: WWPDriver;
  onComplete: (depth: number) => void;
  onCancel: () => void;
}) {
  const videos = videosByDriver(driver.slug);
  const [video, setVideo] = useState<VideoLesson | null>(videos[0] ?? null);
  const [stage, setStage] = useState<Stage>('pre');
  const [preNote, setPreNote] = useState('');
  const [midNote, setMidNote] = useState('');
  const [actionPlan, setActionPlan] = useState('');
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);

  if (!video) {
    return (
      <Card><CardContent className="p-6 text-sm text-muted-foreground">Sem vídeos disponíveis.</CardContent></Card>
    );
  }

  function selectQuiz(i: number) {
    setPickedIdx(i);
    setTimeout(() => setStage('action'), 1400);
  }

  function finish() {
    // depth = qualidade da reflexão (preNote + midNote + plano)
    const filled = [preNote, midNote, actionPlan].filter((t) => t.trim().length >= 10).length;
    const correct = pickedIdx === video!.postQuiz.correctIdx ? 1 : 0;
    const depth = Math.round(((filled / 3) * 0.6 + correct * 0.4) * 100);
    onComplete(depth);
  }

  const ytSrc = `https://www.youtube.com/embed/${video.ytId}?rel=0&modestbranding=1`;

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-card to-primary/5">
      <CardContent className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <Badge variant="outline" className="text-[10px]">
            <Video className="h-3 w-3 mr-1" /> VideoLab · Mayer Multimodal
          </Badge>
          <Button variant="ghost" size="sm" onClick={onCancel} className="text-xs h-7">
            <X className="h-3 w-3 mr-1" /> Sair
          </Button>
        </div>

        {/* Seletor de vídeo */}
        {videos.length > 1 && (
          <div className="flex flex-wrap gap-1.5">
            {videos.map((v) => (
              <Button
                key={v.id}
                size="sm"
                variant={video.id === v.id ? 'default' : 'outline'}
                onClick={() => { setVideo(v); setStage('pre'); setPreNote(''); setMidNote(''); setActionPlan(''); setPickedIdx(null); }}
                className="h-7 text-[11px]"
              >
                {v.speaker}
              </Button>
            ))}
          </div>
        )}

        <div>
          <h3 className="text-base font-semibold text-foreground">{video.title}</h3>
          <p className="text-xs text-muted-foreground">{video.speaker} · {video.durationMin} min · {video.evidenceTag}</p>
        </div>

        <AnimatePresence mode="wait">
          {/* Pré-prompt */}
          {stage === 'pre' && (
            <motion.div key="pre" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <Card className="border-amber-500/30 bg-amber-500/5">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start gap-2">
                    <Brain className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-foreground mb-1">Ativação prévia (pré-pergunta)</p>
                      <p className="text-sm text-foreground">{video.prePrompt}</p>
                    </div>
                  </div>
                  <Textarea
                    value={preNote}
                    onChange={(e) => setPreNote(e.target.value)}
                    placeholder="Sua resposta inicial (1-3 linhas)…"
                    className="min-h-[70px] text-sm"
                  />
                  <Button size="sm" onClick={() => setStage('watch-1')} disabled={preNote.trim().length < 10}>
                    Começar vídeo <Play className="h-3 w-3 ml-1.5" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Watch parte 1 (até 50%) */}
          {stage === 'watch-1' && (
            <motion.div key="w1" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
              <div className="aspect-video rounded-lg overflow-hidden border border-border">
                <iframe src={ytSrc} title={video.title} className="w-full h-full" allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen />
              </div>
              <Button onClick={() => setStage('mid')} className="w-full" size="sm">
                <PauseCircle className="h-3.5 w-3.5 mr-1.5" /> Cheguei aos ~50% — pausar e refletir
              </Button>
            </motion.div>
          )}

          {/* Pause-prompt */}
          {stage === 'mid' && (
            <motion.div key="mid" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <Card className="border-sky-500/30 bg-sky-500/5">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start gap-2">
                    <Lightbulb className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-foreground mb-1">Pause-prompt · metacognição interleaved</p>
                      <p className="text-sm text-foreground">{video.midPrompt}</p>
                    </div>
                  </div>
                  <Textarea
                    value={midNote}
                    onChange={(e) => setMidNote(e.target.value)}
                    placeholder="Conexão pessoal (1-3 linhas)…"
                    className="min-h-[70px] text-sm"
                  />
                  <Button size="sm" onClick={() => setStage('watch-2')} disabled={midNote.trim().length < 10}>
                    Continuar vídeo
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Watch parte 2 + ir para quiz */}
          {stage === 'watch-2' && (
            <motion.div key="w2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
              <div className="aspect-video rounded-lg overflow-hidden border border-border">
                <iframe src={ytSrc} title={video.title} className="w-full h-full" allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen />
              </div>
              <Button onClick={() => setStage('quiz')} className="w-full" size="sm">
                <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" /> Terminei — ir ao quiz
              </Button>
            </motion.div>
          )}

          {/* Pós-quiz */}
          {stage === 'quiz' && (
            <motion.div key="q" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <Card>
                <CardContent className="p-4 space-y-3">
                  <p className="text-xs font-bold text-foreground flex items-center gap-1.5">
                    <HelpCircle className="h-4 w-4 text-primary" /> Recuperação ativa (testing effect)
                  </p>
                  <p className="text-sm text-foreground">{video.postQuiz.q}</p>
                  <div className="space-y-1.5">
                    {video.postQuiz.options.map((opt, i) => {
                      const isPicked = pickedIdx === i;
                      const isCorrect = i === video.postQuiz.correctIdx;
                      const showResult = pickedIdx !== null;
                      return (
                        <button
                          key={i}
                          onClick={() => pickedIdx === null && selectQuiz(i)}
                          disabled={showResult}
                          className={`w-full text-left p-2.5 rounded-lg border text-sm transition-all ${
                            showResult
                              ? isCorrect
                                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                                : isPicked
                                ? 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-400'
                                : 'border-border opacity-60'
                              : 'border-border hover:border-primary/40 hover:bg-primary/5'
                          }`}
                        >
                          {opt}
                          {showResult && isCorrect && <Check className="h-4 w-4 inline ml-2" />}
                        </button>
                      );
                    })}
                  </div>
                  {pickedIdx !== null && (
                    <p className="text-xs text-muted-foreground italic border-l-2 border-primary/40 pl-2">
                      {video.postQuiz.explain}
                    </p>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* ActionLog: implementation intention */}
          {stage === 'action' && (
            <motion.div key="a" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="border-emerald-500/30 bg-emerald-500/5">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start gap-2">
                    <Target className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-foreground mb-1">ActionLog · intenção de implementação (Gollwitzer)</p>
                      <p className="text-xs text-muted-foreground italic">Sugestão: {video.actionPromptPt}</p>
                    </div>
                  </div>
                  <Textarea
                    value={actionPlan}
                    onChange={(e) => setActionPlan(e.target.value)}
                    placeholder='Escreva no formato "Se [gatilho], então [ação]" — adaptado ao seu contexto.'
                    className="min-h-[80px] text-sm"
                  />
                  <Button size="sm" onClick={finish} disabled={actionPlan.trim().length < 15} className="w-full">
                    Concluir VideoLab <Sparkles className="h-3.5 w-3.5 ml-1.5" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
