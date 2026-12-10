import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Sparkles, BookOpen, Target, Heart, Brain, Activity, Zap, Users, CheckCircle, Plus, Clock, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

interface ThematicWeek {
  id: string;
  title: string;
  theme: string;
  startDate: string;
  endDate: string;
  status: 'planned' | 'active' | 'completed';
  dailyChallenges: { day: string; challenge: string; completed: boolean }[];
  participation: number;
  xpReward: number;
}

const MOCK_WEEKS: ThematicWeek[] = [
  {
    id: '1',
    title: 'Semana da Gratidão',
    theme: 'gratidão',
    startDate: '2026-03-16',
    endDate: '2026-03-20',
    status: 'active',
    dailyChallenges: [
      { day: 'Segunda', challenge: 'Escreva 3 coisas pelas quais é grato(a)', completed: true },
      { day: 'Terça', challenge: 'Agradeça um funcionário da escola', completed: true },
      { day: 'Quarta', challenge: 'Carta de gratidão para alguém especial', completed: false },
      { day: 'Quinta', challenge: 'Mural de gratidão coletivo', completed: false },
      { day: 'Sexta', challenge: 'Celebração e compartilhamento', completed: false },
    ],
    participation: 78,
    xpReward: 200,
  },
  {
    id: '2',
    title: 'Semana do Sono Saudável',
    theme: 'sono',
    startDate: '2026-04-06',
    endDate: '2026-04-10',
    status: 'planned',
    dailyChallenges: [
      { day: 'Segunda', challenge: 'Auditoria do tempo de tela noturno', completed: false },
      { day: 'Terça', challenge: 'Rotina de desligamento em 30min', completed: false },
      { day: 'Quarta', challenge: 'Meditação antes de dormir', completed: false },
      { day: 'Quinta', challenge: 'Compartilhar resultados com turma', completed: false },
      { day: 'Sexta', challenge: 'Pacto coletivo de sono saudável', completed: false },
    ],
    participation: 0,
    xpReward: 200,
  },
];

const THEME_ICONS: Record<string, React.ReactNode> = {
  'gratidão': <Heart className="h-5 w-5" />,
  'sono': <Activity className="h-5 w-5" />,
  'gentileza': <Star className="h-5 w-5" />,
  'propósito': <Target className="h-5 w-5" />,
  'conexão': <Users className="h-5 w-5" />,
  'mindfulness': <Brain className="h-5 w-5" />,
};

const SemanaTematica = () => {
  const [weeks] = useState<ThematicWeek[]>(MOCK_WEEKS);
  const [showCreate, setShowCreate] = useState(false);

  const statusConfig: Record<string, { label: string; color: string }> = {
    planned: { label: 'Planejada', color: 'text-muted-foreground bg-muted border-border' },
    active: { label: 'Em Andamento', color: 'text-primary bg-primary/10 border-primary/30' },
    completed: { label: 'Concluída', color: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30' },
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground font-display flex items-center gap-2">
            <Calendar className="h-6 w-6 text-primary" />
            Semanas Temáticas
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Imersões de 5 dias que unem toda a escola em um tema de bem-estar
          </p>
        </div>
        <Button onClick={() => setShowCreate(!showCreate)} className="gap-2">
          <Plus className="h-4 w-4" /> Nova Semana
        </Button>
      </div>

      {showCreate && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-2xl border border-border p-6 space-y-4">
          <h3 className="font-bold text-foreground">Criar Semana Temática</h3>
          <Input aria-label="Título da semana" placeholder="Título (ex: Semana da Gentileza)" className="bg-background" />
          <div className="grid grid-cols-2 gap-3">
            <Input aria-label="Data de início" type="date" className="bg-background" />
            <Input aria-label="Data de fim" type="date" className="bg-background" />
          </div>
          <Textarea aria-label="Desafios diários" placeholder="Descreva os desafios diários..." className="bg-background min-h-[80px]" />
          <div className="flex gap-2">
            <Button className="flex-1">Criar Semana</Button>
            <Button variant="ghost" onClick={() => setShowCreate(false)}>Cancelar</Button>
          </div>
        </motion.div>
      )}

      <div className="space-y-4">
        {weeks.map((week) => {
          const status = statusConfig[week.status];
          const completedCount = week.dailyChallenges.filter(d => d.completed).length;
          const progress = (completedCount / week.dailyChallenges.length) * 100;

          return (
            <motion.div
              key={week.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "bg-card rounded-2xl border overflow-hidden",
                week.status === 'active' ? "border-primary/30" : "border-border"
              )}
            >
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={cn("p-2.5 rounded-xl", week.status === 'active' ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground")}>
                      {THEME_ICONS[week.theme] || <Sparkles className="h-5 w-5" />}
                    </div>
                    <div>
                      <h3 className="font-bold text-foreground text-lg">{week.title}</h3>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {week.startDate} → {week.endDate}
                      </p>
                    </div>
                  </div>
                  <span className={cn("text-[10px] font-bold px-2.5 py-1 rounded-full border", status.color)}>
                    {status.label}
                  </span>
                </div>

                {week.status !== 'planned' && (
                  <div className="mb-4">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-muted-foreground">{completedCount}/{week.dailyChallenges.length} desafios</span>
                      <span className="font-bold text-primary">{week.participation}% participação</span>
                    </div>
                    <Progress value={progress} className="h-2" />
                  </div>
                )}

                <div className="space-y-2">
                  {week.dailyChallenges.map((dc, i) => (
                    <div key={i} className={cn(
                      "flex items-center gap-3 p-3 rounded-xl border transition-all",
                      dc.completed ? "bg-primary/5 border-primary/20" : "bg-secondary/20 border-border"
                    )}>
                      <div className={cn("w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0",
                        dc.completed ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                      )}>
                        {dc.completed ? <CheckCircle className="h-4 w-4" /> : i + 1}
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-bold text-muted-foreground uppercase">{dc.day}</p>
                        <p className={cn("text-sm", dc.completed ? "text-foreground" : "text-muted-foreground")}>{dc.challenge}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Zap className="h-3 w-3 text-primary" /> +{week.xpReward} XP por turma participante
                  </span>
                  {week.status === 'active' && (
                    <Button size="sm" variant="outline">Registrar Participação</Button>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default SemanaTematica;
