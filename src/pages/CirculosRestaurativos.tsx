import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Heart, Users, BookOpen, CheckCircle, AlertTriangle, MessageCircle, Scale, HandHeart, ChevronRight, Clock, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const PROTOCOL_STEPS = [
  {
    step: 1,
    title: 'Identificação do Conflito',
    description: 'Um membro da comunidade escolar reporta situação de conflito que precisa de mediação',
    icon: AlertTriangle,
    color: 'text-amber-400 bg-amber-400/10',
    actions: ['Preencher ficha de relato (anônima ou identificada)', 'Classificar gravidade (leve, moderado, grave)', 'Encaminhar para facilitador designado'],
  },
  {
    step: 2,
    title: 'Preparação Individual',
    description: 'Facilitador conversa individualmente com cada parte envolvida',
    icon: MessageCircle,
    color: 'text-primary bg-primary/10',
    actions: ['Escuta ativa sem julgamento', 'Explicar processo restaurativo', 'Obter consentimento de participação', 'Preparar emocionalmente para o círculo'],
  },
  {
    step: 3,
    title: 'Círculo Restaurativo',
    description: 'Reunião mediada com todas as partes em formato circular',
    icon: Users,
    color: 'text-accent bg-accent/10',
    actions: ['Abertura com pacto de respeito', 'Cada parte compartilha perspectiva', 'Explorar impacto emocional', 'Buscar compreensão mútua', 'Identificar necessidades de cada parte'],
  },
  {
    step: 4,
    title: 'Acordo Restaurativo',
    description: 'As partes co-constroem um plano de reparação e prevenção',
    icon: HandHeart,
    color: 'text-emerald-400 bg-emerald-400/10',
    actions: ['Definir ações de reparação (não punição)', 'Estabelecer compromissos mútuos', 'Combinar check-in de acompanhamento', 'Registrar acordo (com consentimento)'],
  },
  {
    step: 5,
    title: 'Acompanhamento',
    description: 'Facilitador verifica cumprimento do acordo e bem-estar das partes',
    icon: Shield,
    color: 'text-blue-400 bg-blue-400/10',
    actions: ['Check-in individual após 1 semana', 'Verificar cumprimento de compromissos', 'Avaliar se conflito foi resolvido', 'Encerrar ou reabrir processo se necessário'],
  },
];

const PRINCIPLES = [
  { icon: Heart, title: 'Escuta sem Julgamento', desc: 'Todos têm direito de serem ouvidos plenamente' },
  { icon: Scale, title: 'Não Punição', desc: 'Foco em reparação e aprendizado, nunca em castigo' },
  { icon: Shield, title: 'Confidencialidade', desc: 'O que acontece no círculo permanece no círculo' },
  { icon: Users, title: 'Voluntariedade', desc: 'Participação é sempre voluntária e consentida' },
  { icon: HandHeart, title: 'Responsabilização', desc: 'Assumir impacto das ações sem culpabilização' },
  { icon: BookOpen, title: 'Aprendizado', desc: 'Cada conflito é oportunidade de crescimento coletivo' },
];

const CirculosRestaurativos = () => {
  const [expandedStep, setExpandedStep] = useState<number | null>(null);

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-foreground font-display flex items-center gap-2">
          <Shield className="h-6 w-6 text-primary" />
          Círculos Restaurativos
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Protocolo de mediação de conflitos baseado em justiça restaurativa — "Conflito faz parte. Violência, não."
        </p>
      </div>

      {/* Principles */}
      <div className="bg-card rounded-2xl border border-border p-5">
        <h2 className="font-bold text-foreground mb-4 flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-primary" />
          Princípios Fundamentais
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {PRINCIPLES.map((p) => (
            <div key={p.title} className="flex items-start gap-3 p-3 rounded-xl bg-secondary/30 border border-border">
              <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
                <p.icon className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-foreground">{p.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{p.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Protocol Steps */}
      <div>
        <h2 className="font-bold text-foreground mb-4 flex items-center gap-2">
          <FileText className="h-4 w-4 text-primary" />
          Protocolo em 5 Etapas
        </h2>
        <div className="space-y-3">
          {PROTOCOL_STEPS.map((step) => {
            const isExpanded = expandedStep === step.step;
            return (
              <motion.div
                key={step.step}
                className="bg-card rounded-2xl border border-border overflow-hidden"
              >
                <button
                  onClick={() => setExpandedStep(isExpanded ? null : step.step)}
                  className="w-full flex items-center gap-4 p-5 text-left hover:bg-secondary/30 transition-colors"
                >
                  <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0", step.color)}>
                    <step.icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Etapa {step.step}</p>
                    <p className="font-bold text-foreground">{step.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{step.description}</p>
                  </div>
                  <ChevronRight className={cn("h-5 w-5 text-muted-foreground transition-transform", isExpanded && "rotate-90")} />
                </button>

                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="px-5 pb-5"
                  >
                    <div className="bg-secondary/30 rounded-xl p-4 ml-14 space-y-2">
                      <p className="text-xs font-bold text-muted-foreground uppercase">Ações do Facilitador:</p>
                      {step.actions.map((action, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                          <p className="text-sm text-foreground">{action}</p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Quick stats */}
      <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-2xl border border-primary/20 p-6 text-center">
        <h3 className="font-bold text-foreground text-lg mb-2">Impacto dos Círculos Restaurativos</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Escolas que implementam justiça restaurativa registram até 40% de redução em conflitos graves e aumento significativo no senso de pertencimento.
        </p>
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-card/50 rounded-xl p-3">
            <p className="text-2xl font-bold text-primary">40%</p>
            <p className="text-[10px] text-muted-foreground uppercase font-bold">Redução de conflitos</p>
          </div>
          <div className="bg-card/50 rounded-xl p-3">
            <p className="text-2xl font-bold text-accent">85%</p>
            <p className="text-[10px] text-muted-foreground uppercase font-bold">Acordos cumpridos</p>
          </div>
          <div className="bg-card/50 rounded-xl p-3">
            <p className="text-2xl font-bold text-emerald-400">92%</p>
            <p className="text-[10px] text-muted-foreground uppercase font-bold">Satisfação das partes</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CirculosRestaurativos;
