import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DailyPracticeRecommendation } from '@/components/practices/DailyPracticeRecommendation';
import { CelebrationParticles } from '@/components/checkin/CelebrationParticles';
import {
  PRACTICE_MODULES, getAllPractices, DIFFICULTY_CONFIG, PERMA_FACTOR_CONFIG,
  type Practice, type PracticeModule, type PermaFactor, type PracticeDifficulty,
} from '@/lib/practices-data';
import { usePracticeProgress } from '@/hooks/usePracticeProgress';
import { useGamification } from '@/contexts/GamificationContext';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import {
  Sparkles, Zap, CheckCircle2, Lock, ChevronRight, BookOpen,
  Clock, Award, Star, Activity, Filter, Loader2, Brain, Heart,
  Users, Compass, Trophy, Shield, Eye, Lightbulb, HeartHandshake, Crown,
  Mountain, Target, Sun, Timer, Mail, Moon, Wind, Scan, RefreshCcw,
  MessageCircle, Flag, Gem, Dumbbell, Handshake, Ear,
} from 'lucide-react';

// Icon mapping
const ICON_MAP: Record<string, React.ReactNode> = {
  Heart: <Heart className="h-5 w-5" />, Sun: <Sun className="h-5 w-5" />,
  Handshake: <Handshake className="h-5 w-5" />, Target: <Target className="h-5 w-5" />,
  Timer: <Timer className="h-5 w-5" />, Ear: <Ear className="h-5 w-5" />,
  Mail: <Mail className="h-5 w-5" />, Sparkles: <Sparkles className="h-5 w-5" />,
  Flag: <Flag className="h-5 w-5" />, Star: <Star className="h-5 w-5" />,
  Wind: <Wind className="h-5 w-5" />, Dumbbell: <Dumbbell className="h-5 w-5" />,
  Moon: <Moon className="h-5 w-5" />, Scan: <Scan className="h-5 w-5" />,
  Gem: <Gem className="h-5 w-5" />, RefreshCcw: <RefreshCcw className="h-5 w-5" />,
  Lightbulb: <Lightbulb className="h-5 w-5" />, MessageCircle: <MessageCircle className="h-5 w-5" />,
  Smile: <Heart className="h-5 w-5" />, Zap: <Zap className="h-5 w-5" />,
  Users: <Users className="h-5 w-5" />, Compass: <Compass className="h-5 w-5" />,
  Trophy: <Trophy className="h-5 w-5" />, Activity: <Activity className="h-5 w-5" />,
  Eye: <Eye className="h-5 w-5" />, Shield: <Shield className="h-5 w-5" />,
  Mountain: <Mountain className="h-5 w-5" />, HeartHandshake: <HeartHandshake className="h-5 w-5" />,
  Crown: <Crown className="h-5 w-5" />,
};

const getIcon = (name: string) => ICON_MAP[name] || <BookOpen className="h-5 w-5" />;

