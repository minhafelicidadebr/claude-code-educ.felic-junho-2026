import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { useGamification } from '@/contexts/GamificationContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import {
  BookOpen, Zap, Camera, MessageCircle, Share2, PartyPopper, TrendingUp,
  ChevronRight, ChevronLeft, CheckCircle2, Lock, Sparkles, Clock,
  Star, Award, Heart, Target, Brain
} from 'lucide-react';

// ─── 7-Step Weekly Loop ───
interface LoopStep {
  id: string;
  number: number;
  title: string;
  verb: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  prompt: string;
  actionType: 'learn' | 'practice' | 'evidence' | 'reflect' | 'share' | 'celebrate' | 'evolve';
  xpReward: number;
}

const LOOP_STEPS: LoopStep[] = [
  {
    id: 'step-1', number: 1, title: 'Aprender', verb: 'Aprendeu',
    description: 'Explore o conteúdo da semana na Academia da Felicidade',
    icon: <BookOpen className="h-6 w-6" />, color: 'text-blue-400', bgColor: 'bg-blue-500/15',
    prompt: 'O que você aprendeu de novo esta semana?',
    actionType: 'learn', xpReward: 20,
  },
  {
    id: 'step-2', number: 2, title: 'Praticar', verb: 'Praticou',
    description: 'Aplique uma prática PERMA+V no seu dia-a-dia',
    icon: <Zap className="h-6 w-6" />, color: 'text-amber-400', bgColor: 'bg-amber-500/15',
    prompt: 'Qual prática você escolheu e como foi a experiência?',
    actionType: 'practice', xpReward: 25,
  },
  {
    id: 'step-3', number: 3, title: 'Evidenciar', verb: 'Evidenciou',
    description: 'Registre evidências da sua prática (foto, texto, áudio)',
    icon: <Camera className="h-6 w-6" />, color: 'text-emerald-400', bgColor: 'bg-emerald-500/15',
    prompt: 'Descreva as evidências da sua prática:',
    actionType: 'evidence', xpReward: 30,
  },
  {
    id: 'step-4', number: 4, title: 'Refletir', verb: 'Refletiu',
    description: 'Reflita sobre o impacto da prática em seu bem-estar',
    icon: <Brain className="h-6 w-6" />, color: 'text-purple-400', bgColor: 'bg-purple-500/15',
    prompt: 'Como essa prática impactou seu bem-estar esta semana?',
    actionType: 'reflect', xpReward: 20,
  },
  {
    id: 'step-5', number: 5, title: 'Compartilhar', verb: 'Compartilhou',
    description: 'Compartilhe sua experiência com sua turma',
    icon: <Share2 className="h-6 w-6" />, color: 'text-cyan-400', bgColor: 'bg-cyan-500/15',
    prompt: 'O que você gostaria de compartilhar com sua turma?',
    actionType: 'share', xpReward: 15,
  },
  {
    id: 'step-6', number: 6, title: 'Celebrar', verb: 'Celebrou',
    description: 'Celebre as conquistas individuais e coletivas da semana',
    icon: <PartyPopper className="h-6 w-6" />, color: 'text-pink-400', bgColor: 'bg-pink-500/15',
    prompt: 'O que você celebra nesta semana?',
    actionType: 'celebrate', xpReward: 15,
  },
  {
    id: 'step-7', number: 7, title: 'Evoluir', verb: 'Evoluiu',
    description: 'Defina uma micro-meta de bem-estar para a próxima semana',
    icon: <TrendingUp className="h-6 w-6" />, color: 'text-rose-400', bgColor: 'bg-rose-500/15',
    prompt: 'Qual sua micro-meta de bem-estar para a próxima semana?',
    actionType: 'evolve', xpReward: 25,
  },
];

// ─── Step Card ───
const StepCard: React.FC<{
  step: LoopStep;
  isActive: boolean;
  isCompleted: boolean;
  isLocked: boolean;
  onSelect: () => void;
}> = ({ step, isActive, isCompleted, isLocked, onSelect }) => (
  <motion.div
    whileHover={!isLocked ? { scale: 1.02 } : {}}
    whileTap={!isLocked ? { scale: 0.98 } : {}}
    onClick={!isLocked ? onSelect : undefined}
    className={`relative cursor-pointer transition-all ${isLocked ? 'opacity-40 cursor-not-allowed' : ''}`}
  >
    <Card className={`border-2 transition-all ${
      isActive ? 'border-primary shadow-lg shadow-primary/10' :
      isCompleted ? 'border-emerald-500/40 bg-emerald-500/5' :
      'border-border/40 hover:border-primary/30'
    }`}>
      <CardContent className="p-4 flex items-center gap-3">
        <div className={`p-2.5 rounded-xl ${isCompleted ? 'bg-emerald-500/15 text-emerald-400' : step.bgColor + ' ' + step.color}`}>
          {isCompleted ? <CheckCircle2 className="h-6 w-6" /> : isLocked ? <Lock className="h-6 w-6" /> : step.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Passo {step.number}</span>
            {isCompleted && <Badge className="bg-emerald-500/20 text-emerald-400 border-0 text-xs">✓ {step.verb}</Badge>}
          </div>
          <h4 className="font-semibold text-foreground">{step.title}</h4>
          <p className="text-xs text-muted-foreground truncate">{step.description}</p>
        </div>
        <div className="text-right shrink-0">
          <Badge variant="outline" className="text-xs">+{step.xpReward} XP</Badge>
        </div>
      </CardContent>
    </Card>
  </motion.div>
);

// ─── Active Step Panel ───
const ActiveStepPanel: React.FC<{
  step: LoopStep;
  response: string;
  onResponseChange: (v: string) => void;
  onComplete: () => void;
  onBack: () => void;
  canGoBack: boolean;
}> = ({ step, response, onResponseChange, onComplete, onBack, canGoBack }) => (
  <motion.div
    key={step.id}
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -20 }}
  >
    <Card className="border-primary/30">
      <CardContent className="p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className={`p-3 rounded-xl ${step.bgColor} ${step.color}`}>
            {step.icon}
          </div>
          <div>
            <Badge variant="outline" className="text-xs mb-1">Passo {step.number} de 7</Badge>
            <h3 className="text-lg font-bold text-foreground">{step.title}</h3>
          </div>
        </div>

        <p className="text-sm text-muted-foreground">{step.description}</p>

        <div className="space-y-2">
          <label htmlFor="loop-resposta" className="text-sm font-medium text-foreground">{step.prompt}</label>
          <Textarea id="loop-resposta"
            value={response}
            onChange={e => onResponseChange(e.target.value)}
            placeholder="Escreva sua resposta aqui..."
            rows={4}
            className="resize-none"
          />
        </div>

        <div className="flex justify-between">
          <Button variant="outline" onClick={onBack} disabled={!canGoBack}>
            <ChevronLeft className="h-4 w-4 mr-1" /> Voltar
          </Button>
          <Button onClick={onComplete} disabled={!response.trim()}>
            Concluir Passo <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </CardContent>
    </Card>
  </motion.div>
);

