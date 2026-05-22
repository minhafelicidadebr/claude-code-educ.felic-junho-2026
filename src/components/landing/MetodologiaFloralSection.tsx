import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BarChart3, Lightbulb, Rocket, TrendingUp, X,
  CheckCircle, Brain, Users, FileBarChart, Shield,
  Target, Award, Calendar, Sparkles, ArrowRight, Heart
} from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import institutoFlowerLogo from '@/assets/instituto-felicidade-flower.png';

// ============================================
// METODOLOGIA FLORAL DATA
// ============================================
const metodologiaData = {
  mensurar: {
    id: 'mensurar',
    title: 'Mensurar',
    subtitle: 'A VERDADE CIENTÍFICA',
    shortDescription: 'Integração das 4 ferramentas com IA para um retrato preciso dos riscos e potências.',
    icon: BarChart3,
    color: 'perma-p', // Magenta
    modalTitle: 'Diagnóstico Multidimensional 360º',
    modalIntro: 'Não há gestão sem métricas. Substituímos o "achismo" por uma matriz de dados proprietária que integra 4 instrumentos científicos validados globalmente.',
    details: [
      {
        title: 'FIB Organizacional',
        description: 'Adaptação do índice da ONU para medir as 9 dimensões de desenvolvimento ampliado.'
      },
      {
        title: 'PERMA+V (Psicologia Positiva)',
        description: 'Mapeamento de Emoções, Engajamento, Relações, Sentido, Realização e Vitalidade.'
      },
      {
        title: 'VIA Character Strengths',
        description: 'Identificação das 24 forças de caráter para focar no potencial humano, não apenas no gap.'
      },
      {
        title: 'COPSOQ II (Riscos)',
        description: 'Padrão ouro para riscos psicossociais, atendendo compliance da NR-1 e Lei 14.831.'
      }
    ],
    impactStatement: '"Transformamos subjetividade em KPIs auditáveis de saúde mental e clima."'
  },
  educar: {
    id: 'educar',
    title: 'Educar',
    subtitle: 'CONSCIÊNCIA & DADOS',
    shortDescription: 'Trilhas de aprendizagem e letramento emocional para que os dados se transformem em consciência.',
    icon: Lightbulb,
    color: 'accent', // Cyan
    modalTitle: 'Pedagogia Baseada em Dados',
    modalIntro: 'Dados sozinhos não mudam cultura. Usamos a IA para personalizar trilhas de aprendizagem que explicam o "porquê" e o "como" da felicidade.',
    details: [
      {
        title: 'Neurociência da Felicidade',
        description: 'Explicamos biologicamente por que é difícil mudar hábitos e como hackear o cérebro positivamente.'
      },
      {
        title: 'Economia Comportamental',
        description: 'Arquitetura de escolha para incentivar decisões saudáveis sem coerção (Nudges).'
      },
      {
        title: 'Letramento Emocional',
        description: 'Vocabulário e ferramentas para lidar com crises, estresse e conflitos.'
      },
      {
        title: 'IA Pedagógica',
        description: 'Mentor virtual que traduz relatórios complexos em insights simples para cada colaborador.'
      }
    ],
    impactStatement: '"Elevamos o nível de maturidade emocional de toda a organização."'
  },
  transformar: {
    id: 'transformar',
    title: 'Transformar',
    subtitle: 'AÇÃO & IMPACTO',
    shortDescription: 'Intervenções baseadas em evidências (Oxford Playbook) e projetos de impacto ESG/ODS.',
    icon: Rocket,
    color: 'perma-e', // Orange
    modalTitle: 'Intervenção Sistêmica',
    modalIntro: 'Saímos do diagnóstico para a ação. Implementamos rituais, políticas e projetos que alteram a realidade do ecossistema.',
    details: [
      {
        title: 'Oxford Wellbeing Playbook',
        description: 'Adoção de intervenções globais com eficácia comprovada na melhoria do bem-estar.'
      },
      {
        title: 'Projetos ODS',
        description: 'Conexão direta com a Agenda 2030 (ODS 3, 4, 5, 8), gerando valor social compartilhado.'
      },
      {
        title: 'Liderança Positiva',
        description: 'Treinamento de líderes para serem guardiões da segurança psicológica do time.'
      },
      {
        title: 'Design de Cultura',
        description: 'Revisão de rituais, reuniões e comunicação para reduzir toxicidade.'
      }
    ],
    impactStatement: '"A felicidade deixa de ser palestra e vira política institucional."'
  },
  evoluir: {
    id: 'evoluir',
    title: 'Evoluir',
    subtitle: 'GOVERNANÇA VIVA',
    shortDescription: 'Governança contínua. Bem-estar deixa de ser projeto e vira pilar estratégico auditável.',
    icon: TrendingUp,
    color: 'perma-a', // Green
    modalTitle: 'Governança 4.0 & ESG',
    modalIntro: 'O ciclo não termina. Estabelecemos painéis de monitoramento contínuo para garantir que o bem-estar seja um ativo perene.',
    details: [
      {
        title: 'Dashboards Executivos',
        description: 'Monitoramento em tempo real de KPIs de capital humano e social.'
      },
      {
        title: 'Certificação e Selos',
        description: 'Reconhecimento público do compromisso da marca com ESG real.'
      },
      {
        title: 'Loops de Feedback',
        description: 'O sistema aprende com as intervenções e recalibra as próximas ações.'
      },
      {
        title: 'Relatórios de Sustentabilidade',
        description: 'Dados prontos para compor relatórios de RI e prestação de contas social.'
      }
    ],
    impactStatement: '"Transformamos cuidado em Alpha Financeiro e reputação de marca."'
  }
};

