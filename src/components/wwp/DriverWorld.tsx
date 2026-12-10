/**
 * DriverWorld · experiência imersiva por driver
 * - Hero com gauge de domínio + saldo IFT
 * - 9 dinâmicas (D1-D6 + X1-X3) com CTA
 * - AlegrIA lateral (chat streaming + RAG)
 * - "Por que importa" com ExplainWhy
 */
import { useState } from 'react';
import { motion } from 'framer-motion';
import * as Lucide from 'lucide-react';
import type { IconRegistry } from '@/lib/icon-registry';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlegrIAChat } from './AlegrIAChat';
import { ExplainWhyModal } from './ExplainWhyModal';
import { QuizEngineAdaptive } from './QuizEngineAdaptive';
import { ScenarioLab } from './ScenarioLab';
import { FlashcardDeck } from './FlashcardDeck';
import { VideoLab } from './VideoLab';
import { MicroActionForge } from './MicroActionForge';
import { PdfPlanForge } from './PdfPlanForge';
import { PdfPoemForge } from './PdfPoemForge';
import { CoDesignStudio } from './CoDesignStudio';
import { DebateArena } from './DebateArena';
import { AchievementBurst } from './AchievementBurst';
import { WWP_DYNAMICS, type LearningDynamic } from '@/lib/wwp/learning-dynamics';
import { getEvidenceByDriver } from '@/lib/wwp/evidence-catalog';
import type { WWPDriver } from '@/lib/wwp/drivers';
import { useIFTWallet } from '@/hooks/useIFTWallet';
import { useWWPProgress } from '@/hooks/useWWPProgress';
import { WWP_EARN_RULES, type EarnAction } from '@/lib/wwp/gamification-economy';

const Icon = ({ name, className }: { name: string; className?: string }) => {
  const C = (Lucide as unknown as IconRegistry)[name];
  return C ? <C className={className} /> : <Lucide.Circle className={className} />;
};

const DYNAMIC_TO_EARN: Record<string, EarnAction> = {
  'D1-QUIZ': 'EARN-QUIZ',
  'D2-FLASH': 'EARN-FLASH',
  'D3-VIDEOLAB': 'EARN-VIDEO',
  'D4-EVIDENCE': 'EARN-EXPLAIN-WHY',
  'D5-PDF-PLAN': 'EARN-PDF',
  'D6-PDF-POEM': 'EARN-PDF',
  'X1-SCENARIO': 'EARN-SCENARIO',
  'X2-BUILDER': 'EARN-BUILDER',
  'X3-DEBATE': 'EARN-DEBATE',
};

function MasteryGauge({ value }: { value: number }) {
  const pct = Math.max(0, Math.min(100, value));
  const radius = 38;
  const circ = 2 * Math.PI * radius;
  const offset = circ * (1 - pct / 100);
  return (
    <div className="relative w-[100px] h-[100px]">
      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
        <circle cx="50" cy="50" r={radius} stroke="hsl(var(--muted))" strokeWidth="7" fill="none" />
        <motion.circle
          cx="50" cy="50" r={radius}
          stroke="hsl(var(--primary))" strokeWidth="7" fill="none"
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-bold text-foreground">{Math.round(pct)}%</span>
        <span className="text-[9px] text-muted-foreground uppercase tracking-wider">domínio</span>
      </div>
    </div>
  );
}

