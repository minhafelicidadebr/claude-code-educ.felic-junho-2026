// ============================================
// FEATURE SHOWCASE
// Componente pedagógico que apresenta uma seção
// (Como funciona + Demo interativa + Próximos passos)
// usado quando o usuário ainda não tem vínculo
// com turma/projeto para experimentar de verdade.
// ============================================

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import {
  Sparkles, BookOpen, Play, ArrowRight, CheckCircle2,
  Lightbulb, Compass, Rocket, type LucideIcon,
} from 'lucide-react';

export interface ShowcaseStep {
  /** Curto rótulo do passo (Ex.: "Diagnóstico") */
  label: string;
  /** Descrição do que acontece neste passo */
  description: string;
  /** Bloco demo: card com mini-conteúdo simulado */
  demoTitle: string;
  demoBody: React.ReactNode;
}

export interface ShowcaseFeature {
  icon: LucideIcon;
  title: string;
  description: string;
}

export interface ShowcaseShortcut {
  label: string;
  to: string;
  icon?: LucideIcon;
  variant?: 'default' | 'outline' | 'secondary';
}

export interface FeatureShowcaseProps {
  /** Ícone grande do hero */
  icon: LucideIcon;
  /** Etiqueta superior (Ex.: "Sem turma vinculada · Modo Showcase") */
  eyebrow: string;
  /** Título principal */
  title: string;
  /** Subtítulo / pitch educacional */
  pitch: string;
  /** Cor tailwind para o gradient/ aurora (text-*) */
  accentClass?: string;
  /** Lista de funcionalidades-chave (4-6 itens) */
  features: ShowcaseFeature[];
  /** Passos do fluxo operacional (3-5) — alimentam a simulação */
  steps: ShowcaseStep[];
  /** Citação metodológica curta com fonte rastreável */
  methodology: {
    title: string;
    body: string;
    sources: string[];
  };
  /** Botões CTA exibidos ao final */
  shortcuts: ShowcaseShortcut[];
  /** Callback ao clicar em "Quero participar" */
  onPrimary?: () => void;
  primaryLabel?: string;
}

