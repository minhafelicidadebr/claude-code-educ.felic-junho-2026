import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  Cell, PieChart, Pie,
} from 'recharts';
import {
  ArrowLeft, RefreshCw, Sparkles, Award, TrendingUp, TrendingDown,
  BarChart3, Activity, Info, Star, Brain, BookOpen, Shield, Heart,
  Target, Zap, Sun, Trophy, Download, ChevronRight, School,
  Lightbulb, Compass, MessageCircleHeart,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import {
  FACTOR_DETAILS, getScoreInterpretation, type PermaFactor,
} from '@/lib/diagnostics-data';
import { FIB_FACTOR_DETAILS, FIB_FACTOR_COLORS, getFibInterpretation, type FibFactor } from '@/lib/fib-escolar-data';
import { VIA_VIRTUES, VIA_QUESTIONS, getTopStrengths, VIA_REFERENCES } from '@/lib/via-data';
import type { DiagnosticAvatar } from './DiagnosticChatbot';
import { downloadDiagnosticPdf, type DiagnosticPdfInput } from '@/lib/diagnosticPdfGenerator';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

/** Campos comuns de virtude (VIA) e fator (PERMA) usados nos cards de destaque. */
type HighlightItem = { score?: number; fullName?: string; description?: string; tips?: string[] };

// ============================================
// TYPES
// ============================================
interface DiagnosticResultsDashboardProps {
  avatar: DiagnosticAvatar;
  scores: Record<string, number>;
  overallScore: number;
  answers: Record<string, number>;
  aiReport: string;
  xpReward: number;
  onBack: () => void;
  onRestart: () => void;
}

// ============================================
// CONSTANTS
// ============================================
const PERMA_COLORS = [
  'hsl(45, 100%, 60%)',   // P
  'hsl(25, 100%, 55%)',   // E
  'hsl(350, 90%, 60%)',   // R
  'hsl(160, 84%, 40%)',   // M
  'hsl(220, 90%, 60%)',   // A
  'hsl(130, 70%, 50%)',   // V
];

const FIB_COLORS_ARR = [
  FIB_FACTOR_COLORS.padrao_vida,
  FIB_FACTOR_COLORS.bem_estar,
  FIB_FACTOR_COLORS.satisfacao_escola,
];

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Heart, Brain, Target, Activity, Sun, Zap, Trophy, TrendingUp, School,
};

const SCORE_LEVELS = [
  { min: 1, max: 2.5, label: 'Em Desenvolvimento', color: 'text-red-400', bg: 'bg-red-500/20', emoji: '🌱' },
  { min: 2.5, max: 3.5, label: 'Moderado', color: 'text-yellow-400', bg: 'bg-yellow-500/20', emoji: '🌿' },
  { min: 3.5, max: 4.5, label: 'Desenvolvido', color: 'text-emerald-400', bg: 'bg-emerald-500/20', emoji: '🌳' },
  { min: 4.5, max: 5, label: 'Florescendo', color: 'text-green-400', bg: 'bg-green-500/20', emoji: '🌸' },
];

function getLevel(score: number) {
  return SCORE_LEVELS.find(l => score >= l.min && score <= l.max) || SCORE_LEVELS[0];
}

// ============================================
// ANIMATED SCORE RING
// ============================================
const ScoreRing: React.FC<{ score: number; max: number; size?: number; label?: string; color?: string }> = ({
  score, max, size = 120, label, color,
}) => {
  const percentage = (score / max) * 100;
  const radius = (size - 16) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  const level = getLevel(score);

  return (
    <div className="relative flex flex-col items-center">
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke="hsl(var(--border))" strokeWidth={8}
        />
        <motion.circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none"
          stroke={color || 'hsl(var(--primary))'}
          strokeWidth={8}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.8 }}
          className="text-2xl font-black text-foreground"
        >
          {score.toFixed(1)}
        </motion.span>
        <span className="text-[10px] text-muted-foreground">de {max}</span>
      </div>
      {label && (
        <span className={cn('text-xs font-bold mt-2', level.color)}>{label}</span>
      )}
    </div>
  );
};

