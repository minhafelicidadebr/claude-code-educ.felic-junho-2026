import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Target, Sparkles, Timer, Play, Pause, RotateCcw, ChevronRight,
  ChevronLeft, Check, Zap, BrainCircuit, Heart, Lightbulb, X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Mission } from '@/lib/types';
import { PERMA_CONFIG } from '@/lib/gamification-data';
import * as LucideIcons from 'lucide-react';

const I = ({ name, className }: { name: string; className?: string }) => {
  const C = (LucideIcons as unknown as Record<string, React.ComponentType<{ className?: string }> | undefined>)[name];
  return C ? <C className={className} /> : <Target className={className} />;
};

// ─── Heuristic step generator (instructional design: I-WE-YOU + Pomodoro micro)
const buildMicroSteps = (mission: Mission): string[] => {
  const base: Record<Mission['permaFactor'], string[]> = {
    P: [
      'Encontre um espaço calmo e respire fundo 3 vezes',
      'Visualize 1 momento positivo recente em detalhes',
      'Registre a emoção e a sensação corporal associada',
    ],
    E: [
      'Defina a atividade-alvo e elimine distrações',
      'Mergulhe por 25 min sem checar notificações',
      'Anote o que mais te absorveu na experiência',
    ],
    R: [
      'Escolha a pessoa e o canal de contato',
      'Inicie com uma pergunta aberta e escuta ativa',
      'Encerre validando uma qualidade da pessoa',
    ],
    M: [
      'Identifique o "porquê" desta ação no seu propósito',
      'Realize o gesto com presença plena',
      'Conecte o aprendizado a um valor pessoal',
    ],
    A: [
      'Liste 1 micro-meta atingível agora',
      'Execute a meta com foco total',
      'Celebre o avanço por escrito',
    ],
    V: [
      'Aqueça o corpo por 60 segundos',
      'Realize o movimento principal com consciência',
      'Hidrate-se e observe a energia liberada',
    ],
  };
  return base[mission.permaFactor];
};

const recommendedSeconds = (m: Mission) =>
  m.difficulty === 'EASY' ? 5 * 60 : m.difficulty === 'MEDIUM' ? 15 * 60 : 25 * 60;

// ─── Timer hook (focus block)
const useTimer = (initial: number) => {
  const [left, setLeft] = useState(initial);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [running]);
  useEffect(() => {
    if (left === 0) setRunning(false);
  }, [left]);
  return {
    left,
    running,
    start: () => setRunning(true),
    pause: () => setRunning(false),
    reset: () => {
      setRunning(false);
      setLeft(initial);
    },
  };
};

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

interface RunnerProps {
  mission: Mission;
  onClose: () => void;
  onComplete: (payload: {
    reflection: string;
    evidence: string;
    confidence: number;
    feltDifficulty: 'easier' | 'right' | 'harder';
  }) => void;
}

type Step = 'intention' | 'action' | 'reflection' | 'commit';

