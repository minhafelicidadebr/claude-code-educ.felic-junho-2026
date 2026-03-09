import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, MessageCircle, Brain, Clock, ArrowRight, Shield, Star, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { DIAGNOSTIC_AVATARS } from './DiagnosticChatbot';

interface SurveyMeta {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  cta: string;
  xp: number;
  duration: string;
  questions: number;
  tags: string[];
  gradient: string;
  borderColor: string;
  science: string;
}

const SURVEY_META: SurveyMeta[] = [
  {
    id: 'perma-pro',
    title: 'PERMA+V Profiler',
    subtitle: 'Descubra seus superpoderes de bem-estar',
    description: 'Em apenas 8 minutos, mapeie seus 6 pilares do florescimento humano e descubra exatamente onde investir sua energia para uma vida mais plena.',
    cta: 'Quero descobrir meu perfil →',
    xp: 400,
    duration: '~8 min',
    questions: 24,
    tags: ['🧠 Psicologia Positiva', '📊 PERMA+V', '🌟 Seligman'],
    gradient: 'from-perma-p/30 via-perma-e/15 to-transparent',
    borderColor: 'border-perma-p/30 hover:border-perma-p/60',
    science: 'Butler & Kern (2016)',
  },
  {
    id: 'fib-corp',
    title: 'FIB Corporativo',
    subtitle: 'Sua Felicidade Interna Bruta',
    description: 'Inspirado no índice mais holístico de felicidade do mundo (Butão), descubra o equilíbrio entre todas as dimensões da sua vida escolar.',
    cta: 'Medir minha felicidade holística →',
    xp: 500,
    duration: '~12 min',
    questions: 32,
    tags: ['🌍 Butão', '🏫 Educação', '💚 Holístico'],
    gradient: 'from-perma-e/30 via-perma-m/15 to-transparent',
    borderColor: 'border-perma-e/30 hover:border-perma-e/60',
    science: 'GNH Index adaptado',
  },
  {
    id: 'via-strengths',
    title: 'Forças de Caráter VIA',
    subtitle: 'Descubra suas superpotências pessoais',
    description: 'Identifique suas 24 Forças de Caráter e aprenda a usar seus talentos naturais para superar desafios e alcançar seus objetivos.',
    cta: 'Descobrir minhas forças →',
    xp: 350,
    duration: '~6 min',
    questions: 12,
    tags: ['💪 Forças', '✨ Peterson', '🎯 Autoconhecimento'],
    gradient: 'from-primary/30 via-accent/15 to-transparent',
    borderColor: 'border-primary/30 hover:border-primary/60',
    science: 'Peterson & Seligman (2004)',
  },
  {
    id: 'copsoq-iii',
    title: 'COPSOQ III Brasil',
    subtitle: 'Proteja seu bem-estar no trabalho/estudo',
    description: 'Avaliação internacional de riscos psicossociais validada para o Brasil. Identifique fatores que impactam sua saúde mental no ambiente de trabalho ou estudo.',
    cta: 'Avaliar meu ambiente →',
    xp: 500,
    duration: '~10 min',
    questions: 24,
    tags: ['🛡️ Saúde Ocupacional', '🇧🇷 Validado', '📋 OMS'],
    gradient: 'from-accent/30 via-perma-a/15 to-transparent',
    borderColor: 'border-accent/30 hover:border-accent/60',
    science: 'Bounassar (2024)',
  },
];

interface DiagnosticAvatarCardsProps {
  onSelectSurvey: (surveyId: string) => void;
}

const DiagnosticAvatarCards: React.FC<DiagnosticAvatarCardsProps> = ({ onSelectSurvey }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {SURVEY_META.map((survey, index) => {
        const avatar = DIAGNOSTIC_AVATARS.find(a => a.surveyId === survey.id);
        if (!avatar) return null;

        return (
          <motion.div
            key={survey.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ y: -6, scale: 1.01 }}
            onClick={() => onSelectSurvey(survey.id)}
            className={`group relative bg-gradient-to-br ${survey.gradient} bg-card rounded-3xl border ${survey.borderColor} overflow-hidden cursor-pointer transition-all duration-500 shadow-card hover:shadow-glow-lg`}
          >
            {/* Glow effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            <div className="relative p-6">
              {/* Top row: Avatar + XP Badge */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  <motion.div
                    whileHover={{ rotate: [0, -5, 5, 0] }}
                    className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-primary/20 shadow-lg shrink-0"
                  >
                    <img src={avatar.image} alt={avatar.name} className="w-full h-full object-cover" />
                  </motion.div>
                  <div>
                    <h3 className="font-bold text-lg text-foreground font-display group-hover:text-primary transition-colors">
                      {survey.title}
                    </h3>
                    <p className={`text-xs font-semibold ${avatar.color}`}>
                      com {avatar.name}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-xp/20 text-xp px-3 py-1.5 rounded-full border border-xp/30">
                  <Sparkles className="h-3 w-3" />
                  <span className="text-xs font-bold">+{survey.xp} XP</span>
                </div>
              </div>

              {/* Subtitle */}
              <p className="text-sm font-semibold text-foreground mb-2">
                {survey.subtitle}
              </p>

              {/* Description */}
              <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                {survey.description}
              </p>

              {/* Tags */}
              <div className="flex flex-wrap gap-2 mb-4">
                {survey.tags.map((tag) => (
                  <Badge key={tag} variant="outline" className="text-[10px] bg-secondary/50">
                    {tag}
                  </Badge>
                ))}
              </div>

              {/* Meta row */}
              <div className="flex items-center gap-4 mb-5 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {survey.duration}
                </span>
                <span className="flex items-center gap-1">
                  <MessageCircle className="h-3 w-3" />
                  {survey.questions} perguntas
                </span>
                <span className="flex items-center gap-1">
                  <Brain className="h-3 w-3" />
                  {survey.science}
                </span>
              </div>

              {/* CTA */}
              <div className="flex items-center justify-between pt-4 border-t border-border/50">
                <span className="text-sm font-bold text-primary group-hover:text-accent transition-colors">
                  {survey.cta}
                </span>
                <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                  <ArrowRight className="h-5 w-5" />
                </div>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default DiagnosticAvatarCards;