type MetodologiaKey = keyof typeof metodologiaData;

// ============================================
// COLOR UTILITIES
// ============================================
const getColorClasses = (color: string) => ({
  bg: color === 'perma-p' ? 'bg-[hsl(var(--perma-p))]'
    : color === 'accent' ? 'bg-accent'
    : color === 'perma-e' ? 'bg-[hsl(var(--perma-e))]'
    : 'bg-[hsl(var(--perma-a))]',
  bgLight: color === 'perma-p' ? 'bg-[hsl(var(--perma-p))]/10'
    : color === 'accent' ? 'bg-accent/10'
    : color === 'perma-e' ? 'bg-[hsl(var(--perma-e))]/10'
    : 'bg-[hsl(var(--perma-a))]/10',
  text: color === 'perma-p' ? 'text-[hsl(var(--perma-p))]'
    : color === 'accent' ? 'text-accent'
    : color === 'perma-e' ? 'text-[hsl(var(--perma-e))]'
    : 'text-[hsl(var(--perma-a))]',
  border: color === 'perma-p' ? 'border-[hsl(var(--perma-p))]/30'
    : color === 'accent' ? 'border-accent/30'
    : color === 'perma-e' ? 'border-[hsl(var(--perma-e))]/30'
    : 'border-[hsl(var(--perma-a))]/30',
  glow: color === 'perma-p' ? 'shadow-[0_0_40px_hsl(var(--perma-p)/0.3)]'
    : color === 'accent' ? 'shadow-[0_0_40px_hsl(var(--accent)/0.3)]'
    : color === 'perma-e' ? 'shadow-[0_0_40px_hsl(var(--perma-e)/0.3)]'
    : 'shadow-[0_0_40px_hsl(var(--perma-a)/0.3)]',
});

// ============================================
// PILLAR CARD COMPONENT
// ============================================
interface PillarCardProps {
  data: typeof metodologiaData[MetodologiaKey];
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  onClick: () => void;
}

const PillarCard = ({ data, position, onClick }: PillarCardProps) => {
  const colors = getColorClasses(data.color);
  const IconComponent = data.icon;
  
  const positionClasses = {
    'top-left': 'lg:text-right',
    'top-right': 'lg:text-left',
    'bottom-left': 'lg:text-right',
    'bottom-right': 'lg:text-left',
  };
  
  const iconOrder = position.includes('right') ? 'lg:order-first' : 'lg:order-last';

  return (
    <motion.div
      className={cn(
        "group cursor-pointer p-5 rounded-2xl border border-border/50",
        "bg-card/50 backdrop-blur-sm",
        "hover:border-primary/30 hover:bg-card/80",
        "transition-all duration-500",
        positionClasses[position]
      )}
      onClick={onClick}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.3 }}
    >
      <div className={cn("flex items-start gap-4", position.includes('left') ? 'lg:flex-row-reverse' : '')}>
        <motion.div
          className={cn(
            "w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0",
            colors.bgLight, colors.text,
            "group-hover:scale-110 transition-transform duration-300"
          )}
          whileHover={{ rotate: [0, -10, 10, 0] }}
        >
          <IconComponent className="w-6 h-6" />
        </motion.div>
        
        <div className="flex-1">
          <h3 className="text-lg font-display font-bold text-foreground mb-1 group-hover:text-primary transition-colors">
            {data.title}
          </h3>
          <p className={cn("text-xs font-bold uppercase tracking-widest mb-2", colors.text)}>
            {data.subtitle}
          </p>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {data.shortDescription}
          </p>
        </div>
      </div>
      
      {/* Always visible CTA indicator */}
      <div className={cn(
        "mt-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider transition-transform group-hover:translate-x-0.5",
        colors.text,
        position.includes('left') ? 'lg:justify-end' : ''
      )}>
        <span>Ver detalhes</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </div>
    </motion.div>
  );
};

