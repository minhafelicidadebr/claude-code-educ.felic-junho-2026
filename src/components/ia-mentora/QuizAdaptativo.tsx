// ============================================
// QuizAdaptativo — Premium Quiz with SVG Ring, Animations & Adaptive Levels
// ============================================

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PERMA_CONFIG } from '@/lib/gamification-data';
import { CelebrationParticles } from '@/components/checkin/CelebrationParticles';
import { Target, CheckCircle2, XCircle, Zap, ArrowRight, Trophy, Star, RotateCcw, Brain, Shield, Flame } from 'lucide-react';
import { cn } from '@/lib/utils';

/* ── SVG Progress Ring ── */
const ProgressRing: React.FC<{ percent: number; size?: number; stroke?: number }> = ({ percent, size = 56, stroke = 4 }) => {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (percent / 100) * circ;
  return (
    <svg width={size} height={size} className="rotate-[-90deg]">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="hsl(var(--border))" strokeWidth={stroke} />
      <motion.circle
        cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke="hsl(var(--primary))" strokeWidth={stroke} strokeLinecap="round"
        strokeDasharray={circ}
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      />
    </svg>
  );
};

/* ── Level Icons ── */
const LEVEL_META: Record<number, { icon: React.ReactNode; label: string; gradient: string }> = {
  1: { icon: <Shield className="h-4 w-4" />, label: 'Iniciante', gradient: 'from-emerald-500/20 to-emerald-600/5' },
  2: { icon: <Brain className="h-4 w-4" />, label: 'Intermediário', gradient: 'from-amber-500/20 to-amber-600/5' },
  3: { icon: <Flame className="h-4 w-4" />, label: 'Avançado', gradient: 'from-rose-500/20 to-rose-600/5' },
};

interface QuizQuestion {
  id: string; question: string;
  options: { id: string; text: string }[];
  correctId: string; explanation: string;
  permaPillar: 'P' | 'E' | 'R' | 'M' | 'A' | 'V'; level: 1 | 2 | 3;
}

interface QuizAdaptativoProps {
  onComplete: (score: number, xp: number) => void;
  currentModule: string; userName: string;
  onAskAI: (prompt: string) => void; aiResponse?: string;
}

type QuizState = 'loading' | 'question' | 'feedback' | 'complete';

