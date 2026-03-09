import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  HeartHandshake, BookOpen, Calendar, CheckCircle2, PlayCircle,
  Brain, Heart, Users, Sparkles, ChevronRight, Star, Clock,
  MessageCircle, Shield, Lightbulb, Target, Award, Zap
} from 'lucide-react';

// ─── Family Learning Modules ───
interface FamilyModule {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  lessons: FamilyLesson[];
  permaFactor: string;
  color: string;
}

interface FamilyLesson {
  id: string;
  title: string;
  duration: string;
  type: 'video' | 'article' | 'exercise' | 'reflection';
  content: string;
}

const FAMILY_MODULES: FamilyModule[] = [
  {
    id: 'fm1',
    title: 'Comunicação Não-Violenta em Casa',
    description: 'Aprenda técnicas de CNV para melhorar o diálogo com seus filhos',
    icon: <MessageCircle className="h-6 w-6" />,
    permaFactor: 'R',
    color: 'from-rose-500/20 to-pink-500/20',
    lessons: [
      { id: 'l1', title: 'O que é CNV?', duration: '5 min', type: 'video', content: 'A Comunicação Não-Violenta (CNV) é uma abordagem desenvolvida por Marshall Rosenberg que nos ajuda a nos conectar com empatia. Em casa, isso significa ouvir sem julgar, expressar necessidades sem acusar e criar um espaço seguro para o diálogo.' },
      { id: 'l2', title: 'Os 4 Passos da CNV', duration: '8 min', type: 'article', content: '1. Observação sem julgamento\n2. Identificação de sentimentos\n3. Reconhecimento de necessidades\n4. Pedido claro e específico\n\nPratique cada passo durante uma conversa com seu filho esta semana.' },
      { id: 'l3', title: 'Prática: Diário de Escuta', duration: '10 min', type: 'exercise', content: 'Durante 7 dias, reserve 10 minutos para ouvir seu filho sem interromper. Anote o que você aprendeu sobre os sentimentos e necessidades dele.' },
    ],
  },
  {
    id: 'fm2',
    title: 'Emoções Positivas em Família',
    description: 'Construa rituais familiares que cultivam alegria e gratidão',
    icon: <Heart className="h-6 w-6" />,
    permaFactor: 'P',
    color: 'from-amber-500/20 to-yellow-500/20',
    lessons: [
      { id: 'l4', title: 'A Ciência da Gratidão Familiar', duration: '6 min', type: 'video', content: 'Pesquisas mostram que famílias que praticam gratidão juntas têm vínculos mais fortes. Descubra como criar um "Jarro da Gratidão" e outras práticas simples.' },
      { id: 'l5', title: 'Rituais de Conexão', duration: '7 min', type: 'article', content: 'Crie momentos especiais:\n• Jantar sem telas 1x/semana\n• "Hora da História" antes de dormir\n• Passeio em família aos domingos\n• Álbum de momentos felizes' },
      { id: 'l6', title: 'Reflexão: Meu Legado Emocional', duration: '15 min', type: 'reflection', content: 'Que emoções positivas você quer que seus filhos lembrem da infância? Escreva uma carta para o futuro sobre o ambiente emocional que deseja criar.' },
    ],
  },
  {
    id: 'fm3',
    title: 'Fortalezas de Caráter dos Filhos',
    description: 'Identifique e cultive os superpoderes únicos de cada filho',
    icon: <Shield className="h-6 w-6" />,
    permaFactor: 'A',
    color: 'from-blue-500/20 to-indigo-500/20',
    lessons: [
      { id: 'l7', title: 'As 24 Fortalezas VIA', duration: '8 min', type: 'video', content: 'O Instituto VIA identificou 24 fortalezas de caráter universais. Aprenda a reconhecer as top 5 do seu filho observando o que energiza e engaja naturalmente.' },
      { id: 'l8', title: 'Mapeando Fortalezas', duration: '12 min', type: 'exercise', content: 'Observe seu filho durante 1 semana em diferentes contextos. Anote momentos em que ele parece mais engajado, energizado e autêntico. Use o checklist das 24 fortalezas.' },
      { id: 'l9', title: 'Elogio Baseado em Fortalezas', duration: '5 min', type: 'article', content: 'Em vez de "Parabéns, você tirou 10!", experimente: "Percebi que você usou muita perseverança para resolver aquele problema!" – isso fortalece a identidade positiva.' },
    ],
  },
  {
    id: 'fm4',
    title: 'Saúde Mental e Limites Digitais',
    description: 'Estratégias baseadas em evidências para o uso saudável de tecnologia',
    icon: <Brain className="h-6 w-6" />,
    permaFactor: 'V',
    color: 'from-emerald-500/20 to-green-500/20',
    lessons: [
      { id: 'l10', title: 'O Cérebro Digital', duration: '7 min', type: 'video', content: 'Como as telas afetam o cérebro em desenvolvimento: dopamina, atenção e sono. Dados da OMS e da AAP sobre limites recomendados por faixa etária.' },
      { id: 'l11', title: 'Contrato Digital Familiar', duration: '10 min', type: 'exercise', content: 'Crie junto com seus filhos um "Contrato Digital" com regras claras: horários sem tela, espaços livres de tecnologia e atividades alternativas.' },
      { id: 'l12', title: 'Modelagem Parental', duration: '5 min', type: 'reflection', content: 'Antes de regular o uso digital dos filhos, reflita: como está o SEU uso de tecnologia? Filhos aprendem mais pelo exemplo do que pelas regras.' },
    ],
  },
];

