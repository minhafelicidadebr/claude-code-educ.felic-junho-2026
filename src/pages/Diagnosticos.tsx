import React from 'react';
import { 
  ClipboardList, Brain, Heart, Users, Activity, Target,
  ChevronRight, Clock, Sparkles, Play, CheckCircle, Lock
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Progress } from '@/components/ui/progress';

interface Survey {
  id: string;
  title: string;
  description: string;
  duration: string;
  xpReward: number;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  isCompleted?: boolean;
  isLocked?: boolean;
  questions: number;
}

const SURVEYS: Survey[] = [
  {
    id: 'perma-pro',
    title: 'PERMA+V Profiler',
    description: 'Mapeie seu bem-estar nos 6 pilares da psicologia positiva.',
    duration: '8 min',
    xpReward: 400,
    icon: <Heart className="h-6 w-6" />,
    color: 'text-primary',
    bgColor: 'bg-primary/10',
    questions: 24,
  },
  {
    id: 'fib-corp',
    title: 'FIB Corporativo',
    description: 'Índice de Felicidade Interna Bruta adaptado para escolas.',
    duration: '12 min',
    xpReward: 500,
    icon: <Brain className="h-6 w-6" />,
    color: 'text-perma-e',
    bgColor: 'bg-perma-e/10',
    questions: 33,
  },
  {
    id: 'via-strengths',
    title: 'Forças de Caráter (VIA)',
    description: 'Descubra suas 5 principais forças de assinatura.',
    duration: '15 min',
    xpReward: 600,
    icon: <Target className="h-6 w-6" />,
    color: 'text-xp',
    bgColor: 'bg-xp/10',
    questions: 24,
    isLocked: true,
  },
  {
    id: 'copsoq-iii',
    title: 'COPSOQ III (Riscos)',
    description: 'Avaliação de riscos psicossociais no ambiente escolar.',
    duration: '20 min',
    xpReward: 700,
    icon: <Activity className="h-6 w-6" />,
    color: 'text-perma-m',
    bgColor: 'bg-perma-m/10',
    questions: 40,
    isLocked: true,
  },
];

const SurveyCard = ({ survey }: { survey: Survey }) => {
  const navigate = useNavigate();

  return (
    <div 
      onClick={() => !survey.isLocked && navigate(`/diagnosticos/${survey.id}`)}
      className={`group relative bg-card p-6 rounded-2xl border transition-all duration-300 
        ${survey.isLocked 
          ? 'border-border opacity-60 cursor-not-allowed' 
          : survey.isCompleted
            ? 'border-perma-m/30 bg-perma-m/5'
            : 'border-border hover:border-primary/30 cursor-pointer card-interactive'
        }`}
    >
      {/* Status Badge */}
      {survey.isCompleted && (
        <div className="absolute -top-2 -right-2 bg-perma-m text-background text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1">
          <CheckCircle className="h-3 w-3" />
          COMPLETO
        </div>
      )}
      {survey.isLocked && (
        <div className="absolute -top-2 -right-2 bg-muted text-muted-foreground text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1">
          <Lock className="h-3 w-3" />
          BLOQUEADO
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-xl ${survey.bgColor} ${survey.color}`}>
          {survey.icon}
        </div>
        <div className="flex items-center gap-1 text-xp">
          <Sparkles className="h-3 w-3" />
          <span className="text-xs font-bold">{survey.xpReward} XP</span>
        </div>
      </div>

      {/* Content */}
      <h3 className={`font-bold mb-2 ${survey.isLocked ? 'text-muted-foreground' : 'text-foreground group-hover:text-primary'} transition-colors`}>
        {survey.title}
      </h3>
      <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
        {survey.description}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-border">
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {survey.duration}
          </span>
          <span className="flex items-center gap-1">
            <ClipboardList className="h-3 w-3" />
            {survey.questions} perguntas
          </span>
        </div>
        {!survey.isLocked && (
          <div className={`h-8 w-8 rounded-full flex items-center justify-center transition-all
            ${survey.isCompleted 
              ? 'bg-perma-m/20 text-perma-m' 
              : 'bg-secondary text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground'
            }`}>
            {survey.isCompleted ? <CheckCircle className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </div>
        )}
      </div>
    </div>
  );
};

export const Diagnosticos = () => {
  const completedCount = SURVEYS.filter(s => s.isCompleted).length;
  const totalCount = SURVEYS.length;
  const progress = Math.round((completedCount / totalCount) * 100);

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      {/* Header */}
      <div className="relative bg-gradient-to-br from-card to-secondary rounded-3xl p-8 border border-border overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <ClipboardList className="h-5 w-5 text-primary" />
            <span className="text-xs font-bold text-primary uppercase tracking-widest">Diagnósticos</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2 font-display">
            Hub de <span className="gradient-text-primary">Diagnósticos</span>
          </h1>
          <p className="text-muted-foreground max-w-2xl">
            Avaliações científicas para mapear seu bem-estar e forças de caráter.
          </p>

          {/* Progress */}
          <div className="mt-6 max-w-md">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted-foreground">Progresso Geral</span>
              <span className="font-bold text-foreground">{completedCount}/{totalCount} completos</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-card p-4 rounded-xl border border-border">
          <div className="flex items-center gap-2 mb-1">
            <Brain className="h-4 w-4 text-primary" />
            <span className="text-xs text-muted-foreground font-bold uppercase">Avaliações</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{totalCount}</p>
        </div>
        <div className="bg-card p-4 rounded-xl border border-border">
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle className="h-4 w-4 text-perma-m" />
            <span className="text-xs text-muted-foreground font-bold uppercase">Completas</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{completedCount}</p>
        </div>
        <div className="bg-card p-4 rounded-xl border border-border">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="h-4 w-4 text-xp" />
            <span className="text-xs text-muted-foreground font-bold uppercase">XP Disponível</span>
          </div>
          <p className="text-2xl font-bold text-xp">2.2K</p>
        </div>
        <div className="bg-card p-4 rounded-xl border border-border">
          <div className="flex items-center gap-2 mb-1">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground font-bold uppercase">Tempo Total</span>
          </div>
          <p className="text-2xl font-bold text-foreground">~55 min</p>
        </div>
      </div>

      {/* Surveys Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {SURVEYS.map((survey) => (
          <SurveyCard key={survey.id} survey={survey} />
        ))}
      </div>

      {/* Info Box */}
      <div className="bg-gradient-to-r from-accent/10 to-primary/10 rounded-2xl p-6 border border-accent/20">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-accent/20 rounded-xl text-accent">
            <Brain className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-bold text-foreground mb-1">Baseado em Ciência</h3>
            <p className="text-sm text-muted-foreground">
              Todos os diagnósticos são validados cientificamente e utilizados por instituições de referência mundial em psicologia positiva e bem-estar organizacional.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Diagnosticos;
