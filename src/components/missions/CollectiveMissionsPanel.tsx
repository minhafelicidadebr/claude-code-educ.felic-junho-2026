import React, { useState } from 'react';
import { useCollectiveMissions, COLLECTIVE_MISSION_TEMPLATES } from '@/hooks/useCollectiveMissions';
import { useClassTeam } from '@/hooks/useClassTeam';
import { CollectiveMissionCard } from './CollectiveMissionCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Target, Zap, CheckCircle, Clock, Plus, Users,
  Loader2, Trophy, TrendingUp, Swords
} from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { SEASON_CHAPTERS } from '@/lib/season-data';

interface CollectiveMissionsPanelProps {
  isMentor?: boolean;
}

export const CollectiveMissionsPanel: React.FC<CollectiveMissionsPanelProps> = ({
  isMentor = false,
}) => {
  const { missions, stats, isLoading, isSubmitting, activateMission, submitEvidence, validateMission } = useCollectiveMissions();
  const { activeSeason } = useClassTeam();
  const [showTemplates, setShowTemplates] = useState(false);

  const currentChapter = activeSeason?.chapter_number || 1;
  const chapterTemplates = COLLECTIVE_MISSION_TEMPLATES.find(ct => ct.chapter === currentChapter);
  const activeMissionIds = missions.map(m => m.mission_id);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Banner */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { icon: <Target className="h-4 w-4" />, label: 'Ativas', value: stats.active, color: 'text-primary' },
          { icon: <Clock className="h-4 w-4" />, label: 'Pendentes', value: stats.submitted, color: 'text-amber-500' },
          { icon: <CheckCircle className="h-4 w-4" />, label: 'Concluídas', value: stats.completed, color: 'text-green-500' },
          { icon: <Zap className="h-4 w-4" />, label: 'XP Ganho', value: stats.totalXpEarned.toLocaleString(), color: 'text-xp' },
        ].map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
          >
            <Card>
              <CardContent className="p-4 text-center">
                <div className={cn("mx-auto mb-1", stat.color)}>{stat.icon}</div>
                <div className="text-xl font-bold text-foreground">{stat.value}</div>
                <div className="text-[10px] text-muted-foreground uppercase">{stat.label}</div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Chapter Context */}
      {chapterTemplates && (
        <Card className="bg-gradient-to-br from-accent/5 to-primary/5 border-accent/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-accent/10">
                  <Swords className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground text-sm">
                    Capítulo {currentChapter}: {SEASON_CHAPTERS[currentChapter]?.title || 'Atual'}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {chapterTemplates.missions.length - chapterTemplates.missions.filter(m => activeMissionIds.includes(m.id)).length} missões disponíveis
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5"
                onClick={() => setShowTemplates(!showTemplates)}
              >
                <Plus className="h-4 w-4" />
                {showTemplates ? 'Fechar' : 'Ativar Missão'}
              </Button>
            </div>

            {/* Mission Templates */}
            {showTemplates && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                className="mt-4 space-y-2 overflow-hidden"
              >
                {chapterTemplates.missions.map((template) => {
                  const isActive = activeMissionIds.includes(template.id);
                  return (
                    <div
                      key={template.id}
                      className={cn(
                        "flex items-center justify-between p-3 rounded-xl border",
                        isActive
                          ? "bg-secondary/50 border-border opacity-60"
                          : "bg-card border-primary/20 hover:border-primary/40"
                      )}
                    >
                      <div className="flex-1">
                        <h4 className="text-sm font-medium text-foreground">{template.title}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary" className="text-[10px] gap-1">
                            <Zap className="h-3 w-3 text-xp" />
                            {template.xpReward} XP
                          </Badge>
                          <Badge variant="outline" className="text-[10px] gap-1">
                            <Users className="h-3 w-3" />
                            {template.requiredParticipants}+ participantes
                          </Badge>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        disabled={isActive}
                        onClick={() => activateMission(template.id)}
                      >
                        {isActive ? 'Ativada' : 'Ativar'}
                      </Button>
                    </div>
                  );
                })}
              </motion.div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Mission Tabs */}
      <Tabs defaultValue="active" className="w-full">
        <TabsList className="w-full grid grid-cols-3">
          <TabsTrigger value="active" className="gap-1.5 text-xs">
            <Target className="h-3.5 w-3.5" />
            Ativas ({stats.active + stats.submitted})
          </TabsTrigger>
          <TabsTrigger value="completed" className="gap-1.5 text-xs">
            <Trophy className="h-3.5 w-3.5" />
            Concluídas ({stats.completed})
          </TabsTrigger>
          <TabsTrigger value="all" className="gap-1.5 text-xs">
            <TrendingUp className="h-3.5 w-3.5" />
            Todas ({stats.total})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="mt-4 space-y-3">
          {missions
            .filter(m => ['active', 'submitted', 'rejected'].includes(m.status))
            .map((mission) => (
              <CollectiveMissionCard
                key={mission.id}
                mission={mission}
                isMentor={isMentor}
                onSubmitEvidence={submitEvidence}
                onValidate={validateMission}
                isSubmitting={isSubmitting}
              />
            ))}
          {missions.filter(m => ['active', 'submitted', 'rejected'].includes(m.status)).length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Target className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm font-medium">Nenhuma missão ativa</p>
              <p className="text-xs mt-1">Ative uma missão do capítulo atual acima!</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="completed" className="mt-4 space-y-3">
          {missions
            .filter(m => m.status === 'completed')
            .map((mission) => (
              <CollectiveMissionCard
                key={mission.id}
                mission={mission}
                isMentor={isMentor}
                onSubmitEvidence={submitEvidence}
                onValidate={validateMission}
                isSubmitting={isSubmitting}
              />
            ))}
          {stats.completed === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Trophy className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Nenhuma missão concluída ainda.</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="all" className="mt-4 space-y-3">
          {missions.map((mission) => (
            <CollectiveMissionCard
              key={mission.id}
              mission={mission}
              isMentor={isMentor}
              onSubmitEvidence={submitEvidence}
              onValidate={validateMission}
              isSubmitting={isSubmitting}
            />
          ))}
          {missions.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Target className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Nenhuma missão registrada.</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};
