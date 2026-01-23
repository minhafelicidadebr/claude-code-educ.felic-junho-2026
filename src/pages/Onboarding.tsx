import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { AVATARS, RARITY_CONFIG, AvatarItem } from '@/lib/store-data';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  Sparkles, ChevronRight, ChevronLeft, Check, Loader2,
  Heart, Zap, Target, Users, Brain, Activity
} from 'lucide-react';
import * as LucideIcons from 'lucide-react';

const Icon = ({ name, className }: { name: string; className?: string }) => {
  // @ts-ignore
  const IconComponent = LucideIcons[name];
  return IconComponent ? <IconComponent className={className} /> : <Sparkles className={className} />;
};

// Free avatars for onboarding (subset of common ones + some starter options)
const STARTER_AVATARS: AvatarItem[] = [
  ...AVATARS.filter(a => a.rarity === 'COMMON'),
  {
    id: 'avatar-heart',
    name: 'Coração Amoroso',
    description: 'Símbolo de compaixão e conexão',
    category: 'AVATAR',
    rarity: 'COMMON',
    price: 0,
    icon: 'Heart',
    variant: 'heart',
    gradient: 'from-pink-400 via-rose-500 to-red-400',
    permaFactor: 'R',
  },
  {
    id: 'avatar-brain',
    name: 'Mente Brilhante',
    description: 'Curiosidade e aprendizado constante',
    category: 'AVATAR',
    rarity: 'COMMON',
    price: 0,
    icon: 'Brain',
    variant: 'brain',
    gradient: 'from-violet-400 via-purple-500 to-indigo-500',
    permaFactor: 'M',
  },
  {
    id: 'avatar-smile',
    name: 'Sorriso Radiante',
    description: 'A alegria que contagia a todos',
    category: 'AVATAR',
    rarity: 'COMMON',
    price: 0,
    icon: 'Smile',
    variant: 'smile',
    gradient: 'from-yellow-300 via-amber-400 to-orange-400',
    permaFactor: 'P',
  },
];

interface WellnessGoal {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  permaFactor: 'P' | 'E' | 'R' | 'M' | 'A' | 'V';
}

const WELLNESS_GOALS: WellnessGoal[] = [
  {
    id: 'positive-emotions',
    title: 'Emoções Positivas',
    description: 'Cultivar mais alegria e gratidão',
    icon: <Heart className="h-5 w-5" />,
    permaFactor: 'P',
  },
  {
    id: 'engagement',
    title: 'Engajamento',
    description: 'Encontrar atividades que me absorvam',
    icon: <Zap className="h-5 w-5" />,
    permaFactor: 'E',
  },
  {
    id: 'relationships',
    title: 'Relacionamentos',
    description: 'Fortalecer conexões com pessoas',
    icon: <Users className="h-5 w-5" />,
    permaFactor: 'R',
  },
  {
    id: 'meaning',
    title: 'Significado',
    description: 'Viver com propósito e valores',
    icon: <Brain className="h-5 w-5" />,
    permaFactor: 'M',
  },
  {
    id: 'accomplishment',
    title: 'Realização',
    description: 'Conquistar metas e crescer',
    icon: <Target className="h-5 w-5" />,
    permaFactor: 'A',
  },
  {
    id: 'vitality',
    title: 'Vitalidade',
    description: 'Cuidar do corpo e energia',
    icon: <Activity className="h-5 w-5" />,
    permaFactor: 'V',
  },
];

const STEPS = ['welcome', 'avatar', 'goals', 'complete'] as const;
type Step = typeof STEPS[number];