// ============================================
// HERO STATS BANNER
// ============================================
const HeroStats: React.FC<{ totalPractices: number; completed: number }> = ({ totalPractices, completed }) => {
  const percent = totalPractices > 0 ? Math.round((completed / totalPractices) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative bg-gradient-to-br from-card via-secondary/50 to-card rounded-3xl p-6 md:p-8 border border-border overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-72 h-72 bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent/8 rounded-full blur-[80px] pointer-events-none" />

      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary/30 to-accent/20 flex items-center justify-center border border-primary/20">
            <Brain className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground font-display">
              Catálogo de Práticas
            </h1>
            <p className="text-muted-foreground text-sm">12 módulos · {totalPractices} práticas baseadas em evidências</p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-4">
          <div className="flex-1">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-muted-foreground">Progresso Geral</span>
              <span className="font-bold text-primary">{completed}/{totalPractices}</span>
            </div>
            <Progress value={percent} className="h-2.5" />
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-primary">{percent}%</div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-wider">completo</div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// ============================================
// MODULE CARD
// ============================================
const ModuleCard: React.FC<{
  module: PracticeModule;
  completed: number;
  total: number;
  onClick: () => void;
}> = ({ module, completed, total, onClick }) => {
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  const factorConfig = PERMA_FACTOR_CONFIG[module.permaFactor];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <Card
        className="cursor-pointer hover:border-primary/50 transition-all group overflow-hidden"
        onClick={onClick}
      >
        <CardContent className="p-5">
          <div className="flex items-start justify-between mb-3">
            <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center bg-[hsl(var(--perma-" + module.permaFactor.toLowerCase() + "))/0.15] border border-[hsl(var(--perma-" + module.permaFactor.toLowerCase() + "))/0.3]")}>
              <span className={factorConfig.color}>{getIcon(module.icon)}</span>
            </div>
            <Badge variant="outline" className={cn("text-[10px] font-bold uppercase", factorConfig.color)}>
              {factorConfig.label}
            </Badge>
          </div>

          <h3 className="font-bold text-foreground text-sm mb-1 group-hover:text-primary transition-colors">
            {module.name}
          </h3>
          <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{module.description}</p>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-muted-foreground">{module.practices.length} práticas</span>
              <span className="font-bold text-foreground">{completed}/{total}</span>
            </div>
            <Progress value={percent} className="h-1.5" />
          </div>

          {percent === 100 && (
            <div className="mt-2 flex items-center gap-1 text-[10px] text-primary font-bold">
              <CheckCircle2 className="h-3 w-3" />
              Módulo completo!
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

// ============================================
// PRACTICE CARD (inside module detail)
// ============================================
const PracticeCard: React.FC<{
  practice: Practice;
  isCompleted: boolean;
  onClick: () => void;
  index: number;
}> = ({ practice, isCompleted, onClick, index }) => {
  const diffConfig = DIFFICULTY_CONFIG[practice.difficulty];

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card
        className={cn(
          "cursor-pointer transition-all hover:border-primary/50 group",
          isCompleted && "border-primary/30 bg-primary/5"
        )}
        onClick={onClick}
      >
        <CardContent className="p-4 flex items-center gap-4">
          <div className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
            isCompleted
              ? "bg-primary/20 border border-primary/30"
              : "bg-secondary border border-border"
          )}>
            {isCompleted
              ? <CheckCircle2 className="h-5 w-5 text-primary" />
              : <span className="text-muted-foreground">{getIcon(practice.icon)}</span>
            }
          </div>

          <div className="flex-1 min-w-0">
            <h4 className="font-bold text-sm text-foreground group-hover:text-primary transition-colors truncate">
              {practice.title}
            </h4>
            <p className="text-xs text-muted-foreground line-clamp-1">{practice.description}</p>
            <div className="flex items-center gap-3 mt-1">
              <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                <Clock className="h-3 w-3" /> {practice.duration}
              </span>
              <span className={cn("text-[10px] font-bold", diffConfig.color)}>
                {diffConfig.label}
              </span>
            </div>
          </div>

          <div className="text-right shrink-0">
            <div className="flex items-center gap-1 text-xs font-bold text-[hsl(var(--xp-gold))]">
              <Zap className="h-3 w-3" /> {practice.xpReward}
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground mt-1 group-hover:text-primary transition-colors" />
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

// ============================================
// PRACTICE DETAIL MODAL
// ============================================
const PracticeModal: React.FC<{
  practice: Practice | null;
  isCompleted: boolean;
  isOpen: boolean;
  onClose: () => void;
  onComplete: (evidence: string) => Promise<void>;
  isSubmitting: boolean;
}> = ({ practice, isCompleted, isOpen, onClose, onComplete, isSubmitting }) => {
  const [evidence, setEvidence] = useState('');
  const [step, setStep] = useState<'instructions' | 'evidence' | 'done'>('instructions');

  React.useEffect(() => {
    if (isOpen) {
      setEvidence('');
      setStep(isCompleted ? 'done' : 'instructions');
    }
  }, [isOpen, isCompleted]);

  if (!practice) return null;

  const diffConfig = DIFFICULTY_CONFIG[practice.difficulty];
  const factorConfig = PERMA_FACTOR_CONFIG[practice.permaFactor];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
              {getIcon(practice.icon)}
            </div>
            <div>
              <DialogTitle className="text-lg">{practice.title}</DialogTitle>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className={cn("text-[10px]", factorConfig.color)}>
                  {factorConfig.fullName}
                </Badge>
                <Badge variant="outline" className={cn("text-[10px]", diffConfig.color)}>
                  {diffConfig.label}
                </Badge>
                <Badge variant="outline" className="text-[10px] text-[hsl(var(--xp-gold))]">
                  <Zap className="h-2.5 w-2.5 mr-0.5" /> {practice.xpReward} XP
                </Badge>
              </div>
            </div>
          </div>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {step === 'instructions' && (
            <motion.div key="instructions" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <p className="text-sm text-muted-foreground mb-4">{practice.description}</p>

              <div className="space-y-2 mb-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">Passo a Passo</h4>
                {practice.instructions.map((inst, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 bg-secondary/50 rounded-xl">
                    <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-bold text-primary shrink-0">
                      {i + 1}
                    </div>
                    <p className="text-sm text-foreground">{inst}</p>
                  </div>
                ))}
              </div>

              {practice.scienceNote && (
                <div className="p-3 bg-accent/5 rounded-xl border border-accent/20 mb-4">
                  <div className="flex items-center gap-2 mb-1">
                    <BookOpen className="h-3.5 w-3.5 text-accent" />
                    <span className="text-[10px] font-bold uppercase text-accent">Base Científica</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{practice.scienceNote}</p>
                </div>
              )}

              <Button className="w-full" onClick={() => setStep('evidence')}>
                <Activity className="h-4 w-4 mr-2" />
                Completei a Prática — Registrar Evidência
              </Button>
            </motion.div>
          )}

          {step === 'evidence' && (
            <motion.div key="evidence" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="space-y-4">
                <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl">
                  <h4 className="text-sm font-bold text-foreground mb-2">📝 {practice.evidencePrompt}</h4>
                  <Textarea
                    value={evidence}
                    onChange={(e) => setEvidence(e.target.value)}
                    placeholder="Escreva sua reflexão ou evidência aqui..."
                    className="min-h-[120px] bg-background"
                  />
                </div>

                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1" onClick={() => setStep('instructions')}>
                    Voltar
                  </Button>
                  <Button
                    className="flex-1"
                    disabled={evidence.trim().length < 10 || isSubmitting}
                    onClick={async () => {
                      await onComplete(evidence);
                      setStep('done');
                    }}
                  >
                    {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Sparkles className="h-4 w-4 mr-2" />}
                    Completar +{practice.xpReward} XP
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {step === 'done' && (
              <motion.div
                key="done"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-8 relative"
              >
                <CelebrationParticles />
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
                className="w-20 h-20 rounded-3xl bg-primary/20 border border-primary/30 flex items-center justify-center mx-auto mb-4"
              >
                <CheckCircle2 className="h-10 w-10 text-primary" />
              </motion.div>
              <h3 className="text-xl font-bold text-foreground mb-2">Prática Concluída! 🎉</h3>
              <p className="text-sm text-muted-foreground mb-1">
                Você ganhou <strong className="text-[hsl(var(--xp-gold))]">+{practice.xpReward} XP</strong>
              </p>
              <p className="text-xs text-muted-foreground">Continue praticando para florescer!</p>
              <Button variant="outline" className="mt-6" onClick={onClose}>Fechar</Button>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
};

// ============================================
// FILTER BAR
// ============================================
const FilterBar: React.FC<{
  activeFilter: PermaFactor | 'ALL';
  difficultyFilter: PracticeDifficulty | 'ALL';
  onFilterChange: (f: PermaFactor | 'ALL') => void;
  onDifficultyChange: (d: PracticeDifficulty | 'ALL') => void;
}> = ({ activeFilter, difficultyFilter, onFilterChange, onDifficultyChange }) => {
  const factors: (PermaFactor | 'ALL')[] = ['ALL', 'P', 'E', 'R', 'M', 'A', 'V'];

  return (
    <div className="flex flex-wrap gap-2">
      {factors.map(f => (
        <Button
          key={f}
          variant={activeFilter === f ? 'default' : 'outline'}
          size="sm"
          className="text-xs h-8"
          onClick={() => onFilterChange(f)}
        >
          {f === 'ALL' ? 'Todos' : PERMA_FACTOR_CONFIG[f].fullName}
        </Button>
      ))}
      <div className="w-px bg-border mx-1" />
      {(['ALL', 'EASY', 'MEDIUM', 'HARD'] as const).map(d => (
        <Button
          key={d}
          variant={difficultyFilter === d ? 'default' : 'outline'}
          size="sm"
          className="text-xs h-8"
          onClick={() => onDifficultyChange(d)}
        >
          {d === 'ALL' ? 'Qualquer nível' : DIFFICULTY_CONFIG[d].label}
        </Button>
      ))}
    </div>
  );
};

// ============================================
// MAIN PAGE
// ============================================
const Praticas: React.FC = () => {
  const { addXp } = useGamification();
  const { isPracticeCompleted, completePractice, getModuleProgress, totalCompleted } = usePracticeProgress();

  const [view, setView] = useState<'modules' | 'detail'>('modules');
  const [selectedModule, setSelectedModule] = useState<PracticeModule | null>(null);
  const [selectedPractice, setSelectedPractice] = useState<Practice | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [permaFilter, setPermaFilter] = useState<PermaFactor | 'ALL'>('ALL');
  const [diffFilter, setDiffFilter] = useState<PracticeDifficulty | 'ALL'>('ALL');

  const allPractices = useMemo(() => getAllPractices(), []);
  const totalPractices = allPractices.length;

  const filteredModules = useMemo(() => {
    return PRACTICE_MODULES.filter(m => {
      if (permaFilter !== 'ALL' && m.permaFactor !== permaFilter) return false;
      return true;
    });
  }, [permaFilter]);

  const filteredPractices = useMemo(() => {
    if (!selectedModule) return [];
    return selectedModule.practices.filter(p => {
      if (diffFilter !== 'ALL' && p.difficulty !== diffFilter) return false;
      return true;
    });
  }, [selectedModule, diffFilter]);

  const handleComplete = async (evidence: string) => {
    if (!selectedPractice) return;
    setIsSubmitting(true);
    const result = await completePractice(
      selectedPractice.id,
      selectedPractice.moduleId,
      selectedPractice.xpReward,
      evidence
    );
    if (!result.error) {
      await addXp(selectedPractice.xpReward, `Prática: ${selectedPractice.title}`);
    }
    setIsSubmitting(false);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-20 md:pb-0">
      <HeroStats totalPractices={totalPractices} completed={totalCompleted} />

      {/* Daily Recommendation */}
      <DailyPracticeRecommendation
        completedIds={new Set(allPractices.filter(p => isPracticeCompleted(p.id)).map(p => p.id))}
        onSelect={(practice) => {
          const mod = PRACTICE_MODULES.find(m => m.practices.some(p => p.id === practice.id));
          if (mod) {
            setSelectedModule(mod);
            setView('detail');
            setSelectedPractice(practice);
            setModalOpen(true);
          }
        }}
      />

      <FilterBar
        activeFilter={permaFilter}
        difficultyFilter={diffFilter}
        onFilterChange={(f) => { setPermaFilter(f); setView('modules'); setSelectedModule(null); }}
        onDifficultyChange={setDiffFilter}
      />

      <AnimatePresence mode="wait">
        {view === 'modules' ? (
          <motion.div key="modules" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredModules.map((mod, idx) => {
                const prog = getModuleProgress(mod.id, mod.practices.length);
                return (
                  <ModuleCard
                    key={mod.id}
                    module={mod}
                    completed={prog.completed}
                    total={prog.total}
                    onClick={() => { setSelectedModule(mod); setView('detail'); }}
                  />
                );
              })}
            </div>
          </motion.div>
        ) : (
          <motion.div key="detail" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
            {selectedModule && (
              <div className="space-y-4">
                <Button variant="ghost" size="sm" onClick={() => { setView('modules'); setSelectedModule(null); }}>
                  ← Voltar aos Módulos
                </Button>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                    {getIcon(selectedModule.icon)}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">{selectedModule.name}</h2>
                    <p className="text-xs text-muted-foreground">{selectedModule.description}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {filteredPractices.map((practice, idx) => (
                    <PracticeCard
                      key={practice.id}
                      practice={practice}
                      isCompleted={isPracticeCompleted(practice.id)}
                      onClick={() => { setSelectedPractice(practice); setModalOpen(true); }}
                      index={idx}
                    />
                  ))}
                  {filteredPractices.length === 0 && (
                    <p className="text-center text-sm text-muted-foreground py-8">
                      Nenhuma prática encontrada com esse filtro.
                    </p>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <PracticeModal
        practice={selectedPractice}
        isCompleted={selectedPractice ? isPracticeCompleted(selectedPractice.id) : false}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onComplete={handleComplete}
        isSubmitting={isSubmitting}
      />
    </div>
  );
};

export default Praticas;
