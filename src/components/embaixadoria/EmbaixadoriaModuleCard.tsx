import React, { useState } from 'react';
import { PermaModule, CONTENT_TYPES } from '@/lib/embaixadoria-data';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  Heart, Zap, Users, Compass, Trophy, Activity,
  ExternalLink, BookOpen, Sparkles, Award, ChevronRight,
  Shuffle, CheckCircle, Video, Image, HelpCircle, Target
} from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const ICON_MAP: Record<string, React.ReactNode> = {
  Heart: <Heart className="h-5 w-5" />,
  Zap: <Zap className="h-5 w-5" />,
  Users: <Users className="h-5 w-5" />,
  Compass: <Compass className="h-5 w-5" />,
  Trophy: <Trophy className="h-5 w-5" />,
  Activity: <Activity className="h-5 w-5" />,
  BookOpen: <BookOpen className="h-5 w-5" />,
  Target: <Target className="h-5 w-5" />,
  Video: <Video className="h-5 w-5" />,
  Image: <Image className="h-5 w-5" />,
  HelpCircle: <HelpCircle className="h-5 w-5" />,
};

interface EmbaixadoriaModuleCardProps {
  module: PermaModule;
  isAssigned?: boolean;
  onRunLottery?: () => void;
  isLoading?: boolean;
  stats?: {
    drafts: number;
    submitted: number;
    published: number;
    totalXp: number;
  };
  onCreateContent?: () => void;
}

export const EmbaixadoriaModuleCard: React.FC<EmbaixadoriaModuleCardProps> = ({
  module,
  isAssigned = false,
  onRunLottery,
  isLoading = false,
  stats,
  onCreateContent,
}) => {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <Card className={cn(
        "relative overflow-hidden transition-all",
        isAssigned 
          ? `border-2 ${module.borderColor} ${module.bgColor}` 
          : "border-border hover:border-primary/30"
      )}>
        {/* Glow effect for assigned */}
        {isAssigned && (
          <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-current/20 to-transparent rounded-full blur-[60px] pointer-events-none opacity-50" style={{ color: `var(--${module.id.toLowerCase()})` }} />
        )}

        <CardHeader className="pb-3 relative z-10">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className={cn(
                "w-14 h-14 rounded-2xl flex items-center justify-center",
                module.bgColor, module.color
              )}>
                <span className="text-2xl font-black">{module.letter}</span>
              </div>
              <div>
                <CardTitle className="text-lg flex items-center gap-2">
                  {module.name}
                  {isAssigned && (
                    <Badge className="gap-1 bg-primary/20 text-primary border-primary/30 text-[10px]">
                      <Award className="h-3 w-3" />
                      Embaixador
                    </Badge>
                  )}
                </CardTitle>
                <p className="text-xs text-muted-foreground">{module.fullName}</p>
              </div>
            </div>
            <div className={cn("p-2 rounded-lg", module.bgColor, module.color)}>
              {ICON_MAP[module.icon]}
            </div>
          </div>
        </CardHeader>

        <CardContent className="relative z-10 space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            {module.description}
          </p>

          {/* Stats for assigned module */}
          {isAssigned && stats && (
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: 'Rascunhos', value: stats.drafts, color: 'text-muted-foreground' },
                { label: 'Pendentes', value: stats.submitted, color: 'text-amber-500' },
                { label: 'Publicados', value: stats.published, color: 'text-green-500' },
                { label: 'XP Ganho', value: stats.totalXp, color: 'text-xp' },
              ].map((stat) => (
                <div key={stat.label} className="text-center p-2 bg-secondary/50 rounded-lg">
                  <div className={cn("text-lg font-bold", stat.color)}>{stat.value}</div>
                  <div className="text-[10px] text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>
          )}

          {/* TED Talk reference */}
          {module.tedTalk && showDetails && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="p-3 bg-secondary/50 rounded-xl border border-border"
            >
              <div className="flex items-center gap-2 mb-2">
                <Video className="h-4 w-4 text-destructive" />
                <span className="text-xs font-bold text-foreground">TED Talk Recomendado</span>
              </div>
              <p className="text-sm font-medium text-foreground">"{module.tedTalk.title}"</p>
              <p className="text-xs text-muted-foreground">{module.tedTalk.speaker}</p>
              <a
                href={module.tedTalk.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-primary hover:underline inline-flex items-center gap-1 mt-1"
              >
                Assistir <ExternalLink className="h-3 w-3" />
              </a>
            </motion.div>
          )}

          {/* Key practices */}
          {showDetails && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="space-y-2"
            >
              <h4 className="text-xs font-bold text-foreground">Práticas Chave:</h4>
              <ul className="space-y-1">
                {module.keyPractices.map((practice, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-muted-foreground">
                    <CheckCircle className={cn("h-3 w-3 mt-0.5 shrink-0", module.color)} />
                    {practice}
                  </li>
                ))}
              </ul>
            </motion.div>
          )}

          {/* Scientific basis */}
          {showDetails && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="p-3 bg-primary/5 rounded-xl border border-primary/20"
            >
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className="h-4 w-4 text-primary" />
                <span className="text-xs font-bold text-primary">Base Científica</span>
              </div>
              <p className="text-xs text-muted-foreground">{module.scientificBasis}</p>
            </motion.div>
          )}

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={() => setShowDetails(!showDetails)}
            >
              {showDetails ? 'Menos' : 'Ver Detalhes'}
              <ChevronRight className={cn("h-4 w-4 ml-1 transition-transform", showDetails && "rotate-90")} />
            </Button>

            {isAssigned && onCreateContent && (
              <Button size="sm" className="flex-1 gap-1.5" onClick={onCreateContent}>
                <BookOpen className="h-4 w-4" />
                Criar Conteúdo
              </Button>
            )}

            {!isAssigned && onRunLottery && (
              <Button size="sm" className="flex-1 gap-1.5" onClick={onRunLottery} disabled={isLoading}>
                <Shuffle className={cn("h-4 w-4", isLoading && "animate-spin")} />
                {isLoading ? 'Sorteando...' : 'Sortear Módulo'}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

// Lottery Animation Component
export const LotteryAnimation: React.FC<{
  isRunning: boolean;
  selectedModule?: PermaModule | null;
}> = ({ isRunning, selectedModule }) => {
  const letters = ['P', 'E', 'R', 'M', 'A', 'V'];

  if (!isRunning && !selectedModule) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
    >
      <div className="text-center">
        {isRunning ? (
          <motion.div className="space-y-6">
            <div className="flex gap-2 justify-center">
              {letters.map((letter, idx) => (
                <motion.div
                  key={letter}
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.3, 1, 0.3],
                  }}
                  transition={{
                    duration: 0.5,
                    repeat: Infinity,
                    delay: idx * 0.1,
                  }}
                  className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center text-2xl font-black text-primary"
                >
                  {letter}
                </motion.div>
              ))}
            </div>
            <p className="text-lg text-muted-foreground animate-pulse">
              Sorteando embaixadoria...
            </p>
          </motion.div>
        ) : selectedModule && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', damping: 10 }}
            className="space-y-4"
          >
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 0.5, repeat: 3 }}
              className={cn(
                "w-32 h-32 rounded-3xl mx-auto flex items-center justify-center text-5xl font-black",
                selectedModule.bgColor, selectedModule.color
              )}
            >
              {selectedModule.letter}
            </motion.div>
            <h2 className="text-2xl font-bold text-foreground">{selectedModule.name}</h2>
            <p className="text-muted-foreground">Sua turma é embaixadora deste módulo!</p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};
