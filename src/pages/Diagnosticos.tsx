import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { useGamification } from '@/contexts/GamificationContext';
import { useSupabaseAuth } from '@/hooks/useAuth';
import {
  SURVEYS_DATA,
  FACTOR_DETAILS,
  getScoreInterpretation,
  calculateScores,
  PermaFactor,
} from '@/lib/diagnostics-data';
import { canAccessSurvey } from '@/lib/diagnostic-access';
import DiagnosticChatbot, { DIAGNOSTIC_AVATARS } from '@/components/diagnostics/DiagnosticChatbot';
import DiagnosticAvatarCards from '@/components/diagnostics/DiagnosticAvatarCards';
import {
  COPSOQ_SURVEY,
  COPSOQ_FACTORS,
  COPSOQ_SCALES,
  COPSOQ_QUESTIONS,
  calculateCopsoqScores,
  getCopsoqRiskLevel,
  getCopsoqPriorityFactors,
  CopsoqFactor,
  CopsoqScaleType,
} from '@/lib/copsoq-data';
import { DiagnosticResult } from '@/lib/types';
import {
  ClipboardList, Brain, Heart, Users, Activity, Target, Trophy,
  ChevronRight, ChevronLeft, Clock, Sparkles, Play, CheckCircle, Lock,
  Sun, Zap, ArrowRight, BarChart3, TrendingUp, Award, X, Info,
  RefreshCw, Calendar, Star, Shield, AlertTriangle, Settings, Smile
} from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  Cell
} from 'recharts';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

// Icon mapping
const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Heart, Brain, Target, Activity, Sun, Zap, Trophy, Users, ClipboardList, 
  Shield, AlertTriangle, Settings, Award, Smile,
};

// Answer scale options (PERMA)
const SCALE_OPTIONS = [
  { value: 1, label: 'Nunca', color: 'bg-red-500' },
  { value: 2, label: 'Raramente', color: 'bg-orange-500' },
  { value: 3, label: 'Às vezes', color: 'bg-yellow-500' },
  { value: 4, label: 'Frequentemente', color: 'bg-green-500' },
  { value: 5, label: 'Sempre', color: 'bg-emerald-500' },
];

// Combined surveys list
// Combined surveys list (unfiltered — filtering happens per-role in the component)
const ALL_SURVEYS_UNFILTERED = [...SURVEYS_DATA, COPSOQ_SURVEY];

