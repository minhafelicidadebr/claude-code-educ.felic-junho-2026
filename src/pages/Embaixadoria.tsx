import React, { useState } from 'react';
import { useEmbaixadoria } from '@/hooks/useEmbaixadoria';
import { useClassTeam } from '@/hooks/useClassTeam';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { Role } from '@/lib/types';
import { PERMA_MODULES } from '@/lib/embaixadoria-data';
import { EmbaixadoriaModuleCard, LotteryAnimation } from '@/components/embaixadoria/EmbaixadoriaModuleCard';
import { EmbaixadoriaContentPanel } from '@/components/embaixadoria/EmbaixadoriaContentPanel';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Award, Network, Loader2, Shuffle, BookOpen,
  Users, Globe, Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const Embaixadoria: React.FC = () => {
  const { team, isLoading: teamLoading } = useClassTeam();
  const { user } = useSupabaseAuth();
  const {
    assignedModule,
    stats,
    allPublishedContent,
    isLoading,
    isAssigning,
    runLottery,
  } = useEmbaixadoria();
  const navigate = useNavigate();

  const [showLottery, setShowLottery] = useState(false);

  const isMentor = user?.role === Role.PROFESSOR_MENTOR || user?.role === Role.GESTOR_ESCOLAR || user?.role === Role.ADMIN_REDE;

  const handleRunLottery = async () => {
    setShowLottery(true);
    await runLottery();
    // Keep showing for dramatic effect
    setTimeout(() => setShowLottery(false), 2500);
  };

  if (teamLoading || isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!team) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 border border-primary/20">
          <Network className="h-8 w-8 text-primary" />
        </div>
        <h2 className="text-xl font-bold text-foreground mb-2">Sem turma vinculada</h2>
        <p className="text-sm text-muted-foreground text-center max-w-sm mb-6">
          Embaixadorias requerem que você participe de uma turma.
        </p>
        <Button variant="outline" onClick={() => navigate('/turma')}>
          Ver Minha Turma
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in pb-20 md:pb-0">
      {/* Lottery Animation Overlay */}
      <AnimatePresence>
        {showLottery && (
          <LotteryAnimation isRunning={isAssigning} selectedModule={!isAssigning ? assignedModule : undefined} />
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground font-display flex items-center gap-2">
            <Award className="h-6 w-6 text-primary" />
            Embaixadoria PERMA+V
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {team.name} — Seja especialista em bem-estar!
          </p>
        </div>
        {!assignedModule && (
          <Button onClick={handleRunLottery} disabled={isAssigning} className="gap-2">
            <Shuffle className={isAssigning ? "animate-spin h-4 w-4" : "h-4 w-4"} />
            Sortear Módulo
          </Button>
        )}
      </div>

      {/* Assigned Module or All Modules */}
      {assignedModule ? (
        <Tabs defaultValue="module" className="w-full">
          <TabsList className="w-full grid grid-cols-3">
            <TabsTrigger value="module" className="gap-1.5 text-xs">
              <Award className="h-3.5 w-3.5" />
              Meu Módulo
            </TabsTrigger>
            <TabsTrigger value="content" className="gap-1.5 text-xs">
              <BookOpen className="h-3.5 w-3.5" />
              Produção
            </TabsTrigger>
            <TabsTrigger value="explore" className="gap-1.5 text-xs">
              <Globe className="h-3.5 w-3.5" />
              Explorar
            </TabsTrigger>
          </TabsList>

          <TabsContent value="module" className="mt-6">
            <EmbaixadoriaModuleCard
              module={assignedModule}
              isAssigned={true}
              stats={stats}
            />

            {/* Quick info */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <Card className="bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-primary/10">
                      <Sparkles className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-bold text-foreground text-sm">Sua Missão</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Criar conteúdos originais sobre {assignedModule.name} e compartilhar com toda a Rede.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-xp/5 to-primary/5 border-xp/20">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-xp/10">
                      <Users className="h-5 w-5 text-xp" />
                    </div>
                    <div>
                      <h3 className="font-bold text-foreground text-sm">Impacto</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Seus conteúdos serão consumidos por todas as turmas da Rede do Bem-Estar.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          <TabsContent value="content" className="mt-6">
            <EmbaixadoriaContentPanel isMentor={isMentor} />
          </TabsContent>

          <TabsContent value="explore" className="mt-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-foreground flex items-center gap-2">
                  <Globe className="h-5 w-5 text-accent" />
                  Conteúdos da Rede
                </h3>
                <Badge variant="outline" className="text-xs">
                  {allPublishedContent.length} publicados
                </Badge>
              </div>

              {allPublishedContent.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Globe className="h-10 w-10 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">Nenhum conteúdo publicado ainda na Rede.</p>
                  <p className="text-xs mt-1">Seja o primeiro a publicar!</p>
                </div>
              ) : (
                <div className="grid gap-3">
                  {allPublishedContent.map((item) => {
                    const module = PERMA_MODULES.find(m => m.id === item.module_id);
                    return (
                      <Card key={item.id} className="hover:border-primary/30 transition-colors">
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3">
                            {module && (
                              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${module.bgColor} ${module.color} font-bold`}>
                                {module.letter}
                              </div>
                            )}
                            <div className="flex-1">
                              <h4 className="font-bold text-foreground text-sm">{item.title}</h4>
                              {item.description && (
                                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                                  {item.description}
                                </p>
                              )}
                              <div className="flex items-center gap-2 mt-2">
                                <Badge variant="secondary" className="text-[10px]">
                                  {item.content_type}
                                </Badge>
                                {item.views_count > 0 && (
                                  <span className="text-[10px] text-muted-foreground">
                                    {item.views_count} visualizações
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      ) : (
        /* No module assigned - show all modules */
        <div className="space-y-6">
          <Card className="bg-gradient-to-br from-accent/10 to-primary/5 border-accent/20">
            <CardContent className="p-6 text-center">
              <Shuffle className="h-12 w-12 text-accent mx-auto mb-4" />
              <h2 className="text-lg font-bold text-foreground mb-2">
                Sorteio de Embaixadoria
              </h2>
              <p className="text-sm text-muted-foreground max-w-md mx-auto mb-4">
                Cada turma recebe um módulo PERMA+V para se aprofundar e criar conteúdos 
                originais que serão compartilhados com toda a Rede do Bem-Estar.
              </p>
              <Button onClick={handleRunLottery} disabled={isAssigning} size="lg" className="gap-2">
                <Shuffle className={isAssigning ? "animate-spin h-5 w-5" : "h-5 w-5"} />
                Realizar Sorteio
              </Button>
            </CardContent>
          </Card>

          <h3 className="font-bold text-foreground text-lg">Módulos Disponíveis</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {PERMA_MODULES.map((module) => (
              <EmbaixadoriaModuleCard
                key={module.id}
                module={module}
                isAssigned={false}
              />
            ))
          }
          </div>
        </div>
      )}
    </div>
  );
};

export default Embaixadoria;
