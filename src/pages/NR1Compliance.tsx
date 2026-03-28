import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as LucideIcons from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import {
  NR1_MOTORS, TRANSPARENCY_NOTE, JOURNEY_ACTORS, JOURNEY_PHASES,
  NR1_FUNDAMENTATION, type NR1Motor, type JourneyPhase,
} from '@/lib/nr1-compliance-data';

const Icon = ({ name, className }: { name: string; className?: string }) => {
  const C = (LucideIcons as any)[name];
  return C ? <C className={className} /> : <LucideIcons.Circle className={className} />;
};

// ── Hero ──
const NR1Hero = () => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-orange-500/10 via-card to-red-500/5 p-6 md:p-8"
  >
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,hsl(var(--destructive)/0.08),transparent_60%)]" />
    <div className="relative z-10">
      <div className="flex items-center gap-2 mb-3">
        <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30 text-xs">
          NR-1 / GRO / PGR
        </Badge>
        <Badge variant="outline" className="text-xs border-red-500/30 text-red-400">
          Manual MTE 2026
        </Badge>
      </div>
      <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
        Conformidade NR-1 — Riscos Psicossociais
      </h1>
      <p className="text-muted-foreground max-w-2xl">
        Como a plataforma atende cada exigência da NR-1. Clique em cada exigência para entender como
        nossos motores entregam prontidão documental e governança real.
      </p>
    </div>
    <div className="absolute top-6 right-6 hidden md:flex">
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500/20 to-red-500/10 border border-orange-500/30 flex items-center justify-center">
        <LucideIcons.ShieldCheck className="h-7 w-7 text-orange-400" />
      </div>
    </div>
  </motion.div>
);

// ── Motor Card ──
const MotorCard = ({
  motor,
  onOpen,
}: {
  motor: NR1Motor;
  onOpen: () => void;
}) => (
  <motion.div
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay: motor.id * 0.08 }}
    whileHover={{ x: 4 }}
    onClick={onOpen}
    className="cursor-pointer"
  >
    <Card className={`bg-card/80 border ${motor.borderColor} hover:shadow-lg hover:shadow-primary/5 transition-all duration-300`}>
      <CardContent className="p-4 flex items-center gap-4">
        {/* Number */}
        <div className={`w-10 h-10 rounded-full ${motor.bgColor} flex items-center justify-center shrink-0`}>
          <span className={`text-sm font-bold ${motor.color}`}>{motor.id}</span>
        </div>

        {/* Icon */}
        <div className={`p-2.5 rounded-xl ${motor.bgColor} shrink-0`}>
          <Icon name={motor.icon} className={`h-5 w-5 ${motor.color}`} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className={`text-[10px] font-bold ${motor.color} uppercase tracking-wider`}>
              {motor.exigencia}:
            </span>
            <h3 className="text-sm font-bold text-foreground">{motor.titulo}</h3>
          </div>
          <p className="text-xs text-muted-foreground">{motor.subtitulo}</p>
          <span className={`text-[10px] font-bold ${motor.color} mt-1 inline-block`}>{motor.motorNome}</span>
        </div>

        {/* Arrow */}
        <LucideIcons.ChevronRight className="h-5 w-5 text-muted-foreground/40 shrink-0" />
      </CardContent>
    </Card>
  </motion.div>
);

// ── Motor Detail Modal ──
const MotorDetailModal = ({
  motor,
  open,
  onClose,
}: {
  motor: NR1Motor | null;
  open: boolean;
  onClose: () => void;
}) => {
  if (!motor) return null;
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto bg-card border-border">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-xl ${motor.bgColor}`}>
              <Icon name={motor.icon} className={`h-6 w-6 ${motor.color}`} />
            </div>
            <div>
              <p className={`text-[10px] font-bold ${motor.color} uppercase tracking-wider`}>
                Exigência {motor.exigencia}
              </p>
              <DialogTitle className="text-lg">{motor.titulo}</DialogTitle>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-5 mt-3">
          {/* How it works */}
          <div className="rounded-xl bg-amber-500/5 border border-amber-500/20 p-4">
            <div className="flex items-center gap-2 mb-2">
              <LucideIcons.Lock className="h-4 w-4 text-amber-400" />
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">Como a Plataforma Atende</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{motor.comoAtende}</p>
          </div>

          {/* Motor responsible */}
          <div className="rounded-xl bg-secondary/50 border border-border p-4">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Motor responsável:</p>
            <p className="text-sm font-bold text-foreground">{motor.motorNome}</p>
            <p className={`text-xs ${motor.color}`}>{motor.subtitulo}</p>
          </div>

          {/* Features */}
          <div>
            <h4 className="text-xs font-bold text-foreground uppercase tracking-wider mb-3">Funcionalidades</h4>
            <div className="space-y-2">
              {motor.funcionalidades.map((f, i) => (
                <div key={i} className="flex items-start gap-3 text-sm">
                  <LucideIcons.CheckCircle2 className={`h-4 w-4 ${motor.color} mt-0.5 shrink-0`} />
                  <span className="text-foreground">{f}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Transparency */}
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
        <button
          key={actor.id}
          onClick={() => setActiveActor(actor.id)}
          className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-left transition-all shrink-0 ${
            activeActor === actor.id
              ? 'bg-primary/10 border-primary/30'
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
        </button>
      ))}
    </div>
  );
};

