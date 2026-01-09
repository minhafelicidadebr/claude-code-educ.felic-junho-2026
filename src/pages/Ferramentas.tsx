import React from 'react';
import { 
  LayoutTemplate, Heart, Zap, Users, Target, Trophy, Activity,
  Play, ChevronRight, Clock, Star, BookOpen, Sparkles
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PERMA_CONFIG } from '@/lib/gamification-data';
import { Progress } from '@/components/ui/progress';

interface Tool {
  id: string;
  title: string;
  description: string;
  permaFactor: 'P' | 'E' | 'R' | 'M' | 'A' | 'V';
  duration: string;
  xpReward: number;
  icon: string;
  isNew?: boolean;
  progress?: number;
}

const TOOLS: Tool[] = [
  {
    id: 'gratitude-journal',
    title: 'Diário de Gratidão',
    description: 'Registre 3 coisas boas do seu dia e fortaleça sua positividade.',
    permaFactor: 'P',
    duration: '5 min',
    xpReward: 50,
    icon: 'Heart',
    progress: 60,
  },
  {
    id: 'flow-finder',
    title: 'Detector de Flow',
    description: 'Descubra quais atividades te colocam em estado de flow.',
    permaFactor: 'E',
    duration: '10 min',
    xpReward: 75,
    icon: 'Zap',
    isNew: true,
  },
  {
    id: 'connection-radar',
    title: 'Radar de Conexões',
    description: 'Mapeie sua rede de relacionamentos e identifique oportunidades.',
    permaFactor: 'R',
    duration: '15 min',
    xpReward: 100,
    icon: 'Users',
  },
  {
    id: 'ikigai-canvas',
    title: 'Canvas do Ikigai',
    description: 'Encontre seu propósito explorando paixão, missão, vocação e profissão.',
    permaFactor: 'M',
    duration: '20 min',
    xpReward: 150,
    icon: 'Target',
  },
  {
    id: 'smart-goals',
    title: 'Metas SMART',
    description: 'Defina objetivos específicos, mensuráveis e alcançáveis.',
    permaFactor: 'A',
    duration: '15 min',
    xpReward: 100,
    icon: 'Trophy',
  },
  {
    id: 'energy-audit',
    title: 'Auditoria de Energia',
    description: 'Analise seus hábitos de sono, exercício e nutrição.',
    permaFactor: 'V',
    duration: '10 min',
    xpReward: 75,
    icon: 'Activity',
  },
];

const ToolCard = ({ tool }: { tool: Tool }) => {
  const navigate = useNavigate();
  const permaStyle = PERMA_CONFIG[tool.permaFactor];
  
  const icons: Record<string, React.ReactNode> = {
    Heart: <Heart className="h-6 w-6" />,
    Zap: <Zap className="h-6 w-6" />,
    Users: <Users className="h-6 w-6" />,
    Target: <Target className="h-6 w-6" />,
    Trophy: <Trophy className="h-6 w-6" />,
    Activity: <Activity className="h-6 w-6" />,
  };

  return (
    <div 
      onClick={() => navigate(`/ferramentas/${tool.id}`)}
      className="group relative bg-card p-6 rounded-2xl border border-border hover:border-primary/30 transition-all duration-300 cursor-pointer card-interactive"
    >
      {/* New Badge */}
      {tool.isNew && (
        <div className="absolute -top-2 -right-2 bg-accent text-accent-foreground text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1">
          <Sparkles className="h-3 w-3" />
          NOVO
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-xl ${permaStyle.bgColor} ${permaStyle.color}`}>
          {icons[tool.icon]}
        </div>
        <div className="flex items-center gap-1 text-xp">
          <Sparkles className="h-3 w-3" />
          <span className="text-xs font-bold">{tool.xpReward} XP</span>
        </div>
      </div>

      {/* Content */}
      <h3 className="font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
        {tool.title}
      </h3>
      <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
        {tool.description}
      </p>

      {/* Progress */}
      {tool.progress !== undefined && (
        <div className="mb-4">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-muted-foreground">Progresso</span>
            <span className="font-bold text-foreground">{tool.progress}%</span>
          </div>
          <Progress value={tool.progress} className="h-1.5" />
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-border">
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {tool.duration}
          </span>
          <span className={`font-bold ${permaStyle.color}`}>
            {permaStyle.label}
          </span>
        </div>
        <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-all">
          <Play className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
};

export const Ferramentas = () => {
  return (
    <div className="space-y-8 animate-fade-in pb-20">
      {/* Header */}
      <div className="relative bg-gradient-to-br from-card to-secondary rounded-3xl p-8 border border-border overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <LayoutTemplate className="h-5 w-5 text-primary" />
            <span className="text-xs font-bold text-primary uppercase tracking-widest">Toolkit PERMA+V</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2 font-display">
            Ferramentas de <span className="gradient-text-primary">Florescimento</span>
          </h1>
          <p className="text-muted-foreground max-w-2xl">
            Práticas baseadas em evidências científicas para fortalecer cada pilar do bem-estar.
          </p>
        </div>
      </div>

      {/* PERMA Legend */}
      <div className="flex flex-wrap gap-3">
        {Object.entries(PERMA_CONFIG).map(([key, config]) => (
          <div 
            key={key}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${config.bgColor} border-current/20`}
          >
            <div className={`w-2 h-2 rounded-full ${config.color} bg-current`} />
            <span className={`text-xs font-bold ${config.color}`}>{config.label}</span>
          </div>
        ))}
      </div>

      {/* Tools Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {TOOLS.map((tool) => (
          <ToolCard key={tool.id} tool={tool} />
        ))}
      </div>

      {/* CTA */}
      <div className="bg-gradient-to-r from-primary/10 to-accent/10 rounded-2xl p-8 border border-primary/20 text-center">
        <BookOpen className="h-12 w-12 text-primary mx-auto mb-4" />
        <h3 className="text-xl font-bold text-foreground mb-2">Quer aprender mais?</h3>
        <p className="text-muted-foreground mb-4">
          Acesse a Academia da Felicidade para cursos completos sobre cada pilar.
        </p>
        <button className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold hover:opacity-90 transition-all">
          Explorar Academia <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default Ferramentas;
