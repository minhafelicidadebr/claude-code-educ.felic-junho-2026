import React, { useState, useMemo } from 'react';
import type { RecommendedAction } from '@/lib/recommendation/nr1PlaybookRecommendationEngine';
import { motion, AnimatePresence } from 'framer-motion';
import * as LucideIcons from 'lucide-react';
import type { IconRegistry } from '@/lib/icon-registry';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import {
  NR1_MOTORS, TRANSPARENCY_NOTE, JOURNEY_ACTORS, JOURNEY_PHASES,
  NR1_FUNDAMENTATION, type NR1Motor, type JourneyPhase,
} from '@/lib/nr1-compliance-data';
import { PsychosocialChatbot } from '@/components/diagnostics/PsychosocialChatbot';
import { useComplianceScore } from '@/hooks/useComplianceScore';
import { ComplianceMotorPanel } from '@/components/diagnostics/ComplianceMotorPanel';
import { RiskMatrix5x5 } from '@/components/diagnostics/RiskMatrix5x5';
import { MapaConexoesNR1 } from '@/components/diagnostics/MapaConexoesNR1';
import { NR1CommandCenter } from '@/components/nr1/NR1CommandCenter';
import { NR1ActionPlanBoard } from '@/components/nr1/NR1ActionPlanBoard';
import { PromoteRecommendationDialog } from '@/components/nr1/PromoteRecommendationDialog';
import { NR1ReadinessExportCard } from '@/components/nr1/NR1ReadinessExportCard';
import { NR1BenchmarkCard } from '@/components/nr1/NR1BenchmarkCard';
import { NR1AISuggestionsCard } from '@/components/nr1/NR1AISuggestionsCard';
import { NR1PulseSentinel } from '@/components/nr1/NR1PulseSentinel';
import { NR1EvidenceChain } from '@/components/nr1/NR1EvidenceChain';
import { NR1DigitalTwin } from '@/components/nr1/NR1DigitalTwin';
import { useCopsoqAggregated } from '@/hooks/useCopsoqAggregated';
import { useNR1ActionPlans } from '@/hooks/useNR1ActionPlans';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { useOrganization } from '@/hooks/useOrganization';
import { CampaignManagerPanel } from '@/components/nr1/CampaignManagerPanel';
import { CampaignResultsDashboard } from '@/components/nr1/CampaignResultsDashboard';
import { isSaasFlagOn } from '@/lib/saas/flags';
import { resolveOrgPdfBranding } from '@/lib/pdf/pdf-branding';

const Icon = ({ name, className }: { name: string; className?: string }) => {
  const C = (LucideIcons as unknown as IconRegistry)[name];
  return C ? <C className={className} /> : <LucideIcons.Circle className={className} />;
};

// ── Compliance Score Ring ──
const ComplianceScoreRing = ({ score, label, color }: { score: number; label: string; color: string }) => {
  const circumference = 2 * Math.PI * 36;
  const offset = circumference - (score / 100) * circumference;
  const statusColor = score >= 80 ? 'text-emerald-400' : score >= 50 ? 'text-amber-400' : 'text-red-400';
  const statusBg = score >= 80 ? 'from-emerald-500/20' : score >= 50 ? 'from-amber-500/20' : 'from-red-500/20';

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-20 h-20">
        <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r="36" fill="none" stroke="hsl(var(--border))" strokeWidth="4" />
          <motion.circle
            cx="40" cy="40" r="36" fill="none"
            stroke={color}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`text-lg font-bold ${statusColor}`}>{score}%</span>
        </div>
      </div>
      <span className="text-[10px] font-medium text-muted-foreground text-center">{label}</span>
    </div>
  );
};