export const FeatureShowcase: React.FC<FeatureShowcaseProps> = ({
  icon: Icon,
  eyebrow,
  title,
  pitch,
  accentClass = 'text-primary',
  features,
  steps,
  methodology,
  shortcuts,
  onPrimary,
  primaryLabel = 'Quero participar',
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const progress = useMemo(
    () => Math.round(((stepIdx + 1) / steps.length) * 100),
    [stepIdx, steps.length],
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ====================== HERO ====================== */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-card via-secondary/40 to-primary/5 p-6 md:p-10"
      >
        <div className="pointer-events-none absolute top-0 right-0 h-72 w-72 rounded-full bg-primary/10 blur-[100px]" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-48 w-48 rounded-full bg-accent/10 blur-[80px]" />

        <div className="relative z-10 grid gap-6 md:grid-cols-[auto,1fr] md:items-center">
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.15 }}
            className={cn(
              'flex h-20 w-20 items-center justify-center rounded-3xl border border-primary/20 bg-primary/10',
              accentClass,
            )}
          >
            <Icon className="h-10 w-10" />
          </motion.div>

          <div>
            <Badge variant="outline" className="mb-3 gap-1.5 text-[11px] font-bold uppercase tracking-wider">
              <Sparkles className="h-3 w-3" />
              {eyebrow}
            </Badge>
            <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground">{title}</h1>
            <p className="mt-2 max-w-2xl text-sm md:text-base text-muted-foreground">{pitch}</p>
          </div>
        </div>
      </motion.div>

      {/* ====================== TABS ====================== */}
      <Tabs defaultValue="how" className="w-full">
        <TabsList className="grid w-full grid-cols-3 border border-border bg-card/50">
          <TabsTrigger value="how" className="gap-1.5 text-xs">
            <Compass className="h-3.5 w-3.5" />
            Como funciona
          </TabsTrigger>
          <TabsTrigger value="demo" className="gap-1.5 text-xs">
            <Play className="h-3.5 w-3.5" />
            Demo interativa
          </TabsTrigger>
          <TabsTrigger value="next" className="gap-1.5 text-xs">
            <Rocket className="h-3.5 w-3.5" />
            Próximos passos
          </TabsTrigger>
        </TabsList>

        {/* ---------- COMO FUNCIONA ---------- */}
        <TabsContent value="how" className="mt-6 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * i }}
              >
                <Card className="h-full border-border bg-card/80 transition-colors hover:border-primary/40">
                  <CardContent className="flex items-start gap-3 p-4">
                    <div className={cn('rounded-xl bg-primary/10 p-2', accentClass)}>
                      <f.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-foreground">{f.title}</h3>
                      <p className="mt-0.5 text-xs text-muted-foreground">{f.description}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <Card className="border-dashed border-primary/30 bg-primary/5">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <Lightbulb className={cn('mt-0.5 h-5 w-5 shrink-0', accentClass)} />
                <div>
                  <p className="text-sm font-bold text-foreground">{methodology.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{methodology.body}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {methodology.sources.map((src) => (
                      <Badge key={src} variant="outline" className="text-[10px]">
                        {src}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---------- DEMO INTERATIVA ---------- */}
        <TabsContent value="demo" className="mt-6 space-y-4">
          <Card className="border-border bg-card/80">
            <CardContent className="p-4 md:p-6">
              {/* Stepper */}
              <div className="mb-4 flex flex-wrap items-center gap-2">
                {steps.map((s, i) => (
                  <button
                    key={s.label}
                    onClick={() => setStepIdx(i)}
                    className={cn(
                      'flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wider transition-all',
                      i === stepIdx
                        ? 'border-primary bg-primary text-primary-foreground'
                        : i < stepIdx
                        ? 'border-primary/40 bg-primary/10 text-primary'
                        : 'border-border bg-secondary/40 text-muted-foreground hover:border-primary/30',
                    )}
                  >
                    {i < stepIdx && <CheckCircle2 className="h-3 w-3" />}
                    {i + 1}. {s.label}
                  </button>
                ))}
              </div>

              <Progress value={progress} className="mb-5 h-1.5" />

              {/* Step content */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={stepIdx}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-4"
                >
                  <div>
                    <h3 className="font-display text-lg font-bold text-foreground">
                      {steps[stepIdx].label}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {steps[stepIdx].description}
                    </p>
                  </div>

                  <Card className="border-primary/20 bg-gradient-to-br from-secondary/40 to-card">
                    <CardContent className="p-4">
                      <Badge variant="outline" className="mb-2 text-[10px] uppercase tracking-wider">
                        Simulação · {steps[stepIdx].demoTitle}
                      </Badge>
                      <div className="text-sm text-foreground">{steps[stepIdx].demoBody}</div>
                    </CardContent>
                  </Card>
                </motion.div>
              </AnimatePresence>

              <div className="mt-5 flex items-center justify-between">
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={stepIdx === 0}
                  onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                >
                  Anterior
                </Button>
                {stepIdx < steps.length - 1 ? (
                  <Button
                    size="sm"
                    className="gap-1.5"
                    onClick={() => setStepIdx((i) => Math.min(steps.length - 1, i + 1))}
                  >
                    Próximo passo <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                ) : (
                  <Button size="sm" className="gap-1.5" onClick={onPrimary}>
                    <Rocket className="h-3.5 w-3.5" /> {primaryLabel}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---------- PRÓXIMOS PASSOS ---------- */}
        <TabsContent value="next" className="mt-6 space-y-4">
          <Card className="border-border bg-card/80">
            <CardContent className="p-4 md:p-6">
              <div className="mb-4 flex items-start gap-3">
                <BookOpen className={cn('mt-0.5 h-5 w-5', accentClass)} />
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    O que destrava quando você se conectar a uma turma
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Esta seção é colaborativa por design. Sua participação ativa uma turma
                    real, com dados próprios, mentor responsável e XP coletivo.
                  </p>
                </div>
              </div>

              <ul className="space-y-2">
                {features.map((f) => (
                  <li
                    key={`unlock-${f.title}`}
                    className="flex items-start gap-2 rounded-xl border border-border bg-secondary/30 p-3"
                  >
                    <CheckCircle2 className={cn('mt-0.5 h-4 w-4 shrink-0', accentClass)} />
                    <span className="text-xs text-foreground">
                      <strong>{f.title}.</strong>{' '}
                      <span className="text-muted-foreground">{f.description}</span>
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex flex-wrap gap-2">
                {shortcuts.map((s) => (
                  <Button
                    key={s.to}
                    asChild={false}
                    variant={s.variant ?? 'default'}
                    size="sm"
                    className="gap-1.5"
                    onClick={() => (window.location.href = s.to)}
                  >
                    {s.icon && <s.icon className="h-3.5 w-3.5" />}
                    {s.label}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default FeatureShowcase;
