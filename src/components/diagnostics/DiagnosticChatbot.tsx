import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { useGamification } from '@/contexts/GamificationContext';
import { supabase } from '@/integrations/supabase/client';
import {
  Loader2, X, RefreshCw, Sparkles, ArrowLeft, ChevronRight, Trophy, BarChart3
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import DiagnosticResultsDashboard from './DiagnosticResultsDashboard';
import {
  PERMA_PROFILER_QUESTIONS,
  FIB_QUESTIONS,
  calculateScores,
  FACTOR_DETAILS,
  getScoreInterpretation,
  type PermaFactor,
} from '@/lib/diagnostics-data';
import { VIA_QUESTIONS, VIA_VIRTUES, calculateViaScores, getTopStrengths } from '@/lib/via-data';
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
    greeting: 'Oii! Eu sou a AlegrIA 🌻 Vou te guiar numa jornada rápida de autoconhecimento pelos 6 pilares do seu florescimento. Toque na escala e vamos lá!',
    color: 'text-perma-p',
    bgGradient: 'from-perma-p/20 via-perma-e/10 to-transparent',
  },
  {
    id: 'fibia',
    name: 'FIBia',
    image: '/avatars/fibia-fib.png',
    surveyId: 'fib-corp',
    greeting: 'Olá! Eu sou a FIBia 🌸 Vamos medir juntos(as) a sua Felicidade Interna Bruta — é rápido, basta tocar na escala!',
    color: 'text-perma-e',
    bgGradient: 'from-perma-e/20 via-perma-m/10 to-transparent',
  },
  {
    id: 'lilia',
    name: 'LilIA',
    image: '/avatars/felicia-via.png',
    surveyId: 'via-strengths',
    greeting: 'Oi! Sou a LilIA ✨ Vou te ajudar a descobrir suas Forças de Caráter — aquilo que faz de você alguém único(a)! Toque na escala que melhor te descreve.',
    color: 'text-primary',
    bgGradient: 'from-primary/20 via-accent/10 to-transparent',
  },
  {
    id: 'elias',
    name: 'ElIAs',
    image: '/avatars/elias-copsoq.png',
    surveyId: 'copsoq-iii',
    greeting: 'Olá! Sou o ElIAs 🛡️ Vou avaliar seu bem-estar ocupacional. Toque na escala para cada pergunta — é rápido e confidencial.',
    color: 'text-accent',
    bgGradient: 'from-accent/20 via-perma-a/10 to-transparent',
  },
];

// ============================================
// SCALE BUTTONS — 180% improved
// ============================================
const SCALE_OPTIONS = [
  { value: 1, label: 'Nunca', emoji: '😔', color: 'from-red-500 to-red-600', ring: 'ring-red-500/40' },
  { value: 2, label: 'Raramente', emoji: '😕', color: 'from-orange-500 to-orange-600', ring: 'ring-orange-500/40' },
  { value: 3, label: 'Às vezes', emoji: '😐', color: 'from-yellow-500 to-yellow-600', ring: 'ring-yellow-500/40' },
  { value: 4, label: 'Frequente', emoji: '😊', color: 'from-emerald-500 to-emerald-600', ring: 'ring-emerald-500/40' },
  { value: 5, label: 'Sempre', emoji: '🌟', color: 'from-green-500 to-green-600', ring: 'ring-green-500/40' },
];