export const QuizAdaptativo: React.FC<QuizAdaptativoProps> = ({
  onComplete, currentModule, userName, onAskAI, aiResponse,
}) => {
  const [state, setState] = useState<QuizState>('loading');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState<1 | 2 | 3>(1);
  const [showCelebration, setShowCelebration] = useState(false);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    const prompt = `Gere um quiz de nível ${level} sobre "${currentModule}" com 5 questões no formato JSON puro (sem markdown, sem código):
[{"id":"q1","question":"...","options":[{"id":"a","text":"..."},{"id":"b","text":"..."},{"id":"c","text":"..."},{"id":"d","text":"..."}],"correctId":"a","explanation":"...","permaPillar":"P","level":${level}}]
Responda SOMENTE com o JSON array.`;
    onAskAI(prompt);
  }, [level]);

  useEffect(() => {
    if (!aiResponse) return;
    try {
      const match = aiResponse.match(/\[[\s\S]*\]/);
      if (match) {
        const parsed = JSON.parse(match[0]) as QuizQuestion[];
        if (parsed.length > 0) { setQuestions(parsed); setCurrentIndex(0); setSelectedOption(null); setState('question'); }
      }
    } catch (e) { console.error('Failed to parse quiz JSON:', e); }
  }, [aiResponse]);

  const currentQuestion = questions[currentIndex];
  const isCorrect = selectedOption === currentQuestion?.correctId;
  const total = questions.length;
  const pct = total > 0 ? ((currentIndex + (state === 'feedback' ? 1 : 0)) / total) * 100 : 0;
  const levelMeta = LEVEL_META[level];

  const handleSelect = (optionId: string) => {
    if (state !== 'question') return;
    setSelectedOption(optionId);
    const correct = optionId === currentQuestion.correctId;
    if (correct) { setScore(p => p + 1); setStreak(p => p + 1); } else { setStreak(0); }
    setState('feedback');
  };

  const handleNext = () => {
    if (currentIndex + 1 >= total) {
      const xp = score * 8 + 20 + (streak >= 3 ? 15 : 0);
      setShowCelebration(true); setState('complete'); onComplete(score, xp);
      return;
    }
    setCurrentIndex(p => p + 1); setSelectedOption(null); setState('question');
  };

  const handleLevelUp = () => {
    if (level < 3) { setLevel(p => Math.min(3, p + 1) as 1 | 2 | 3); setScore(0); setStreak(0); setQuestions([]); setState('loading'); }
  };

  /* ── Loading ── */
  if (state === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-5">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="relative">
          <div className="absolute inset-0 rounded-full bg-primary/20 blur-xl" />
          <Target className="h-12 w-12 text-primary relative z-10" />
        </motion.div>
        <div className="text-center space-y-1">
          <p className="text-sm font-medium text-foreground">Gerando quiz nível {level}</p>
          <p className="text-[11px] text-muted-foreground">AlegrIA preparando {levelMeta.label.toLowerCase()}...</p>
        </div>
        <div className="flex gap-1.5">
          {[0, 1, 2].map(i => (
            <motion.div key={i} className="w-2 h-2 rounded-full bg-primary"
              animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }} />
          ))}
        </div>
      </div>
    );
  }

  /* ── Complete ── */
  if (state === 'complete') {
    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
    const canLevelUp = percentage >= 80 && level < 3;
    const xpEarned = score * 8 + 20 + (streak >= 3 ? 15 : 0);

    return (
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
        className="max-w-xl mx-auto text-center py-8 space-y-6 relative">
        {showCelebration && <CelebrationParticles />}

        <div className="relative mx-auto w-28 h-28 flex items-center justify-center">
          <ProgressRing percent={percentage} size={112} stroke={6} />
          <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 0.6 }} className="absolute">
            <Trophy className="h-10 w-10 text-xp" />
          </motion.div>
        </div>

        <h2 className="text-2xl font-bold text-foreground">Quiz Completo!</h2>

        <div className="grid grid-cols-3 gap-4 max-w-xs mx-auto">
          {[
            { value: `${score}/${total}`, label: 'Acertos', color: 'text-foreground' },
            { value: `+${xpEarned}`, label: 'XP Ganho', color: 'text-xp' },
            { value: `${percentage}%`, label: 'Score', color: 'text-primary' },
          ].map((stat, i) => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.1 }}
              className="bg-card border border-border rounded-xl p-3 space-y-0.5">
              <p className={cn("text-2xl font-bold tabular-nums", stat.color)}>{stat.value}</p>
              <p className="text-[10px] text-muted-foreground">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {canLevelUp ? (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
            className="bg-gradient-to-r from-primary/15 to-accent/10 border border-primary/25 rounded-2xl p-5">
            <Star className="h-6 w-6 text-primary mx-auto mb-2" />
            <p className="text-sm font-bold text-primary mb-1">Nível {level + 1} Desbloqueado!</p>
            <p className="text-[11px] text-muted-foreground mb-3">{LEVEL_META[level + 1]?.label} te aguarda</p>
            <Button size="sm" onClick={handleLevelUp} className="gap-1.5">
              Avançar <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </motion.div>
        ) : (
          <Button variant="outline" onClick={() => { setScore(0); setStreak(0); setQuestions([]); setState('loading'); }} className="gap-1.5">
            <RotateCcw className="h-3.5 w-3.5" /> Tentar Novamente
          </Button>
        )}
      </motion.div>
    );
  }

  if (!currentQuestion) return null;
  const pillarConfig = PERMA_CONFIG[currentQuestion.permaPillar];

  /* ── Question ── */
  return (
    <div className="max-w-xl mx-auto space-y-4 py-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className={cn("text-[10px] gap-1.5 border-primary/30", levelMeta.gradient)}>
            {levelMeta.icon} {levelMeta.label}
          </Badge>
          {pillarConfig && (
            <Badge className={cn("text-[10px]", pillarConfig.bgColor, pillarConfig.color)}>
              {pillarConfig.label}
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-3">
          {streak >= 2 && (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
              className="flex items-center gap-1 text-[10px] text-amber-400 font-bold">
              <Flame className="h-3 w-3" /> {streak}x
            </motion.div>
          )}
          <span className="text-xs text-muted-foreground font-mono tabular-nums">
            {currentIndex + 1}/{total}
          </span>
        </div>
      </div>

      {/* Progress with glow */}
      <div className="relative h-1.5 bg-secondary rounded-full overflow-hidden">
        <motion.div className="absolute inset-y-0 left-0 bg-primary rounded-full"
          animate={{ width: `${pct}%` }} transition={{ duration: 0.4 }}
          style={{ boxShadow: '0 0 12px hsl(var(--primary) / 0.5)' }} />
      </div>

      {/* Question Card */}
      <AnimatePresence mode="wait">
        <motion.div key={currentIndex}
          initial={{ opacity: 0, x: 40, scale: 0.97 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: -40, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="bg-gradient-to-br from-card via-card to-primary/[0.03] border border-border rounded-2xl p-6 shadow-lg relative overflow-hidden"
        >
          {/* Decorative dot grid */}
          <div className="absolute top-3 right-3 grid grid-cols-3 gap-1 opacity-10">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="w-1 h-1 rounded-full bg-primary" />
            ))}
          </div>

          <p className="text-base font-semibold text-foreground mb-6 leading-relaxed pr-8">
            {currentQuestion.question}
          </p>

          <div className="grid gap-2.5">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedOption === option.id;
              const isTheCorrect = option.id === currentQuestion.correctId;
              const showResult = state === 'feedback';

              return (
                <motion.button key={option.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  whileHover={state === 'question' ? { scale: 1.01, x: 4 } : {}}
                  whileTap={state === 'question' ? { scale: 0.99 } : {}}
                  onClick={() => handleSelect(option.id)}
                  disabled={state === 'feedback'}
                  className={cn(
                    "w-full text-left p-4 rounded-xl border transition-all flex items-start gap-3 group",
                    state === 'question' && "hover:border-primary/40 hover:bg-primary/5 cursor-pointer border-border bg-secondary/20",
                    showResult && isTheCorrect && "border-emerald-500/50 bg-emerald-500/10 shadow-[0_0_20px_hsl(160_84%_40%/0.1)]",
                    showResult && isSelected && !isTheCorrect && "border-red-500/50 bg-red-500/10",
                    showResult && !isSelected && !isTheCorrect && "opacity-40 scale-[0.98]",
                  )}
                >
                  <span className={cn(
                    "shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold border transition-all",
                    showResult && isTheCorrect ? "bg-emerald-500/25 text-emerald-400 border-emerald-500/40" :
                    showResult && isSelected ? "bg-red-500/25 text-red-400 border-red-500/40" :
                    "bg-secondary text-muted-foreground border-border group-hover:border-primary/30 group-hover:text-primary"
                  )}>
                    {showResult && isTheCorrect ? <CheckCircle2 className="h-4 w-4" /> :
                     showResult && isSelected ? <XCircle className="h-4 w-4" /> :
                     option.id.toUpperCase()}
                  </span>
                  <span className="text-sm text-foreground leading-relaxed">{option.text}</span>
                </motion.button>
              );
            })}
          </div>

          {/* Feedback panel */}
          <AnimatePresence>
            {state === 'feedback' && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                transition={{ duration: 0.3 }} className="mt-5 space-y-3 overflow-hidden">
                <div className={cn(
                  "rounded-xl p-4 border backdrop-blur-sm",
                  isCorrect ? "bg-emerald-500/10 border-emerald-500/25" : "bg-amber-500/10 border-amber-500/25"
                )}>
                  <div className="flex items-center gap-2 mb-1.5">
                    {isCorrect
                      ? <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      : <Star className="h-4 w-4 text-amber-400" />}
                    <p className={cn("text-xs font-bold", isCorrect ? "text-emerald-400" : "text-amber-400")}>
                      {isCorrect ? 'Correto!' : 'Quase lá!'}
                    </p>
                    {isCorrect && streak >= 2 && (
                      <Badge className="bg-amber-500/15 text-amber-400 border-amber-500/30 text-[9px] ml-auto gap-1">
                        <Flame className="h-2.5 w-2.5" /> Streak {streak}x
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{currentQuestion.explanation}</p>
                </div>

                <div className="flex items-center justify-between">
                  {isCorrect && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                      <Badge className="bg-xp/15 text-xp border-xp/30 gap-1 text-[10px]">
                        <Zap className="h-3 w-3" /> +8 XP
                      </Badge>
                    </motion.div>
                  )}
                  <Button size="sm" onClick={handleNext} className="gap-1.5 ml-auto group">
                    {currentIndex + 1 >= total ? 'Ver Resultado' : 'Próxima'}
                    <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