// ── Hero with Compliance Score ──
const NR1Hero = ({ globalScore, motorScores, defensabilidade, hasData }: {
  globalScore: number;
  motorScores: Array<{ motorId: number; motorNome: string; score: number }>;
  defensabilidade: number;
  hasData: boolean;
}) => {
  const m1 = motorScores.find(m => m.motorId === 1);
  const m3 = motorScores.find(m => m.motorId === 3);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-orange-500/10 via-card to-red-500/5 p-6 md:p-8"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,hsl(var(--destructive)/0.08),transparent_60%)]" />
      <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-3">
            <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30 text-xs">
              NR-1 / GRO / PGR
            </Badge>
            <Badge variant="outline" className="text-xs border-red-500/30 text-red-400">
              Manual MTE 2026
            </Badge>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
            Prontidão NR-1 — Riscos Psicossociais
          </h1>
          <p className="text-muted-foreground max-w-2xl text-sm">
            Centro de governança de riscos psicossociais com rastreabilidade auditável. Cada ação gera evidência; cada motor alimenta seu nível de prontidão. Não substitui revisão humana qualificada.
          </p>
          <div className="flex items-center gap-3 mt-4 flex-wrap">
            {hasData ? (
              <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-xs">
                <LucideIcons.Database className="h-3 w-3 mr-1" />
                Dados reais · cálculo dinâmico
              </Badge>
            ) : (
              <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 text-xs">
                <LucideIcons.AlertCircle className="h-3 w-3 mr-1" />
                Aguardando primeira campanha COPSOQ II
              </Badge>
            )}
            <Badge variant="outline" className="text-xs">
              <LucideIcons.ShieldCheck className="h-3 w-3 mr-1" />
              Defensabilidade: {defensabilidade}%
            </Badge>
          </div>
        </div>

        {/* Score Rings dinâmicos */}
        <div className="flex gap-4 md:gap-6">
          <ComplianceScoreRing score={globalScore} label="Score Global" color="hsl(var(--primary))" />
          <ComplianceScoreRing score={m1?.score ?? 0} label={m1?.motorNome ?? 'Mensurar'} color="#f59e0b" />
          <ComplianceScoreRing score={m3?.score ?? 0} label={m3?.motorNome ?? 'Transformar'} color="#10b981" />
        </div>
      </div>
    </motion.div>
  );
};