// ============================================
// FACTOR BAR (animated horizontal)
// ============================================
const FactorBar: React.FC<{
  name: string; score: number; max: number; color: string; icon?: React.ReactNode; delay?: number;
}> = ({ name, score, max, color, icon, delay = 0 }) => {
  const pct = (score / max) * 100;
  const level = getLevel(score);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-sm font-semibold text-foreground">{name}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={cn('text-sm font-black', level.color)}>{score.toFixed(1)}</span>
          <span className={cn('text-[10px] px-2 py-0.5 rounded-full font-bold', level.bg, level.color)}>
            {level.emoji} {level.label}
          </span>
        </div>
      </div>
      <div className="h-3 rounded-full bg-secondary overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, delay: 0.2 + delay * 0.1, ease: 'easeOut' }}
          className="h-full rounded-full"
          style={{ background: `linear-gradient(90deg, ${color}, ${color}cc)` }}
        />
      </div>
    </div>
  );
};

// ============================================
// MAIN DASHBOARD
// ============================================
const DiagnosticResultsDashboard: React.FC<DiagnosticResultsDashboardProps> = ({
  avatar, scores, overallScore, answers, aiReport, xpReward, onBack, onRestart,
}) => {
  const isVia = avatar.surveyId === 'via-strengths';
  const isPerma = avatar.surveyId === 'perma-pro';
  const isFib = avatar.surveyId === 'fib-corp';
  const isCopsoq = avatar.surveyId === 'copsoq-iii';

  const VIA_COLORS: Record<string, string> = {
    sabedoria: 'hsl(220, 80%, 60%)',
    coragem: 'hsl(0, 75%, 55%)',
    humanidade: 'hsl(330, 70%, 60%)',
    justica: 'hsl(40, 85%, 55%)',
    temperanca: 'hsl(175, 65%, 45%)',
    transcendencia: 'hsl(270, 65%, 60%)',
  };

  // ---- FIB data ----
  const fibData = useMemo(() => {
    if (!isFib) return [];
    return (Object.keys(FIB_FACTOR_DETAILS) as FibFactor[])
      .filter(f => scores[f] !== undefined && scores[f] > 0)
      .map((f, i) => ({
        factor: FIB_FACTOR_DETAILS[f].shortName,
        fullName: FIB_FACTOR_DETAILS[f].name,
        score: scores[f],
        color: FIB_COLORS_ARR[i],
        icon: FIB_FACTOR_DETAILS[f].icon,
        tips: FIB_FACTOR_DETAILS[f].tips,
        description: FIB_FACTOR_DETAILS[f].description,
      }));
  }, [scores, isFib]);

  const fibSorted = useMemo(() => [...fibData].sort((a, b) => b.score - a.score), [fibData]);

  // ---- PERMA data ----
  const permaData = useMemo(() => {
    if (isVia || isFib) return [];
    return (Object.keys(FACTOR_DETAILS) as PermaFactor[])
      .filter(f => scores[f] > 0)
      .map((f, i) => ({
        factor: FACTOR_DETAILS[f].name.split(' ')[0],
        fullName: FACTOR_DETAILS[f].name,
        score: scores[f],
        color: PERMA_COLORS[i],
        icon: FACTOR_DETAILS[f].icon,
        tips: FACTOR_DETAILS[f].tips,
      }));
  }, [scores, isVia, isFib]);

  const permaSorted = useMemo(() => [...permaData].sort((a, b) => b.score - a.score), [permaData]);
  const strengths = permaSorted.slice(0, 2);
  const growth = permaSorted.slice(-2).reverse();

  // ---- VIA data ----
  const viaData = useMemo(() => {
    if (!isVia) return [];
    return VIA_VIRTUES.map(v => ({
      virtue: v.name.split(' ')[0],
      fullName: v.name,
      score: scores[v.id] || 0,
      color: VIA_COLORS[v.id] || 'hsl(var(--primary))',
      description: v.description,
      strengths: v.strengths,
    }));
  }, [scores, isVia]);

  const viaSorted = useMemo(() => [...viaData].sort((a, b) => b.score - a.score), [viaData]);
  const topVirtues = viaSorted.slice(0, 2);
  const growthVirtues = viaSorted.slice(-2).reverse();

  const topStrengths = useMemo(() => isVia ? getTopStrengths(answers, 5) : [], [answers, isVia]);

  // PDF export hooks (handler definido após surveyTitle/maxScore para evitar TDZ)
  const { user } = useSupabaseAuth();
  const [isExporting, setIsExporting] = React.useState(false);

  // Determine which data to use for charts
  const chartData = isFib ? fibData : isVia ? viaData : permaData;
  const maxScore = isFib ? 4 : 5;

  // Radar chart data
  const radarData = isFib
    ? fibData.map(f => ({ name: f.factor, score: f.score, fullMark: 4 }))
    : isVia
    ? viaData.map(v => ({ name: v.virtue, score: v.score, fullMark: 5 }))
    : permaData.map(p => ({ name: p.factor, score: p.score, fullMark: 5 }));

  // Bar chart data
  const barData = isFib
    ? fibData.map(f => ({ name: f.factor, score: f.score, fill: f.color }))
    : isVia
    ? viaData.map(v => ({ name: v.virtue, score: v.score, fill: v.color }))
    : permaData.map(p => ({ name: p.factor, score: p.score, fill: p.color }));

  const level = isFib ? getFibInterpretation(overallScore) : getLevel(overallScore);

  const surveyTitle = isVia ? 'Forças de Caráter VIA' : isPerma ? 'PERMA+V Profiler' : isFib ? 'FIB Escolar' : 'Diagnóstico';

  // ────────────── PDF EXPORT (master prompt: docs/ai/diagnostic-pdf-master-prompt.md) ──────────────
  const handleDownloadPdf = React.useCallback(async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const factorsForPdf = isFib
        ? fibData.map(f => ({ key: f.factor, name: f.fullName, description: f.description, score: f.score, tips: f.tips }))
        : isVia
        ? viaData.map(v => ({ key: v.virtue, name: v.fullName, description: v.description, score: v.score, tips: [] as string[] }))
        : permaData.map(p => ({ key: p.factor, name: p.fullName, description: FACTOR_DETAILS[p.factor as PermaFactor]?.description ?? '', score: p.score, tips: p.tips }));

      const references = isVia
        ? [{ author: 'Peterson, C. & Seligman, M. E. P.', year: 2004, title: 'Character Strengths and Virtues — VIA Classification' }]
        : isFib
        ? [
            { author: 'Furtado, S.', year: 2020, title: 'Felicidade Interna Bruta adaptada (FIB-T)' },
            { author: 'Centre for Bhutan Studies', year: 2012, title: 'Gross National Happiness Index' },
          ]
        : [
            { author: 'Butler, J. & Kern, M. L.', year: 2016, title: 'The PERMA-Profiler: A brief multidimensional measure of flourishing' },
            { author: 'Seligman, M. E. P.', year: 2011, title: 'Flourish: A visionary new understanding of happiness and well-being' },
          ];

      const input: DiagnosticPdfInput = {
        user: {
          fullName: user?.name || 'Você',
          email: user?.email || undefined,
          schoolName: user?.schoolId || undefined,
          userId: user?.id || 'anon',
        },
        avatar: {
          name: avatar.name,
          surveyId: avatar.surveyId,
          surveyTitle,
          methodology: isVia ? 'Peterson & Seligman (2004)' : isFib ? 'Furtado FIB-T (2020)' : 'Butler & Kern (2016)',
        },
        scores,
        overallScore,
        maxScore,
        factors: factorsForPdf,
        aiReport: aiReport || undefined,
        references,
        generatedAt: new Date(),
      };

      const filename = downloadDiagnosticPdf(input);

      if (user?.id) {
        supabase.from('audit_log').insert({
          user_id: user.id,
          action: 'export_diagnostic_pdf',
          resource: avatar.surveyId,
          metadata: {
            filename,
            survey_id: avatar.surveyId,
            avatar: avatar.name,
            overall_score: overallScore,
            generated_at: new Date().toISOString(),
            engine_version: 'diagnostic-pdf@1.0.0',
          },
        }).then(() => {});
      }

      toast.success('Relatório PDF gerado com sucesso! 🌻');
    } catch (err) {
      console.error('[diagnostic-pdf] export failed', err);
      toast.error('Não foi possível gerar o PDF. Tente novamente.');
    } finally {
      setIsExporting(false);
    }
  }, [isExporting, isFib, isVia, fibData, viaData, permaData, user, avatar, surveyTitle, scores, overallScore, maxScore, aiReport]);

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] md:h-[calc(100vh-6rem)] animate-fade-in">
      {/* ====== HEADER ====== */}
      <div className="flex-shrink-0 pb-3">
        <div className={cn('relative rounded-2xl p-4 border border-border bg-gradient-to-r', avatar.bgGradient)}>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" aria-label="Voltar" onClick={onBack}><ArrowLeft className="h-4 w-4" /></Button>
            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-primary/30">
              <img src={avatar.image} alt={avatar.name} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className={cn('font-bold font-display text-sm', avatar.color)}>
                Dashboard — {surveyTitle}
              </h2>
              <p className="text-[10px] text-muted-foreground">
                Relatório personalizado por {avatar.name} com IA
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="gap-1 text-xp border-xp/30">
                <Sparkles className="h-3 w-3" />+{xpReward} XP
              </Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownloadPdf}
                disabled={isExporting}
                className="gap-1 text-xs border-primary/40 hover:bg-primary/10"
                aria-label="Baixar relatório PDF"
              >
                <Download className={cn('h-3 w-3', isExporting && 'animate-pulse')} />
                <span className="hidden sm:inline">{isExporting ? 'Gerando…' : 'Baixar PDF'}</span>
              </Button>
              <Button variant="ghost" size="sm" onClick={onRestart} className="gap-1 text-xs">
                <RefreshCw className="h-3 w-3" /> Refazer
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* ====== SCROLLABLE CONTENT ====== */}
      <ScrollArea className="flex-1">
        <div className="space-y-6 pb-8">

          {/* ====== HERO: OVERALL SCORE ====== */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-card via-card to-primary/5 p-6"
          >
            <div className="absolute top-0 right-0 w-40 h-40 bg-primary/10 rounded-full blur-[60px] pointer-events-none" />
            <div className="relative flex flex-col md:flex-row items-center gap-6">
              <ScoreRing score={overallScore} max={5} size={140} />
              <div className="flex-1 text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                  <span className="text-3xl">{level.emoji}</span>
                  <h3 className={cn('text-2xl font-black font-display', level.color)}>
                    {level.label}
                  </h3>
                </div>
                <p className="text-sm text-muted-foreground max-w-md">
                  {isVia
                    ? 'Seu mapa de Forças de Caráter revela as virtudes que mais te definem. Explore-as e potencialize seu florescimento!'
                    : `Seu perfil de bem-estar mostra como você está florescendo em cada dimensão do modelo ${isPerma ? 'PERMA+V' : 'FIB'}.`
                  }
                </p>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mt-3">
                  <Badge className="bg-primary/20 text-primary border-primary/30">
                    <Star className="h-3 w-3 mr-1" />
                    Score: {overallScore.toFixed(2)}/{maxScore}.0
                  </Badge>
                  <Badge className={cn('bgColor' in level ? level.bgColor : (level as { bg?: string }).bg, level.color, 'border-0')}>
                    {level.emoji} {level.label}
                  </Badge>
                </div>
              </div>
            </div>
          </motion.div>

          {/* ====== TABS: Gráficos | Detalhes | IA — Premium CTAs ====== */}
          <Tabs defaultValue="charts" className="w-full">
            <div className="sticky top-0 z-10 -mx-1 px-1 pb-1 pt-1 backdrop-blur-md bg-background/70 rounded-2xl">
              <TabsList
                className="w-full grid grid-cols-3 gap-1.5 h-auto p-1.5 rounded-2xl border border-border/60 bg-card/70 shadow-sm"
                aria-label="Visualizações do diagnóstico"
              >
                <TabsTrigger
                  value="charts"
                  className="group relative flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 px-2 py-2.5 rounded-xl text-xs font-semibold text-muted-foreground transition-all data-[state=active]:bg-gradient-to-br data-[state=active]:from-primary/15 data-[state=active]:to-accent/10 data-[state=active]:text-foreground data-[state=active]:shadow-[0_4px_18px_-6px_hsl(var(--primary)/0.35)] data-[state=active]:ring-1 data-[state=active]:ring-primary/25 hover:text-foreground hover:bg-secondary/60"
                >
                  <span className="inline-flex items-center justify-center h-6 w-6 rounded-lg bg-primary/10 text-primary transition-colors group-data-[state=active]:bg-primary/25">
                    <BarChart3 className="h-3.5 w-3.5" />
                  </span>
                  <span className="leading-none">Gráficos</span>
                </TabsTrigger>
                <TabsTrigger
                  value="details"
                  className="group relative flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 px-2 py-2.5 rounded-xl text-xs font-semibold text-muted-foreground transition-all data-[state=active]:bg-gradient-to-br data-[state=active]:from-emerald-500/15 data-[state=active]:to-teal-500/10 data-[state=active]:text-foreground data-[state=active]:shadow-[0_4px_18px_-6px_hsl(160_84%_40%/0.35)] data-[state=active]:ring-1 data-[state=active]:ring-emerald-500/25 hover:text-foreground hover:bg-secondary/60"
                >
                  <span className="inline-flex items-center justify-center h-6 w-6 rounded-lg bg-emerald-500/10 text-emerald-500 transition-colors group-data-[state=active]:bg-emerald-500/25">
                    <Compass className="h-3.5 w-3.5" />
                  </span>
                  <span className="leading-none">Detalhes</span>
                </TabsTrigger>
                <TabsTrigger
                  value="ai"
                  className="group relative flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 px-2 py-2.5 rounded-xl text-xs font-semibold text-muted-foreground transition-all data-[state=active]:bg-gradient-to-br data-[state=active]:from-violet-500/15 data-[state=active]:to-fuchsia-500/10 data-[state=active]:text-foreground data-[state=active]:shadow-[0_4px_18px_-6px_hsl(270_65%_60%/0.35)] data-[state=active]:ring-1 data-[state=active]:ring-violet-500/25 hover:text-foreground hover:bg-secondary/60"
                >
                  <span className="inline-flex items-center justify-center h-6 w-6 rounded-lg bg-violet-500/10 text-violet-500 transition-colors group-data-[state=active]:bg-violet-500/25">
                    <Sparkles className="h-3.5 w-3.5" />
                  </span>
                  <span className="leading-none">Relatório IA</span>
                </TabsTrigger>
              </TabsList>
            </div>

            {/* ====== TAB: CHARTS ====== */}
            <TabsContent value="charts" className="space-y-5 mt-4 focus-visible:outline-none">
              {/* Pedagogical guide — empático e científico */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/5 via-card to-accent/5 p-4 sm:p-5"
              >
                <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
                <div className="relative flex items-start gap-3">
                  <div className="shrink-0 w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center">
                    <Lightbulb className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary/80 mb-1">
                      Como ler seus gráficos
                    </p>
                    <p className="text-sm text-foreground/90 leading-relaxed">
                      Cada visualização revela um <strong className="text-foreground">ângulo diferente</strong> do seu florescimento. O <strong className="text-foreground">radar</strong> mostra equilíbrio entre dimensões, as <strong className="text-foreground">barras</strong> comparam intensidades e a <strong className="text-foreground">distribuição</strong> revela onde está sua energia. Não existe pontuação certa ou errada — apenas pistas sobre o que cuidar.
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Radar — Premium */}
              <Card className="relative bg-gradient-to-br from-card via-card to-primary/5 border-border/70 overflow-hidden shadow-sm">
                <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
                <CardHeader className="pb-1 relative">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <span className="inline-flex items-center justify-center h-7 w-7 rounded-lg bg-primary/15 text-primary">
                      <BarChart3 className="h-4 w-4" />
                    </span>
                    <div className="flex-1">
                      <span className="font-bold">Perfil {isVia ? 'de Virtudes' : isPerma ? 'PERMA+V' : 'FIB'}</span>
                      <p className="text-[10px] font-normal text-muted-foreground mt-0.5">
                        Quanto mais regular o polígono, mais equilibrado seu florescimento
                      </p>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="relative">
                  <div className="h-72 md:h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={radarData} margin={{ top: 20, right: 30, bottom: 20, left: 30 }}>
                        <defs>
                          <radialGradient id="radarFill" cx="50%" cy="50%" r="65%">
                            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.45} />
                            <stop offset="100%" stopColor="hsl(var(--accent))" stopOpacity={0.12} />
                          </radialGradient>
                        </defs>
                        <PolarGrid stroke="hsl(var(--border))" strokeOpacity={0.6} />
                        <PolarAngleAxis
                          dataKey="name"
                          tick={{ fill: 'hsl(var(--foreground))', fontSize: 11, fontWeight: 700 }}
                        />
                        <PolarRadiusAxis
                          angle={30}
                          domain={[0, maxScore]}
                          tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 9 }}
                          stroke="hsl(var(--border))"
                          tickCount={5}
                        />
                        <Radar
                          name="Score"
                          dataKey="score"
                          stroke="hsl(var(--primary))"
                          fill="url(#radarFill)"
                          strokeWidth={2.5}
                          dot={{ r: 4, fill: 'hsl(var(--primary))', stroke: 'hsl(var(--background))', strokeWidth: 2 }}
                        />
                        <Tooltip
                          contentStyle={{
                            background: 'hsl(var(--popover))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '12px',
                            fontSize: '12px',
                            color: 'hsl(var(--popover-foreground))',
                            boxShadow: '0 10px 30px -10px hsl(var(--primary) / 0.25)',
                          }}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Bar Chart — Premium */}
              <Card className="relative bg-gradient-to-br from-card via-card to-emerald-500/5 border-border/70 overflow-hidden shadow-sm">
                <div className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
                <CardHeader className="pb-1 relative">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <span className="inline-flex items-center justify-center h-7 w-7 rounded-lg bg-emerald-500/15 text-emerald-500">
                      <TrendingUp className="h-4 w-4" />
                    </span>
                    <div className="flex-1">
                      <span className="font-bold">Comparativo por {isVia ? 'Virtude' : 'Dimensão'}</span>
                      <p className="text-[10px] font-normal text-muted-foreground mt-0.5">
                        Barras mais altas indicam onde você está mais florescendo agora
                      </p>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="relative">
                  <div className="h-64 md:h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={barData} margin={{ top: 10, right: 10, bottom: 24, left: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.5} vertical={false} />
                        <XAxis
                          dataKey="name"
                          tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10, fontWeight: 600 }}
                          angle={-15}
                          textAnchor="end"
                          axisLine={{ stroke: 'hsl(var(--border))' }}
                          tickLine={false}
                        />
                        <YAxis
                          domain={[0, maxScore]}
                          tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          cursor={{ fill: 'hsl(var(--muted) / 0.4)' }}
                          contentStyle={{
                            background: 'hsl(var(--popover))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '12px',
                            fontSize: '12px',
                            color: 'hsl(var(--popover-foreground))',
                            boxShadow: '0 10px 30px -10px hsl(var(--primary) / 0.25)',
                          }}
                        />
                        <Bar dataKey="score" radius={[8, 8, 0, 0]} maxBarSize={56}>
                          {barData.map((entry, i) => (
                            <Cell key={i} fill={entry.fill} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Score Distribution (Pie) — Premium */}
              <Card className="relative bg-gradient-to-br from-card via-card to-xp/5 border-border/70 overflow-hidden shadow-sm">
                <div className="absolute -top-16 -left-16 w-48 h-48 rounded-full bg-xp/10 blur-3xl pointer-events-none" />
                <CardHeader className="pb-1 relative">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <span className="inline-flex items-center justify-center h-7 w-7 rounded-lg bg-xp/15 text-xp">
                      <Star className="h-4 w-4" />
                    </span>
                    <div className="flex-1">
                      <span className="font-bold">Distribuição de Energia</span>
                      <p className="text-[10px] font-normal text-muted-foreground mt-0.5">
                        Veja como sua energia se distribui entre as dimensões
                      </p>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="relative">
                  <div className="h-56 md:h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={barData}
                          dataKey="score"
                          nameKey="name"
                          cx="50%" cy="50%"
                          outerRadius="72%"
                          innerRadius="44%"
                          paddingAngle={4}
                          label={({ name, score }) => `${name}: ${score.toFixed(1)}`}
                          labelLine={false}
                          stroke="hsl(var(--background))"
                          strokeWidth={2}
                        >
                          {barData.map((entry, i) => (
                            <Cell key={i} fill={entry.fill} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            background: 'hsl(var(--popover))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '12px',
                            fontSize: '12px',
                            color: 'hsl(var(--popover-foreground))',
                            boxShadow: '0 10px 30px -10px hsl(var(--primary) / 0.25)',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* ====== TAB: DETAILS ====== */}
            <TabsContent value="details" className="space-y-5 mt-4 focus-visible:outline-none">
              {/* Pedagogical guide */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="relative overflow-hidden rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/5 via-card to-teal-500/5 p-4 sm:p-5"
              >
                <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
                <div className="relative flex items-start gap-3">
                  <div className="shrink-0 w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
                    <Compass className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-600 dark:text-emerald-400 mb-1">
                      Sua bússola de florescimento
                    </p>
                    <p className="text-sm text-foreground/90 leading-relaxed">
                      Aqui você vê o <strong className="text-foreground">detalhe de cada dimensão</strong>, seus <strong className="text-foreground">pontos fortes</strong> para celebrar e <strong className="text-foreground">áreas de atenção</strong> para cuidar com gentileza. Lembre-se: pontos baixos não são fraquezas — são <em>convites para crescer</em>.
                    </p>
                  </div>
                </div>
              </motion.div>


              {/* Factor Bars */}
              <Card className="bg-card border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Activity className="h-4 w-4 text-primary" />
                    {isVia ? '6 Virtudes' : '6 Dimensões'} — Detalhamento
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {isVia
                    ? viaData.map((v, i) => (
                        <FactorBar key={v.virtue} name={v.fullName} score={v.score} max={5} color={v.color} delay={i} />
                      ))
                    : permaData.map((p, i) => (
                        <FactorBar key={p.factor} name={p.fullName} score={p.score} max={5} color={p.color} delay={i} />
                      ))
                  }
                </CardContent>
              </Card>

              {/* Strengths & Growth */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Strengths */}
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
                  <Card className="h-full bg-gradient-to-br from-emerald-500/10 to-card border-emerald-500/20">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2 text-emerald-400">
                        <Award className="h-4 w-4" /> Pontos Fortes 💪
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {(isVia ? topVirtues : strengths).map((item, i) => (
                        <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-card/60 border border-emerald-500/10">
                          <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400 font-black text-lg shrink-0">
                            {(item as HighlightItem).score?.toFixed(1)}
                          </div>
                          <div>
                            <p className="font-bold text-foreground text-sm">
                              {(item as HighlightItem).fullName}
                            </p>
                            <p className="text-[11px] text-muted-foreground mt-0.5">
                              {isVia
                                ? (item as HighlightItem).description
                                : (item as HighlightItem).tips?.[0]
                              }
                            </p>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Growth Areas */}
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
                  <Card className="h-full bg-gradient-to-br from-amber-500/10 to-card border-amber-500/20">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2 text-amber-400">
                        <TrendingUp className="h-4 w-4" /> Áreas de Atenção 🌱
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {(isVia ? growthVirtues : growth).map((item, i) => (
                        <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-card/60 border border-amber-500/10">
                          <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center text-amber-400 font-black text-lg shrink-0">
                            {(item as HighlightItem).score?.toFixed(1)}
                          </div>
                          <div>
                            <p className="font-bold text-foreground text-sm">
                              {(item as HighlightItem).fullName}
                            </p>
                            <p className="text-[11px] text-muted-foreground mt-0.5">
                              {isVia
                                ? (item as HighlightItem).description
                                : (item as HighlightItem).tips?.[0]
                              }
                            </p>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </motion.div>
              </div>

              {/* VIA: Top 5 Strengths */}
              {isVia && topStrengths.length > 0 && (
                <Card className="bg-gradient-to-br from-primary/5 to-card border-primary/20">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Trophy className="h-4 w-4 text-xp" />
                      Top 5 Forças de Caráter
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {topStrengths.map((q, i) => {
                        const virtue = VIA_VIRTUES.find(v => v.id === q.virtueId);
                        const strength = virtue?.strengths.find(s => s.id === q.strengthId);
                        return (
                          <motion.div
                            key={q.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 + i * 0.1 }}
                            className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border"
                          >
                            <div className="w-8 h-8 rounded-full bg-xp/20 flex items-center justify-center shrink-0">
                              <span className="text-sm font-black text-xp">#{i + 1}</span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-bold text-foreground text-sm truncate">
                                {strength?.name || q.strengthId}
                              </p>
                              <p className="text-[10px] text-muted-foreground truncate">
                                {virtue?.name} • Score: {answers[q.id]}/5
                              </p>
                            </div>
                            <Badge variant="outline" className="text-[10px] shrink-0">
                              {answers[q.id]}/5
                            </Badge>
                          </motion.div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Scientific References */}
              <Card className="bg-secondary/30 border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs flex items-center gap-2 text-muted-foreground">
                    <Info className="h-3.5 w-3.5" />
                    Fundamentação Científica
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isVia ? (
                    <div className="space-y-1 text-[11px] text-muted-foreground">
                      <p>• {VIA_REFERENCES.main}</p>
                      <p>• {VIA_REFERENCES.youth}</p>
                      <p>• {VIA_REFERENCES.technical}</p>
                      <p>• {VIA_REFERENCES.adaptation}</p>
                    </div>
                  ) : (
                    <div className="space-y-1 text-[11px] text-muted-foreground">
                      <p>• Butler, J., & Kern, M. L. (2016). The PERMA-Profiler.</p>
                      <p>• Seligman, M. E. P. (2011). Flourish. Free Press.</p>
                      <p>• Lyubomirsky, S. (2005). The How of Happiness.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* ====== TAB: AI REPORT ====== */}
            <TabsContent value="ai" className="space-y-5 mt-4 focus-visible:outline-none">
              {/* Empathic intro */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="relative overflow-hidden rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/5 via-card to-fuchsia-500/5 p-4 sm:p-5"
              >
                <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full bg-violet-500/10 blur-3xl pointer-events-none" />
                <div className="relative flex items-start gap-3">
                  <div className="shrink-0 w-10 h-10 rounded-xl bg-violet-500/15 text-violet-500 flex items-center justify-center">
                    <MessageCircleHeart className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-violet-600 dark:text-violet-400 mb-1">
                      Uma carta de {avatar.name}
                    </p>
                    <p className="text-sm text-foreground/90 leading-relaxed">
                      Esta leitura foi escrita <strong className="text-foreground">especialmente para você</strong>, com base nas suas respostas e em décadas de pesquisa em ciência do bem-estar. Leia com calma, sublinhe o que ressoar e <strong className="text-foreground">descarte o que não fizer sentido</strong>. Você é o especialista da sua própria vida.
                    </p>
                  </div>
                </div>
              </motion.div>

              <Card className="relative bg-gradient-to-br from-card via-card to-violet-500/5 border-border/70 overflow-hidden shadow-sm">
                <div className="absolute -bottom-16 -right-16 w-48 h-48 rounded-full bg-violet-500/10 blur-3xl pointer-events-none" />
                <CardHeader className="pb-1 relative">
                  <CardTitle className="text-sm flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl overflow-hidden border-2 border-violet-500/30 shrink-0">
                      <img src={avatar.image} alt={avatar.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="font-bold">Relatório Personalizado</span>
                      <p className="text-[10px] font-normal text-muted-foreground mt-0.5">
                        Análise interpretativa de {avatar.name} · IA com guardrails científicos
                      </p>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="relative">
                  <div className="prose prose-sm dark:prose-invert max-w-none [&_p]:mb-3 [&_p]:text-foreground/85 [&_p]:leading-relaxed [&_h2]:text-foreground [&_h2]:mt-5 [&_h3]:text-foreground [&_h3]:mt-4 [&_strong]:text-foreground [&_li]:text-foreground/85 [&_ul]:space-y-1.5 [&_ul]:my-3 [&_ol]:space-y-1.5">
                    {aiReport ? (
                      <ReactMarkdown>{aiReport}</ReactMarkdown>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-10 text-center">
                        <div className="w-12 h-12 rounded-full bg-violet-500/15 text-violet-500 flex items-center justify-center mb-3">
                          <Brain className="h-5 w-5" />
                        </div>
                        <p className="text-sm font-semibold text-foreground">Relatório em preparação</p>
                        <p className="text-xs text-muted-foreground mt-1 max-w-xs">
                          Sua análise personalizada estará disponível em instantes.
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

          </Tabs>

          {/* ====== ACTIONS ====== */}
          <div className="flex gap-3">
            <Button variant="outline" onClick={onBack} className="flex-1 gap-2">
              <ArrowLeft className="h-4 w-4" /> Voltar
            </Button>
            <Button onClick={onRestart} className="flex-1 gap-2 bg-gradient-to-r from-primary to-accent text-primary-foreground">
              <RefreshCw className="h-4 w-4" /> Refazer
            </Button>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
};

export default DiagnosticResultsDashboard;
