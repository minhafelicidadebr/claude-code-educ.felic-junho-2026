import React, { useState } from 'react';
import { useEmbaixadoria } from '@/hooks/useEmbaixadoria';
import { useClassTeam } from '@/hooks/useClassTeam';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { Role } from '@/lib/types';
import { PERMA_MODULES, type PermaModule } from '@/lib/embaixadoria-data';
import { EmbaixadoriaModuleCard, LotteryAnimation } from '@/components/embaixadoria/EmbaixadoriaModuleCard';
import { EmbaixadoriaContentPanel } from '@/components/embaixadoria/EmbaixadoriaContentPanel';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Award, Network, Loader2, Shuffle, BookOpen,
  Users, Globe, Sparkles, Eye, Heart, TrendingUp,
  Zap, Star, Target, Megaphone, FileText, ThumbsUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { FeatureShowcase } from '@/components/showcase/FeatureShowcase';

/**
 * Campos de stats lidos pela tela. Hoje useEmbaixadoria só entrega
 * drafts/submitted/published/totalXp: totalContent/Views/Likes chegam
 * indefinidos e caem no `?? 0` (comportamento preservado).
 */
interface EmbaixadoriaStatsView {
  totalContent?: number;
  totalViews?: number;
  totalLikes?: number;
  totalXp?: number;
}

// ============================================
// HERO BANNER
// ============================================
const EmbaixadoriaHero: React.FC<{
  teamName: string;
  assignedModule: PermaModule | null;
  stats: EmbaixadoriaStatsView;
  onRunLottery: () => void;
  isAssigning: boolean;
}> = ({ teamName, assignedModule, stats, onRunLottery, isAssigning }) => {
  const module = assignedModule;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative bg-gradient-to-br from-card via-secondary/50 to-primary/5 rounded-3xl p-6 md:p-10 border border-border overflow-hidden"
    >
      {/* Glow effects */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent/10 rounded-full blur-[80px] pointer-events-none" />

      {/* Floating icons */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[Megaphone, BookOpen, Star, Globe, Award].map((Icon, i) => (
          <motion.div
            key={i}
            className="absolute opacity-[0.07]"
            style={{ left: `${10 + i * 18}%`, top: `${15 + (i % 3) * 25}%` }}
            animate={{ y: [0, -10, 0], rotate: [0, 6, -6, 0] }}
            transition={{ duration: 4 + i, repeat: Infinity, delay: i * 0.5 }}
          >
            <Icon className="h-8 w-8 text-primary" />
          </motion.div>
        ))}
      </div>

      <div className="relative z-10 space-y-5">
        {/* Top badges */}
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="gap-1.5 text-xs font-bold uppercase tracking-wider text-primary border-primary/30">
            <Award className="h-3 w-3" />
            Embaixadoria PERMA+V
          </Badge>
          {module && (
            <Badge variant="outline" className={cn("text-xs font-bold", module.color, `border-current/30`)}>
              Módulo: {module.letter} — {module.name}
            </Badge>
          )}
        </div>

        {/* Title */}
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground font-display flex items-center gap-3">
            <Megaphone className="h-8 w-8 text-primary shrink-0" />
            Embaixadoria
          </h1>
          <p className="text-muted-foreground mt-1 max-w-xl">
            {teamName} — {module
              ? `Especialistas em ${module.name}. Criem conteúdos que impactem toda a Rede!`
              : 'Sorteie seu módulo e torne-se especialista em um pilar PERMA+V!'}
          </p>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-4 gap-2">
          {[
            { icon: FileText, label: 'Conteúdos', value: stats?.totalContent ?? 0, color: 'text-primary' },
            { icon: Eye, label: 'Visualizações', value: stats?.totalViews ?? 0, color: 'text-accent' },
            { icon: ThumbsUp, label: 'Curtidas', value: stats?.totalLikes ?? 0, color: 'text-[hsl(var(--perma-p))]' },
            { icon: Zap, label: 'XP Ganho', value: stats?.totalXp ?? 0, color: 'text-[hsl(var(--xp-gold))]' },
          ].map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + idx * 0.08 }}
              className="text-center"
            >
              <div className={cn("mx-auto mb-1", stat.color)}>
                <stat.icon className="h-4 w-4 mx-auto" />
              </div>
              <p className="text-lg font-bold text-foreground">{stat.value}</p>
              <p className="text-[10px] text-muted-foreground uppercase">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* CTA when no module */}
        {!module && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
          >
            <Button
              onClick={onRunLottery}
              disabled={isAssigning}
              size="lg"
              className="gap-2 bg-gradient-to-r from-primary to-accent hover:opacity-90 text-primary-foreground"
            >
              <Shuffle className={isAssigning ? "animate-spin h-5 w-5" : "h-5 w-5"} />
              Sortear Módulo
            </Button>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

// ============================================
// CONTENT QUALITY INDICATOR
// ============================================
const ContentQualityBar: React.FC<{ stats: EmbaixadoriaStatsView }> = ({ stats }) => {
  const published = stats?.totalContent ?? 0;
  const target = 5; // Target of 5 published contents
  const progress = Math.min(100, (published / target) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
    >
      <Card className="bg-gradient-to-r from-card to-secondary/30 border-border">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              <span className="text-sm font-bold text-foreground">Meta de Produção</span>
            </div>
            <span className="text-xs text-muted-foreground">
              {published}/{target} conteúdos publicados
            </span>
          </div>
          <Progress value={progress} className="h-2.5" />
          <p className="text-[10px] text-muted-foreground mt-2">
            {published >= target
              ? '🎉 Parabéns! Meta de produção alcançada. Continue impactando a Rede!'
              : `Publique mais ${target - published} conteúdo${target - published > 1 ? 's' : ''} para completar a meta.`}
          </p>
        </CardContent>
      </Card>
    </motion.div>
  );
};

// ============================================
// IMPACT CARDS
// ============================================
const ImpactCards: React.FC<{ assignedModule: PermaModule; stats: EmbaixadoriaStatsView }> = ({ assignedModule, stats }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.2 }}
    className="grid grid-cols-1 md:grid-cols-2 gap-4"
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

    <Card className="bg-gradient-to-br from-[hsl(var(--xp-gold))]/5 to-primary/5 border-[hsl(var(--xp-gold))]/20">
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-[hsl(var(--xp-gold))]/10">
            <Users className="h-5 w-5 text-[hsl(var(--xp-gold))]" />
          </div>
          <div>
            <h3 className="font-bold text-foreground text-sm">Impacto</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Seus conteúdos são consumidos por todas as turmas da Game da Felicidade.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  </motion.div>
);