// Get questions for each survey
function getSurveyQuestions(surveyId: string) {
  switch (surveyId) {
    case 'perma-pro': return PERMA_PROFILER_QUESTIONS;
    case 'fib-corp': return FIB_QUESTIONS;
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

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/diagnostic-chat`;

// ============================================
// MAIN CHATBOT COMPONENT — HYBRID APPROACH
// ============================================
interface DiagnosticChatbotProps {
  avatar: DiagnosticAvatar;
  onBack: () => void;
}

const DiagnosticChatbot: React.FC<DiagnosticChatbotProps> = ({ avatar, onBack }) => {
  const { user } = useSupabaseAuth();
  const { stats, addXp, addBadge } = useGamification();

  const questions = useMemo(() => getSurveyQuestions(avatar.surveyId), [avatar.surveyId]);
  const xpReward = getXpReward(avatar.surveyId);

  const [phase, setPhase] = useState<'welcome' | 'questions' | 'analyzing' | 'report'>('welcome');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [startTime] = useState(Date.now());
  const [aiReport, setAiReport] = useState('');
  const [isLoadingReport, setIsLoadingReport] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [computedScores, setComputedScores] = useState<Record<string, number>>({});
  const [computedOverall, setComputedOverall] = useState(0);

  const scrollRef = useRef<HTMLDivElement>(null);

  const currentQuestion = questions[currentIndex];
  const progress = questions.length > 0 ? ((currentIndex) / questions.length) * 100 : 0;
  const isComplete = currentIndex >= questions.length;

  // Auto-scroll
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentIndex, phase]);

  // Handle answer — instant advance
  const handleAnswer = useCallback((value: number) => {
    if (!currentQuestion) return;
    setSelectedAnswer(value);
    setAnswers(prev => ({ ...prev, [currentQuestion.id]: value }));

    // Auto-advance after brief visual feedback
    setTimeout(() => {
      setSelectedAnswer(null);
      if (currentIndex < questions.length - 1) {
        setCurrentIndex(prev => prev + 1);
      } else {
        // All questions done → analyze
        setPhase('analyzing');
        generateReport({ ...answers, [currentQuestion.id]: value });
      }
    }, 250);
  }, [currentQuestion, currentIndex, questions.length, answers]);

  // Generate AI report + save to DB
  const generateReport = async (finalAnswers: Record<string, number>) => {
    setIsLoadingReport(true);
    const timeSpent = Math.round((Date.now() - startTime) / 1000);

    // Calculate scores
    let scores: Record<string, number> = {};
    let overallScore = 0;

    if (avatar.surveyId === 'via-strengths') {
      const viaScores = calculateViaScores(finalAnswers);
      scores = viaScores;
      overallScore = Object.values(viaScores).reduce((a, b) => a + b, 0) / Object.values(viaScores).length;
    } else {
      const result = calculateScores(finalAnswers, questions as any);
      scores = result.scores;
      overallScore = result.overallScore;
    }

    // Store computed scores for dashboard
    setComputedScores(scores);
    setComputedOverall(overallScore);

    // Save to database
    if (user?.id) {
      try {
        await supabase.from('diagnostic_results').insert({
          user_id: user.id,
          survey_id: avatar.surveyId,
          answers: finalAnswers,
          scores: scores,
          overall_score: overallScore,
          time_spent: timeSpent,
        });
        // Award XP
        addXp(xpReward, 'diagnostic');
        addBadge('b2');
      } catch (e) {
        console.error('Save error:', e);
      }
    }

    // Call AI for personalized report
    try {
      const response = await fetch(CHAT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          messages: [
            {
              role: 'user',
              content: `O usuário completou o diagnóstico. Aqui estão os scores por dimensão: ${JSON.stringify(scores)}. Score geral: ${overallScore.toFixed(2)}. Gere APENAS o relatório final personalizado com: resumo, forças, áreas de crescimento e 3 recomendações práticas. Seja conciso e empático. Use emojis e markdown.`,
            },
          ],
          surveyId: avatar.surveyId,
          userContext: {
            userName: user?.name || 'Estudante',
            xp: stats.xp,
            streak: stats.streak,
          },
          reportMode: true,
        }),
      });

      if (response.ok) {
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
            if (!line.startsWith('data: ') || line.trim() === '') continue;
            const jsonStr = line.slice(6).trim();
            if (jsonStr === '[DONE]') break;
            try {
              const parsed = JSON.parse(jsonStr);
              const delta = parsed.choices?.[0]?.delta?.content;
              if (delta) {
                reportContent += delta;
                setAiReport(reportContent);
              }
            } catch { /* skip */ }
          }
        }
      }
    } catch (error) {
      console.error('Report AI error:', error);
      // Fallback: show scores without AI
      setAiReport(`## Resultados\n\nScore geral: **${overallScore.toFixed(1)}/5.0** ✨\n\n${Object.entries(scores).map(([k, v]) => `- **${k}**: ${(v as number).toFixed(1)}`).join('\n')}`);
    } finally {
      setIsLoadingReport(false);
      setPhase('report');
    }
  };

  const handleRestart = () => {
    setPhase('welcome');
    setCurrentIndex(0);
    setAnswers({});
    setAiReport('');
    setSelectedAnswer(null);
  };

  // ============================================
  // WELCOME SCREEN
  // ============================================
  if (phase === 'welcome') {
    return (
      <div className="flex flex-col h-[calc(100vh-8rem)] md:h-[calc(100vh-6rem)] animate-fade-in">
        <Button variant="ghost" onClick={onBack} className="self-start mb-4 gap-2">
          <ArrowLeft className="h-4 w-4" />
          Voltar
        </Button>

        <div className="flex-1 flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-lg mx-auto px-4"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.2 }}
              className="relative mx-auto mb-8"
            >
              <div className="w-36 h-36 md:w-44 md:h-44 rounded-full overflow-hidden border-4 border-primary/30 shadow-glow-lg mx-auto">
                <img src={avatar.image} alt={avatar.name} className="w-full h-full object-cover" />
              </div>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.5 }}
                className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-card border border-border px-4 py-1.5 rounded-full shadow-lg"
              >
                <span className={`font-bold text-sm ${avatar.color}`}>{avatar.name}</span>
              </motion.div>
            </motion.div>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="space-y-4">
              <p className="text-lg text-foreground leading-relaxed">"{avatar.greeting}"</p>

              <div className="flex items-center justify-center gap-3 text-sm text-muted-foreground flex-wrap">
                <Badge variant="outline" className="gap-1">
                  <Sparkles className="h-3 w-3 text-xp" />+{xpReward} XP
                </Badge>
                <Badge variant="outline">⚡ {questions.length} perguntas</Badge>
                <Badge variant="outline">🎯 Toque na escala</Badge>
              </div>

              <Button
                size="lg"
                onClick={() => setPhase('questions')}
                className="mt-6 px-10 bg-gradient-to-r from-primary to-accent hover:opacity-90 text-primary-foreground font-bold text-base gap-2"
              >
                <Sparkles className="h-5 w-5" />
                Começar com {avatar.name}
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </div>
    );
  }

  // ============================================
  // ANALYZING SCREEN
  // ============================================
  if (phase === 'analyzing') {
    return (
      <div className="flex flex-col h-[calc(100vh-8rem)] md:h-[calc(100vh-6rem)] items-center justify-center animate-fade-in">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring' }}
          className="text-center"
        >
          <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-primary/30 shadow-glow-lg mx-auto mb-6 animate-pulse">
            <img src={avatar.image} alt={avatar.name} className="w-full h-full object-cover" />
          </div>
          <h3 className="text-xl font-bold text-foreground font-display mb-2">
            {avatar.name} está analisando...
          </h3>
          <p className="text-muted-foreground mb-4">Preparando seu relatório personalizado com IA</p>
          <Loader2 className="h-6 w-6 animate-spin text-primary mx-auto" />

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="mt-6 inline-flex items-center gap-2 px-4 py-2 bg-xp/20 rounded-full border border-xp/40"
          >
            <Sparkles className="w-5 h-5 text-xp" />
            <span className="font-bold text-xp">+{xpReward} XP conquistados!</span>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  // ============================================
  // REPORT SCREEN
  // ============================================
  if (phase === 'report') {
    return (
      <div className="flex flex-col h-[calc(100vh-8rem)] md:h-[calc(100vh-6rem)] animate-fade-in">
        {/* Header */}
        <div className="flex-shrink-0 pb-3">
          <div className={`relative bg-gradient-to-r ${avatar.bgGradient} rounded-2xl p-4 border border-border`}>
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" onClick={onBack}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-primary/30">
                <img src={avatar.image} alt={avatar.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1">
                <h2 className={`font-bold ${avatar.color} font-display`}>Relatório — {avatar.name}</h2>
                <p className="text-xs text-muted-foreground">Análise personalizada com IA</p>
              </div>
              <Button variant="ghost" size="sm" onClick={handleRestart} className="gap-1 text-xs">
                <RefreshCw className="h-3 w-3" /> Refazer
              </Button>
            </div>
          </div>
        </div>

        <ScrollArea className="flex-1">
          <div className="py-4">
            {/* AI Report */}
            <div className="bg-card border border-border rounded-2xl p-6">
              <div className="prose prose-sm prose-invert max-w-none [&_p]:mb-3 [&_h2]:text-foreground [&_h3]:text-foreground [&_strong]:text-foreground [&_li]:text-muted-foreground">
                {aiReport ? (
                  <ReactMarkdown>{aiReport}</ReactMarkdown>
                ) : (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Gerando relatório...
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 mt-6">
              <Button variant="outline" onClick={onBack} className="flex-1">
                <ArrowLeft className="h-4 w-4 mr-2" /> Voltar
              </Button>
              <Button onClick={handleRestart} className="flex-1 bg-gradient-to-r from-primary to-accent">
                <RefreshCw className="h-4 w-4 mr-2" /> Refazer
              </Button>
            </div>
          </div>
        </ScrollArea>
      </div>
    );
  }

  // ============================================
  // QUESTION PHASE — Fast, UI-driven
  // ============================================
  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] md:h-[calc(100vh-6rem)] animate-fade-in">
      {/* Compact Header */}
      <div className="flex-shrink-0 pb-3">
        <div className={`relative bg-gradient-to-r ${avatar.bgGradient} rounded-2xl p-3 border border-border`}>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={onBack} className="h-8 w-8">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-primary/30 shrink-0">
              <img src={avatar.image} alt={avatar.name} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className={`font-bold text-sm ${avatar.color}`}>{avatar.name}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              </div>
              <div className="flex items-center gap-2">
                <Progress value={progress} className="h-1.5 flex-1" />
                <span className="text-[10px] text-muted-foreground font-mono">
                  {currentIndex + 1}/{questions.length}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Question Area */}
      <div className="flex-1 flex flex-col items-center justify-center px-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion?.id}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-xl text-center"
          >
            {/* Factor badge */}
            {currentQuestion && (
              <>
                <div className="mb-6">
                  <Badge variant="outline" className="text-xs px-3 py-1 bg-secondary/50">
                    {(currentQuestion as any).factor 
                      ? FACTOR_DETAILS[(currentQuestion as any).factor as PermaFactor]?.name || (currentQuestion as any).factor
                      : (currentQuestion as any).dimension || ''
                    }
                  </Badge>
                </div>

                {/* Question text */}
                <h2 className="text-xl md:text-2xl font-bold text-foreground font-display leading-relaxed mb-10">
                  {currentQuestion.text}
                </h2>

                {/* Scale Buttons — 180% bigger, premium design */}
                <div className="grid grid-cols-5 gap-2 md:gap-3">
                  {SCALE_OPTIONS.map((opt) => {
                    const isSelected = selectedAnswer === opt.value || answers[currentQuestion.id] === opt.value;
                    return (
                      <motion.button
                        key={opt.value}
                        whileHover={{ scale: 1.08, y: -4 }}
                        whileTap={{ scale: 0.92 }}
                        onClick={() => handleAnswer(opt.value)}
                        className={cn(
                          "relative flex flex-col items-center gap-1.5 p-3 md:p-5 rounded-2xl border-2 transition-all duration-200 focus:outline-none",
                          isSelected
                            ? `bg-gradient-to-b ${opt.color} border-transparent text-white shadow-lg ring-4 ${opt.ring}`
                            : "bg-card border-border hover:border-muted-foreground/50 hover:shadow-md"
                        )}
                        aria-label={`${opt.value} - ${opt.label}`}
                      >
                        <span className="text-2xl md:text-3xl" role="img" aria-hidden>
                          {opt.emoji}
                        </span>
                        <span className={cn(
                          "text-xl md:text-2xl font-black",
                          isSelected ? "text-white" : "text-foreground"
                        )}>
                          {opt.value}
                        </span>
                        <span className={cn(
                          "text-[9px] md:text-[11px] font-semibold leading-tight",
                          isSelected ? "text-white/90" : "text-muted-foreground"
                        )}>
                          {opt.label}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>

                {/* Navigation hint */}
                <p className="text-xs text-muted-foreground mt-6 flex items-center justify-center gap-1">
                  <ChevronRight className="h-3 w-3" />
                  Toque para avançar automaticamente
                </p>
              </>
            )}
          </motion.div>
        </AnimatePresence>
        <div ref={scrollRef} />
      </div>

      {/* Bottom: back button if needed */}
      {currentIndex > 0 && (
        <div className="flex-shrink-0 pt-2 pb-2 flex justify-center">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setCurrentIndex(prev => prev - 1);
              setSelectedAnswer(null);
            }}
            className="text-xs text-muted-foreground"
          >
            <ArrowLeft className="h-3 w-3 mr-1" /> Voltar à anterior
          </Button>
        </div>
      )}
    </div>
  );
};

export default DiagnosticChatbot;
