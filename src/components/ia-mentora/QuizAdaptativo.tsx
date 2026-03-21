// ============================================
// QuizAdaptativo — Quiz de 3 níveis com IA
// ============================================

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { PERMA_CONFIG } from '@/lib/gamification-data';
import { CelebrationParticles } from '@/components/checkin/CelebrationParticles';
import { Target, CheckCircle2, XCircle, Zap, ArrowRight, Loader2, Trophy, Star, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

interface QuizQuestion {
  id: string;
  question: string;
  options: { id: string; text: string }[];
  correctId: string;
  explanation: string;
  permaPillar: 'P' | 'E' | 'R' | 'M' | 'A' | 'V';
  level: 1 | 2 | 3;
}

interface QuizAdaptativoProps {
  onComplete: (score: number, xp: number) => void;
  currentModule: string;
  userName: string;
  onAskAI: (prompt: string) => void;
  aiResponse?: string;
}

type QuizState = 'loading' | 'question' | 'feedback' | 'complete';

export const QuizAdaptativo: React.FC<QuizAdaptativoProps> = ({
  onComplete, currentModule, userName, onAskAI, aiResponse
}) => {
  const [state, setState] = useState<QuizState>('loading');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState<1 | 2 | 3>(1);
  const [showCelebration, setShowCelebration] = useState(false);

  // Request quiz from AI on mount
  useEffect(() => {
    const prompt = `Gere um quiz de nível ${level} sobre "${currentModule}" com 5 questões no formato JSON puro (sem markdown, sem código):
[{"id":"q1","question":"...","options":[{"id":"a","text":"..."},{"id":"b","text":"..."},{"id":"c","text":"..."},{"id":"d","text":"..."}],"correctId":"a","explanation":"...","permaPillar":"P","level":${level}}]
Responda SOMENTE com o JSON array.`;
    onAskAI(prompt);
  }, [level]);

  // Parse AI response
  useEffect(() => {
    if (!aiResponse) return;
    try {
      const match = aiResponse.match(/\[[\s\S]*\]/);
      if (match) {
        const parsed = JSON.parse(match[0]) as QuizQuestion[];
        if (parsed.length > 0) {
          setQuestions(parsed);
          setCurrentIndex(0);
          setSelectedOption(null);
          setState('question');
        }
      }
    } catch (e) {
      console.error('Failed to parse quiz JSON:', e);
    }
  }, [aiResponse]);

  const currentQuestion = questions[currentIndex];
  const isCorrect = selectedOption === currentQuestion?.correctId;
  const totalQuestions = questions.length;
  const progressPercent = totalQuestions > 0 ? ((currentIndex + (state === 'feedback' ? 1 : 0)) / totalQuestions) * 100 : 0;

  const handleSelect = (optionId: string) => {
    if (state !== 'question') return;
    setSelectedOption(optionId);
    if (optionId === currentQuestion.correctId) {
      setScore(prev => prev + 1);
    }
    setState('feedback');
  };

  const handleNext = () => {
    if (currentIndex + 1 >= totalQuestions) {
      const finalScore = score;
      const xpEarned = finalScore * 8 + 20;
      setShowCelebration(true);
      setState('complete');
      onComplete(finalScore, xpEarned);
      return;
    }
    setCurrentIndex(prev => prev + 1);
    setSelectedOption(null);
    setState('question');
  };

  const handleLevelUp = () => {
    if (level < 3) {
      setLevel(prev => Math.min(3, prev + 1) as 1 | 2 | 3);
      setScore(0);
      setQuestions([]);
      setState('loading');
    }
  };

  if (state === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}>
          <Target className="h-10 w-10 text-primary" />
        </motion.div>
        <p className="text-muted-foreground text-sm">Gerando quiz nível {level}...</p>
        <p className="text-[10px] text-muted-foreground/60">AlegrIA está criando suas questões</p>
      </div>
    );
  }

  if (state === 'complete') {
    const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
    const canLevelUp = percentage >= 80 && level < 3;

    return (
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-xl mx-auto text-center py-8 space-y-6">
        {showCelebration && <CelebrationParticles />}
        <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 0.6 }}>
          <Trophy className="h-16 w-16 text-xp mx-auto" />
        </motion.div>
        <h2 className="text-2xl font-bold text-foreground font-display">Quiz Completo!</h2>
        <div className="flex items-center justify-center gap-6">
          <div className="text-center">
            <p className="text-3xl font-bold text-foreground">{score}/{totalQuestions}</p>
            <p className="text-xs text-muted-foreground">Acertos</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-xp">+{score * 8 + 20}</p>
            <p className="text-xs text-muted-foreground">XP Ganho</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-primary">{percentage}%</p>
            <p className="text-xs text-muted-foreground">Score</p>
          </div>
        </div>

        {canLevelUp && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
            className="bg-primary/10 border border-primary/30 rounded-xl p-4">
            <Star className="h-6 w-6 text-primary mx-auto mb-2" />
            <p className="text-sm font-bold text-primary">Nível {level + 1} Desbloqueado!</p>
            <Button size="sm" onClick={handleLevelUp} className="mt-3 gap-1.5">
              Avançar para Nível {level + 1} <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </motion.div>
        )}

        {!canLevelUp && (
          <Button variant="outline" onClick={() => { setScore(0); setQuestions([]); setState('loading'); }} className="gap-1.5">
            <RotateCcw className="h-3.5 w-3.5" /> Tentar Novamente
          </Button>
        )}
      </motion.div>
    );
  }

  if (!currentQuestion) return null;

  const pillarConfig = PERMA_CONFIG[currentQuestion.permaPillar];

  return (
    <div className="max-w-xl mx-auto space-y-4 py-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-[10px] gap-1">
            <Target className="h-3 w-3" /> Nível {level}
          </Badge>
          <Badge className={cn("text-[10px]", pillarConfig?.bgColor, pillarConfig?.color)}>
            {pillarConfig?.label}
          </Badge>
        </div>
        <span className="text-xs text-muted-foreground font-mono">
          {currentIndex + 1}/{totalQuestions}
        </span>
      </div>

      <Progress value={progressPercent} className="h-1.5" />

      {/* Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          className="bg-card border border-border rounded-2xl p-6 shadow-lg"
        >
          <p className="text-base font-semibold text-foreground mb-5 leading-relaxed">
            {currentQuestion.question}
          </p>

          <div className="grid gap-3">
            {currentQuestion.options.map((option) => {
              const isSelected = selectedOption === option.id;
              const isTheCorrect = option.id === currentQuestion.correctId;
              const showResult = state === 'feedback';

              return (
                <motion.button
                  key={option.id}
                  whileHover={state === 'question' ? { scale: 1.01 } : {}}
                  whileTap={state === 'question' ? { scale: 0.99 } : {}}
                  onClick={() => handleSelect(option.id)}
                  disabled={state === 'feedback'}
                  className={cn(
                    "w-full text-left p-4 rounded-xl border transition-all flex items-start gap-3",
                    state === 'question' && "hover:border-primary/50 hover:bg-primary/5 cursor-pointer",
                    showResult && isTheCorrect && "border-green-500/50 bg-green-500/10",
                    showResult && isSelected && !isTheCorrect && "border-red-500/50 bg-red-500/10",
                    showResult && !isSelected && !isTheCorrect && "opacity-50",
                    !showResult && "border-border bg-secondary/30"
                  )}
                >
                  <span className={cn(
                    "shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold border",
                    showResult && isTheCorrect ? "bg-green-500/20 text-green-400 border-green-500/30" :
                    showResult && isSelected ? "bg-red-500/20 text-red-400 border-red-500/30" :
                    "bg-secondary text-muted-foreground border-border"
                  )}>
                    {showResult && isTheCorrect ? <CheckCircle2 className="h-4 w-4" /> :
                     showResult && isSelected ? <XCircle className="h-4 w-4" /> :
                     option.id.toUpperCase()}
                  </span>
                  <span className="text-sm text-foreground">{option.text}</span>
                </motion.button>
              );
            })}
          </div>

          {/* Feedback */}
          <AnimatePresence>
            {state === 'feedback' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-4 space-y-3"
              >
                <div className={cn(
                  "rounded-xl p-4 border",
                  isCorrect ? "bg-green-500/10 border-green-500/20" : "bg-amber-500/10 border-amber-500/20"
                )}>
                  <p className="text-xs font-bold mb-1" style={{ color: isCorrect ? '#4ade80' : '#fbbf24' }}>
                    {isCorrect ? '✅ Correto!' : '💡 Quase lá!'}
                  </p>
                  <p className="text-sm text-muted-foreground">{currentQuestion.explanation}</p>
                </div>

                <div className="flex items-center justify-between">
                  {isCorrect && (
                    <Badge className="bg-xp/15 text-xp border-xp/30 gap-1 text-[10px]">
                      <Zap className="h-3 w-3" /> +8 XP
                    </Badge>
                  )}
                  <Button size="sm" onClick={handleNext} className="gap-1.5 ml-auto">
                    {currentIndex + 1 >= totalQuestions ? 'Ver Resultado' : 'Próxima'} <ArrowRight className="h-3.5 w-3.5" />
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