// Survey Card Component
const SurveyCard = ({ survey, isCompleted, lastResult }: { 
  survey: typeof SURVEYS_DATA[0]; 
  isCompleted: boolean;
  lastResult?: DiagnosticResult;
}) => {
  const navigate = useNavigate();
  const IconComponent = ICON_MAP[survey.icon] || Heart;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      onClick={() => navigate(`/diagnosticos/${survey.id}`)}
      className={`group relative bg-card p-6 rounded-2xl border transition-all duration-300 cursor-pointer
        ${isCompleted 
          ? 'border-perma-m/30 bg-gradient-to-br from-card to-perma-m/5' 
          : 'border-border hover:border-primary/30 card-interactive'
        }`}
    >
      {/* Completion Badge */}
      {isCompleted && (
        <div className="absolute -top-2 -right-2 bg-perma-m text-background text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1 shadow-lg">
          <CheckCircle className="h-3 w-3" />
          COMPLETO
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-xl ${survey.bgColor} ${survey.color}`}>
          <IconComponent className="h-6 w-6" />
        </div>
        <div className="flex items-center gap-1 text-xp">
          <Sparkles className="h-3 w-3" />
          <span className="text-xs font-bold">{survey.xpReward} XP</span>
        </div>
      </div>

      {/* Content */}
      <h3 className={`font-bold text-lg mb-2 text-foreground group-hover:text-primary transition-colors font-display`}>
        {survey.title}
      </h3>
      <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
        {survey.description}
      </p>

      {/* Last Score */}
      {lastResult && (
        <div className="mb-4 p-3 rounded-lg bg-secondary/50">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Último resultado</span>
            <span className="font-bold text-foreground">{lastResult.overallScore.toFixed(1)}/5.0</span>
          </div>
          <Progress value={(lastResult.overallScore / 5) * 100} className="h-1.5 mt-2" />
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-border">
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {survey.duration}
          </span>
          <span className="flex items-center gap-1">
            <ClipboardList className="h-3 w-3" />
            {survey.questions.length} perguntas
          </span>
        </div>
        <div className={`h-8 w-8 rounded-full flex items-center justify-center transition-all
          ${isCompleted 
            ? 'bg-perma-m/20 text-perma-m' 
            : 'bg-secondary text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground'
          }`}>
          {isCompleted ? <RefreshCw className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </div>
      </div>
    </motion.div>
  );
};

// Question Component
const QuestionView = ({
  question,
  index,
  total,
  currentAnswer,
  onAnswer,
}: {
  question: { id: string; text: string; factor: PermaFactor };
  index: number;
  total: number;
  currentAnswer?: number;
  onAnswer: (value: number) => void;
}) => {
  const factorInfo = FACTOR_DETAILS[question.factor];

  return (
    <motion.div
      key={question.id}
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      className="space-y-8"
    >
      {/* Progress */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Questão {index + 1} de {total}</span>
          <span className={`font-bold ${factorInfo.color}`}>{factorInfo.name}</span>
        </div>
        <Progress value={((index + 1) / total) * 100} className="h-2" />
      </div>

      {/* Question */}
      <div className="text-center py-8">
        <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${factorInfo.bgColor} ${factorInfo.color} mb-6`}>
          {React.createElement(ICON_MAP[factorInfo.icon] || Heart, { className: 'h-4 w-4' })}
          <span className="text-sm font-medium">{factorInfo.name}</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-foreground font-display leading-relaxed">
          {question.text}
        </h2>
      </div>

      {/* Answer Options */}
      <div className="grid grid-cols-5 gap-2 md:gap-4">
        {SCALE_OPTIONS.map((option) => (
          <motion.button
            key={option.value}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onAnswer(option.value)}
            className={`flex flex-col items-center gap-2 p-4 md:p-6 rounded-2xl border-2 transition-all duration-300 ${
              currentAnswer === option.value
                ? `${option.color} border-transparent text-white shadow-lg`
                : 'bg-card border-border hover:border-muted-foreground/50'
            }`}
          >
            <span className={`text-2xl md:text-3xl font-bold ${currentAnswer === option.value ? 'text-white' : 'text-foreground'}`}>
              {option.value}
            </span>
            <span className={`text-[10px] md:text-xs font-medium ${currentAnswer === option.value ? 'text-white/90' : 'text-muted-foreground'}`}>
              {option.label}
            </span>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
};

// Report Component
const DiagnosticReport = ({
  result,
  survey,
  onClose,
  onRetake,
}: {
  result: DiagnosticResult;
  survey: typeof SURVEYS_DATA[0];
  onClose: () => void;
  onRetake: () => void;
}) => {
  const overallInterpretation = getScoreInterpretation(result.overallScore);

  // Prepare radar chart data
  const radarData = (Object.keys(FACTOR_DETAILS) as PermaFactor[]).map((factor) => ({
    factor: FACTOR_DETAILS[factor].name.split(' ')[0],
    fullName: FACTOR_DETAILS[factor].name,
    score: result.scores[factor],
    fullMark: 5,
  }));

  // Find strengths and areas for improvement
  const sortedFactors = (Object.keys(result.scores) as PermaFactor[])
    .filter(f => result.scores[f] > 0)
    .sort((a, b) => result.scores[b] - result.scores[a]);
  
  const strengths = sortedFactors.slice(0, 2);
  const improvements = sortedFactors.slice(-2).reverse();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground font-display mb-2">
            Seu Relatório PERMA+V
          </h2>
          <p className="text-muted-foreground">
            Realizado em {format(parseISO(result.date), "d 'de' MMMM 'de' yyyy", { locale: ptBR })}
          </p>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-5 w-5" />
        </Button>
      </div>

      {/* Overall Score */}
      <Card className={`p-6 ${overallInterpretation.bgColor} border-none`}>
        <div className="flex items-center gap-6">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-card flex items-center justify-center shadow-lg">
              <span className={`text-3xl font-bold ${overallInterpretation.color}`}>
                {result.overallScore.toFixed(1)}
              </span>
            </div>
            <div className="absolute -bottom-2 -right-2 bg-card rounded-full p-1.5 shadow-md">
              <Star className={`h-5 w-5 ${overallInterpretation.color}`} />
            </div>
          </div>
          <div className="flex-1">
            <h3 className={`text-xl font-bold ${overallInterpretation.color} mb-1`}>
              {overallInterpretation.label}
            </h3>
            <p className="text-foreground/80 text-sm">
              {overallInterpretation.description}
            </p>
          </div>
        </div>
      </Card>

      {/* Radar Chart */}
      <Card className="p-6 bg-card border-border">
        <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-primary" />
          Perfil PERMA+V
        </h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData} margin={{ top: 20, right: 30, bottom: 20, left: 30 }}>
              <PolarGrid stroke="hsl(var(--border))" />
              <PolarAngleAxis 
                dataKey="factor" 
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
              />
              <PolarRadiusAxis 
                angle={30} 
                domain={[0, 5]} 
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
              />
              <Radar
                name="Score"
                dataKey="score"
                stroke="hsl(var(--primary))"
                fill="hsl(var(--primary))"
                fillOpacity={0.3}
                strokeWidth={2}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Factor Breakdown */}
      <Card className="p-6 bg-card border-border">
        <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
          <Activity className="h-5 w-5 text-primary" />
          Detalhamento por Dimensão
        </h3>
        <div className="space-y-4">
          {(Object.keys(FACTOR_DETAILS) as PermaFactor[]).map((factor) => {
            const score = result.scores[factor];
            if (score === 0) return null;
            const interpretation = getScoreInterpretation(score);
            const details = FACTOR_DETAILS[factor];
            const IconComp = ICON_MAP[details.icon] || Heart;

            return (
              <div key={factor} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`p-1.5 rounded-lg ${details.bgColor}`}>
                      <IconComp className={`h-4 w-4 ${details.color}`} />
                    </div>
                    <span className="font-medium text-foreground">{details.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-bold ${interpretation.color}`}>
                      {score.toFixed(1)}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${interpretation.bgColor} ${interpretation.color}`}>
                      {interpretation.label}
                    </span>
                  </div>
                </div>
                <Progress value={(score / 5) * 100} className="h-2" />
              </div>
            );
          })}
        </div>
      </Card>

      {/* Strengths & Improvements */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Strengths */}
        <Card className="p-6 bg-gradient-to-br from-emerald-500/10 to-card border-emerald-500/30">
          <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
            <Award className="h-5 w-5 text-emerald-500" />
            Suas Forças
          </h3>
          <div className="space-y-3">
            {strengths.map((factor) => {
              const details = FACTOR_DETAILS[factor];
              const IconComp = ICON_MAP[details.icon] || Heart;
              return (
                <div key={factor} className="flex items-start gap-3 p-3 rounded-lg bg-card/50">
                  <div className={`p-2 rounded-lg ${details.bgColor}`}>
                    <IconComp className={`h-5 w-5 ${details.color}`} />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{details.name}</p>
                    <p className="text-xs text-muted-foreground">{details.tips[0]}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Areas for Growth */}
        <Card className="p-6 bg-gradient-to-br from-amber-500/10 to-card border-amber-500/30">
          <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-amber-500" />
            Áreas de Crescimento
          </h3>
          <div className="space-y-3">
            {improvements.map((factor) => {
              const details = FACTOR_DETAILS[factor];
              const IconComp = ICON_MAP[details.icon] || Heart;
              return (
                <div key={factor} className="flex items-start gap-3 p-3 rounded-lg bg-card/50">
                  <div className={`p-2 rounded-lg ${details.bgColor}`}>
                    <IconComp className={`h-5 w-5 ${details.color}`} />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{details.name}</p>
                    <p className="text-xs text-muted-foreground">{details.tips[0]}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Recommendations */}
      <Card className="p-6 bg-card border-border">
        <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
          <Info className="h-5 w-5 text-primary" />
          Recomendações Personalizadas
        </h3>
        <div className="space-y-3">
          {overallInterpretation.recommendations.map((rec, i) => (
            <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50">
              <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-bold text-primary">{i + 1}</span>
              </div>
              <p className="text-sm text-foreground">{rec}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Actions */}
      <div className="flex gap-4">
        <Button variant="outline" onClick={onClose} className="flex-1">
          <ChevronLeft className="h-4 w-4 mr-2" />
          Voltar
        </Button>
        <Button onClick={onRetake} className="flex-1">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refazer Diagnóstico
        </Button>
      </div>

      {/* Scientific Basis */}
      <div className="text-center pt-4 border-t border-border">
        <p className="text-xs text-muted-foreground">
          {survey.scientificBasis}
        </p>
        <p className="text-xs text-muted-foreground mt-1 italic">
          {survey.reference}
        </p>
      </div>
    </motion.div>
  );
};

// Survey Taking Component
const SurveyTaker = ({
  survey,
  onComplete,
  onCancel,
}: {
  survey: typeof SURVEYS_DATA[0];
  onComplete: (result: DiagnosticResult) => void;
  onCancel: () => void;
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [startTime] = useState(Date.now());
  const [showComplete, setShowComplete] = useState(false);

  const currentQuestion = survey.questions[currentIndex];
  const isLastQuestion = currentIndex === survey.questions.length - 1;
  const canGoBack = currentIndex > 0;
  const hasAnswer = answers[currentQuestion.id] !== undefined;

  const handleAnswer = (value: number) => {
    setAnswers(prev => ({ ...prev, [currentQuestion.id]: value }));
    
    // Auto-advance after short delay
    setTimeout(() => {
      if (!isLastQuestion) {
        setCurrentIndex(prev => prev + 1);
      }
    }, 300);
  };

  const handleComplete = () => {
    const timeSpent = Math.round((Date.now() - startTime) / 1000);
    const { scores, overallScore } = calculateScores(answers, survey.questions);
    
    const result: DiagnosticResult = {
      id: `${survey.id}-${Date.now()}`,
      surveyId: survey.id,
      date: new Date().toISOString(),
      scores,
      overallScore,
      answers,
      timeSpent,
    };

    setShowComplete(true);
    setTimeout(() => onComplete(result), 2000);
  };

  if (showComplete) {
    return (
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-center py-16"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', delay: 0.2 }}
          className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-perma-m to-perma-p flex items-center justify-center shadow-glow-lg"
        >
          <Sparkles className="w-12 h-12 text-white" />
        </motion.div>
        <h3 className="text-2xl font-bold text-foreground mb-2 font-display">Diagnóstico Completo!</h3>
        <p className="text-muted-foreground mb-4">Preparando seu relatório personalizado...</p>
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-xp/20 rounded-full border border-xp/40">
          <Sparkles className="w-5 h-5 text-xp" />
          <span className="font-bold text-xp">+{survey.xpReward} XP</span>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={onCancel}>
          <X className="h-5 w-5 mr-2" />
          Sair
        </Button>
        <div className="text-sm text-muted-foreground">
          {Math.round(((currentIndex + 1) / survey.questions.length) * 100)}% completo
        </div>
      </div>

      {/* Question */}
      <AnimatePresence mode="wait">
        <QuestionView
          key={currentQuestion.id}
          question={currentQuestion}
          index={currentIndex}
          total={survey.questions.length}
          currentAnswer={answers[currentQuestion.id]}
          onAnswer={handleAnswer}
        />
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex justify-between pt-4">
        <Button
          variant="outline"
          onClick={() => setCurrentIndex(prev => prev - 1)}
          disabled={!canGoBack}
        >
          <ChevronLeft className="h-4 w-4 mr-2" />
          Anterior
        </Button>

        {isLastQuestion ? (
          <Button
            onClick={handleComplete}
            disabled={!hasAnswer}
            className="bg-gradient-to-r from-perma-m to-perma-p hover:opacity-90"
          >
            Ver Resultado
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        ) : (
          <Button
            onClick={() => setCurrentIndex(prev => prev + 1)}
            disabled={!hasAnswer}
          >
            Próxima
            <ChevronRight className="h-4 w-4 ml-2" />
          </Button>
        )}
      </div>
    </div>
  );
};

// ============================================
// COPSOQ QUESTION COMPONENT
// ============================================
const CopsoqQuestionView = ({
  question,
  index,
  total,
  currentAnswer,
  onAnswer,
}: {
  question: typeof COPSOQ_QUESTIONS[0];
  index: number;
  total: number;
  currentAnswer?: number;
  onAnswer: (value: number) => void;
}) => {
  const factorInfo = COPSOQ_FACTORS[question.factor];
  const scaleOptions = COPSOQ_SCALES[question.scaleType];
  const IconComp = ICON_MAP[factorInfo.icon] || Heart;

  return (
    <motion.div
      key={question.id}
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      className="space-y-8"
    >
      {/* Progress */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Questão {index + 1} de {total}</span>
          <span className={`font-bold ${factorInfo.color}`}>{factorInfo.shortName}</span>
        </div>
        <Progress value={((index + 1) / total) * 100} className="h-2" />
      </div>

      {/* Question */}
      <div className="text-center py-8">
        <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${factorInfo.bgColor} ${factorInfo.color} mb-6`}>
          <IconComp className="h-4 w-4" />
          <span className="text-sm font-medium">{factorInfo.shortName}</span>
        </div>
        <h2 className="text-xl md:text-2xl font-bold text-foreground font-display leading-relaxed">
          {question.text}
        </h2>
        <p className="text-xs text-muted-foreground mt-2">
          Dimensão original: {question.originalDimension}
        </p>
      </div>

      {/* Answer Options - Adapts to scale type */}
      <div className="grid grid-cols-5 gap-2 md:gap-3">
        {scaleOptions.map((option) => (
          <motion.button
            key={option.value}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onAnswer(option.value)}
            className={`flex flex-col items-center gap-2 p-3 md:p-4 rounded-xl border-2 transition-all duration-300 ${
              currentAnswer === option.value
                ? `${option.color} border-transparent text-white shadow-lg`
                : 'bg-card border-border hover:border-muted-foreground/50'
            }`}
          >
            <span className={`text-xl md:text-2xl font-bold ${currentAnswer === option.value ? 'text-white' : 'text-foreground'}`}>
              {option.value}
            </span>
            <span className={`text-[9px] md:text-[10px] font-medium text-center leading-tight ${currentAnswer === option.value ? 'text-white/90' : 'text-muted-foreground'}`}>
              {option.label}
            </span>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
};

// ============================================
// COPSOQ REPORT COMPONENT
// ============================================
const CopsoqReport = ({
  result,
  onClose,
  onRetake,
}: {
  result: DiagnosticResult;
  onClose: () => void;
  onRetake: () => void;
}) => {
  // Recalculate scores with COPSOQ-specific logic
  const { scores, riskScores, overallScore, overallRiskScore } = calculateCopsoqScores(result.answers);
  const overallRisk = getCopsoqRiskLevel(overallRiskScore);
  const priorityFactors = getCopsoqPriorityFactors(riskScores);

  // Prepare radar chart data
  const radarData = (Object.keys(COPSOQ_FACTORS) as CopsoqFactor[]).map((factor) => ({
    factor: COPSOQ_FACTORS[factor].shortName,
    fullName: COPSOQ_FACTORS[factor].name,
    // For visualization, invert risk scores for positive factors
    score: scores[factor] || 0,
    riskScore: riskScores[factor] || 0,
    fullMark: 5,
  }));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 rounded-lg bg-blue-500/20">
              <ClipboardList className="h-5 w-5 text-blue-500" />
            </div>
            <span className="text-xs font-bold text-blue-500 uppercase tracking-widest">
              COPSOQ III BRASIL
            </span>
          </div>
          <h2 className="text-2xl font-bold text-foreground font-display mb-1">
            Relatório de Riscos Psicossociais
          </h2>
          <p className="text-muted-foreground text-sm">
            Realizado em {format(parseISO(result.date), "d 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR })}
          </p>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-5 w-5" />
        </Button>
      </div>

      {/* Overall Risk Score */}
      <Card className={`p-6 ${overallRisk.bgColor} border-none`}>
        <div className="flex items-center gap-6">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-card flex items-center justify-center shadow-lg">
              <span className={`text-3xl font-bold ${overallRisk.color}`}>
                {overallScore.toFixed(1)}
              </span>
            </div>
            <div className="absolute -bottom-2 -right-2 bg-card rounded-full p-1.5 shadow-md">
              <Shield className={`h-5 w-5 ${overallRisk.color}`} />
            </div>
          </div>
          <div className="flex-1">
            <h3 className={`text-xl font-bold ${overallRisk.color} mb-1`}>
              {overallRisk.label}
            </h3>
            <p className="text-foreground/80 text-sm mb-2">
              {overallRisk.description}
            </p>
            <p className="text-xs text-muted-foreground">
              <strong>Ação recomendada:</strong> {overallRisk.action}
            </p>
          </div>
        </div>
      </Card>

      {/* Radar Chart */}
      <Card className="p-6 bg-card border-border">
        <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-blue-500" />
          Perfil de Riscos Psicossociais
        </h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData} margin={{ top: 20, right: 30, bottom: 20, left: 30 }}>
              <PolarGrid stroke="hsl(var(--border))" />
              <PolarAngleAxis 
                dataKey="factor" 
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
              />
              <PolarRadiusAxis 
                angle={30} 
                domain={[0, 5]} 
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
              />
              <Radar
                name="Score"
                dataKey="riskScore"
                stroke="hsl(var(--destructive))"
                fill="hsl(var(--destructive))"
                fillOpacity={0.3}
                strokeWidth={2}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <p className="text-xs text-muted-foreground text-center mt-2">
          * Valores mais altos indicam maior exposição a riscos psicossociais
        </p>
      </Card>

      {/* Factor Breakdown */}
      <Card className="p-6 bg-card border-border">
        <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
          <Activity className="h-5 w-5 text-blue-500" />
          Análise por Fator (7 Fatores Validados)
        </h3>
        <div className="space-y-4">
          {priorityFactors.map(({ factor, score, risk }) => {
            const info = COPSOQ_FACTORS[factor];
            const IconComp = ICON_MAP[info.icon] || Heart;

            return (
              <div key={factor} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`p-1.5 rounded-lg ${info.bgColor}`}>
                      <IconComp className={`h-4 w-4 ${info.color}`} />
                    </div>
                    <div>
                      <span className="font-medium text-foreground text-sm">{info.shortName}</span>
                      <span className="text-xs text-muted-foreground ml-2">(α={info.alphaChronbach})</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-bold ${risk.color}`}>
                      {score.toFixed(1)}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${risk.bgColor} ${risk.color}`}>
                      {risk.label}
                    </span>
                  </div>
                </div>
                <Progress value={(score / 5) * 100} className="h-2" />
                <p className="text-xs text-muted-foreground">{info.description}</p>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Priority Interventions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* High Risk Areas */}
        <Card className="p-6 bg-gradient-to-br from-red-500/10 to-card border-red-500/30">
          <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            Áreas Prioritárias
          </h3>
          <div className="space-y-3">
            {priorityFactors.slice(0, 3).map(({ factor, risk }) => {
              const info = COPSOQ_FACTORS[factor];
              const IconComp = ICON_MAP[info.icon] || Heart;
              return (
                <div key={factor} className="flex items-start gap-3 p-3 rounded-lg bg-card/50">
                  <div className={`p-2 rounded-lg ${info.bgColor}`}>
                    <IconComp className={`h-5 w-5 ${info.color}`} />
                  </div>
                  <div>
                    <p className="font-medium text-foreground text-sm">{info.name}</p>
                    <p className="text-xs text-muted-foreground">{info.interpretation.high}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Protective Factors */}
        <Card className="p-6 bg-gradient-to-br from-emerald-500/10 to-card border-emerald-500/30">
          <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
            <Shield className="h-5 w-5 text-emerald-500" />
            Fatores Protetivos
          </h3>
          <div className="space-y-3">
            {priorityFactors.slice(-3).reverse().map(({ factor, risk }) => {
              const info = COPSOQ_FACTORS[factor];
              const IconComp = ICON_MAP[info.icon] || Heart;
              return (
                <div key={factor} className="flex items-start gap-3 p-3 rounded-lg bg-card/50">
                  <div className={`p-2 rounded-lg ${info.bgColor}`}>
                    <IconComp className={`h-5 w-5 ${info.color}`} />
                  </div>
                  <div>
                    <p className="font-medium text-foreground text-sm">{info.name}</p>
                    <p className="text-xs text-muted-foreground">{info.interpretation.low}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Actions */}
      <div className="flex gap-4">
        <Button variant="outline" onClick={onClose} className="flex-1">
          <ChevronLeft className="h-4 w-4 mr-2" />
          Voltar
        </Button>
        <Button onClick={onRetake} className="flex-1">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refazer Diagnóstico
        </Button>
      </div>

      {/* Scientific Basis */}
      <Card className="p-4 bg-secondary/30 border-border">
        <h4 className="font-bold text-foreground text-sm mb-2 flex items-center gap-2">
          <Info className="h-4 w-4 text-blue-500" />
          Fundamentação Científica
        </h4>
        <p className="text-xs text-muted-foreground whitespace-pre-line">
          {COPSOQ_SURVEY.scientificBasis}
        </p>
        <p className="text-xs text-muted-foreground mt-2 italic">
          {COPSOQ_SURVEY.reference}
        </p>
      </Card>
    </motion.div>
  );
};

// ============================================
// COPSOQ SURVEY TAKER
// ============================================
const CopsoqSurveyTaker = ({
  onComplete,
  onCancel,
}: {
  onComplete: (result: DiagnosticResult) => void;
  onCancel: () => void;
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [startTime] = useState(Date.now());
  const [showComplete, setShowComplete] = useState(false);

  const questions = COPSOQ_QUESTIONS;
  const currentQuestion = questions[currentIndex];
  const isLastQuestion = currentIndex === questions.length - 1;
  const canGoBack = currentIndex > 0;
  const hasAnswer = answers[currentQuestion.id] !== undefined;

  const handleAnswer = (value: number) => {
    setAnswers(prev => ({ ...prev, [currentQuestion.id]: value }));
    
    // Auto-advance after short delay
    setTimeout(() => {
      if (!isLastQuestion) {
        setCurrentIndex(prev => prev + 1);
      }
    }, 300);
  };

  const handleComplete = () => {
    const timeSpent = Math.round((Date.now() - startTime) / 1000);
    const { scores, overallScore } = calculateCopsoqScores(answers);
    
    // Convert COPSOQ scores to compatible format
    const result: DiagnosticResult = {
      id: `copsoq-iii-${Date.now()}`,
      surveyId: 'copsoq-iii',
      date: new Date().toISOString(),
      scores: scores as unknown as Record<string, number>,
      overallScore,
      answers,
      timeSpent,
    };

    setShowComplete(true);
    setTimeout(() => onComplete(result), 2000);
  };

  if (showComplete) {
    return (
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-center py-16"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', delay: 0.2 }}
          className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-glow-lg"
        >
          <ClipboardList className="w-12 h-12 text-white" />
        </motion.div>
        <h3 className="text-2xl font-bold text-foreground mb-2 font-display">Avaliação COPSOQ Completa!</h3>
        <p className="text-muted-foreground mb-4">Gerando relatório de riscos psicossociais...</p>
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-xp/20 rounded-full border border-xp/40">
          <Sparkles className="w-5 h-5 text-xp" />
          <span className="font-bold text-xp">+{COPSOQ_SURVEY.xpReward} XP</span>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={onCancel}>
          <X className="h-5 w-5 mr-2" />
          Sair
        </Button>
        <div className="text-sm text-muted-foreground">
          {Math.round(((currentIndex + 1) / questions.length) * 100)}% completo
        </div>
      </div>

      {/* Question */}
      <AnimatePresence mode="wait">
        <CopsoqQuestionView
          key={currentQuestion.id}
          question={currentQuestion}
          index={currentIndex}
          total={questions.length}
          currentAnswer={answers[currentQuestion.id]}
          onAnswer={handleAnswer}
        />
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex justify-between pt-4">
        <Button
          variant="outline"
          onClick={() => setCurrentIndex(prev => prev - 1)}
          disabled={!canGoBack}
        >
          <ChevronLeft className="h-4 w-4 mr-2" />
          Anterior
        </Button>

        {isLastQuestion ? (
          <Button
            onClick={handleComplete}
            disabled={!hasAnswer}
            className="bg-gradient-to-r from-blue-500 to-blue-700 hover:opacity-90"
          >
            Ver Resultado
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        ) : (
          <Button
            onClick={() => setCurrentIndex(prev => prev + 1)}
            disabled={!hasAnswer}
          >
            Próxima
            <ChevronRight className="h-4 w-4 ml-2" />
          </Button>
        )}
      </div>
    </div>
  );
};

// Main Diagnostics Page
export const Diagnosticos = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { diagnosticResults, saveDiagnosticResult, addXp, addBadge } = useGamification();
  const { user } = useSupabaseAuth();
  
  // Role-based survey filtering
  const ALL_SURVEYS = useMemo(() => {
    if (!user?.role) return ALL_SURVEYS_UNFILTERED;
    return ALL_SURVEYS_UNFILTERED.filter(s => canAccessSurvey(user.role, s.id));
  }, [user?.role]);

  const [activeSurvey, setActiveSurvey] = useState<any>(null);
  const [showReport, setShowReport] = useState<DiagnosticResult | null>(null);
  const [isTaking, setIsTaking] = useState(false);
  const [isCopsoq, setIsCopsoq] = useState(false);
  const [chatbotSurveyId, setChatbotSurveyId] = useState<string | null>(null);

  // Handle URL parameter
  useEffect(() => {
    if (id) {
      // Enforce role-based access at URL level
      if (user?.role && !canAccessSurvey(user.role, id)) {
        navigate('/diagnosticos', { replace: true });
        return;
      }

      // Check if it's COPSOQ
      if (id === 'copsoq-iii') {
        setActiveSurvey(COPSOQ_SURVEY as any);
        setIsCopsoq(true);
        const lastResult = diagnosticResults
          .filter(r => r.surveyId === 'copsoq-iii')
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
        
        if (lastResult) {
          setShowReport(lastResult);
        } else {
          setIsTaking(true);
        }
      } else {
        const survey = SURVEYS_DATA.find(s => s.id === id);
        if (survey) {
          setActiveSurvey(survey);
          setIsCopsoq(false);
          const lastResult = diagnosticResults
            .filter(r => r.surveyId === id)
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
          
          if (lastResult) {
            setShowReport(lastResult);
          } else {
            setIsTaking(true);
          }
        }
      }
    } else {
      setActiveSurvey(null);
      setShowReport(null);
      setIsTaking(false);
      setIsCopsoq(false);
    }
  }, [id, diagnosticResults, user?.role, navigate]);

  const handleComplete = (result: DiagnosticResult) => {
    const survey = ALL_SURVEYS_UNFILTERED.find(s => s.id === result.surveyId);
    if (survey) {
      saveDiagnosticResult(result);
      addXp(survey.xpReward, `Diagnóstico: ${survey.title}`);
      
      // Award badge for first diagnostic
      if (diagnosticResults.filter(r => r.surveyId === result.surveyId).length === 0) {
        addBadge('b2');
      }
    }
    setShowReport(result);
    setIsTaking(false);
  };

  const handleRetake = () => {
    setShowReport(null);
    setIsTaking(true);
  };

  const getLastResult = (surveyId: string) => {
    return diagnosticResults
      .filter(r => r.surveyId === surveyId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
  };

  const completedSurveys = ALL_SURVEYS.filter(s => 
    diagnosticResults.some(r => r.surveyId === s.id)
  ).length;

  // Chatbot mode — enforce role access
  const handleSelectChatbot = (surveyId: string) => {
    if (user?.role && !canAccessSurvey(user.role, surveyId)) return;
    setChatbotSurveyId(surveyId);
  };

  const chatbotAvatar = chatbotSurveyId
    ? DIAGNOSTIC_AVATARS.find(a => a.surveyId === chatbotSurveyId)
    : null;

  if (chatbotAvatar) {
    return (
      <div className="pb-20 md:pb-0">
        <DiagnosticChatbot
          avatar={chatbotAvatar}
          onBack={() => setChatbotSurveyId(null)}
        />
      </div>
    );
  }

  // Survey detail view
  if (activeSurvey) {
    return (
      <div className="space-y-6 animate-fade-in pb-20 md:pb-0">
        {/* Header */}
        <div className="relative bg-gradient-to-br from-card to-secondary rounded-3xl p-8 border border-border overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />
          
          <div className="relative z-10">
            <Button variant="ghost" onClick={() => navigate('/diagnosticos')} className="mb-4 -ml-2">
              <ChevronLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>
            
            <div className="flex items-center gap-3 mb-2">
              <div className={`p-3 rounded-xl ${activeSurvey.bgColor} ${activeSurvey.color}`}>
                {React.createElement(ICON_MAP[activeSurvey.icon] || Heart, { className: 'h-6 w-6' })}
              </div>
              <div className="flex items-center gap-2 text-xp">
                <Sparkles className="h-4 w-4" />
                <span className="text-sm font-bold">{activeSurvey.xpReward} XP</span>
              </div>
            </div>
            
            <h1 className="text-3xl font-bold text-foreground mb-2 font-display">
              {activeSurvey.title}
            </h1>
            <p className="text-muted-foreground max-w-2xl">
              {activeSurvey.longDescription}
            </p>
          </div>
        </div>

        {/* Content */}
        <Card className="p-6 md:p-8 bg-card border-border">
          {isTaking ? (
            isCopsoq ? (
              <CopsoqSurveyTaker
                onComplete={handleComplete}
                onCancel={() => navigate('/diagnosticos')}
              />
            ) : (
              <SurveyTaker
                survey={activeSurvey}
                onComplete={handleComplete}
                onCancel={() => navigate('/diagnosticos')}
              />
            )
          ) : showReport ? (
            isCopsoq ? (
              <CopsoqReport
                result={showReport}
                onClose={() => navigate('/diagnosticos')}
                onRetake={handleRetake}
              />
            ) : (
              <DiagnosticReport
                result={showReport}
                survey={activeSurvey}
                onClose={() => navigate('/diagnosticos')}
                onRetake={handleRetake}
              />
            )
          ) : (
            <div className="text-center py-12">
              <div className={`w-20 h-20 mx-auto mb-6 rounded-2xl ${activeSurvey.bgColor} flex items-center justify-center`}>
                {React.createElement(ICON_MAP[activeSurvey.icon] || Heart, { className: `h-10 w-10 ${activeSurvey.color}` })}
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2 font-display">Pronto para começar?</h3>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                Reserve {activeSurvey.duration} de atenção. Responda com sinceridade para obter resultados precisos.
              </p>
              <div className="flex items-center justify-center gap-4 mb-8 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {activeSurvey.duration}
                </span>
                <span className="flex items-center gap-1">
                  <ClipboardList className="h-4 w-4" />
                  {activeSurvey.questions.length} perguntas
                </span>
              </div>
              <Button size="lg" onClick={() => setIsTaking(true)} className="px-8">
                <Play className="h-5 w-5 mr-2" />
                Iniciar Diagnóstico
              </Button>
            </div>
          )}
        </Card>
      </div>
    );
  }

  // Main list view
  return (
    <div className="space-y-8 animate-fade-in pb-20 md:pb-0">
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
            Avaliações científicas para mapear seu bem-estar e descobrir oportunidades de florescimento.
          </p>

          {/* Progress */}
          <div className="mt-6 max-w-md">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted-foreground">Progresso Geral</span>
              <span className="font-bold text-foreground">{completedSurveys}/{ALL_SURVEYS.length} completos</span>
            </div>
            <Progress value={(completedSurveys / ALL_SURVEYS.length) * 100} className="h-2" />
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 bg-card border-border">
          <div className="flex items-center gap-2 mb-1">
            <Brain className="h-4 w-4 text-primary" />
            <span className="text-xs text-muted-foreground font-bold uppercase">Avaliações</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{ALL_SURVEYS.length}</p>
        </Card>
        <Card className="p-4 bg-card border-border">
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle className="h-4 w-4 text-perma-m" />
            <span className="text-xs text-muted-foreground font-bold uppercase">Completas</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{completedSurveys}</p>
        </Card>
        <Card className="p-4 bg-card border-border">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="h-4 w-4 text-xp" />
            <span className="text-xs text-muted-foreground font-bold uppercase">XP Disponível</span>
          </div>
          <p className="text-2xl font-bold text-xp">
            {ALL_SURVEYS.reduce((sum, s) => sum + s.xpReward, 0).toLocaleString()}
          </p>
        </Card>
        <Card className="p-4 bg-card border-border">
          <div className="flex items-center gap-2 mb-1">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground font-bold uppercase">Resultados</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{diagnosticResults.length}</p>
        </Card>
      </div>

      {/* 🤖 AI Chatbot Diagnostics — Premium Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/20 rounded-lg">
            <Brain className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground font-display">
              Diagnósticos com <span className="gradient-text-primary">IA Conversacional</span>
            </h2>
            <p className="text-sm text-muted-foreground">
              Converse com nossos avatares especializados — uma experiência guiada e empática
            </p>
          </div>
        </div>
        <DiagnosticAvatarCards onSelectSurvey={(surveyId) => setChatbotSurveyId(surveyId)} />
      </div>

      {/* Traditional Surveys Grid */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-foreground font-display flex items-center gap-2">
          <ClipboardList className="h-5 w-5 text-muted-foreground" />
          Formulários Tradicionais
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ALL_SURVEYS.map((survey) => (
            <SurveyCard
              key={survey.id}
              survey={survey as any}
              isCompleted={diagnosticResults.some(r => r.surveyId === survey.id)}
              lastResult={getLastResult(survey.id)}
            />
          ))}
        </div>
      </div>

      {/* Info Box */}
      <Card className="p-6 bg-gradient-to-r from-accent/10 to-primary/10 border-accent/20">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-accent/20 rounded-xl text-accent">
            <Brain className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-bold text-foreground mb-1">Baseado em Ciência</h3>
            <p className="text-sm text-muted-foreground">
              Todos os diagnósticos são validados cientificamente. Os chatbots utilizam IA generativa (Gemini 3.1 Pro) 
              com prompts estruturados via Tree of Thoughts para conduzir avaliações empáticas e precisas.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Diagnosticos;