// ============================================
// PILLAR MODAL COMPONENT
// ============================================
interface PillarModalProps {
  isOpen: boolean;
  onClose: () => void;
  pillarKey: MetodologiaKey | null;
}

const PillarModal = ({ isOpen, onClose, pillarKey }: PillarModalProps) => {
  if (!pillarKey) return null;
  
  const data = metodologiaData[pillarKey];
  const colors = getColorClasses(data.color);
  const IconComponent = data.icon;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-card/95 backdrop-blur-2xl border-border/50 p-0">
        {/* Header with gradient */}
        <div className={cn("relative overflow-hidden")}>
          {/* Background gradient */}
          <div className={cn("absolute inset-0 opacity-20", colors.bg)} />
          <div className={cn("absolute -top-20 -right-20 w-60 h-60 rounded-full blur-3xl opacity-30", colors.bg)} />
          
          {/* Left sidebar badge */}
          <div className={cn("absolute left-0 top-0 bottom-0 w-1", colors.bg)} />
          
          <div className="relative z-10 p-8 pb-6">
            {/* ESG Badge */}
            <motion.div
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary/50 border border-border/50 mb-4"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <Shield className="w-3.5 h-3.5 text-primary" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                SISTEMA ESG 9.17
              </span>
            </motion.div>
            
            {/* Icon and title */}
            <div className="flex items-start gap-4">
              <motion.div
                className={cn("w-14 h-14 rounded-2xl flex items-center justify-center", colors.bgLight, colors.text)}
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", duration: 0.6 }}
              >
                <IconComponent className="w-7 h-7" />
              </motion.div>
              
              <div className="flex-1">
                <motion.h2
                  className="text-2xl font-display font-bold text-foreground"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  {data.title}
                </motion.h2>
                <motion.p
                  className={cn("text-sm font-bold", colors.text)}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                >
                  {data.subtitle.replace('A ', '').replace('CONSCIÊNCIA', 'Consciência').replace('AÇÃO', 'Ação').replace('GOVERNANÇA', 'Governança')}
                </motion.p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Content */}
        <div className="px-8 pb-8">
          {/* Modal Title */}
          <motion.h3
            className="text-xl font-display font-bold text-foreground mb-3"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            {data.modalTitle}
          </motion.h3>
          
          {/* Intro */}
          <motion.p
            className="text-sm text-muted-foreground leading-relaxed mb-6"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            {data.modalIntro}
          </motion.p>
          
          {/* Details Section */}
          <motion.div
            className="mb-6"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">
              DETALHES DO EIXO
            </p>
            
            <div className="space-y-4">
              {data.details.map((detail, index) => (
                <motion.div
                  key={detail.title}
                  className="flex items-start gap-3"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.35 + index * 0.05 }}
                >
                  <div className={cn("w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0", colors.bg)} />
                  <div>
                    <p className="font-bold text-foreground text-sm">{detail.title}</p>
                    <p className="text-sm text-muted-foreground">{detail.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
          
          {/* Impact Statement */}
          <motion.div
            className={cn("p-4 rounded-xl border", colors.bgLight, colors.border)}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className={cn("w-4 h-4", colors.text)} />
              <span className={cn("text-xs font-bold uppercase tracking-widest", colors.text)}>
                IMPACTO FINAL
              </span>
            </div>
            <p className="text-sm italic text-foreground">
              {data.impactStatement}
            </p>
          </motion.div>
          
          {/* Actions */}
          <motion.div
            className="flex items-center gap-3 mt-6"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Button className={cn("flex-1 bg-gradient-to-r from-primary to-accent hover:opacity-90")}>
              Agendar Demonstração
            </Button>
            <Button variant="outline" onClick={onClose}>
              Fechar
            </Button>
          </motion.div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// ============================================
// MAIN SECTION COMPONENT
// ============================================
export const MetodologiaFloralSection = () => {
  const [selectedPillar, setSelectedPillar] = useState<MetodologiaKey | null>(null);
  
  return (
    <section className="relative py-24 md:py-32 overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-secondary/10 to-background" />
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.span
            className="inline-block text-xs font-bold text-primary uppercase tracking-[0.2em] mb-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            METODOLOGIA FLORAL
          </motion.span>
          
          <motion.h2
            className="text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            Programa de Desenvolvimento
            <span className="block bg-gradient-to-r from-primary via-accent to-[hsl(var(--perma-a))] bg-clip-text text-transparent">
              Educacional Gamificado
            </span>
          </motion.h2>
          
          <motion.p
            className="text-lg text-muted-foreground max-w-3xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            Dados, ciência e tecnologia para gerar transformação humana, organizacional e territorial com inovação e resultados mensuráveis.
          </motion.p>
        </div>
        
        {/* Main Grid with Flower Center */}
        <div className="relative">
          {/* Desktop: 2x2 grid with flower in center */}
          <div className="hidden lg:block">
            <div className="grid grid-cols-3 gap-8 items-center">
              {/* Left column */}
              <div className="space-y-8">
                <PillarCard
                  data={metodologiaData.mensurar}
                  position="top-left"
                  onClick={() => setSelectedPillar('mensurar')}
                />
                <PillarCard
                  data={metodologiaData.transformar}
                  position="bottom-left"
                  onClick={() => setSelectedPillar('transformar')}
                />
              </div>
              
              {/* Center - Flower Logo */}
              <motion.div
                className="relative flex items-center justify-center py-8"
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3, duration: 0.6 }}
              >
                {/* Dashed border box */}
                <div className="absolute inset-4 border-2 border-dashed border-border/50 rounded-3xl" />
                
                {/* Glow effect */}
                <div className="absolute inset-0 bg-gradient-radial from-primary/10 via-transparent to-transparent blur-2xl" />
                
                {/* Flower image */}
                <motion.img
                  src={institutoFlowerLogo}
                  alt="Instituto Felicidade para Todos"
                  className="w-48 h-48 object-contain relative z-10"
                  animate={{
                    rotate: [0, 5, -5, 0],
                  }}
                  transition={{
                    duration: 8,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
                
                {/* Animated particles */}
                {[...Array(6)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-2 h-2 rounded-full bg-primary/30"
                    style={{
                      top: `${20 + Math.random() * 60}%`,
                      left: `${20 + Math.random() * 60}%`,
                    }}
                    animate={{
                      y: [0, -20, 0],
                      opacity: [0.3, 0.8, 0.3],
                      scale: [1, 1.2, 1],
                    }}
                    transition={{
                      duration: 3 + Math.random() * 2,
                      repeat: Infinity,
                      delay: i * 0.5,
                    }}
                  />
                ))}
              </motion.div>
              
              {/* Right column */}
              <div className="space-y-8">
                <PillarCard
                  data={metodologiaData.educar}
                  position="top-right"
                  onClick={() => setSelectedPillar('educar')}
                />
                <PillarCard
                  data={metodologiaData.evoluir}
                  position="bottom-right"
                  onClick={() => setSelectedPillar('evoluir')}
                />
              </div>
            </div>
          </div>
          
          {/* Mobile: Stacked layout */}
          <div className="lg:hidden">
            {/* Flower logo centered */}
            <motion.div
              className="flex justify-center mb-10"
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
            >
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-radial from-primary/20 via-transparent to-transparent blur-2xl" />
                <img
                  src={institutoFlowerLogo}
                  alt="Instituto Felicidade para Todos"
                  className="w-32 h-32 object-contain relative z-10"
                />
              </div>
            </motion.div>
            
            {/* Cards grid */}
            <div className="grid sm:grid-cols-2 gap-4">
              <PillarCard
                data={metodologiaData.mensurar}
                position="top-left"
                onClick={() => setSelectedPillar('mensurar')}
              />
              <PillarCard
                data={metodologiaData.educar}
                position="top-right"
                onClick={() => setSelectedPillar('educar')}
              />
              <PillarCard
                data={metodologiaData.transformar}
                position="bottom-left"
                onClick={() => setSelectedPillar('transformar')}
              />
              <PillarCard
                data={metodologiaData.evoluir}
                position="bottom-right"
                onClick={() => setSelectedPillar('evoluir')}
              />
            </div>
          </div>
        </div>
      </div>
      
      {/* Modal */}
      <PillarModal
        isOpen={selectedPillar !== null}
        onClose={() => setSelectedPillar(null)}
        pillarKey={selectedPillar}
      />
    </section>
  );
};

export default MetodologiaFloralSection;