// ── Quick Stats Strip ──
// Onda 7 (defensabilidade): antes exibia '47 evidências / 82% participação /
// 2.4k XP' HARDCODED como se fossem métricas reais de conformidade — risco de
// defensabilidade num vertical regulado. Agora deriva dos hooks reais
// (compliance + planos de ação) e mostra "—" quando não há dado real,
// nunca um número inventado.
const QuickStats = ({ real, evidenceCount, pendingCount, defensabilidade, globalScore }: {
  real: boolean;
  evidenceCount: number;
  pendingCount: number;
  defensabilidade: number;
  globalScore: number;
}) => {
  const v = (value: string | number) => (real ? String(value) : '—');
  const stats = [
    { icon: 'FileCheck', label: 'Evidências', value: v(evidenceCount), color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { icon: 'AlertTriangle', label: 'Ações pendentes', value: v(pendingCount), color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { icon: 'ShieldCheck', label: 'Defensabilidade', value: real ? `${defensabilidade}%` : '—', color: 'text-sky-400', bg: 'bg-sky-500/10' },
    { icon: 'Trophy', label: 'Índice NR-1', value: real ? `${globalScore}` : '—', color: 'text-violet-400', bg: 'bg-violet-500/10' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {stats.map((s, i) => (
        <motion.div
          key={s.label}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.08 }}
        >
          <Card className="bg-card/80 border-border">
            <CardContent className="p-3 flex items-center gap-3">
              <div className={`p-2 rounded-lg ${s.bg}`}>
                <Icon name={s.icon} className={`h-4 w-4 ${s.color}`} />
              </div>
              <div>
                <p className="text-lg font-bold text-foreground">{s.value}</p>
                <p className="text-[10px] text-muted-foreground">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
};

// ── Motor Card (Enhanced) ──
const MotorCard = ({ motor, score, onOpen }: { motor: NR1Motor; score: number; onOpen: () => void }) => {
  const mockProgress = score;
  const xpReward = [150, 120, 200, 180, 100][motor.id - 1];

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: motor.id * 0.08 }}
      whileHover={{ x: 4 }}
      onClick={onOpen}
      className="cursor-pointer group"
    >
      <Card className={`bg-card/80 border ${motor.borderColor} hover:shadow-lg hover:shadow-primary/5 transition-all duration-300`}>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className={`w-10 h-10 rounded-full ${motor.bgColor} flex items-center justify-center shrink-0`}>
              <span className={`text-sm font-bold ${motor.color}`}>{motor.id}</span>
            </div>
            <div className={`p-2.5 rounded-xl ${motor.bgColor} shrink-0`}>
              <Icon name={motor.icon} className={`h-5 w-5 ${motor.color}`} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <span className={`text-[10px] font-bold ${motor.color} uppercase tracking-wider`}>
                  {motor.exigencia}:
                </span>
                <h3 className="text-sm font-bold text-foreground">{motor.titulo}</h3>
              </div>
              <p className="text-xs text-muted-foreground">{motor.subtitulo}</p>
              <div className="flex items-center gap-3 mt-2">
                <Progress value={mockProgress} className="h-1.5 flex-1" />
                <span className="text-[10px] font-bold text-muted-foreground">{mockProgress}%</span>
                <Badge variant="outline" className="text-[9px] border-amber-500/30 text-amber-400">
                  +{xpReward} XP
                </Badge>
              </div>
            </div>
            <LucideIcons.ChevronRight className="h-5 w-5 text-muted-foreground/40 shrink-0 group-hover:text-primary transition-colors" />
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

// ── Motor Detail Modal (Enhanced — agora com painel de cálculo dinâmico) ──
const MotorDetailModal = ({ motor, motorScore, open, onClose }: {
  motor: NR1Motor | null;
  motorScore: ReturnType<typeof useComplianceScore>['motorScores'][number] | null;
  open: boolean;
  onClose: () => void;
}) => {
  if (!motor) return null;
  const mockProgress = motorScore?.score ?? 0;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto bg-card border-border">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-xl ${motor.bgColor}`}>
              <Icon name={motor.icon} className={`h-6 w-6 ${motor.color}`} />
            </div>
            <div className="flex-1">
              <p className={`text-[10px] font-bold ${motor.color} uppercase tracking-wider`}>
                Exigência {motor.exigencia}
              </p>
              <DialogTitle className="text-lg">{motor.titulo}</DialogTitle>
            </div>
            <ComplianceScoreRing score={mockProgress} label="" color="hsl(var(--primary))" />
          </div>
        </DialogHeader>

        <div className="space-y-5 mt-3">
          {motorScore && (
            <div className="rounded-xl bg-card border border-border p-4">
              <div className="flex items-center gap-2 mb-3">
                <LucideIcons.Activity className="h-4 w-4 text-primary" />
                <span className="text-xs font-bold text-primary uppercase tracking-wider">
                  Cálculo Dinâmico (Comitê v3.0)
                </span>
              </div>
              <ComplianceMotorPanel motor={motorScore} />
            </div>
          )}

          <div className="rounded-xl bg-amber-500/5 border border-amber-500/20 p-4">
            <div className="flex items-center gap-2 mb-2">
              <LucideIcons.Lock className="h-4 w-4 text-amber-400" />
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">Como a Plataforma Atende</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{motor.comoAtende}</p>
          </div>

          <div className="rounded-xl bg-secondary/50 border border-border p-4">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Motor responsável:</p>
            <p className="text-sm font-bold text-foreground">{motor.motorNome}</p>
            <p className={`text-xs ${motor.color}`}>{motor.subtitulo}</p>
          </div>

          <div>
            <h4 className="text-xs font-bold text-foreground uppercase tracking-wider mb-3">Funcionalidades</h4>
            <div className="space-y-2">
              {motor.funcionalidades.map((f, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-start gap-3 text-sm"
                >
                  <LucideIcons.CheckCircle2 className={`h-4 w-4 ${motor.color} mt-0.5 shrink-0`} />
                  <span className="text-foreground">{f}</span>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Gamification Integration */}
          <div className="rounded-xl bg-gradient-to-r from-primary/5 to-accent/5 border border-primary/20 p-4">
            <h4 className="text-xs font-bold text-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
              <LucideIcons.Trophy className="h-4 w-4 text-amber-400" />
              Recompensas de Compliance
            </h4>
            <div className="grid grid-cols-3 gap-2">
              {[
                { icon: 'Zap', label: 'XP', value: '+150', color: 'text-amber-400' },
                { icon: 'Medal', label: 'Badge', value: 'NR-1', color: 'text-violet-400' },
                { icon: 'Coins', label: 'IFT', value: '+30', color: 'text-emerald-400' },
              ].map((r) => (
                <div key={r.label} className="flex flex-col items-center gap-1 p-2 rounded-lg bg-card/50">
                  <Icon name={r.icon} className={`h-4 w-4 ${r.color}`} />
                  <span className={`text-xs font-bold ${r.color}`}>{r.value}</span>
                  <span className="text-[9px] text-muted-foreground">{r.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-amber-500/5 border border-amber-500/20 p-4 flex items-start gap-3">
            <LucideIcons.AlertTriangle className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
            <div>
              <span className="text-xs font-bold text-amber-400">Nota de transparência: </span>
              <span className="text-xs text-muted-foreground">{TRANSPARENCY_NOTE}</span>
            </div>
          </div>

          <Button className="w-full" variant="outline">
            <Icon name={motor.icon} className="h-4 w-4 mr-2" />
            Acessar {motor.motorNome}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// ── Journey Actor Tabs ──
const JourneyActorTabs = () => {
  const [activeActor, setActiveActor] = useState('rh');

  return (
    <div className="flex gap-2 overflow-x-auto pb-2">
      {JOURNEY_ACTORS.map((actor) => (
        <motion.button
          key={actor.id}
          onClick={() => setActiveActor(actor.id)}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-left transition-all shrink-0 ${
            activeActor === actor.id
              ? 'bg-primary/10 border-primary/30 shadow-sm'
              : 'bg-card border-border hover:border-primary/20'
          }`}
        >
          <Icon name={actor.icon} className={`h-5 w-5 ${actor.color}`} />
          <div>
            <p className={`text-xs font-bold ${activeActor === actor.id ? 'text-foreground' : 'text-muted-foreground'}`}>
              {actor.name}
            </p>
            <p className="text-[10px] text-muted-foreground">{actor.description}</p>
          </div>
        </motion.button>
      ))}
    </div>
  );
};

// ── Journey Phase Accordion ──
const JourneyPhaseAccordion = () => (
  <Accordion type="single" collapsible className="space-y-2">
    {JOURNEY_PHASES.map((phase) => {
      const phaseIcons = ['FileText', 'Radar', 'BarChart3', 'Zap', 'GraduationCap', 'FileCheck'];
      return (
        <AccordionItem key={phase.id} value={`phase-${phase.id}`} className="border-none">
          <AccordionTrigger className="px-4 py-3 rounded-xl bg-card border border-border hover:border-primary/20 hover:no-underline transition-all [&[data-state=open]]:border-primary/30 [&[data-state=open]]:bg-primary/5">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center">
                <Icon name={phaseIcons[phase.id - 1] || 'Circle'} className="h-4 w-4 text-foreground" />
              </div>
              <div className="text-left">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-foreground">{phase.id}. {phase.name}</span>
                  <Badge className={`text-[9px] ${phase.motorColor} border-none`}>
                    {phase.motorTag}
                  </Badge>
                </div>
                <p className="text-[10px] text-muted-foreground">{phase.stepsCount} etapas</p>
              </div>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-4 pt-3 pb-4">
            <div className="space-y-2 pl-11">
              {phase.steps.map((step, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="flex items-start gap-3"
                >
                  <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
                    <LucideIcons.Check className="h-3 w-3 text-emerald-400" />
                  </div>
                  <span className="text-sm text-foreground">{step}</span>
                </motion.div>
              ))}
              <Button variant="link" className="text-primary text-xs p-0 h-auto mt-2 pl-8">
                {phase.linkLabel} →
              </Button>
            </div>
          </AccordionContent>
        </AccordionItem>
      );
    })}
  </Accordion>
);

// ── Compliance Badges ──
const ComplianceBadges = () => {
  const badges = [
    { name: 'Identificador', desc: 'Complete o COPSOQ II', icon: 'Radar', rarity: 'COMMON', color: 'text-amber-400', earned: true },
    { name: 'Analista', desc: 'Analise 5+ dimensões', icon: 'BarChart3', rarity: 'RARE', color: 'text-sky-400', earned: true },
    { name: 'Transformador', desc: 'Implemente 3+ intervenções', icon: 'Zap', rarity: 'RARE', color: 'text-emerald-400', earned: false },
    { name: 'Educador', desc: 'Complete 3+ trilhas', icon: 'GraduationCap', rarity: 'EPIC', color: 'text-violet-400', earned: false },
    { name: 'Guardião NR-1', desc: 'Score ≥ 85% de compliance', icon: 'ShieldCheck', rarity: 'LEGENDARY', color: 'text-orange-400', earned: false },
  ];

  const rarityColors: Record<string, string> = {
    COMMON: 'border-slate-500/30 bg-slate-500/10',
    RARE: 'border-sky-500/30 bg-sky-500/10',
    EPIC: 'border-violet-500/30 bg-violet-500/10',
    LEGENDARY: 'border-orange-500/30 bg-orange-500/10',
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
      {badges.map((b, i) => (
        <motion.div
          key={b.name}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.08 }}
          className={`flex flex-col items-center gap-2 p-4 rounded-xl border ${rarityColors[b.rarity]} ${!b.earned ? 'opacity-40 grayscale' : ''} transition-all`}
        >
          <div className="relative">
            <Icon name={b.icon} className={`h-6 w-6 ${b.color}`} />
            {b.earned && (
              <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-500 flex items-center justify-center">
                <LucideIcons.Check className="h-2 w-2 text-white" />
              </div>
            )}
          </div>
          <span className="text-xs font-bold text-foreground text-center">{b.name}</span>
          <span className="text-[9px] text-muted-foreground text-center">{b.desc}</span>
          <Badge variant="outline" className="text-[8px]">{b.rarity}</Badge>
        </motion.div>
      ))}
    </div>
  );
};

// ── Checklist de Prontidão ──
const ReadinessChecklist = () => {
  const items = [
    { label: 'COPSOQ II aplicado', done: true },
    { label: 'Bandas de risco classificadas', done: true },
    { label: 'Backlog de intervenções criado', done: true },
    { label: 'Responsáveis designados', done: false },
    { label: 'Trilhas de capacitação ativas', done: false },
    { label: 'Relatório Q1 gerado', done: false },
    { label: 'Evidências documentais completas', done: false },
    { label: 'Ciclo de re-medição agendado', done: false },
  ];

  const completed = items.filter(i => i.done).length;
  const pct = Math.round((completed / items.length) * 100);

  return (
    <Card className="bg-card border-border">
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
            <LucideIcons.ClipboardCheck className="h-4 w-4 text-primary" />
            Prontidão para Auditoria
          </h3>
          <Badge className={`text-xs ${pct >= 80 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
            {pct}%
          </Badge>
        </div>
        <Progress value={pct} className="h-2 mb-4" />
        <div className="space-y-2">
          {items.map((item, i) => (
            <div key={i} className="flex items-center gap-3 text-sm">
              {item.done ? (
                <LucideIcons.CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              ) : (
                <LucideIcons.Circle className="h-4 w-4 text-muted-foreground/30 shrink-0" />
              )}
              <span className={item.done ? 'text-foreground' : 'text-muted-foreground'}>{item.label}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

// ── Campaigns Tab ──
const NR1CampaignsTabContent = () => {
  const { org } = useOrganization();
  return (
    <div className="space-y-4">
      <CampaignManagerPanel orgId={org?.id ?? null} />
      <CampaignResultsDashboard
        orgId={org?.id ?? null}
        orgName={org?.name}
        pdfBranding={isSaasFlagOn('pdfBranding') && org ? resolveOrgPdfBranding(org) : undefined}
      />
    </div>
  );
};

// ── Main Page ──
const NR1Compliance = () => {
  const [selectedMotor, setSelectedMotor] = useState<NR1Motor | null>(null);
  const [activeTab, setActiveTab] = useState('command');
  const [highlightedActionId, setHighlightedActionId] = useState<string | undefined>(undefined);
  const [promoteTarget, setPromoteTarget] = useState<RecommendedAction | null>(null);

  const handleOpenAction = (actionId: string) => {
    setHighlightedActionId(actionId);
    setActiveTab('action-plan');
  };

  const handlePromoteAction = (action: RecommendedAction) => setPromoteTarget(action);
  const handleCreated = (newId: string) => {
    setHighlightedActionId(newId);
    setActiveTab('action-plan');
  };
  const compliance = useComplianceScore();
  const { profile } = useSupabaseAuth();
  const schoolId = profile?.school_id ?? null;
  const { rows: copsoqRows } = useCopsoqAggregated(schoolId, 5);
  const { items: actionItems, isMock: actionsAreMock } = useNR1ActionPlans(schoolId);

  // KPIs reais para a QuickStats (Onda 7) — só contam como "real" quando há
  // dado de compliance E os planos de ação não são o fallback mock.
  const kpisReal = compliance.hasData && !actionsAreMock;
  const evidenceCount = actionItems.reduce((n, a) => n + (a.evidences?.length ?? 0), 0);
  const pendingCount = actionItems.filter((a) => a.status !== 'concluida').length;

  const aggregatedScores = useMemo(
    () =>
      copsoqRows
        .filter((r) => r.meets_min_n && r.avg_score != null)
        .map((r) => ({
          subscale: r.factor,
          avgScore: Number(r.avg_score),
          respondents: Number(r.respondents),
        })),
    [copsoqRows],
  );

  const selectedMotorScore = useMemo(
    () => (selectedMotor ? compliance.motorScores.find(m => m.motorId === selectedMotor.id) ?? null : null),
    [selectedMotor, compliance.motorScores]
  );

  return (
    <ScrollArea className="h-[calc(100vh-4rem)]">
      <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        <NR1Hero
          globalScore={compliance.globalScore}
          motorScores={compliance.motorScores}
          defensabilidade={compliance.defensabilidade}
          hasData={compliance.hasData}
        />
        <QuickStats
          real={kpisReal}
          evidenceCount={evidenceCount}
          pendingCount={pendingCount}
          defensabilidade={compliance.defensabilidade}
          globalScore={compliance.globalScore}
        />

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-secondary/50 border border-border flex-wrap h-auto gap-1">
            <TabsTrigger value="command" className="text-xs">
              <LucideIcons.Compass className="h-3.5 w-3.5 mr-1.5" />
              Centro de Comando
            </TabsTrigger>
            <TabsTrigger value="action-plan" className="text-xs">
              <LucideIcons.ClipboardList className="h-3.5 w-3.5 mr-1.5" />
              Plano de Ação
            </TabsTrigger>
            <TabsTrigger value="campaigns" className="text-xs">
              <LucideIcons.Link2 className="h-3.5 w-3.5 mr-1.5" />
              Campanhas
            </TabsTrigger>
            <TabsTrigger value="overview" className="text-xs">
              <LucideIcons.Shield className="h-3.5 w-3.5 mr-1.5" />
              5 Motores
            </TabsTrigger>
            <TabsTrigger value="mapa" className="text-xs">
              <LucideIcons.Network className="h-3.5 w-3.5 mr-1.5" />
              Mapa & Matriz
            </TabsTrigger>
            <TabsTrigger value="journey" className="text-xs">
              <LucideIcons.Map className="h-3.5 w-3.5 mr-1.5" />
              Jornada
            </TabsTrigger>
            <TabsTrigger value="badges" className="text-xs">
              <LucideIcons.Award className="h-3.5 w-3.5 mr-1.5" />
              Conquistas
            </TabsTrigger>
            <TabsTrigger value="readiness" className="text-xs">
              <LucideIcons.ClipboardCheck className="h-3.5 w-3.5 mr-1.5" />
              Prontidão
            </TabsTrigger>
            <TabsTrigger value="inovacoes" className="text-xs">
              <LucideIcons.Atom className="h-3.5 w-3.5 mr-1.5" />
              Inovações
            </TabsTrigger>
            <TabsTrigger value="fibia" className="text-xs">
              <LucideIcons.Sparkles className="h-3.5 w-3.5 mr-1.5" />
              FIBia
            </TabsTrigger>
          </TabsList>

          <TabsContent value="command" className="mt-4">
            <NR1CommandCenter
              schoolId={schoolId ?? ''}
              role="gestor_escolar"
              aggregatedScores={aggregatedScores}
              onOpenAction={handleOpenAction}
              onPromoteAction={handlePromoteAction}
            />
          </TabsContent>

          <TabsContent value="action-plan" className="mt-4">
            <NR1ActionPlanBoard schoolId={schoolId} highlightedActionId={highlightedActionId} />
          </TabsContent>

          <TabsContent value="campaigns" className="mt-4">
            <NR1CampaignsTabContent />
          </TabsContent>

          <TabsContent value="overview" className="mt-4 space-y-3">
            {NR1_MOTORS.map((motor) => {
              const ms = compliance.motorScores.find(m => m.motorId === motor.id);
              return (
                <MotorCard
                  key={motor.id}
                  motor={motor}
                  score={ms?.score ?? 0}
                  onOpen={() => setSelectedMotor(motor)}
                />
              );
            })}
          </TabsContent>

          <TabsContent value="mapa" className="mt-4 space-y-4">
            <Card className="bg-gradient-to-br from-primary/[0.04] via-card to-accent/[0.04] border-primary/20">
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-accent grid place-items-center text-white shadow-md flex-shrink-0">
                    <LucideIcons.Network className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-foreground mb-1">
                      Tecido Conjuntivo · Drivers ↔ COPSOQ II ↔ NR-1
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Mapa interativo do <strong>Comitê v3.0</strong>: navegue dos 12 drivers de bem-estar
                      às subescalas COPSOQ II e aos fatores de risco psicossocial NR-1 (FRPRT).
                      Cada conexão é rastreável e auditável.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <MapaConexoesNR1 />
            <RiskMatrix5x5 />
          </TabsContent>

          <TabsContent value="journey" className="mt-4 space-y-5">
            <JourneyActorTabs />
            <JourneyPhaseAccordion />
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="rounded-xl bg-amber-500/5 border border-amber-500/20 p-4"
            >
              <div className="flex items-start gap-3">
                <LucideIcons.BookOpen className="h-5 w-5 text-amber-400 mt-0.5 shrink-0" />
                <div>
                  <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-1">
                    Fundamentação NR-1 (Manual MTE 2026)
                  </h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">{NR1_FUNDAMENTATION}</p>
                </div>
              </div>
            </motion.div>
            <div className="flex justify-center">
              <Button className="bg-primary text-primary-foreground px-8 py-3 text-sm font-bold rounded-xl">
                <LucideIcons.Rocket className="h-4 w-4 mr-2" />
                Iniciar Jornada
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="badges" className="mt-4 space-y-4">
            <div className="rounded-xl bg-gradient-to-r from-primary/5 to-accent/5 border border-primary/20 p-4">
              <h3 className="text-sm font-bold text-foreground mb-1 flex items-center gap-2">
                <LucideIcons.Trophy className="h-4 w-4 text-amber-400" />
                Badges de Compliance NR-1
              </h3>
              <p className="text-xs text-muted-foreground mb-4">
                Complete ações de compliance para desbloquear badges exclusivos e ganhar XP.
              </p>
              <ComplianceBadges />
            </div>
          </TabsContent>

          <TabsContent value="readiness" className="mt-4 space-y-4">
            <NR1ReadinessExportCard
              input={{
                schoolId,
                schoolName: profile?.name ? `Organização de ${profile.name}` : undefined,
                globalScore: compliance.globalScore,
                defensabilidade: compliance.defensabilidade,
                motorScores: compliance.motorScores,
                aggregatedScores,
                actions: actionItems,
                role: 'gestor_escolar',
              }}
            />
            <NR1BenchmarkCard schoolId={schoolId ?? null} />
            <NR1AISuggestionsCard schoolId={schoolId ?? null} rows={copsoqRows} />
            <div className="grid md:grid-cols-2 gap-4">
              <ReadinessChecklist />
              <Card className="bg-card border-border">
                <CardContent className="p-5">
                  <h3 className="text-sm font-bold text-foreground mb-4 flex items-center gap-2">
                    <LucideIcons.Calendar className="h-4 w-4 text-primary" />
                    Ciclo de Conformidade
                  </h3>
                  <div className="space-y-3">
                    {['Q1 — Baseline & Identificação', 'Q2 — Intervenções & Treinamento', 'Q3 — Acompanhamento & Revisão', 'Q4 — Re-medição & Relatório Final'].map((q, i) => (
                      <div key={q} className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${i === 0 ? 'bg-emerald-500/20' : 'bg-muted'}`}>
                          <span className={`text-xs font-bold ${i === 0 ? 'text-emerald-400' : 'text-muted-foreground'}`}>
                            Q{i + 1}
                          </span>
                        </div>
                        <div className="flex-1">
                          <p className="text-sm text-foreground">{q}</p>
                        </div>
                        {i === 0 && (
                          <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-[9px]">
                            Ativo
                          </Badge>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="inovacoes" className="mt-4 space-y-4">
            <Card className="bg-gradient-to-br from-primary/[0.04] via-card to-accent/[0.04] border-primary/20">
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-accent grid place-items-center text-white shadow-md flex-shrink-0">
                    <LucideIcons.Atom className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-foreground mb-1">
                      Inovações NR-1 · Camada de Vanguarda
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Três motores próprios que elevam a assertividade técnica do compliance NR-1:
                      <strong> Pulse Sentinel</strong> (early warning semanal),
                      <strong> Evidence Chain</strong> (auditoria tamper-evident SHA-256) e
                      <strong> Digital Twin</strong> (Monte Carlo para portfólio de intervenções).
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <NR1PulseSentinel />
            <NR1EvidenceChain />
            <NR1DigitalTwin />
          </TabsContent>

          <TabsContent value="fibia" className="mt-4 space-y-3">
            <Card className="bg-gradient-to-br from-primary/[0.04] via-card to-accent/[0.04] border-primary/20">
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-accent grid place-items-center text-white shadow-md flex-shrink-0">
                    <LucideIcons.Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-foreground mb-1">
                      FIBia · Conselheira NR-1 / GRO / PGR
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Conversa ancorada nos documentos da RAG: <strong>Manual COPSOQ II (Portugal)</strong> + <strong>Guia MTE NR-1 (GRO 2026)</strong>.
                      Tire dúvidas sobre os 5 motores, planos de ação e estruturação do PGR.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <PsychosocialChatbot />
          </TabsContent>
        </Tabs>

        <MotorDetailModal
          motor={selectedMotor}
          motorScore={selectedMotorScore}
          open={!!selectedMotor}
          onClose={() => setSelectedMotor(null)}
        />

        <PromoteRecommendationDialog
          open={!!promoteTarget}
          onOpenChange={(o) => !o && setPromoteTarget(null)}
          schoolId={schoolId}
          recommendation={promoteTarget}
          onCreated={handleCreated}
        />
      </div>
    </ScrollArea>
  );
};

export default NR1Compliance;