// ─── Main Page ───
const LoopSemanal: React.FC = () => {
  const { user } = useSupabaseAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [responses, setResponses] = useState<Record<number, string>>({});

  const totalXpEarned = completedSteps.reduce((sum, i) => sum + LOOP_STEPS[i].xpReward, 0);
  const progress = (completedSteps.length / LOOP_STEPS.length) * 100;

  const handleComplete = () => {
    if (!completedSteps.includes(activeStep)) {
      setCompletedSteps(prev => [...prev, activeStep]);
    }
    if (activeStep < LOOP_STEPS.length - 1) {
      setActiveStep(activeStep + 1);
    }
  };

  const isStepLocked = (index: number) => {
    if (index === 0) return false;
    return !completedSteps.includes(index - 1);
  };

  const allComplete = completedSteps.length === LOOP_STEPS.length;

  return (
    <div className="space-y-6">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-gradient-to-br from-card to-secondary rounded-3xl p-6 md:p-8 border border-border overflow-hidden"
      >
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/10 rounded-full blur-3xl" />
        <div className="relative z-10">
          <Badge className="bg-primary/20 text-primary border-0 mb-3">
            <Sparkles className="h-3 w-3 mr-1" /> Loop Semanal
          </Badge>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Ciclo de Florescimento 🌱
          </h1>
          <p className="text-muted-foreground mt-2 max-w-xl">
            7 passos para transformar aprendizado em hábito de bem-estar: Aprender → Praticar → Evidenciar → Refletir → Compartilhar → Celebrar → Evoluir
          </p>

          <div className="flex items-center gap-4 mt-4">
            <div className="flex-1 max-w-xs">
              <div className="flex justify-between text-xs text-muted-foreground mb-1">
                <span>{completedSteps.length}/7 passos</span>
                <span>{totalXpEarned} XP ganhos</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
            {allComplete && (
              <Badge className="bg-emerald-500/20 text-emerald-400 border-0 animate-pulse">
                <Award className="h-3 w-3 mr-1" /> Loop Completo! 🎉
              </Badge>
            )}
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Steps sidebar */}
        <div className="lg:col-span-2 space-y-2">
          {LOOP_STEPS.map((step, i) => (
            <StepCard
              key={step.id}
              step={step}
              isActive={i === activeStep}
              isCompleted={completedSteps.includes(i)}
              isLocked={isStepLocked(i)}
              onSelect={() => setActiveStep(i)}
            />
          ))}
        </div>

        {/* Active step panel */}
        <div className="lg:col-span-3">
          <AnimatePresence mode="wait">
            {allComplete ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <Card className="border-emerald-500/30 bg-emerald-500/5">
                  <CardContent className="p-8 text-center space-y-4">
                    <div className="text-6xl">🌻</div>
                    <h2 className="text-2xl font-bold text-foreground">Loop Completo!</h2>
                    <p className="text-muted-foreground">
                      Parabéns! Você completou o ciclo semanal de florescimento e ganhou {totalXpEarned} XP.
                    </p>
                    <div className="flex justify-center gap-2 flex-wrap">
                      {LOOP_STEPS.map(s => (
                        <Badge key={s.id} className={`${s.bgColor} ${s.color} border-0`}>
                          {s.icon} {s.title}
                        </Badge>
                      ))}
                    </div>
                    <Button onClick={() => { setCompletedSteps([]); setResponses({}); setActiveStep(0); }}>
                      Iniciar Novo Ciclo <Sparkles className="h-4 w-4 ml-1" />
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ) : (
              <ActiveStepPanel
                step={LOOP_STEPS[activeStep]}
                response={responses[activeStep] || ''}
                onResponseChange={v => setResponses(prev => ({ ...prev, [activeStep]: v }))}
                onComplete={handleComplete}
                onBack={() => setActiveStep(Math.max(0, activeStep - 1))}
                canGoBack={activeStep > 0}
              />
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default LoopSemanal;