export const Onboarding = () => {
  const navigate = useNavigate();
  const { user, updateProfile } = useSupabaseAuth();
  const [currentStep, setCurrentStep] = useState<Step>('welcome');
  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(null);
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const stepIndex = STEPS.indexOf(currentStep);
  const progress = ((stepIndex + 1) / STEPS.length) * 100;

  const handleNext = () => {
    const nextIndex = stepIndex + 1;
    if (nextIndex < STEPS.length) {
      setCurrentStep(STEPS[nextIndex]);
    }
  };

  const handleBack = () => {
    const prevIndex = stepIndex - 1;
    if (prevIndex >= 0) {
      setCurrentStep(STEPS[prevIndex]);
    }
  };

  const handleComplete = async () => {
    if (!user) return;
    
    setIsSubmitting(true);
    try {
      await updateProfile({
        avatar_id: selectedAvatar,
        has_completed_onboarding: true,
        // Could store goals in a preferences field if needed
      });
      navigate('/dashboard', { replace: true });
    } catch (error) {
      console.error('Error completing onboarding:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleGoal = (goalId: string) => {
    setSelectedGoals(prev => 
      prev.includes(goalId) 
        ? prev.filter(g => g !== goalId)
        : [...prev, goalId]
    );
  };

  const canProceed = () => {
    switch (currentStep) {
      case 'avatar':
        return !!selectedAvatar;
      case 'goals':
        return selectedGoals.length >= 1;
      default:
        return true;
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Progress Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-sm border-b border-border">
        <div className="max-w-xl mx-auto px-4 py-3">
          <Progress value={progress} className="h-2" />
          <p className="text-xs text-muted-foreground mt-1 text-center">
            Passo {stepIndex + 1} de {STEPS.length}
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center p-6 pt-20 pb-24">
        <div className="w-full max-w-xl">
          <AnimatePresence mode="wait">
            {/* Welcome Step */}
            {currentStep === 'welcome' && (
              <motion.div
                key="welcome"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="text-center space-y-6"
              >
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="h-24 w-24 mx-auto rounded-2xl bg-gradient-to-br from-primary via-accent to-primary flex items-center justify-center shadow-lg"
                >
                  <Sparkles className="h-12 w-12 text-primary-foreground" />
                </motion.div>

                <div className="space-y-3">
                  <h1 className="text-3xl font-bold text-foreground font-display">
                    Bem-vindo(a), {user?.name?.split(' ')[0]}! 🎉
                  </h1>
                  <p className="text-muted-foreground text-lg">
                    Sua jornada de florescimento começa agora. 
                    Vamos personalizar sua experiência!
                  </p>
                </div>

                <div className="bg-card rounded-xl p-6 border border-border text-left space-y-4">
                  <h3 className="font-semibold text-foreground">O que você vai fazer:</h3>
                  <ul className="space-y-3">
                    <li className="flex items-center gap-3 text-sm text-muted-foreground">
                      <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <span className="text-primary font-bold">1</span>
                      </div>
                      Escolher seu avatar único
                    </li>
                    <li className="flex items-center gap-3 text-sm text-muted-foreground">
                      <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <span className="text-primary font-bold">2</span>
                      </div>
                      Definir seus objetivos de bem-estar
                    </li>
                    <li className="flex items-center gap-3 text-sm text-muted-foreground">
                      <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <span className="text-primary font-bold">3</span>
                      </div>
                      Começar a ganhar XP e conquistas!
                    </li>
                  </ul>
                </div>
              </motion.div>
            )}

            {/* Avatar Selection Step */}
            {currentStep === 'avatar' && (
              <motion.div
                key="avatar"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="text-center">
                  <h2 className="text-2xl font-bold text-foreground font-display">
                    Escolha seu Avatar
                  </h2>
                  <p className="text-muted-foreground mt-2">
                    Este será seu símbolo na Rede do Bem-Estar
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {STARTER_AVATARS.map((avatar) => {
                    const isSelected = selectedAvatar === avatar.id;
                    const rarityConfig = RARITY_CONFIG[avatar.rarity];

                    return (
                      <motion.button
                        key={avatar.id}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setSelectedAvatar(avatar.id)}
                        className={`relative p-4 rounded-xl border-2 transition-all text-left ${
                          isSelected 
                            ? 'border-primary bg-primary/5 shadow-lg' 
                            : 'border-border bg-card hover:border-muted-foreground/50'
                        }`}
                      >
                        {isSelected && (
                          <div className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-primary flex items-center justify-center">
                            <Check className="h-4 w-4 text-primary-foreground" />
                          </div>
                        )}

                        <div className={`h-14 w-14 mx-auto rounded-xl bg-gradient-to-br ${avatar.gradient} flex items-center justify-center shadow-md mb-3`}>
                          <Icon name={avatar.icon} className="h-7 w-7 text-white" />
                        </div>

                        <h4 className="font-semibold text-sm text-foreground text-center truncate">
                          {avatar.name}
                        </h4>
                        <p className="text-xs text-muted-foreground text-center mt-1 line-clamp-2">
                          {avatar.description}
                        </p>
                      </motion.button>
                    );
                  })}
                </div>

                <p className="text-xs text-center text-muted-foreground">
                  ✨ Mais avatares podem ser desbloqueados na Loja com moedas!
                </p>
              </motion.div>
            )}

            {/* Goals Selection Step */}
            {currentStep === 'goals' && (
              <motion.div
                key="goals"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="text-center">
                  <h2 className="text-2xl font-bold text-foreground font-display">
                    Seus Objetivos
                  </h2>
                  <p className="text-muted-foreground mt-2">
                    Selecione ao menos 1 área de foco para sua jornada
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {WELLNESS_GOALS.map((goal) => {
                    const isSelected = selectedGoals.includes(goal.id);

                    return (
                      <motion.button
                        key={goal.id}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => toggleGoal(goal.id)}
                        className={`relative p-4 rounded-xl border-2 transition-all text-left flex items-center gap-4 ${
                          isSelected 
                            ? 'border-primary bg-primary/5' 
                            : 'border-border bg-card hover:border-muted-foreground/50'
                        }`}
                      >
                        <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${
                          isSelected 
                            ? 'bg-primary text-primary-foreground' 
                            : 'bg-secondary text-muted-foreground'
                        }`}>
                          {goal.icon}
                        </div>

                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-foreground">
                            {goal.title}
                          </h4>
                          <p className="text-xs text-muted-foreground">
                            {goal.description}
                          </p>
                        </div>

                        {isSelected && (
                          <div className="h-6 w-6 rounded-full bg-primary flex items-center justify-center shrink-0">
                            <Check className="h-4 w-4 text-primary-foreground" />
                          </div>
                        )}
                      </motion.button>
                    );
                  })}
                </div>

                <p className="text-xs text-center text-muted-foreground">
                  {selectedGoals.length} selecionado{selectedGoals.length !== 1 ? 's' : ''} • 
                  Missões serão personalizadas com base nas suas escolhas
                </p>
              </motion.div>
            )}

            {/* Complete Step */}
            {currentStep === 'complete' && (
              <motion.div
                key="complete"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="text-center space-y-6"
              >
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2, type: 'spring' }}
                  className="h-28 w-28 mx-auto rounded-2xl bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center shadow-lg"
                >
                  <Check className="h-14 w-14 text-white" />
                </motion.div>

                <div className="space-y-3">
                  <h2 className="text-3xl font-bold text-foreground font-display">
                    Tudo Pronto! 🚀
                  </h2>
                  <p className="text-muted-foreground text-lg">
                    Sua jornada de bem-estar está configurada e pronta para começar.
                  </p>
                </div>

                <div className="bg-card rounded-xl p-6 border border-border space-y-4">
                  <h3 className="font-semibold text-foreground">Próximos passos:</h3>
                  <ul className="space-y-3 text-left">
                    <li className="flex items-center gap-3 text-sm text-muted-foreground">
                      <div className="h-2 w-2 rounded-full bg-primary" />
                      Faça seu primeiro check-in diário
                    </li>
                    <li className="flex items-center gap-3 text-sm text-muted-foreground">
                      <div className="h-2 w-2 rounded-full bg-primary" />
                      Complete uma missão para ganhar XP
                    </li>
                    <li className="flex items-center gap-3 text-sm text-muted-foreground">
                      <div className="h-2 w-2 rounded-full bg-primary" />
                      Explore as ferramentas PERMA+V
                    </li>
                  </ul>
                </div>

                <div className="pt-4">
                  <p className="text-sm text-xp font-semibold mb-2">
                    🎁 Bônus de Boas-Vindas: +50 XP
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-sm border-t border-border p-4">
        <div className="max-w-xl mx-auto flex gap-3">
          {stepIndex > 0 && currentStep !== 'complete' && (
            <Button 
              variant="outline" 
              onClick={handleBack}
              className="flex-1"
            >
              <ChevronLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>
          )}

          {currentStep === 'complete' ? (
            <Button 
              onClick={handleComplete}
              disabled={isSubmitting}
              className="flex-1 bg-gradient-to-r from-primary to-accent hover:opacity-90"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  Começar Jornada
                  <Sparkles className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>
          ) : (
            <Button 
              onClick={handleNext}
              disabled={!canProceed()}
              className="flex-1"
            >
              Continuar
              <ChevronRight className="h-4 w-4 ml-2" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