// ─── Weekly Family Challenge Tracker ───
const WEEKLY_CHALLENGES = [
  { id: 'wc1', title: 'Jantar em Família', description: 'Uma refeição sem telas, com conversa', icon: <Users className="h-4 w-4" />, xp: 30 },
  { id: 'wc2', title: '3 Gratidões Compartilhadas', description: 'Cada membro diz 3 coisas pelas quais é grato', icon: <Star className="h-4 w-4" />, xp: 20 },
  { id: 'wc3', title: 'Passeio ao Ar Livre', description: '30+ min em contato com a natureza juntos', icon: <Sparkles className="h-4 w-4" />, xp: 25 },
  { id: 'wc4', title: 'Escuta Ativa', description: '10 min ouvindo seu filho sem interromper', icon: <HeartHandshake className="h-4 w-4" />, xp: 20 },
  { id: 'wc5', title: 'Jogo em Família', description: 'Jogo de tabuleiro, cartas ou brincadeira', icon: <Target className="h-4 w-4" />, xp: 25 },
];

const TYPE_ICONS: Record<string, React.ReactNode> = {
  video: <PlayCircle className="h-4 w-4" />,
  article: <BookOpen className="h-4 w-4" />,
  exercise: <Zap className="h-4 w-4" />,
  reflection: <Lightbulb className="h-4 w-4" />,
};

const TYPE_LABELS: Record<string, string> = {
  video: 'Vídeo',
  article: 'Artigo',
  exercise: 'Exercício',
  reflection: 'Reflexão',
};

// ─── Module Card ───
const ModuleCard: React.FC<{ module: FamilyModule; onSelect: () => void; progress: number }> = ({ module, onSelect, progress }) => (
  <motion.div whileHover={{ y: -4 }} whileTap={{ scale: 0.98 }}>
    <Card className="cursor-pointer border-border/60 hover:border-primary/40 transition-all group overflow-hidden" onClick={onSelect}>
      <CardContent className="p-0">
        <div className={`bg-gradient-to-br ${module.color} p-5`}>
          <div className="flex items-start justify-between">
            <div className="p-2.5 rounded-xl bg-background/60 backdrop-blur-sm text-foreground">
              {module.icon}
            </div>
            <Badge variant="outline" className="text-xs border-foreground/20 text-foreground/80">
              PERMA {module.permaFactor}
            </Badge>
          </div>
          <h3 className="font-bold text-foreground mt-3">{module.title}</h3>
          <p className="text-sm text-muted-foreground mt-1">{module.description}</p>
        </div>
        <div className="p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
            <span>{module.lessons.length} lições</span>
            <span>{progress}% concluído</span>
          </div>
          <Progress value={progress} className="h-1.5" />
          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span>~{module.lessons.reduce((sum, l) => sum + parseInt(l.duration), 0)} min</span>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
          </div>
        </div>
      </CardContent>
    </Card>
  </motion.div>
);