export const MissionRunner: React.FC<RunnerProps> = ({ mission, onClose, onComplete }) => {
  const perma = PERMA_CONFIG[mission.permaFactor];
  const microSteps = useMemo(() => buildMicroSteps(mission), [mission]);
  const totalSec = useMemo(() => recommendedSeconds(mission), [mission]);
  const timer = useTimer(totalSec);

  const [step, setStep] = useState<Step>('intention');
  const [intention, setIntention] = useState('');
  const [checked, setChecked] = useState<boolean[]>(microSteps.map(() => false));
  const [reflection, setReflection] = useState('');
  const [evidence, setEvidence] = useState('');
  const [confidence, setConfidence] = useState(7);
  const [feltDifficulty, setFelt] = useState<'easier' | 'right' | 'harder'>('right');

  const stepIndex = ['intention', 'action', 'reflection', 'commit'].indexOf(step);
  const progress = ((stepIndex + 1) / 4) * 100;

  const canNext =
    (step === 'intention' && intention.trim().length >= 5) ||
    (step === 'action' && checked.every(Boolean)) ||
    (step === 'reflection' && reflection.trim().length >= 10) ||
    step === 'commit';

  const next = () => {
    if (step === 'intention') setStep('action');
    else if (step === 'action') setStep('reflection');
    else if (step === 'reflection') setStep('commit');
    else onComplete({ reflection, evidence, confidence, feltDifficulty });
  };
  const prev = () => {
    if (step === 'action') setStep('intention');
    else if (step === 'reflection') setStep('action');
    else if (step === 'commit') setStep('reflection');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-background/85 backdrop-blur-md flex items-end sm:items-center justify-center p-2 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Executar missão: ${mission.title}`}
    >
      <motion.div
        initial={{ y: 40, scale: 0.96, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={{ y: 40, scale: 0.96, opacity: 0 }}
        transition={{ type: 'spring', damping: 22, stiffness: 220 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl bg-card border border-border rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
      >
        {/* Header */}
        <div className={`relative px-5 sm:px-7 py-5 border-b border-border bg-gradient-to-br from-card to-secondary/40`}>
          <button
            onClick={onClose}
            aria-label="Fechar"
            className="absolute top-4 right-4 h-9 w-9 rounded-full bg-secondary hover:bg-muted flex items-center justify-center transition-colors"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-3 mb-3">
            <div className={`p-2.5 rounded-xl ${perma.bgColor} ${perma.color}`}>
              <I name={mission.icon || 'Target'} className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
                <span className={`px-2 py-0.5 rounded-full ${perma.bgColor} ${perma.color}`}>{perma.label}</span>
                <span className="text-xp flex items-center gap-1"><Zap className="h-3 w-3 fill-current" />{mission.xp} XP</span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold font-display text-foreground truncate">{mission.title}</h2>
            </div>
          </div>

          {/* Step progress */}
          <div className="flex items-center gap-1.5" aria-label="Progresso da missão">
            {(['intention', 'action', 'reflection', 'commit'] as Step[]).map((s, i) => (
              <div
                key={s}
                className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${
                  i <= stepIndex ? 'bg-primary' : 'bg-muted'
                }`}
              />
            ))}
          </div>
          <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider mt-2 text-muted-foreground">
            <span className={step === 'intention' ? 'text-primary' : ''}>1·Intenção</span>
            <span className={step === 'action' ? 'text-primary' : ''}>2·Ação</span>
            <span className={step === 'reflection' ? 'text-primary' : ''}>3·Reflexão</span>
            <span className={step === 'commit' ? 'text-primary' : ''}>4·Consolidar</span>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-6">
          <AnimatePresence mode="wait">
            {step === 'intention' && (
              <motion.div
                key="intention"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <div className="flex items-center gap-2 text-sm text-primary font-bold">
                  <Lightbulb className="h-4 w-4" /> Implementation Intention
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Pesquisas em psicologia (Gollwitzer) mostram que declarar <strong>quando</strong> e <strong>onde</strong> agir
                  aumenta em até <strong>3x</strong> a probabilidade de conclusão. Escreva sua mini-promessa:
                </p>
                <div className="rounded-xl border border-border bg-secondary/30 p-3">
                  <label htmlFor="intention" className="text-xs font-bold text-foreground">
                    Hoje, eu vou…
                  </label>
                  <textarea
                    id="intention"
                    value={intention}
                    onChange={(e) => setIntention(e.target.value)}
                    placeholder={`Ex.: Hoje às 19h, após o jantar, vou ${mission.title.toLowerCase()} na sala.`}
                    rows={3}
                    className="w-full mt-2 bg-transparent text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none"
                  />
                  <div className="text-[10px] text-muted-foreground mt-1">{intention.length}/280</div>
                </div>
                <div className="rounded-xl bg-perma-m/10 border border-perma-m/30 p-3 flex gap-2">
                  <Heart className="h-4 w-4 text-perma-m flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-foreground/80 leading-relaxed">
                    <strong>Por quê?</strong> Esta missão fortalece o pilar <strong>{perma.label}</strong> — um dos seis fatores do PERMA+V de Martin Seligman para florescimento humano.
                  </p>
                </div>
              </motion.div>
            )}

            {step === 'action' && (
              <motion.div
                key="action"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm text-primary font-bold">
                    <Timer className="h-4 w-4" /> Bloco de Foco
                  </div>
                  <div className="text-xs text-muted-foreground">Pomodoro sugerido</div>
                </div>

                {/* Circular timer */}
                <div className="relative mx-auto w-44 h-44">
                  <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                    <circle cx="50" cy="50" r="44" fill="none" stroke="hsl(var(--muted))" strokeWidth="6" />
                    <motion.circle
                      cx="50" cy="50" r="44" fill="none"
                      stroke="hsl(var(--primary))" strokeWidth="6" strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 44}
                      strokeDashoffset={2 * Math.PI * 44 * (1 - (totalSec - timer.left) / totalSec)}
                      transition={{ duration: 0.4 }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="text-3xl font-bold font-display tabular-nums text-foreground">{fmt(timer.left)}</div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">restantes</div>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-2">
                  {!timer.running ? (
                    <Button size="sm" onClick={timer.start} className="gap-1.5">
                      <Play className="h-3.5 w-3.5" /> Iniciar
                    </Button>
                  ) : (
                    <Button size="sm" variant="secondary" onClick={timer.pause} className="gap-1.5">
                      <Pause className="h-3.5 w-3.5" /> Pausar
                    </Button>
                  )}
                  <Button size="sm" variant="ghost" onClick={timer.reset} aria-label="Reiniciar timer">
                    <RotateCcw className="h-3.5 w-3.5" />
                  </Button>
                </div>

                <div className="space-y-2 pt-2">
                  <div className="text-xs font-bold text-foreground uppercase tracking-wider">Micro-passos</div>
                  {microSteps.map((stepText, idx) => (
                    <motion.button
                      key={idx}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setChecked((arr) => arr.map((v, i) => (i === idx ? !v : v)))}
                      aria-pressed={checked[idx]}
                      className={`w-full flex items-start gap-3 p-3 rounded-xl border text-left transition-all min-h-11 ${
                        checked[idx]
                          ? 'bg-perma-m/10 border-perma-m/30'
                          : 'bg-secondary/30 border-border hover:border-primary/30'
                      }`}
                    >
                      <div
                        className={`h-5 w-5 flex-shrink-0 rounded-md border-2 flex items-center justify-center mt-0.5 ${
                          checked[idx] ? 'bg-perma-m border-perma-m' : 'border-muted-foreground/40'
                        }`}
                      >
                        {checked[idx] && <Check className="h-3 w-3 text-background" />}
                      </div>
                      <span
                        className={`text-sm leading-relaxed ${
                          checked[idx] ? 'text-muted-foreground line-through' : 'text-foreground'
                        }`}
                      >
                        {stepText}
                      </span>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 'reflection' && (
              <motion.div
                key="reflection"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <div className="flex items-center gap-2 text-sm text-primary font-bold">
                  <BrainCircuit className="h-4 w-4" /> Reflexão Metacognitiva
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Aprender é <em>refletir sobre o que se fez</em>. Esta etapa consolida a memória de longo prazo (Kolb · Schön).
                </p>

                <div className="rounded-xl border border-border bg-secondary/30 p-3">
                  <label htmlFor="reflection" className="text-xs font-bold text-foreground">
                    O que você notou em si durante a prática?
                  </label>
                  <textarea
                    id="reflection"
                    value={reflection}
                    onChange={(e) => setReflection(e.target.value)}
                    rows={3}
                    placeholder="Sensações, pensamentos, descobertas…"
                    className="w-full mt-2 bg-transparent text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none"
                  />
                </div>

                <div className="rounded-xl border border-border bg-secondary/30 p-3">
                  <label htmlFor="evidence" className="text-xs font-bold text-foreground">
                    Evidência (opcional) — uma frase, link ou descrição da prova
                  </label>
                  <input
                    id="evidence"
                    type="text"
                    value={evidence}
                    onChange={(e) => setEvidence(e.target.value)}
                    placeholder="Ex.: foto do diário, áudio da conversa, screenshot…"
                    className="w-full mt-2 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                  />
                </div>
              </motion.div>
            )}

            {step === 'commit' && (
              <motion.div
                key="commit"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-5"
              >
                <div className="flex items-center gap-2 text-sm text-primary font-bold">
                  <Sparkles className="h-4 w-4" /> Calibração & Consolidação
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label htmlFor="confidence" className="text-xs font-bold text-foreground">
                      Quão confiante você está em repetir amanhã?
                    </label>
                    <span className="text-sm font-bold text-primary tabular-nums">{confidence}/10</span>
                  </div>
                  <input
                    id="confidence"
                    type="range" min={1} max={10} step={1}
                    value={confidence}
                    onChange={(e) => setConfidence(Number(e.target.value))}
                    className="w-full accent-primary"
                  />
                  <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
                    <span>Frágil</span><span>Sólido</span>
                  </div>
                </div>

                <div>
                  <div className="text-xs font-bold text-foreground mb-2">Como foi a dificuldade real?</div>
                  <div className="grid grid-cols-3 gap-2">
                    {([
                      { v: 'easier', label: 'Mais fácil' },
                      { v: 'right', label: 'Na medida' },
                      { v: 'harder', label: 'Mais difícil' },
                    ] as const).map((opt) => (
                      <button
                        key={opt.v}
                        onClick={() => setFelt(opt.v)}
                        aria-pressed={feltDifficulty === opt.v}
                        className={`min-h-11 px-3 py-2 rounded-xl border text-xs font-bold transition-all ${
                          feltDifficulty === opt.v
                            ? 'bg-primary/15 border-primary text-primary'
                            : 'bg-secondary/30 border-border text-muted-foreground hover:border-primary/40'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-2">
                    Esse sinal alimenta o algoritmo SM-2 da AlegrIA para personalizar futuras missões.
                  </p>
                </div>

                <div className="rounded-xl bg-gradient-to-br from-primary/10 to-perma-m/10 border border-primary/30 p-4 text-center">
                  <Zap className="h-6 w-6 text-xp fill-xp mx-auto mb-1" />
                  <div className="text-2xl font-bold text-foreground font-display">+{mission.xp} XP</div>
                  <div className="text-xs text-muted-foreground">prontos para serem creditados</div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-7 py-4 border-t border-border bg-card flex items-center justify-between gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={prev}
            disabled={step === 'intention'}
            className="gap-1"
          >
            <ChevronLeft className="h-4 w-4" /> Voltar
          </Button>
          <div className="flex-1 text-center text-[10px] text-muted-foreground hidden sm:block">
            Etapa {stepIndex + 1} de 4 · {Math.round(progress)}%
          </div>
          <Button onClick={next} disabled={!canNext} className="gap-1 min-h-11">
            {step === 'commit' ? (
              <>
                Concluir <Check className="h-4 w-4" />
              </>
            ) : (
              <>
                Avançar <ChevronRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default MissionRunner;