// ── Journey Phase ──
const JourneyPhaseAccordion = () => (
  <Accordion type="single" collapsible className="space-y-2">
    {JOURNEY_PHASES.map((phase) => (
      <AccordionItem key={phase.id} value={`phase-${phase.id}`} className="border-none">
        <AccordionTrigger className="px-4 py-3 rounded-xl bg-card border border-border hover:border-primary/20 hover:no-underline transition-all [&[data-state=open]]:border-primary/30 [&[data-state=open]]:bg-primary/5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center">
              <Icon
                name={
                  phase.id === 1 ? 'FileText' :
                  phase.id === 2 ? 'Radar' :
                  phase.id === 3 ? 'BarChart3' :
                  phase.id === 4 ? 'Zap' :
                  phase.id === 5 ? 'GraduationCap' : 'FileCheck'
                }
                className="h-4 w-4 text-foreground"
              />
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
              <div key={i} className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
                  <LucideIcons.Check className="h-3 w-3 text-emerald-400" />
                </div>
                <span className="text-sm text-foreground">{step}</span>
              </div>
            ))}
            <Button variant="link" className="text-primary text-xs p-0 h-auto mt-2 pl-8">
              {phase.linkLabel} →
            </Button>
          </div>
        </AccordionContent>
      </AccordionItem>
    ))}
  </Accordion>
);

// ── Main Page ──
const NR1Compliance = () => {
  const [selectedMotor, setSelectedMotor] = useState<NR1Motor | null>(null);

  return (
    <ScrollArea className="h-[calc(100vh-4rem)]">
      <div className="max-w-5xl mx-auto px-4 py-6 space-y-8">
        <NR1Hero />

        {/* 5 Motors */}
        <section>
          <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
            <LucideIcons.Shield className="h-5 w-5 text-orange-400" />
            5 Exigências da NR-1
          </h2>
          <div className="space-y-3">
            {NR1_MOTORS.map((motor) => (
              <MotorCard
                key={motor.id}
                motor={motor}
                onOpen={() => setSelectedMotor(motor)}
              />
            ))}
          </div>
        </section>

        {/* Operational Journey */}
        <section>
          <h2 className="text-lg font-bold text-foreground mb-2 flex items-center gap-2">
            <LucideIcons.Map className="h-5 w-5 text-primary" />
            Jornada Operacional NR-1
          </h2>
          <p className="text-sm text-muted-foreground mb-5">
            O roadmap completo de cada ator no ecossistema organizacional — da contratação do SaaS à prontidão para auditoria.
          </p>

          <JourneyActorTabs />

          <div className="mt-4">
            <JourneyPhaseAccordion />
          </div>

          {/* Fundamentation Note */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-6 rounded-xl bg-amber-500/5 border border-amber-500/20 p-4"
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

          {/* CTA */}
          <div className="mt-6 flex justify-center">
            <Button className="bg-primary text-primary-foreground px-8 py-3 text-sm font-bold rounded-xl">
              <LucideIcons.Rocket className="h-4 w-4 mr-2" />
              Iniciar Jornada
            </Button>
          </div>
        </section>

        <MotorDetailModal
          motor={selectedMotor}
          open={!!selectedMotor}
          onClose={() => setSelectedMotor(null)}
        />
      </div>
    </ScrollArea>
  );
};

export default NR1Compliance;
