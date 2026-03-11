import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, BarChart3, Users, BookOpen, Target, TrendingUp, CheckCircle, AlertTriangle, Lightbulb, Calendar, ChevronRight, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

interface RecicloStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  status: 'completed' | 'in_progress' | 'pending';
  tasks: { text: string; done: boolean }[];
}

const RECICLO_STEPS: RecicloStep[] = [
  {
    id: 'analysis', title: 'Análise de Dados', description: 'Revisar dashboards agregados e identificar padrões',
    icon: <BarChart3 className="h-5 w-5" />, status: 'completed',
    tasks: [
      { text: 'Exportar relatórios finais de cada escola', done: true },
      { text: 'Identificar indicadores com melhoria significativa', done: true },
      { text: 'Mapear desafios persistentes', done: true },
      { text: 'Gerar relatório comparativo baseline vs reavaliação', done: true },
    ],
  },
  {
    id: 'consult', title: 'Consulta às Escolas', description: 'Reuniões com diretores e coordenadores para ouvir aprendizados',
    icon: <Users className="h-5 w-5" />, status: 'in_progress',
    tasks: [
      { text: 'Agendar reuniões individuais com cada escola', done: true },
      { text: 'Coletar feedback qualitativo dos professores-mentores', done: true },
      { text: 'Ouvir testemunhos de estudantes-líderes', done: false },
      { text: 'Registrar sugestões de melhoria para próxima temporada', done: false },
    ],
  },
  {
    id: 'adjust', title: 'Ajuste de Trilhas', description: 'Atualizar Biblioteca de Aulas e criar novas práticas',
    icon: <BookOpen className="h-5 w-5" />, status: 'pending',
    tasks: [
      { text: 'Revisar práticas com menor adesão', done: false },
      { text: 'Criar novas práticas baseadas em feedback', done: false },
      { text: 'Atualizar módulos da Academia com conteúdos novos', done: false },
      { text: 'Calibrar sistema de XP e recompensas', done: false },
    ],
  },
  {
    id: 'priorities', title: 'Definição de Prioridades', description: 'Quais ODS focar? Quais práticas escalar?',
    icon: <Target className="h-5 w-5" />, status: 'pending',
    tasks: [
      { text: 'Selecionar 3-5 ODS prioritários para próxima temporada', done: false },
      { text: 'Identificar escolas que precisam de mais apoio', done: false },
      { text: 'Definir metas configuráveis por escola', done: false },
      { text: 'Planejar alocação de recursos e parcerias', done: false },
    ],
  },
  {
    id: 'training', title: 'Formação Contínua', description: 'Capacitar novos mentores e aprofundar experientes',
    icon: <Lightbulb className="h-5 w-5" />, status: 'pending',
    tasks: [
      { text: 'Formação para novos professores-mentores', done: false },
      { text: 'Workshop avançado para mentores experientes', done: false },
      { text: 'Treinamento em círculos restaurativos', done: false },
      { text: 'Capacitação em uso da plataforma', done: false },
    ],
  },
  {
    id: 'launch', title: 'Lançamento da Próxima Temporada', description: 'Ritual de abertura renovado com novas metas',
    icon: <Calendar className="h-5 w-5" />, status: 'pending',
    tasks: [
      { text: 'Preparar materiais de comunicação', done: false },
      { text: 'Configurar nova temporada na plataforma', done: false },
      { text: 'Cerimônia de lançamento em cada escola', done: false },
      { text: 'Divulgar resultados da temporada anterior', done: false },
    ],
  },
];

const Reciclo = () => {
  const [expandedStep, setExpandedStep] = useState<string | null>('consult');

  const totalTasks = RECICLO_STEPS.flatMap(s => s.tasks).length;
  const doneTasks = RECICLO_STEPS.flatMap(s => s.tasks).filter(t => t.done).length;
  const overallProgress = (doneTasks / totalTasks) * 100;

  const statusConfig: Record<string, { label: string; color: string }> = {
    completed: { label: 'Concluída', color: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30' },
    in_progress: { label: 'Em Andamento', color: 'text-primary bg-primary/10 border-primary/30' },
    pending: { label: 'Pendente', color: 'text-muted-foreground bg-muted border-border' },
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-foreground font-display flex items-center gap-2">
          <RefreshCw className="h-6 w-6 text-primary" />
          Reciclo — Planejamento Inter-Temporada
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Processo de reflexão, ajuste e preparação entre temporadas. O que aprendemos molda o que faremos.
        </p>
      </div>

      {/* Overall progress */}
      <div className="bg-card rounded-2xl border border-border p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-foreground flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            Progresso do Reciclo
          </h3>
          <span className="text-sm font-bold text-primary">{Math.round(overallProgress)}%</span>
        </div>
        <Progress value={overallProgress} className="h-3 mb-2" />
        <p className="text-xs text-muted-foreground">{doneTasks} de {totalTasks} tarefas concluídas</p>
      </div>

      {/* Steps */}
      <div className="space-y-3">
        {RECICLO_STEPS.map((step, idx) => {
          const isExpanded = expandedStep === step.id;
          const status = statusConfig[step.status];
          const stepDone = step.tasks.filter(t => t.done).length;
          const stepProgress = (stepDone / step.tasks.length) * 100;

          return (
            <motion.div key={step.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }}
              className="bg-card rounded-2xl border border-border overflow-hidden"
            >
              <button onClick={() => setExpandedStep(isExpanded ? null : step.id)}
                className="w-full flex items-center gap-4 p-5 text-left hover:bg-secondary/30 transition-colors"
              >
                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                  step.status === 'completed' ? 'bg-emerald-400/10 text-emerald-400' :
                  step.status === 'in_progress' ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                )}>
                  {step.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-foreground">{step.title}</p>
                    <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full border", status.color)}>{status.label}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{step.description}</p>
                  <Progress value={stepProgress} className="h-1 mt-2 max-w-[200px]" />
                </div>
                <ChevronRight className={cn("h-5 w-5 text-muted-foreground transition-transform shrink-0", isExpanded && "rotate-90")} />
              </button>

              {isExpanded && (
                <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} className="px-5 pb-5">
                  <div className="ml-14 space-y-2">
                    {step.tasks.map((task, i) => (
                      <div key={i} className={cn("flex items-center gap-3 p-3 rounded-xl border", task.done ? "bg-primary/5 border-primary/20" : "bg-secondary/20 border-border")}>
                        <div className={cn("w-6 h-6 rounded-full flex items-center justify-center shrink-0",
                          task.done ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                        )}>
                          {task.done ? <CheckCircle className="h-3.5 w-3.5" /> : <span className="text-[10px] font-bold">{i + 1}</span>}
                        </div>
                        <p className={cn("text-sm", task.done ? "text-foreground" : "text-muted-foreground")}>{task.text}</p>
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
  );
};

export default Reciclo;