function DynamicCard({
  d,
  done,
  onPlay,
}: {
  d: LearningDynamic;
  done: boolean;
  onPlay: () => void;
}) {
  return (
    <motion.div whileHover={{ y: -2 }} className="h-full">
      <Card className={`h-full transition-all ${done ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-border hover:border-primary/40'}`}>
        <CardContent className="p-4 flex flex-col h-full">
          <div className="flex items-center justify-between mb-2">
            <div className={`p-2 rounded-lg ${d.category === 'ultra' ? 'bg-purple-500/15' : 'bg-primary/10'}`}>
              <Icon name={d.iconName} className={`h-4 w-4 ${d.category === 'ultra' ? 'text-purple-500' : 'text-primary'}`} />
            </div>
            <Badge variant="outline" className="text-[9px]">
              {d.category === 'ultra' ? 'Ultra' : 'Core'} · {d.id}
            </Badge>
          </div>
          <h4 className="text-sm font-semibold text-foreground leading-tight">{d.namePt}</h4>
          <p className="text-[11px] text-muted-foreground mt-0.5">{d.shortPt}</p>
          <p className="text-[10px] text-muted-foreground/80 italic mt-2 line-clamp-2">{d.pedagogyPt}</p>
          <div className="flex items-center justify-between mt-auto pt-3">
            <span className="text-[10px] text-muted-foreground flex items-center gap-1">
              <Lucide.Clock className="h-3 w-3" /> {d.estMinutes} min
            </span>
            <Button size="sm" variant={done ? 'outline' : 'default'} className="h-7 text-[11px]" onClick={onPlay}>
              {done ? <><Lucide.CheckCircle2 className="h-3 w-3 mr-1" /> Refazer</> : <>Jogar +{d.rewardHint} IFT</>}
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function DriverWorld({
  driver,
  open,
  onClose,
}: {
  driver: WWPDriver | null;
  open: boolean;
  onClose: () => void;
}) {
  const { wallet, award } = useIFTWallet();
  const { completedIds, masteryFor, saveProgress, refetch } = useWWPProgress(driver?.slug);
  const [showWhy, setShowWhy] = useState(false);
  const [activeEngine, setActiveEngine] = useState<LearningDynamic | null>(null);
  const [burst, setBurst] = useState<{ ift: number; msg: string } | null>(null);

  if (!driver) return null;

  const evidences = getEvidenceByDriver(driver.slug);
  const masteryPct = masteryFor(driver.slug, WWP_DYNAMICS.length);
  const completedCount = WWP_DYNAMICS.filter((d) => completedIds.has(d.id)).length;

  async function awardAndCelebrate(d: LearningDynamic, multiplier = 1, score = 70) {
    const action = DYNAMIC_TO_EARN[d.id];
    if (!action) return;
    const r = await award(action, driver!.slug, { dynamicId: d.id });
    // persiste mastery (não bloqueia celebração)
    void saveProgress(d.id, driver!.slug, Math.round(score), 'completed', { multiplier });
    if (r.ok) {
      const rule = WWP_EARN_RULES[action];
      setBurst({ ift: Math.round((r.awarded ?? rule.rewardIft) * multiplier), msg: rule.toastPt });
      setTimeout(() => refetch(), 600);
    }
  }

  function handlePlay(d: LearningDynamic) {
    // Motores interativos com tela própria
    const interactive: string[] = ['D1-QUIZ', 'D2-FLASH', 'D3-VIDEOLAB', 'D4-EVIDENCE', 'D5-PDF-PLAN', 'D6-PDF-POEM', 'X1-SCENARIO', 'X2-BUILDER', 'X3-DEBATE'];
    if (interactive.includes(d.id)) {
      setActiveEngine(d);
      return;
    }
    // Demais: award rápido (placeholder até motores específicos)
    awardAndCelebrate(d);
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl w-[95vw] max-h-[92vh] p-0 overflow-hidden bg-background">
        <DialogHeader className="sr-only">
          <DialogTitle>{driver.name}</DialogTitle>
        </DialogHeader>

        {/* Hero */}
        <div className={`relative bg-gradient-to-br ${driver.gradient} px-6 py-5 border-b border-border`}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4 min-w-0">
              <div className={`p-3 rounded-2xl bg-card shadow-sm ${driver.borderColor} border`}>
                <Icon name={driver.iconName} className={`h-6 w-6 ${driver.textAccent}`} />
              </div>
              <div className="min-w-0">
                <Badge variant="outline" className={`text-[10px] mb-1.5 ${driver.borderColor} ${driver.textAccent}`}>
                  WWP Driver
                </Badge>
                <h2 className="text-xl md:text-2xl font-bold text-foreground leading-tight">{driver.name}</h2>
                <p className="text-sm text-muted-foreground mt-1 max-w-2xl">{driver.taglinePt}</p>
                <Button
                  size="sm" variant="ghost"
                  className="h-7 px-2 text-[11px] mt-2 -ml-2"
                  onClick={() => setShowWhy(true)}
                >
                  <Lucide.BookOpen className="h-3 w-3 mr-1.5" />
                  Por que isto importa? · {evidences.length} evidências
                </Button>
              </div>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <MasteryGauge value={masteryPct} />
              <div className="hidden md:flex flex-col items-center justify-center px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/30">
                <Lucide.Coins className="h-5 w-5 text-amber-500 mb-1" />
                <span className="text-lg font-bold text-foreground">{wallet.balance}</span>
                <span className="text-[9px] text-muted-foreground uppercase">IFT</span>
              </div>
            </div>
          </div>
        </div>

        {/* Body: dinâmicas + chat */}
        <ScrollArea className="max-h-[calc(92vh-160px)]">
          <div className="grid lg:grid-cols-[1fr_400px] gap-5 p-5">
            <div>
              {activeEngine ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Button
                      variant="ghost" size="sm"
                      onClick={() => setActiveEngine(null)}
                      className="text-xs -ml-2"
                    >
                      <Lucide.ArrowLeft className="h-3.5 w-3.5 mr-1" /> Voltar às dinâmicas
                    </Button>
                    <Badge variant="outline" className="text-[10px]">
                      {activeEngine.id} · {activeEngine.namePt}
                    </Badge>
                  </div>
                  {activeEngine.id === 'D1-QUIZ' && (
                    <QuizEngineAdaptive
                      driver={driver}
                      onComplete={(passed) => { if (passed) awardAndCelebrate(activeEngine); }}
                      onCancel={() => setActiveEngine(null)}
                    />
                  )}
                  {activeEngine.id === 'D2-FLASH' && (
                    <FlashcardDeck
                      driver={driver}
                      onComplete={(mastery) => { if (mastery >= 50) awardAndCelebrate(activeEngine, Math.max(0.6, mastery / 100)); }}
                      onCancel={() => setActiveEngine(null)}
                    />
                  )}
                  {activeEngine.id === 'D3-VIDEOLAB' && (
                    <VideoLab
                      driver={driver}
                      onComplete={(depth) => { if (depth >= 50) awardAndCelebrate(activeEngine, Math.max(0.7, depth / 100)); }}
                      onCancel={() => setActiveEngine(null)}
                    />
                  )}
                  {activeEngine.id === 'D4-EVIDENCE' && (
                    <MicroActionForge
                      driver={driver}
                      onComplete={(quality) => { if (quality >= 60) awardAndCelebrate(activeEngine, Math.max(0.7, quality / 100)); }}
                      onCancel={() => setActiveEngine(null)}
                    />
                  )}
                  {activeEngine.id === 'D5-PDF-PLAN' && (
                    <PdfPlanForge
                      driver={driver}
                      onComplete={(quality) => { if (quality >= 60) awardAndCelebrate(activeEngine, Math.max(0.8, quality / 100)); }}
                      onCancel={() => setActiveEngine(null)}
                    />
                  )}
                  {activeEngine.id === 'D6-PDF-POEM' && (
                    <PdfPoemForge
                      driver={driver}
                      onComplete={(depth) => { if (depth >= 50) awardAndCelebrate(activeEngine, Math.max(0.7, depth / 100)); }}
                      onCancel={() => setActiveEngine(null)}
                    />
                  )}
                  {activeEngine.id === 'X1-SCENARIO' && (
                    <ScenarioLab
                      driver={driver}
                      onComplete={(score) => { if (score >= 60) awardAndCelebrate(activeEngine, score / 100); }}
                      onCancel={() => setActiveEngine(null)}
                    />
                  )}
                  {activeEngine.id === 'X2-BUILDER' && (
                    <CoDesignStudio
                      driver={driver}
                      onComplete={(quality) => { if (quality >= 60) awardAndCelebrate(activeEngine, Math.max(0.8, quality / 100)); }}
                      onCancel={() => setActiveEngine(null)}
                    />
                  )}
                  {activeEngine.id === 'X3-DEBATE' && (
                    <DebateArena
                      driver={driver}
                      onComplete={(quality) => { if (quality >= 50) awardAndCelebrate(activeEngine, Math.max(0.7, quality / 100)); }}
                      onCancel={() => setActiveEngine(null)}
                    />
                  )}
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                      <Lucide.Sparkles className="h-4 w-4 text-primary" />
                      9 Dinâmicas Pedagógicas
                    </h3>
                    <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                      <Progress value={masteryPct} className="w-24 h-1.5" />
                      {completedCount}/{WWP_DYNAMICS.length}
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {WWP_DYNAMICS.map((d) => (
                      <DynamicCard key={d.id} d={d} done={completedIds.has(d.id)} onPlay={() => handlePlay(d)} />
                    ))}
                  </div>

                  {/* Práticas / mecanismo */}
                  <Card className="mt-5 bg-gradient-to-br from-primary/5 to-card border-primary/20">
                    <CardContent className="p-4">
                      <h4 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                        <Lucide.Lightbulb className="h-4 w-4 text-primary" />
                        Mecanismo psicossocial
                      </h4>
                      <p className="text-sm text-muted-foreground">{driver.whyItMatters}</p>
                    </CardContent>
                  </Card>
                </>
              )}
            </div>

            {/* AlegrIA chat */}
            <div className="lg:sticky lg:top-0 self-start">
              <AlegrIAChat driver={driver} />
            </div>
          </div>
        </ScrollArea>

        <ExplainWhyModal
          open={showWhy}
          onOpenChange={setShowWhy}
          conceptTitle={driver.name}
          mechanism={driver.whyItMatters}
          evidenceIds={evidences.slice(0, 5).map((e) => e.id)}
          driverSlug={driver.slug}
        />

        <AchievementBurst
          show={!!burst}
          ift={burst?.ift ?? 0}
          message={burst?.msg ?? ''}
          onDone={() => setBurst(null)}
        />
      </DialogContent>
    </Dialog>
  );
}
