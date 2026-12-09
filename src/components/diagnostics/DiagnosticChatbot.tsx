import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { useGamification } from '@/contexts/GamificationContext';
import { supabase, getFunctionsBaseUrl } from '@/integrations/supabase/client';
import { Loader2, Sparkles, ArrowLeft, ChevronLeft, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import DiagnosticResultsDashboard from './DiagnosticResultsDashboard';
import {
  PERMA_PROFILER_QUESTIONS,
  calculateScores,
  FACTOR_DETAILS,
  type PermaFactor,
  type DiagnosticQuestion,
} from '@/lib/diagnostics-data';
import { FIB_ESCOLAR_QUESTIONS, calculateFibScores } from '@/lib/fib-escolar-data';
import { VIA_QUESTIONS, calculateViaScores } from '@/lib/via-data';
import { COPSOQ_QUESTIONS } from '@/lib/copsoq-data';

// ============================================
// TYPES
// ============================================
export interface DiagnosticAvatar {
  id: string;
  name: string;
  image: string;
  surveyId: string;
  greeting: string;
  color: string;
  bgGradient: string;
}

export const DIAGNOSTIC_AVATARS: DiagnosticAvatar[] = [
  {
    id: 'alegria',
    name: 'AlegrIA',
    image: '/avatars/alegria-perma.png',
    surveyId: 'perma-pro',
    greeting: 'Oii! Eu sou a AlegrIA 🌻 Vamos descobrir juntos(as) seus 6 pilares de florescimento. Toque na escala que mais combina com você!',
    color: 'text-perma-p',
    bgGradient: 'from-perma-p/20 via-perma-e/10 to-transparent',
  },
  {
    id: 'fibia',
    name: 'FIBia',
    image: '/avatars/fibia-fib.png',
    surveyId: 'fib-corp',
    greeting: 'Olá! Sou a FIBia 🌸 Vamos medir sua Felicidade Escolar — é leve, rápido e tem IA do seu lado!',
    color: 'text-perma-e',
    bgGradient: 'from-perma-e/20 via-perma-m/10 to-transparent',
  },
  {
    id: 'lilia',
    name: 'LilIA',
    image: '/avatars/felicia-via.png',
    surveyId: 'via-strengths',
    greeting: 'Oi! Sou a LilIA ✨ Vou te ajudar a descobrir suas Forças de Caráter — o que faz de você alguém único(a)!',
    color: 'text-primary',
    bgGradient: 'from-primary/20 via-accent/10 to-transparent',
  },
  {
    id: 'elias',
    name: 'ElIAs',
    image: '/avatars/elias-copsoq.png',
    surveyId: 'copsoq-iii',
    greeting: 'Olá! Sou o ElIAs 🛡️ Vamos avaliar seu bem-estar ocupacional. É rápido e 100% confidencial.',
    color: 'text-accent',
    bgGradient: 'from-accent/20 via-perma-a/10 to-transparent',
  },
];

// ============================================
// SCALE OPTIONS — Compact & touch-optimized
// ============================================
const SCALE_OPTIONS = [
  { value: 1, label: 'Nunca', short: 'Nunca', emoji: '😔', color: 'from-rose-500 to-rose-600', ring: 'ring-rose-500/40' },
  { value: 2, label: 'Raramente', short: 'Raro', emoji: '😕', color: 'from-orange-500 to-orange-600', ring: 'ring-orange-500/40' },
  { value: 3, label: 'Às vezes', short: 'Às vezes', emoji: '😐', color: 'from-amber-500 to-yellow-500', ring: 'ring-amber-500/40' },
  { value: 4, label: 'Frequente', short: 'Frequente', emoji: '😊', color: 'from-emerald-500 to-emerald-600', ring: 'ring-emerald-500/40' },
  { value: 5, label: 'Sempre', short: 'Sempre', emoji: '🌟', color: 'from-green-500 to-green-600', ring: 'ring-green-500/40' },
];

// ============================================
// MILESTONE MESSAGES — celebrations every 25%
// ============================================
const MILESTONE_MESSAGES: Record<number, { title: string; subtitle: string; emoji: string }> = {
  25: { title: 'Você está indo muito bem!', subtitle: '25% concluído — continue nesse ritmo!', emoji: '🎉' },
  50: { title: 'Metade do caminho!', subtitle: 'Sua autoconsciência está florescendo 🌱', emoji: '💫' },
  75: { title: 'Quase lá!', subtitle: '75% — você está construindo um mapa poderoso de si!', emoji: '🚀' },
  100: { title: 'Você conseguiu!', subtitle: 'Diagnóstico completo — preparando seu relatório!', emoji: '🏆' },
};

// Encouragement microcopy shown between answers
const MICRO_ENCOURAGEMENTS = [
  'Ótima resposta! ✨',
  'Continue assim 💪',
  'Você está sendo incrível 🌟',
  'Resposta registrada 💚',
  'Adoro sua honestidade 🙌',
  'Boa! Próxima…',
  'Cada resposta importa 🌱',
  'Você está no caminho certo 🎯',
];

// ============================================
// HELPERS
// ============================================
/** Rótulo do badge: fator PERMA (PERMA/FIB/VIA) ou dimensão (COPSOQ). */
type QuestionTag = { factor?: string; dimension?: string };

function getSurveyQuestions(surveyId: string) {
  switch (surveyId) {
    case 'perma-pro': return PERMA_PROFILER_QUESTIONS;
    case 'fib-corp': return FIB_ESCOLAR_QUESTIONS;
    case 'via-strengths': return VIA_QUESTIONS;
    case 'copsoq-iii': return COPSOQ_QUESTIONS;
    default: return PERMA_PROFILER_QUESTIONS;
  }
}

function getXpReward(surveyId: string) {
  switch (surveyId) {
    case 'perma-pro': return 400;
    case 'fib-corp': return 500;
    case 'via-strengths': return 350;
    case 'copsoq-iii': return 500;
    default: return 400;
  }
}

const CHAT_URL = `${getFunctionsBaseUrl()}/diagnostic-chat`;

// ============================================
// CONFETTI HELPER — uses HSL design tokens
// ============================================
function fireConfetti(intensity: 'small' | 'big' = 'small') {
  const root = getComputedStyle(document.documentElement);
  const tokens = ['--primary', '--accent', '--perma-p', '--perma-e', '--xp']
    .map(t => root.getPropertyValue(t).trim())
    .filter(Boolean)
    .map(hsl => `hsl(${hsl})`);
  const colors = tokens.length ? tokens : ['#a855f7', '#22c55e', '#f59e0b', '#3b82f6'];

  if (intensity === 'big') {
    const duration = 2000;
    const end = Date.now() + duration;
    (function frame() {
      confetti({ particleCount: 4, angle: 60, spread: 70, origin: { x: 0, y: 0.7 }, colors, disableForReducedMotion: true });
      confetti({ particleCount: 4, angle: 120, spread: 70, origin: { x: 1, y: 0.7 }, colors, disableForReducedMotion: true });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();
  } else {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors,
      disableForReducedMotion: true,
    });
  }
}

// ============================================
// MAIN CHATBOT COMPONENT
// ============================================
interface DiagnosticChatbotProps {
  avatar: DiagnosticAvatar;
  onBack: () => void;
}

const DiagnosticChatbot: React.FC<DiagnosticChatbotProps> = ({ avatar, onBack }) => {
  const { user } = useSupabaseAuth();
  const { stats, addXp, addBadge } = useGamification();
  const reducedMotion = useReducedMotion();

  const questions = useMemo(() => getSurveyQuestions(avatar.surveyId), [avatar.surveyId]);
  const xpReward = getXpReward(avatar.surveyId);

  const [phase, setPhase] = useState<'welcome' | 'questions' | 'analyzing' | 'report'>('welcome');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [startTime] = useState(Date.now());
  const [aiReport, setAiReport] = useState('');
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [computedScores, setComputedScores] = useState<Record<string, number>>({});
  const [computedOverall, setComputedOverall] = useState(0);
  const [milestonesShown, setMilestonesShown] = useState<Set<number>>(new Set());
  const [showMilestone, setShowMilestone] = useState<number | null>(null);
  const [microMsg, setMicroMsg] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(true);

  const currentQuestion = questions[currentIndex];
  const total = questions.length;
  const answeredCount = currentIndex; // questions answered before current
  const progress = total > 0 ? (answeredCount / total) * 100 : 0;
  const progressNext = total > 0 ? ((answeredCount + 1) / total) * 100 : 0;

  // Simulate "typing" pause for the new question (chat realism)
  useEffect(() => {
    if (phase !== 'questions') return;
    setIsTyping(true);
    const t = setTimeout(() => setIsTyping(false), reducedMotion ? 0 : 600);
    return () => clearTimeout(t);
  }, [currentIndex, phase, reducedMotion]);

  // Handle answer — instant advance + celebrations
  const handleAnswer = useCallback((value: number) => {
    if (!currentQuestion || isTyping) return;
    setSelectedAnswer(value);
    const nextAnswers = { ...answers, [currentQuestion.id]: value };
    setAnswers(nextAnswers);

    // Micro-encouragement
    const micro = MICRO_ENCOURAGEMENTS[Math.floor(Math.random() * MICRO_ENCOURAGEMENTS.length)];
    setMicroMsg(micro);

    setTimeout(() => {
      setSelectedAnswer(null);
      setMicroMsg(null);

      const nextIndex = currentIndex + 1;
      const nextProgress = (nextIndex / total) * 100;

      // Check milestones (25/50/75/100)
      const milestones = [25, 50, 75, 100];
      const reached = milestones.find(m => nextProgress >= m && !milestonesShown.has(m));

      if (reached) {
        setMilestonesShown(prev => new Set(prev).add(reached));
        setShowMilestone(reached);
        fireConfetti(reached === 100 ? 'big' : 'small');
        setTimeout(() => setShowMilestone(null), reached === 100 ? 1800 : 1400);
      }

      const advanceDelay = reached ? (reached === 100 ? 1800 : 1400) : 0;

      setTimeout(() => {
        if (nextIndex < total) {
          setCurrentIndex(nextIndex);
        } else {
          setPhase('analyzing');
          generateReport(nextAnswers);
        }
      }, advanceDelay);
    }, 350);
  }, [currentQuestion, currentIndex, total, answers, isTyping, milestonesShown]);

  // Keyboard support: 1-5 to answer, ← to go back
  useEffect(() => {
    if (phase !== 'questions') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key >= '1' && e.key <= '5') {
        handleAnswer(parseInt(e.key, 10));
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        setCurrentIndex(p => p - 1);
        setSelectedAnswer(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, handleAnswer, currentIndex]);

  // Generate AI report + save to DB
  const generateReport = async (finalAnswers: Record<string, number>) => {
    const timeSpent = Math.round((Date.now() - startTime) / 1000);
    let scores: Record<string, number> = {};
    let overallScore = 0;

    if (avatar.surveyId === 'via-strengths') {
      const viaScores = calculateViaScores(finalAnswers);
      scores = viaScores;
      overallScore = Object.values(viaScores).reduce((a, b) => a + b, 0) / Object.values(viaScores).length;
    } else if (avatar.surveyId === 'fib-corp') {
      const fibResult = calculateFibScores(finalAnswers);
      scores = fibResult.scores as unknown as Record<string, number>;
      overallScore = fibResult.overallScore;
    } else {
      const result = calculateScores(finalAnswers, questions as DiagnosticQuestion[]);
      scores = result.scores;
      overallScore = result.overallScore;
    }

    setComputedScores(scores);
    setComputedOverall(overallScore);

    if (user?.id) {
      try {
        await supabase.from('diagnostic_results').insert({
          user_id: user.id,
          survey_id: avatar.surveyId,
          answers: finalAnswers,
          scores,
          overall_score: overallScore,
          time_spent: timeSpent,
        });
        addXp(xpReward, 'diagnostic');
        addBadge('b2');
      } catch (e) {
        console.error('Save error:', e);
      }
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 45000);

    try {
      const response = await fetch(CHAT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          messages: [{
            role: 'user',
            content: `O usuário completou o diagnóstico. Scores por dimensão: ${JSON.stringify(scores)}. Score geral: ${overallScore.toFixed(2)}. Gere APENAS o relatório final personalizado: resumo, forças, áreas de crescimento e 3 recomendações práticas. Seja conciso e empático. Use emojis e markdown.`,
          }],
          surveyId: avatar.surveyId,
          userContext: { userName: user?.name || 'Estudante', xp: stats.xp, streak: stats.streak },
          reportMode: true,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      if (!response.ok) throw new Error(`AI error ${response.status}`);

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let reportContent = '';
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let newlineIndex: number;
        while ((newlineIndex = buffer.indexOf('\n')) !== -1) {
          let line = buffer.slice(0, newlineIndex);
          buffer = buffer.slice(newlineIndex + 1);
          if (line.endsWith('\r')) line = line.slice(0, -1);
          if (line.startsWith(':') || line.trim() === '') continue;
          if (!line.startsWith('data: ')) continue;
          const jsonStr = line.slice(6).trim();
          if (jsonStr === '[DONE]') break;
          try {
            const parsed = JSON.parse(jsonStr);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) { reportContent += delta; setAiReport(reportContent); }
          } catch { /* partial JSON */ }
        }
      }
      if (!reportContent) throw new Error('Empty AI response');
    } catch (error) {
      clearTimeout(timeoutId);
      console.error('Report AI error:', error);
      const isTimeout = (error as { name?: string } | null)?.name === 'AbortError';
      const fallbackTitle = isTimeout ? '⏱️ Tempo esgotado' : '📊 Seus Resultados';
      const fallbackNote = isTimeout
        ? 'A IA demorou demais. Aqui estão seus resultados calculados:'
        : 'Não foi possível gerar o relatório com IA. Aqui estão seus resultados:';
      setAiReport(
        `## ${fallbackTitle}\n\n${fallbackNote}\n\n**Score geral: ${overallScore.toFixed(1)}** ✨\n\n${Object.entries(scores).map(([k, v]) => `- **${k}**: ${(v as number).toFixed(1)}`).join('\n')}\n\n> 💡 Você pode refazer o diagnóstico para tentar gerar o relatório com IA novamente.`
      );
    } finally {
      setPhase('report');
    }
  };

  const handleRestart = () => {
    setPhase('welcome');
    setCurrentIndex(0);
    setAnswers({});
    setAiReport('');
    setSelectedAnswer(null);
    setMilestonesShown(new Set());
  };

  // ============================================
  // WELCOME — viewport-fit
  // ============================================
  if (phase === 'welcome') {
    return (
      <div className="flex flex-col h-[100dvh] sm:h-[calc(100vh-6rem)] max-h-screen overflow-hidden animate-fade-in">
        <div className="flex-shrink-0 px-4 pt-3">
          <Button variant="ghost" size="sm" onClick={onBack} className="gap-1.5 -ml-2">
            <ArrowLeft className="h-4 w-4" /> Voltar
          </Button>
        </div>

        <div className="flex-1 flex items-center justify-center px-4 py-2 min-h-0">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-md mx-auto"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.15 }}
              className="relative mx-auto mb-5"
            >
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-4 border-primary/30 shadow-glow-lg mx-auto">
                <img src={avatar.image} alt={avatar.name} className="w-full h-full object-cover" />
              </div>
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-card border border-border px-3 py-1 rounded-full shadow-lg">
                <span className={`font-bold text-xs ${avatar.color}`}>{avatar.name}</span>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="space-y-4">
              {/* Chat bubble greeting */}
              <div className="relative bg-secondary/60 backdrop-blur rounded-2xl rounded-tl-sm p-4 text-left text-sm sm:text-base text-foreground leading-relaxed border border-border/50">
                {avatar.greeting}
              </div>

              <div className="flex items-center justify-center gap-2 flex-wrap">
                <Badge variant="outline" className="gap-1 text-xs">
                  <Sparkles className="h-3 w-3 text-xp" />+{xpReward} XP
                </Badge>
                <Badge variant="outline" className="text-xs">⚡ {questions.length} perguntas</Badge>
                <Badge variant="outline" className="text-xs">💬 Chat guiado</Badge>
              </div>

              <Button
                size="lg"
                onClick={() => setPhase('questions')}
                className="w-full sm:w-auto px-8 bg-gradient-to-r from-primary to-accent hover:opacity-90 text-primary-foreground font-bold gap-2"
              >
                <Sparkles className="h-4 w-4" />
                Começar com {avatar.name}
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </div>
    );
  }

  // ============================================
  // ANALYZING — viewport-fit
  // ============================================
  if (phase === 'analyzing') {
    return (
      <div className="flex flex-col h-[100dvh] sm:h-[calc(100vh-6rem)] items-center justify-center px-4 animate-fade-in">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }} className="text-center">
          <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-primary/30 shadow-glow-lg mx-auto mb-5 animate-pulse">
            <img src={avatar.image} alt={avatar.name} className="w-full h-full object-cover" />
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-foreground font-display mb-2">
            {avatar.name} está analisando…
          </h3>
          <p className="text-sm text-muted-foreground mb-4">Preparando seu relatório personalizado com IA</p>
          <Loader2 className="h-6 w-6 animate-spin text-primary mx-auto" />
          <div className="mt-5 inline-flex items-center gap-2 px-4 py-2 bg-xp/20 rounded-full border border-xp/40">
            <Sparkles className="w-4 h-4 text-xp" />
            <span className="font-bold text-sm text-xp">+{xpReward} XP conquistados!</span>
          </div>
        </motion.div>
      </div>
    );
  }

  // ============================================
  // REPORT
  // ============================================
  if (phase === 'report') {
    return (
      <DiagnosticResultsDashboard
        avatar={avatar}
        scores={computedScores}
        overallScore={computedOverall}
        answers={answers}
        aiReport={aiReport}
        xpReward={xpReward}
        onBack={onBack}
        onRestart={handleRestart}
      />
    );
  }

  // ============================================
  // QUESTIONS — Chat-conversational, viewport-fit (NO SCROLL)
  // ============================================
  return (
    <div className="flex flex-col h-[100dvh] sm:h-[calc(100vh-6rem)] max-h-screen overflow-hidden animate-fade-in">
      {/* ============ HEADER (compact, sticky-style) ============ */}
      <header className="flex-shrink-0 px-3 sm:px-4 pt-2 pb-2">
        <div className={cn('relative bg-gradient-to-r rounded-2xl p-2.5 border border-border/60 backdrop-blur', avatar.bgGradient)}>
          <div className="flex items-center gap-2.5">
            <Button variant="ghost" size="icon" onClick={onBack} className="h-8 w-8 shrink-0" aria-label="Voltar">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-primary/30 shrink-0 ring-2 ring-background">
              <img src={avatar.image} alt={avatar.name} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className={cn('font-bold text-xs sm:text-sm truncate', avatar.color)}>{avatar.name}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" aria-label="online" />
                </div>
                <span className="text-[10px] sm:text-xs text-muted-foreground font-mono tabular-nums shrink-0">
                  {currentIndex + 1}/{total} · {Math.round(progress)}%
                </span>
              </div>
              {/* Segmented progress bar */}
              <div className="relative mt-1.5 h-1.5 rounded-full bg-secondary/60 overflow-hidden">
                <motion.div
                  className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary via-accent to-perma-p rounded-full"
                  initial={false}
                  animate={{ width: `${progress}%` }}
                  transition={{ type: 'spring', stiffness: 80, damping: 18 }}
                />
                {/* Milestone markers */}
                {[25, 50, 75].map(m => (
                  <span
                    key={m}
                    className="absolute top-0 bottom-0 w-px bg-background/60"
                    style={{ left: `${m}%` }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ============ CHAT AREA — flex-1, no scroll, content fits ============ */}
      <main className="flex-1 min-h-0 px-3 sm:px-4 flex flex-col justify-center overflow-hidden">
        <div className="w-full max-w-2xl mx-auto flex flex-col gap-2.5 sm:gap-3">
          {/* Factor/dimension chip */}
          {currentQuestion && (
            <motion.div
              key={`chip-${currentQuestion.id}`}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2"
            >
              <div className="w-7 h-7 rounded-full overflow-hidden border border-border shrink-0">
                <img src={avatar.image} alt="" className="w-full h-full object-cover" />
              </div>
              <Badge variant="outline" className="text-[10px] sm:text-xs px-2 py-0.5 bg-secondary/50">
                {(currentQuestion as QuestionTag).factor
                  ? FACTOR_DETAILS[(currentQuestion as QuestionTag).factor as PermaFactor]?.name || (currentQuestion as QuestionTag).factor
                  : (currentQuestion as QuestionTag).dimension || 'Pergunta'}
              </Badge>
            </motion.div>
          )}

          {/* CHAT BUBBLE — question from avatar */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion?.id}
              initial={{ opacity: 0, x: -20, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -10, scale: 0.98 }}
              transition={{ duration: reducedMotion ? 0 : 0.25 }}
              className="relative"
            >
              <div className="bg-secondary/70 backdrop-blur border border-border/60 rounded-2xl rounded-tl-sm p-3 sm:p-4 shadow-sm">
                {isTyping ? (
                  <div className="flex items-center gap-1.5 py-1" aria-label="Digitando…">
                    <span className="w-2 h-2 rounded-full bg-muted-foreground/60 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 rounded-full bg-muted-foreground/60 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 rounded-full bg-muted-foreground/60 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                ) : (
                  <p className="text-sm sm:text-base md:text-lg font-medium text-foreground leading-snug font-display">
                    {currentQuestion?.text}
                  </p>
                )}
              </div>
              {/* Micro-encouragement bubble (user-side) */}
              <AnimatePresence>
                {microMsg && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.95 }}
                    className="mt-2 flex justify-end"
                  >
                    <div className="bg-gradient-to-r from-primary to-accent text-primary-foreground text-xs font-semibold px-3 py-1.5 rounded-2xl rounded-tr-sm shadow-md">
                      {microMsg}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </AnimatePresence>

          {/* SCALE — adaptive grid, large touch targets, no scroll */}
          <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5">
            {SCALE_OPTIONS.map((opt) => {
              const isSelected = selectedAnswer === opt.value || answers[currentQuestion?.id] === opt.value;
              return (
                <motion.button
                  key={opt.value}
                  whileHover={reducedMotion ? undefined : { scale: 1.05, y: -2 }}
                  whileTap={reducedMotion ? undefined : { scale: 0.94 }}
                  onClick={() => handleAnswer(opt.value)}
                  disabled={isTyping}
                  className={cn(
                    'relative flex flex-col items-center justify-center gap-0.5 rounded-2xl border-2 transition-all duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/40',
                    'min-h-[68px] sm:min-h-[88px] py-2 px-1',
                    'disabled:opacity-50 disabled:cursor-not-allowed',
                    isSelected
                      ? `bg-gradient-to-b ${opt.color} border-transparent text-white shadow-lg ring-4 ${opt.ring}`
                      : 'bg-card hover:bg-secondary/60 border-border hover:border-muted-foreground/40 hover:shadow-md'
                  )}
                  aria-label={`${opt.value} - ${opt.label}`}
                  aria-pressed={isSelected}
                >
                  <span className="text-xl sm:text-2xl md:text-3xl leading-none" role="img" aria-hidden>
                    {opt.emoji}
                  </span>
                  <span className={cn('text-base sm:text-lg md:text-xl font-black leading-none', isSelected ? 'text-white' : 'text-foreground')}>
                    {opt.value}
                  </span>
                  <span className={cn(
                    'text-[8px] sm:text-[10px] md:text-[11px] font-semibold leading-tight text-center px-0.5',
                    isSelected ? 'text-white/95' : 'text-muted-foreground'
                  )}>
                    {opt.short}
                  </span>
                </motion.button>
              );
            })}
          </div>

          {/* Hint row */}
          <div className="flex items-center justify-between text-[10px] sm:text-xs text-muted-foreground px-1">
            <span className="hidden sm:flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-secondary border border-border font-mono text-[10px]">1-5</kbd>
              para responder
            </span>
            <span className="flex items-center gap-1 mx-auto sm:mx-0">
              <Heart className="h-3 w-3 text-rose-400" /> Próxima vem em {Math.round(progressNext)}%
            </span>
            {currentIndex > 0 && (
              <button
                onClick={() => { setCurrentIndex(p => p - 1); setSelectedAnswer(null); }}
                className="hidden sm:flex items-center gap-1 hover:text-foreground transition-colors"
              >
                <ChevronLeft className="h-3 w-3" /> Anterior
              </button>
            )}
          </div>
        </div>
      </main>

      {/* ============ MOBILE BACK BUTTON (bottom) ============ */}
      {currentIndex > 0 && (
        <div className="sm:hidden flex-shrink-0 pb-2 px-3 flex justify-center">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => { setCurrentIndex(p => p - 1); setSelectedAnswer(null); }}
            className="text-xs text-muted-foreground h-7"
          >
            <ChevronLeft className="h-3 w-3 mr-1" /> Anterior
          </Button>
        </div>
      )}

      {/* ============ MILESTONE OVERLAY ============ */}
      <AnimatePresence>
        {showMilestone && MILESTONE_MESSAGES[showMilestone] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none px-4"
          >
            <motion.div
              initial={{ scale: 0.6, y: 30, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.85, y: -10, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 220, damping: 18 }}
              className="bg-card/95 backdrop-blur-xl border-2 border-primary/40 rounded-3xl px-6 py-5 sm:px-8 sm:py-6 shadow-2xl text-center max-w-sm"
              role="status"
              aria-live="polite"
            >
              <div className="text-5xl sm:text-6xl mb-2">{MILESTONE_MESSAGES[showMilestone].emoji}</div>
              <h3 className="text-lg sm:text-xl font-black font-display bg-gradient-to-r from-primary via-accent to-perma-p bg-clip-text text-transparent mb-1">
                {MILESTONE_MESSAGES[showMilestone].title}
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground">
                {MILESTONE_MESSAGES[showMilestone].subtitle}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DiagnosticChatbot;