// ============================================
// MAIN PAGE
// ============================================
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
      <div className="pb-20 md:pb-0">
        <FeatureShowcase
          icon={Megaphone}
          eyebrow="Sem turma vinculada · Modo Showcase"
          title="Embaixadoria PERMA+V"
          pitch="Cada turma vira especialista em um pilar PERMA+V (P-Emoção positiva, E-Engajamento, R-Relações, M-Significado, A-Realização, V-Vitalidade) e produz conteúdo que circula por toda a Rede. Veja a simulação completa."
          accentClass="text-primary"
          features={[
            { icon: Shuffle, title: 'Sorteio do módulo', description: 'A turma recebe 1 dos 6 pilares PERMA+V, evitando duplicidade dentro da escola.' },
            { icon: BookOpen, title: 'Produção curada', description: 'Crie artigos, podcasts, vídeos curtos ou microaulas guiados por templates pedagógicos.' },
            { icon: Award, title: 'Revisão por mentor', description: 'Conteúdos passam por draft → revisão → publicação, com XP definido pelo mentor.' },
            { icon: Globe, title: 'Distribuição na Rede', description: 'Publicados aparecem na aba “Explorar” de todas as turmas, gerando visualizações e curtidas.' },
          ]}
          steps={[
            {
              label: 'Sorteio',
              description: 'A turma realiza o sorteio único do módulo PERMA+V da temporada.',
              demoTitle: 'Resultado do sorteio',
              demoBody: (
                <p className="text-sm">🎲 Sua turma agora é embaixadora de <strong className="text-primary">R — Relações Positivas</strong>. Missão: produzir 5 conteúdos sobre vínculos saudáveis até o fim da temporada.</p>
              ),
            },
            {
              label: 'Briefing',
              description: 'A IA sugere 3 ângulos de produção baseados no módulo + dados PERMA da escola.',
              demoTitle: 'Sugestões da MaestrIA',
              demoBody: (
                <ul className="space-y-1 text-xs">
                  <li>• Podcast: “Como pedir desculpas sem se diminuir”</li>
                  <li>• Microaula: “3 sinais de amizades que drenam energia”</li>
                  <li>• Reels: “Ritual de gratidão entre colegas”</li>
                </ul>
              ),
            },
            {
              label: 'Produção',
              description: 'Estudantes escrevem em rascunho colaborativo, com checklist de qualidade.',
              demoTitle: 'Rascunho em andamento',
              demoBody: (
                <p className="text-xs">📝 “Como pedir desculpas...” — 320 palavras · ✅ Tem evidência · ✅ Tem CTA · ⚠️ Faltam fontes</p>
              ),
            },
            {
              label: 'Publicação',
              description: 'Mentor aprova, define XP, e o conteúdo vai para a vitrine da Rede.',
              demoTitle: '✅ Publicado',
              demoBody: (
                <div>
                  <p className="font-bold text-primary">+150 XP para a turma</p>
                  <p className="text-xs text-muted-foreground">128 visualizações · 34 curtidas em 48h</p>
                </div>
              ),
            },
          ]}
          methodology={{
            title: 'Por que embaixadoria?',
            body: 'Aprender ensinando é o nível mais alto da pirâmide de retenção (Glasser/Cone of Learning). Ao explicar um pilar PERMA+V para a Rede, a turma consolida o conhecimento e gera reputação social — fortalecendo identidade coletiva (Tajfel).',
            sources: ['Seligman PERMA 2011', 'Glasser Learning Pyramid', 'Tajfel Social Identity'],
          }}
          shortcuts={[
            { label: 'Ver Minha Turma', to: '/turma', icon: Users },
            { label: 'Explorar Vitrine', to: '/vitrine-praticas', variant: 'outline', icon: Globe },
          ]}
          onPrimary={() => navigate('/turma')}
          primaryLabel="Ver Minha Turma"
        />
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

      {/* Hero Banner */}
      <EmbaixadoriaHero
        teamName={team.name}
        assignedModule={assignedModule}
        stats={stats}
        onRunLottery={handleRunLottery}
        isAssigning={isAssigning}
      />

      {/* Assigned Module or All Modules */}
      {assignedModule ? (
        <>
          {/* Content Quality Bar */}
          <ContentQualityBar stats={stats} />

          <Tabs defaultValue="module" className="w-full">
            <TabsList className="w-full grid grid-cols-3 bg-card/50 border border-border">
              <TabsTrigger value="module" className="gap-1.5 text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <Award className="h-3.5 w-3.5" />
                Meu Módulo
              </TabsTrigger>
              <TabsTrigger value="content" className="gap-1.5 text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <BookOpen className="h-3.5 w-3.5" />
                Produção
              </TabsTrigger>
              <TabsTrigger value="explore" className="gap-1.5 text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <Globe className="h-3.5 w-3.5" />
                Explorar
              </TabsTrigger>
            </TabsList>

            <TabsContent value="module" className="mt-6 space-y-6">
              <EmbaixadoriaModuleCard
                module={assignedModule}
                isAssigned={true}
                stats={stats}
              />
              <ImpactCards assignedModule={assignedModule} stats={stats} />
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
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          whileHover={{ y: -2 }}
                        >
                          <Card className="hover:border-primary/30 transition-all">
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
                                  <div className="flex items-center gap-3 mt-2">
                                    <Badge variant="secondary" className="text-[10px]">
                                      {item.content_type}
                                    </Badge>
                                    {(item.views_count ?? 0) > 0 && (
                                      <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                                        <Eye className="h-3 w-3" /> {item.views_count}
                                      </span>
                                    )}
                                    {(item.likes_count ?? 0) > 0 && (
                                      <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                                        <Heart className="h-3 w-3" /> {item.likes_count}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </>
      ) : (
        /* No module assigned - show all modules */
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="bg-gradient-to-br from-accent/10 to-primary/5 border-accent/20">
              <CardContent className="p-6 text-center">
                <Shuffle className="h-12 w-12 text-accent mx-auto mb-4" />
                <h2 className="text-lg font-bold text-foreground mb-2 font-display">
                  Sorteio de Embaixadoria
                </h2>
                <p className="text-sm text-muted-foreground max-w-md mx-auto mb-4">
                  Cada turma recebe um módulo PERMA+V para se aprofundar e criar conteúdos
                  originais que serão compartilhados com toda a Game da Felicidade.
                </p>
                <Button onClick={handleRunLottery} disabled={isAssigning} size="lg" className="gap-2">
                  <Shuffle className={isAssigning ? "animate-spin h-5 w-5" : "h-5 w-5"} />
                  Realizar Sorteio
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          <h3 className="font-bold text-foreground text-lg font-display">Módulos Disponíveis</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {PERMA_MODULES.map((module, idx) => (
              <motion.div
                key={module.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + idx * 0.05 }}
              >
                <EmbaixadoriaModuleCard
                  module={module}
                  isAssigned={false}
                />
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Embaixadoria;