// ─── Lesson Dialog ───
const LessonDialog: React.FC<{ module: FamilyModule | null; onClose: () => void }> = ({ module, onClose }) => {
  const [activeLesson, setActiveLesson] = useState(0);

  if (!module) return null;
  const lesson = module.lessons[activeLesson];

  return (
    <Dialog open={!!module} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {module.icon}
            {module.title}
          </DialogTitle>
        </DialogHeader>

        {/* Lesson tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {module.lessons.map((l, i) => (
            <Button
              key={l.id}
              size="sm"
              variant={i === activeLesson ? 'default' : 'outline'}
              onClick={() => setActiveLesson(i)}
              className="shrink-0"
            >
              {TYPE_ICONS[l.type]}
              <span className="ml-1.5 text-xs">{l.title}</span>
            </Button>
          ))}
        </div>

        {/* Lesson content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={lesson.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              {TYPE_ICONS[lesson.type]}
              <span>{TYPE_LABELS[lesson.type]}</span>
              <span>•</span>
              <Clock className="h-3 w-3" />
              <span>{lesson.duration}</span>
            </div>

            <div className="bg-secondary/50 rounded-xl p-5 whitespace-pre-line text-sm leading-relaxed">
              {lesson.content}
            </div>

            <div className="flex justify-between">
              <Button
                variant="outline"
                size="sm"
                disabled={activeLesson === 0}
                onClick={() => setActiveLesson(p => p - 1)}
              >
                Anterior
              </Button>
              {activeLesson < module.lessons.length - 1 ? (
                <Button size="sm" onClick={() => setActiveLesson(p => p + 1)}>
                  Próxima <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              ) : (
                <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700">
                  <CheckCircle2 className="h-4 w-4 mr-1" /> Concluir Módulo
                </Button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
};

// ─── Main Page ───
const EscolaDePais: React.FC = () => {
  const { user } = useSupabaseAuth();
  const [selectedModule, setSelectedModule] = useState<FamilyModule | null>(null);
  const [completedChallenges, setCompletedChallenges] = useState<string[]>([]);

  const toggleChallenge = (id: string) => {
    setCompletedChallenges(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-6">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-gradient-to-br from-card to-secondary rounded-3xl p-6 md:p-8 border border-border overflow-hidden"
      >
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/10 rounded-full blur-3xl" />
        <div className="relative z-10">
          <Badge className="bg-primary/20 text-primary border-0 mb-3">
            <HeartHandshake className="h-3 w-3 mr-1" /> Escola de Pais
          </Badge>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Família & Bem-Estar 💛
          </h1>
          <p className="text-muted-foreground mt-2 max-w-xl">
            Recursos baseados em evidências para fortalecer vínculos familiares e apoiar o florescimento dos seus filhos.
          </p>
        </div>
      </motion.div>

      <Tabs defaultValue="modules" className="space-y-4">
        <TabsList className="grid grid-cols-2 w-full max-w-md">
          <TabsTrigger value="modules"><BookOpen className="h-4 w-4 mr-1" /> Módulos</TabsTrigger>
          <TabsTrigger value="challenges"><Calendar className="h-4 w-4 mr-1" /> Desafios da Semana</TabsTrigger>
        </TabsList>

        {/* Modules Tab */}
        <TabsContent value="modules">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FAMILY_MODULES.map(mod => (
              <ModuleCard
                key={mod.id}
                module={mod}
                progress={Math.floor(Math.random() * 60)}
                onSelect={() => setSelectedModule(mod)}
              />
            ))}
          </div>
        </TabsContent>

        {/* Challenges Tab */}
        <TabsContent value="challenges">
          <Card className="border-border/60">
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-foreground flex items-center gap-2">
                  <Target className="h-5 w-5 text-primary" /> Desafios Família da Semana
                </h3>
                <Badge variant="outline">
                  {completedChallenges.length}/{WEEKLY_CHALLENGES.length}
                </Badge>
              </div>
              <Progress value={(completedChallenges.length / WEEKLY_CHALLENGES.length) * 100} className="h-2 mb-4" />

              {WEEKLY_CHALLENGES.map(ch => {
                const done = completedChallenges.includes(ch.id);
                return (
                  <motion.div
                    key={ch.id}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => toggleChallenge(ch.id)}
                    className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                      done ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-secondary/30 border-border/40 hover:border-primary/30'
                    }`}
                  >
                    <div className={`p-2 rounded-lg ${done ? 'bg-emerald-500/20 text-emerald-400' : 'bg-muted text-muted-foreground'}`}>
                      {done ? <CheckCircle2 className="h-5 w-5" /> : ch.icon}
                    </div>
                    <div className="flex-1">
                      <p className={`text-sm font-medium ${done ? 'line-through text-muted-foreground' : 'text-foreground'}`}>{ch.title}</p>
                      <p className="text-xs text-muted-foreground">{ch.description}</p>
                    </div>
                    <Badge variant="outline" className="text-xs">+{ch.xp} XP</Badge>
                  </motion.div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <LessonDialog module={selectedModule} onClose={() => setSelectedModule(null)} />
    </div>
  );
};

export default EscolaDePais;
