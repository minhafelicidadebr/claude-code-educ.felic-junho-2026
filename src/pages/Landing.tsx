import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform, useInView, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  Sparkles, Play, Shield, Users, BarChart3, Heart, Brain, 
  Target, Zap, Star, ChevronRight, Trophy, Flame, BookOpen,
  GraduationCap, Home, TrendingUp, CheckCircle, Globe, Award,
  ArrowRight, Quote, Dna, Activity, Lightbulb, Rocket, X,
  Gamepad2, MessageCircle, Camera, Megaphone, HandHeart, Eye,
  ClipboardCheck, AlertTriangle, LayoutDashboard, FileBarChart, UserPlus,
  Settings, Users2, HomeIcon, Smile, Calendar, Bell, LucideIcon, Instagram
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { MetodologiaFloralSection } from '@/components/landing/MetodologiaFloralSection';
import { PricingSection } from '@/components/landing/PricingSection';
import { SilentCrisisSection } from '@/components/landing/SilentCrisisSection';
import { Nr1OxfordSection } from '@/components/landing/Nr1OxfordSection';
import { BaseCientificaSection } from '@/components/landing/BaseCientificaSection';
import { AlegrIAChatWidget } from '@/components/landing/AlegrIAChatWidget';
import { HoloWellbeingDeck } from '@/components/landing/HoloWellbeingDeck';
import institutoFlowerLogo from '@/assets/instituto-felicidade-flower.png';

// ============================================
// PROFILE ACTIONS DATA - Conteúdo narrativo dos perfis
// ============================================
const profileActionsData = {
  estudantes: {
    title: "Estudantes",
    role: "EMBAIXADORES",
    subtitle: "Protagonismo na própria jornada",
    color: "perma-p",
    icon: GraduationCap,
    heroText: "Do modo sobrevivência ao florescimento. Você não é espectador — é o motor da mudança.",
    sections: [
      {
        title: "🎮 Missões Diárias PERMA+V",
        description: "Pequenas ações que ativam bem-estar real",
        items: [
          { icon: Smile, text: "Práticas de gratidão e emoções positivas" },
          { icon: Target, text: "Desafios de flow e engajamento" },
          { icon: Heart, text: "Conexões significativas com colegas" },
          { icon: Star, text: "Reflexões de propósito e realização" },
        ]
      },
      {
        title: "📸 Sistema de Evidências",
        description: "Seu esforço vira pontos para a turma",
        items: [
          { icon: Camera, text: "Poste foto ou texto da missão cumprida" },
          { icon: CheckCircle, text: "Professor valida sua evidência" },
          { icon: Trophy, text: "XP vai direto pro cofre coletivo" },
          { icon: TrendingUp, text: "A turma sobe junta no ranking" },
        ]
      },
      {
        title: "🏆 Liderança Estudantil",
        description: "Torne-se um Embaixador do Bem-Estar",
        items: [
          { icon: Megaphone, text: "Anime colegas a participar das missões" },
          { icon: Users, text: "Lidere projetos de impacto na escola" },
          { icon: Award, text: "Ganhe badges exclusivos de liderança" },
          { icon: Globe, text: "Conecte ações locais aos ODS da ONU" },
        ]
      }
    ],
    callToAction: "Sua jornada começa com uma missão. A transformação começa com você.",
  },
  docentes: {
    title: "Docentes",
    role: "GUARDIÕES",
    subtitle: "Mentoria que transforma clima em cultura",
    color: "accent",
    icon: BookOpen,
    heroText: "Você é a ponte entre a ciência e a prática. O guardião do clima emocional que permite a aprendizagem florescer.",
    sections: [
      {
        title: "✅ Validação de Evidências",
        description: "Reconheça o esforço, não apenas o resultado",
        items: [
          { icon: Eye, text: "Revise evidências enviadas pelos alunos" },
          { icon: CheckCircle, text: "Valide com um clique — simples e rápido" },
          { icon: MessageCircle, text: "Deixe feedbacks motivacionais" },
          { icon: Star, text: "Celebre conquistas da turma" },
        ]
      },
      {
        title: "📊 Painel de Clima",
        description: "Dados agregados para intervenção inteligente",
        items: [
          { icon: Activity, text: "Monitore humor e energia da turma" },
          { icon: AlertTriangle, text: "Receba alertas de queda coletiva" },
          { icon: Brain, text: "Acesse protocolos baseados em evidências" },
          { icon: HandHeart, text: "Intervenha antes da crise" },
        ]
      },
      {
        title: "🛡️ Autocuidado Docente",
        description: "Quem cuida também precisa ser cuidado",
        items: [
          { icon: Heart, text: "Práticas exclusivas para educadores" },
          { icon: Shield, text: "Protocolos de regulação emocional" },
          { icon: Users, text: "Rede de apoio entre pares" },
          { icon: Trophy, text: "Reconhecimento pelo impacto gerado" },
        ]
      }
    ],
    callToAction: "Você transforma dados em abraços. Métricas em cuidado. Evidências em esperança.",
  },
  gestao: {
    title: "Gestão",
    role: "ARQUITETOS",
    subtitle: "Decisões que moldam a cultura",
    color: "perma-r",
    icon: BarChart3,
    heroText: "O bem-estar deixa de ser projeto e vira pilar estratégico. Você tem os dados para provar o impacto.",
    sections: [
      {
        title: "📈 Dashboard Executivo",
        description: "Visão 360° do ecossistema de bem-estar",
        items: [
          { icon: LayoutDashboard, text: "Painel em tempo real por turma/série" },
          { icon: TrendingUp, text: "Evolução semanal com comparativos" },
          { icon: Activity, text: "Indicadores PERMA+V agregados" },
          { icon: Globe, text: "Mapeamento de impacto ODS" },
        ]
      },
      {
        title: "📋 Relatórios Auditáveis",
        description: "Evidências para stakeholders e políticas públicas",
        items: [
          { icon: FileBarChart, text: "Exportação PDF/Excel automatizada" },
          { icon: ClipboardCheck, text: "Métricas ESG prontas para reporte" },
          { icon: Shield, text: "Compliance com LGPD e privacidade" },
          { icon: Award, text: "Certificações e selos de bem-estar" },
        ]
      },
      {
        title: "⚙️ Governança Contínua",
        description: "Bem-estar como estratégia, não como evento",
        items: [
          { icon: Settings, text: "Configure temporadas e metas" },
          { icon: Users2, text: "Gerencie permissões e papéis" },
          { icon: Target, text: "Defina intervenções baseadas em dados" },
          { icon: Rocket, text: "Escale práticas que funcionam" },
        ]
      }
    ],
    callToAction: "Você arquiteta o futuro. Cada decisão baseada em dados é um tijolo na cultura de bem-estar.",
  },
  familias: {
    title: "Famílias",
    role: "SUPORTE",
    subtitle: "O cuidado que atravessa os muros da escola",
    color: "perma-m",
    icon: Heart,
    heroText: "A transformação não para no portão. A família é a extensão do ecossistema de bem-estar.",
    sections: [
      {
        title: "🏠 Portal da Família",
        description: "Acompanhe a jornada sem invadir a privacidade",
        items: [
          { icon: HomeIcon, text: "Visão do progresso coletivo da turma" },
          { icon: Trophy, text: "Celebre conquistas junto com a escola" },
          { icon: Calendar, text: "Calendário de missões e eventos" },
          { icon: Bell, text: "Notificações de marcos importantes" },
        ]
      },
      {
        title: "💬 Comunicação Segura",
        description: "Diálogo escola-família com propósito",
        items: [
          { icon: MessageCircle, text: "Mensagens dos professores mentores" },
          { icon: BookOpen, text: "Dicas de práticas para fazer em casa" },
          { icon: Heart, text: "Conteúdos de parentalidade positiva" },
          { icon: Shield, text: "Privacidade por design" },
        ]
      },
      {
        title: "🌱 Extensão do Cuidado",
        description: "A família como agente de transformação",
        items: [
          { icon: Smile, text: "Missões familiares opcionais" },
          { icon: Users, text: "Fortalecimento de vínculos afetivos" },
          { icon: Lightbulb, text: "Letramento em ciência da felicidade" },
          { icon: Globe, text: "Conexão com a comunidade" },
        ]
      }
    ],
    callToAction: "Vocês são a rede de segurança. O amor que sustenta a mudança além da escola.",
  }
};

// ============================================
// PROFILE MODAL COMPONENT - Premium Dialog
// ============================================
interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profileKey: keyof typeof profileActionsData | null;
}

const ProfileModal = ({ isOpen, onClose, profileKey }: ProfileModalProps) => {
  if (!profileKey) return null;
  
  const profile = profileActionsData[profileKey];
  const IconComponent = profile.icon;
  
  const getColorClasses = (color: string) => ({
    bg: color === "perma-p" ? "bg-[hsl(var(--perma-p))]" 
      : color === "accent" ? "bg-accent"
      : color === "perma-r" ? "bg-[hsl(var(--perma-r))]"
      : "bg-[hsl(var(--perma-m))]",
    bgLight: color === "perma-p" ? "bg-[hsl(var(--perma-p))]/10" 
      : color === "accent" ? "bg-accent/10"
      : color === "perma-r" ? "bg-[hsl(var(--perma-r))]/10"
      : "bg-[hsl(var(--perma-m))]/10",
    text: color === "perma-p" ? "text-[hsl(var(--perma-p))]" 
      : color === "accent" ? "text-accent"
      : color === "perma-r" ? "text-[hsl(var(--perma-r))]"
      : "text-[hsl(var(--perma-m))]",
    border: color === "perma-p" ? "border-[hsl(var(--perma-p))]/30" 
      : color === "accent" ? "border-accent/30"
      : color === "perma-r" ? "border-[hsl(var(--perma-r))]/30"
      : "border-[hsl(var(--perma-m))]/30",
    glow: color === "perma-p" ? "shadow-[0_0_60px_hsl(var(--perma-p)/0.3)]" 
      : color === "accent" ? "shadow-[0_0_60px_hsl(var(--accent)/0.3)]"
      : color === "perma-r" ? "shadow-[0_0_60px_hsl(var(--perma-r)/0.3)]"
      : "shadow-[0_0_60px_hsl(var(--perma-m)/0.3)]",
  });
  
  const colors = getColorClasses(profile.color);
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-card/95 backdrop-blur-2xl border-border/50 p-0">
        {/* Hero Header */}
        <div className={cn("relative p-8 pb-6 overflow-hidden", colors.bgLight)}>
          {/* Background Glow */}
          <div className={cn("absolute inset-0 opacity-20", colors.bg)} />
          <div className={cn("absolute -top-20 -right-20 w-60 h-60 rounded-full blur-3xl opacity-30", colors.bg)} />
          
          <div className="relative z-10">
            <div className="flex items-start gap-4 mb-4">
              <motion.div 
                className={cn("w-16 h-16 rounded-2xl flex items-center justify-center", colors.bgLight, colors.text)}
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", duration: 0.6 }}
              >
                <IconComponent className="w-8 h-8" />
              </motion.div>
              <div className="flex-1">
                <motion.span 
                  className={cn("inline-block px-3 py-1 rounded-full text-xs font-bold mb-2", colors.bgLight, colors.text)}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  {profile.role}
                </motion.span>
                <motion.h2 
                  className="text-3xl font-display font-bold"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                >
                  {profile.title}
                </motion.h2>
                <motion.p 
                  className="text-muted-foreground"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  {profile.subtitle}
                </motion.p>
              </div>
            </div>
            
            {/* Hero Quote */}
            <motion.div 
              className={cn("p-4 rounded-xl border", colors.bgLight, colors.border)}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
            >
              <p className="text-sm md:text-base italic text-foreground/90 leading-relaxed">
                "{profile.heroText}"
              </p>
            </motion.div>
          </div>
        </div>
        
        {/* Content Sections */}
        <div className="p-8 pt-6 space-y-6">
          {profile.sections.map((section, sectionIndex) => (
            <motion.div 
              key={section.title}
              className="space-y-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + sectionIndex * 0.1 }}
            >
              <div className="space-y-1">
                <h3 className="text-lg font-display font-bold">{section.title}</h3>
                <p className="text-sm text-muted-foreground">{section.description}</p>
              </div>
              
              <div className="grid sm:grid-cols-2 gap-3">
                {section.items.map((item, itemIndex) => {
                  const ItemIcon = item.icon;
                  return (
                    <motion.div
                      key={itemIndex}
                      className={cn(
                        "flex items-center gap-3 p-3 rounded-xl border transition-all duration-300",
                        "bg-secondary/30 border-border/50 hover:border-primary/30 hover:bg-secondary/50",
                        "group cursor-default"
                      )}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + sectionIndex * 0.1 + itemIndex * 0.05 }}
                      whileHover={{ scale: 1.02 }}
                    >
                      <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0", colors.bgLight, colors.text)}>
                        <ItemIcon className="w-4 h-4" />
                      </div>
                      <span className="text-sm text-foreground/90">{item.text}</span>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          ))}
          
          {/* Call to Action */}
          <motion.div 
            className={cn("p-6 rounded-2xl text-center border", colors.bgLight, colors.border, colors.glow)}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.7 }}
          >
            <p className={cn("text-lg font-medium", colors.text)}>
              {profile.callToAction}
            </p>
            <div className="mt-4">
              <Link to="/auth">
                <Button className={cn("bg-gradient-to-r from-primary to-accent hover:opacity-90")}>
                  Começar Jornada
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// ============================================
// PARTICLE SYSTEM
// ============================================
const ParticleField = () => {
  const particles = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 4 + 1,
    duration: Math.random() * 20 + 10,
    delay: Math.random() * 5,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-primary/20"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
          }}
          animate={{
            y: [0, -100, 0],
            opacity: [0, 1, 0],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );
};

// ============================================
// ANIMATED GRADIENT ORB
// ============================================
const GradientOrb = ({ className, color = "primary" }: { className?: string; color?: string }) => (
  <motion.div
    className={cn(
      "absolute rounded-full blur-[100px] pointer-events-none",
      color === "primary" && "bg-primary/30",
      color === "accent" && "bg-accent/30",
      color === "perma-p" && "bg-[hsl(var(--perma-p))]/30",
      color === "perma-m" && "bg-[hsl(var(--perma-m))]/30",
      className
    )}
    animate={{
      scale: [1, 1.2, 1],
      opacity: [0.3, 0.5, 0.3],
    }}
    transition={{
      duration: 8,
      repeat: Infinity,
      ease: "easeInOut",
    }}
  />
);

// ============================================
// SECTION WRAPPER WITH SCROLL ANIMATIONS
// ============================================
const Section = ({ 
  children, 
  className, 
  id 
}: { 
  children: React.ReactNode; 
  className?: string; 
  id?: string;
}) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <motion.section
      ref={ref}
      id={id}
      className={cn("relative py-24 md:py-32", className)}
      initial={{ opacity: 0, y: 50 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.8, ease: "easeOut" }}
    >
      {children}
    </motion.section>
  );
};

// ============================================
// GLOWING CARD COMPONENT
// ============================================
const GlowCard = ({ 
  children, 
  className, 
  glowColor = "primary",
  delay = 0 
}: { 
  children: React.ReactNode; 
  className?: string; 
  glowColor?: string;
  delay?: number;
}) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  return (
    <motion.div
      ref={ref}
      className={cn(
        "relative group",
        className
      )}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay }}
    >
      {/* Glow effect */}
      <div className={cn(
        "absolute -inset-0.5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl",
        glowColor === "primary" && "bg-primary/30",
        glowColor === "accent" && "bg-accent/30",
        glowColor === "perma-p" && "bg-[hsl(var(--perma-p))]/30",
        glowColor === "perma-e" && "bg-[hsl(var(--perma-e))]/30",
        glowColor === "perma-r" && "bg-[hsl(var(--perma-r))]/30",
        glowColor === "perma-m" && "bg-[hsl(var(--perma-m))]/30",
      )} />
      <div className="relative bg-card/80 backdrop-blur-xl border border-border/50 rounded-2xl p-6 h-full transition-all duration-300 group-hover:border-primary/30 group-hover:-translate-y-1">
        {children}
      </div>
    </motion.div>
  );
};

// ============================================
// ANIMATED COUNTER
// ============================================
const AnimatedCounter = ({ value, suffix = "", duration = 2 }: { value: number; suffix?: string; duration?: number }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (isInView) {
      let start = 0;
      const increment = value / (duration * 60);
      const timer = setInterval(() => {
        start += increment;
        if (start >= value) {
          setCount(value);
          clearInterval(timer);
        } else {
          setCount(Math.floor(start));
        }
      }, 1000 / 60);
      return () => clearInterval(timer);
    }
  }, [isInView, value, duration]);

  return (
    <span ref={ref}>
      {count.toLocaleString()}{suffix}
    </span>
  );
};

// ============================================
// NAVIGATION
// ============================================
const Navigation = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { label: "Início", href: "#hero" },
    { label: "O Sistema", href: "#sistema" },
    { label: "Jornada", href: "#jornada" },
    { label: "Perfis", href: "#perfis" },
    { label: "Planos", href: "#pricing" },
    { label: "Ciência", href: "#ciencia" },
  ];

  const WHATSAPP = 'https://wa.me/5561933803550?text=Olá,%20quero%20agendar%20uma%20apresentação';

  return (
    <motion.nav
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        scrolled ? "bg-background/80 backdrop-blur-xl border-b border-border/50" : "bg-transparent"
      )}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <motion.div 
            className="flex items-center gap-3"
            whileHover={{ scale: 1.05 }}
          >
            <img
              src={institutoFlowerLogo}
              alt="Instituto Felicidade para Todos"
              className="h-12 w-12 md:h-14 md:w-14 object-contain"
              loading="eager"
            />
            <span className="font-display font-bold text-xl hidden sm:block">Rede do Bem-Estar</span>
          </motion.div>

          {/* Nav Items - Desktop */}
          <div className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-secondary/50"
              >
                {item.label}
              </a>
            ))}
          </div>

          {/* CTA */}
          <div className="flex items-center gap-2">
            <a
              href={WHATSAPP}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex"
            >
              <Button variant="ghost" size="sm">Agendar</Button>
            </a>
            <a href="#pricing" className="hidden sm:inline-flex">
              <Button variant="outline" size="sm">Contratar</Button>
            </a>
            <Link to="/auth">
              <Button size="sm" className="bg-gradient-to-r from-primary to-accent hover:opacity-90 glow-primary">
                Entrar
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </motion.nav>
  );
};

// ============================================
// STICKY CTA FAB (bottom-right)
// ============================================
const StickyCTA = () => {
  const [open, setOpen] = useState(false);
  const WHATSAPP = 'https://wa.me/5561933803550?text=Olá,%20quero%20agendar%20uma%20apresentação';
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2">
      {open && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="flex flex-col gap-2 mb-1"
        >
          <a href="#pricing" onClick={() => setOpen(false)}>
            <Button size="sm" className="shadow-xl shadow-primary/30 gap-2 w-48 justify-start bg-gradient-to-r from-primary to-accent">
              <Sparkles className="h-4 w-4" /> Contratar agora
            </Button>
          </a>
          <a href={WHATSAPP} target="_blank" rel="noopener noreferrer">
            <Button size="sm" variant="outline" className="shadow-xl gap-2 w-48 justify-start bg-card/95 backdrop-blur">
              <MessageCircle className="h-4 w-4" /> Agendar apresentação
            </Button>
          </a>
        </motion.div>
      )}
      <motion.button
        onClick={() => setOpen(o => !o)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="w-14 h-14 rounded-full bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-2xl shadow-primary/40 flex items-center justify-center"
        aria-label="Contratar ou agendar"
      >
        {open ? <X className="h-6 w-6" /> : <Sparkles className="h-6 w-6" />}
      </motion.button>
    </div>
  );
};

// ============================================
// VIDEO MODAL COMPONENT
// ============================================
const VideoModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  // ID do vídeo do YouTube - pode ser alterado conforme necessário
  const videoId = "dQw4w9WgXcQ"; // Placeholder - substituir pelo vídeo real do projeto
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl w-[95vw] p-0 bg-black/95 border-primary/20 overflow-hidden">
        <DialogHeader className="sr-only">
          <DialogTitle>Apresentação da Rede do Bem-Estar</DialogTitle>
          <DialogDescription>Vídeo de apresentação do projeto</DialogDescription>
        </DialogHeader>
        
        {/* Close Button */}
        <motion.button
          onClick={onClose}
          className="absolute top-4 right-4 z-50 w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/20 transition-colors"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        >
          <X className="w-5 h-5" />
        </motion.button>

        {/* Video Container */}
        <motion.div 
          className="relative w-full aspect-video"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          {/* Glow Effects */}
          <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20 blur-3xl opacity-50" />
          
          {/* YouTube Embed */}
          <iframe
            src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`}
            title="Apresentação Rede do Bem-Estar"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="relative w-full h-full rounded-lg"
          />
        </motion.div>

        {/* Video Info */}
        <motion.div 
          className="p-6 bg-gradient-to-t from-black to-transparent"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-white font-display font-bold">Rede do Bem-Estar</h3>
              <p className="text-white/60 text-sm">Inovação Educacional 2026</p>
            </div>
          </div>
          <p className="text-white/80 text-sm mt-3">
            Descubra como a ciência da felicidade pode transformar sua escola em um ecossistema de florescimento humano.
          </p>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
};

// ============================================
// HERO SECTION
// ============================================
const HeroSection = () => {
  const ref = useRef(null);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"]
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  return (
    <section 
      ref={ref}
      id="hero"
      className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20"
    >
      {/* Background Effects */}
      <ParticleField />
      <GradientOrb className="w-[600px] h-[600px] -top-40 -left-40" color="primary" />
      <GradientOrb className="w-[500px] h-[500px] top-1/2 -right-40" color="accent" />
      <div className="absolute inset-0 bg-grid-pattern opacity-5" />

      <motion.div 
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20"
        style={{ y, opacity }}
      >
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Left Content */}
          <div className="space-y-8">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/30"
            >
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="text-sm font-medium text-primary">INOVAÇÃO EDUCACIONAL 2026</span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-display font-bold leading-tight"
            >
              Sua escola como{' '}
              <span className="block">um jogo.</span>
              <span className="block gradient-text-primary">E o prêmio é bem-estar real.</span>
            </motion.h1>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-lg md:text-xl text-muted-foreground max-w-xl"
            >
              A ciência da felicidade mostra que <strong className="text-foreground">40% do bem-estar é treinável</strong>. 
              Uma temporada de 10 semanas com missões coletivas, evidências auditáveis e impacto ODS.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex flex-wrap gap-4"
            >
              <Link to="/auth">
                <Button size="lg" className="bg-gradient-to-r from-primary to-accent hover:opacity-90 glow-primary text-lg px-8 h-14">
                  Cadastrar Escola
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Button 
                size="lg" 
                variant="outline" 
                className="text-lg px-8 h-14 group"
                onClick={() => setVideoModalOpen(true)}
              >
                <Play className="mr-2 w-5 h-5 group-hover:scale-110 transition-transform" />
                Ver apresentação
              </Button>
            </motion.div>

            {/* Video Modal */}
            <VideoModal isOpen={videoModalOpen} onClose={() => setVideoModalOpen(false)} />

            {/* Trust Badges */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="flex flex-wrap items-center gap-6 pt-4"
            >
              {[
                { icon: Shield, label: "Privacidade por Design" },
                { icon: Users, label: "Sem Placar Individual" },
                { icon: BarChart3, label: "Evidências Auditáveis" },
              ].map((badge, i) => (
                <div key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <badge.icon className="w-4 h-4 text-primary" />
                  <span>{badge.label}</span>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right - Formula Card */}
          <motion.div
            initial={{ opacity: 0, x: 50, rotateY: 15 }}
            animate={{ opacity: 1, x: 0, rotateY: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="relative"
          >
            <div className="relative bg-card/60 backdrop-blur-2xl border border-border/50 rounded-3xl p-8 shadow-2xl">
              {/* Card Header */}
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-xl font-bold font-display">Fórmula da Felicidade</h3>
                  <p className="text-sm text-muted-foreground">SONJA LYUBOMIRSKY (UC RIVERSIDE)</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-primary" />
                </div>
              </div>

              {/* Formula Breakdown */}
              <div className="space-y-4">
                {/* Genetic */}
                <div className="relative">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Dna className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm font-medium text-muted-foreground">GENÉTICA</span>
                    </div>
                    <span className="text-sm font-bold text-muted-foreground">50%</span>
                  </div>
                  <div className="h-12 rounded-xl bg-secondary/50 flex items-center px-4">
                    <span className="text-sm text-muted-foreground">Ponto de ajuste biológico (Fixo)</span>
                  </div>
                </div>

                {/* Circumstances */}
                <div className="relative">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Target className="w-4 h-4 text-[hsl(var(--perma-e))]" />
                      <span className="text-sm font-medium text-[hsl(var(--perma-e))]">CIRCUNSTÂNCIAS</span>
                    </div>
                    <span className="text-sm font-bold text-[hsl(var(--perma-e))]">10%</span>
                  </div>
                  <div className="h-12 rounded-xl bg-[hsl(var(--perma-e))]/10 border border-[hsl(var(--perma-e))]/30 flex items-center px-4">
                    <span className="text-sm text-foreground">Status, dinheiro, casa.</span>
                  </div>
                </div>

                {/* Intentional Actions */}
                <div className="relative">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-[hsl(var(--perma-m))]" />
                      <span className="text-sm font-medium text-[hsl(var(--perma-m))]">AÇÕES INTENCIONAIS</span>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-[hsl(var(--perma-m))]/20 text-[hsl(var(--perma-m))] border border-[hsl(var(--perma-m))]/30">
                      SEU PODER: 40%
                    </span>
                  </div>
                  <div className="rounded-xl bg-[hsl(var(--perma-m))]/10 border border-[hsl(var(--perma-m))]/30 p-4">
                    <p className="text-sm text-foreground">
                      É aqui que o game atua: construção de hábitos cientificamente comprovados que elevam a felicidade aplicados com consciência.
                    </p>
                  </div>
                </div>
              </div>

              {/* Decorative glow */}
              <div className="absolute -inset-4 bg-gradient-to-r from-primary/10 via-accent/5 to-primary/10 rounded-3xl blur-2xl -z-10" />
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Scroll Indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <div className="w-6 h-10 rounded-full border-2 border-muted-foreground/30 flex items-start justify-center p-2">
          <motion.div
            className="w-1.5 h-3 rounded-full bg-primary"
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </div>
      </motion.div>
    </section>
  );
};

// ============================================
// HOW IT WORKS SECTION
// ============================================
const HowItWorksSection = () => {
  const steps = [
    {
      number: "01",
      icon: Brain,
      title: "Crise Sistêmica",
      color: "primary",
      description: "O que derruba o bem-estar hoje é sistêmico: isolamento, pressão, hiperestímulo e insegurança. Nesse contexto, o cérebro entra em modo alerta e corta o \"supérfluo\": curiosidade, sociabilidade e concentração. Não é drama — é neurobiologia. Por isso o jogo não começa com metas grandes; começa com microconexões guiadas (pequenas ações de vínculo) que regulam o sistema, devolvem energia e preparam o terreno para mudança real."
    },
    {
      number: "02",
      icon: Activity,
      title: "O \"40%\" Vira Treino",
      color: "perma-p",
      description: "A Fórmula científica da felicidade é clara: seus hábitos pesam mais do que parece. Transformamos o que funciona em missões pequenas, repetíveis e possíveis. Você aprende fazendo: uma prática por dia, com leveza. As ferramentas científicas saem do papel e viram rotina divertida."
    },
    {
      number: "03",
      icon: Users,
      title: "Prova no Coletivo",
      color: "perma-m",
      description: "A cada missão, uma evidência. A cada evidência, um avanço. O XP entra no \"cofre\" da turma e a escola sobe como time. Nada de exposição individual: o jogo premia consistência e cooperação, porque é isso que sustenta a mudança no mundo real."
    }
  ];

  return (
    <Section id="sistema" className="bg-gradient-to-b from-background to-secondary/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.h2 
            className="text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Como funciona
          </motion.h2>
          <motion.div 
            className="w-24 h-1 bg-gradient-to-r from-primary to-accent mx-auto rounded-full"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          />
        </div>

        {/* Steps Grid */}
        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <GlowCard key={step.number} delay={index * 0.15} glowColor={step.color}>
              {/* Number Badge */}
              <div className={cn(
                "inline-flex items-center justify-center w-12 h-12 rounded-full text-sm font-bold mb-6",
                step.color === "primary" && "bg-primary/20 text-primary",
                step.color === "perma-p" && "bg-[hsl(var(--perma-p))]/20 text-[hsl(var(--perma-p))]",
                step.color === "perma-m" && "bg-[hsl(var(--perma-m))]/20 text-[hsl(var(--perma-m))]",
              )}>
                {step.number}
              </div>

              {/* Icon */}
              <div className={cn(
                "w-14 h-14 rounded-2xl flex items-center justify-center mb-6",
                step.color === "primary" && "bg-primary/10 text-primary",
                step.color === "perma-p" && "bg-[hsl(var(--perma-p))]/10 text-[hsl(var(--perma-p))]",
                step.color === "perma-m" && "bg-[hsl(var(--perma-m))]/10 text-[hsl(var(--perma-m))]",
              )}>
                <step.icon className="w-7 h-7" />
              </div>

              {/* Content */}
              <h3 className="text-xl font-bold font-display mb-4">{step.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{step.description}</p>
            </GlowCard>
          ))}
        </div>
      </div>
    </Section>
  );
};

// ============================================
// PROFILES SECTION
// ============================================
const ProfilesSection = () => {
  const [selectedProfile, setSelectedProfile] = useState<keyof typeof profileActionsData | null>(null);
  
  const profiles: {
    key: keyof typeof profileActionsData;
    icon: LucideIcon;
    title: string;
    role: string;
    color: string;
    description: string;
  }[] = [
    {
      key: "estudantes",
      icon: GraduationCap,
      title: "Estudantes",
      role: "EMBAIXADORES",
      color: "perma-p",
      description: "Protagonismo na própria jornada, da apatia à ação."
    },
    {
      key: "docentes",
      icon: BookOpen,
      title: "Docentes",
      role: "GUARDIÕES",
      color: "accent",
      description: "Mentoria emocional que valida o esforço e protege o clima."
    },
    {
      key: "gestao",
      icon: BarChart3,
      title: "Gestão",
      role: "ARQUITETOS",
      color: "perma-r",
      description: "Decisões baseadas em dados que transformam a cultura."
    },
    {
      key: "familias",
      icon: Heart,
      title: "Famílias",
      role: "SUPORTE",
      color: "perma-m",
      description: "Vínculo fortalecido e extensão do cuidado além da escola."
    }
  ];

  return (
    <Section id="perfis">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.h2 
            className="text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Quatro perfis. Um sistema.
          </motion.h2>
          <motion.p
            className="text-lg text-muted-foreground max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            Papéis claros para transformar hábito em cultura — com segurança e governança.
          </motion.p>
        </div>

        {/* Profiles Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {profiles.map((profile, index) => {
            const roleParam = profile.key === 'estudantes' ? 'estudante' 
              : profile.key === 'docentes' ? 'professor_mentor'
              : profile.key === 'gestao' ? 'gestor_escolar'
              : 'familia';
            
            return (
            <GlowCard key={profile.title} delay={index * 0.1} glowColor={profile.color}>
              <div className="text-center">
                {/* Icon */}
                <div className={cn(
                  "w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4",
                  profile.color === "perma-p" && "bg-[hsl(var(--perma-p))]/10 text-[hsl(var(--perma-p))]",
                  profile.color === "accent" && "bg-accent/10 text-accent",
                  profile.color === "perma-r" && "bg-[hsl(var(--perma-r))]/10 text-[hsl(var(--perma-r))]",
                  profile.color === "perma-m" && "bg-[hsl(var(--perma-m))]/10 text-[hsl(var(--perma-m))]",
                )}>
                  <profile.icon className="w-8 h-8" />
                </div>

                {/* Title */}
                <h3 className="text-lg font-bold font-display mb-1">{profile.title}</h3>
                
                {/* Role Badge */}
                <span className={cn(
                  "inline-block px-3 py-1 rounded-full text-xs font-bold mb-4",
                  profile.color === "perma-p" && "bg-[hsl(var(--perma-p))]/20 text-[hsl(var(--perma-p))]",
                  profile.color === "accent" && "bg-accent/20 text-accent",
                  profile.color === "perma-r" && "bg-[hsl(var(--perma-r))]/20 text-[hsl(var(--perma-r))]",
                  profile.color === "perma-m" && "bg-[hsl(var(--perma-m))]/20 text-[hsl(var(--perma-m))]",
                )}>
                  {profile.role}
                </span>

                {/* Description */}
                <p className="text-sm text-muted-foreground mb-4">{profile.description}</p>

                {/* Actions */}
                <div className="space-y-2">
                  <Button 
                    variant="secondary" 
                    className="w-full group"
                    onClick={() => setSelectedProfile(profile.key)}
                  >
                    VER AÇÕES
                    <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                  <Link to={`/auth?role=${roleParam}&mode=signup`} className="block">
                    <Button 
                      variant="outline"
                      className="w-full group border-primary/30 hover:bg-primary/10 hover:border-primary/50 text-primary"
                    >
                      <UserPlus className="mr-2 w-4 h-4" />
                      Cadastrar
                    </Button>
                  </Link>
                </div>
              </div>
            </GlowCard>
            );
          })}
        </div>

        {/* Quote */}
        <motion.div
          className="mt-12 text-center"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
        >
          <p className="text-lg italic text-muted-foreground">
            "O jogo gera valor (premia) no individual e no coletivo. A escola evolui em rede."
          </p>
        </motion.div>
      </div>
      
      {/* Profile Modal */}
      <ProfileModal 
        isOpen={selectedProfile !== null} 
        onClose={() => setSelectedProfile(null)} 
        profileKey={selectedProfile}
      />
    </Section>
  );
};

// ============================================
// CYCLE SECTION
// ============================================
const CycleSection = () => {
  const steps = [
    {
      icon: Activity,
      title: "Mensurar",
      color: "primary",
      description: "Diagnósticos científicos para mapear a vitalidade do nó (sempre em visão agregada)."
    },
    {
      icon: Target,
      title: "Treinar",
      color: "perma-e",
      description: "Práticas diárias e módulos curtos: hábitos que viram cultura."
    },
    {
      icon: Rocket,
      title: "Transformar",
      color: "perma-m",
      description: "Projetos ODS com evidências e governança: impacto real no território."
    }
  ];

  const badges = [
    "SEM RANKING INDIVIDUAL",
    "PONTUAÇÃO COLETIVA",
    "AUDITÁVEL PARA GESTÃO"
  ];

  return (
    <Section id="jornada" className="bg-gradient-to-b from-secondary/20 to-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.h2 
            className="text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-2"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Três passos. Um ciclo.
          </motion.h2>
          <motion.h3
            className="text-2xl md:text-3xl lg:text-4xl font-display font-bold gradient-text-accent"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            Uma rede inteira muda.
          </motion.h3>
        </div>

        {/* Cycle Steps */}
        <div className="relative flex flex-col md:flex-row items-center justify-center gap-8 md:gap-4 mb-16">
          {/* Connection Line */}
          <div className="hidden md:block absolute top-1/2 left-1/4 right-1/4 h-0.5 bg-gradient-to-r from-primary via-[hsl(var(--perma-e))] to-[hsl(var(--perma-m))] -translate-y-1/2" />

          {steps.map((step, index) => (
            <motion.div
              key={step.title}
              className="relative z-10 flex flex-col items-center text-center"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.2 }}
            >
              {/* Icon Circle */}
              <div className={cn(
                "w-24 h-24 rounded-full flex items-center justify-center mb-4 border-4",
                step.color === "primary" && "bg-primary/10 border-primary text-primary",
                step.color === "perma-e" && "bg-[hsl(var(--perma-e))]/10 border-[hsl(var(--perma-e))] text-[hsl(var(--perma-e))]",
                step.color === "perma-m" && "bg-[hsl(var(--perma-m))]/10 border-[hsl(var(--perma-m))] text-[hsl(var(--perma-m))]",
              )}>
                <step.icon className="w-10 h-10" />
              </div>

              <h4 className="text-xl font-bold font-display mb-2">{step.title}</h4>
              <p className="text-sm text-muted-foreground max-w-xs">{step.description}</p>
            </motion.div>
          ))}
        </div>

        {/* Badges */}
        <motion.div
          className="flex flex-wrap justify-center gap-8"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.6 }}
        >
          {badges.map((badge) => (
            <span key={badge} className="text-sm font-bold text-muted-foreground tracking-widest">
              {badge}
            </span>
          ))}
        </motion.div>
      </div>
    </Section>
  );
};

// ============================================
// ANIMATED PHONE MOCKUP - Simulated App Demo
// ============================================
const AnimatedPhoneMockup = () => {
  const [currentScreen, setCurrentScreen] = useState(0);
  
  const appScreens = [
    {
      id: 'dashboard',
      title: 'Dashboard',
      content: (
        <div className="h-full flex flex-col bg-background p-4 space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <motion.p 
                className="text-xs text-muted-foreground"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                Bom dia! 👋
              </motion.p>
              <motion.h3 
                className="font-bold text-foreground"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                Maria Silva
              </motion.h3>
            </div>
            <motion.div 
              className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-sm font-bold"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.4, type: "spring" }}
            >
              MS
            </motion.div>
          </div>
          
          {/* XP Card */}
          <motion.div 
            className="bg-gradient-to-r from-primary to-accent rounded-2xl p-4 text-white"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs opacity-80">XP da Semana</span>
              <Flame className="w-4 h-4" />
            </div>
            <div className="flex items-baseline gap-1">
              <motion.span 
                className="text-2xl font-bold"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
              >
                1,250
              </motion.span>
              <span className="text-xs opacity-80">pts</span>
            </div>
            <div className="mt-2 h-1 bg-white/30 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-white rounded-full"
                initial={{ width: 0 }}
                animate={{ width: "72%" }}
                transition={{ delay: 0.8, duration: 1 }}
              />
            </div>
          </motion.div>
          
          {/* Mission Card */}
          <motion.div 
            className="bg-card border border-border rounded-xl p-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <Star className="w-4 h-4 text-[hsl(var(--perma-p))]" />
              <span className="text-xs font-medium text-[hsl(var(--perma-p))]">MISSÃO DO DIA</span>
            </div>
            <h4 className="font-bold text-sm mb-1">Prática de Gratidão</h4>
            <p className="text-xs text-muted-foreground mb-3">Agradeça a 3 pessoas hoje</p>
            <motion.div 
              className="flex items-center gap-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.1 }}
            >
              <div className="flex -space-x-2">
                {[1,2,3].map(i => (
                  <div key={i} className="w-6 h-6 rounded-full bg-secondary border-2 border-background" />
                ))}
              </div>
              <span className="text-xs text-muted-foreground">+12 participando</span>
            </motion.div>
          </motion.div>
        </div>
      )
    },
    {
      id: 'mission',
      title: 'Missão',
      content: (
        <div className="h-full flex flex-col bg-background">
          {/* Mission Header */}
          <motion.div 
            className="bg-gradient-to-br from-[hsl(var(--perma-p))] to-[hsl(var(--perma-p))]/60 p-6 text-white"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <motion.div 
              className="flex items-center gap-2 mb-2"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Smile className="w-5 h-5" />
              <span className="text-sm font-medium">Emoções Positivas</span>
            </motion.div>
            <motion.h3 
              className="text-xl font-bold mb-1"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              Prática de Gratidão
            </motion.h3>
            <motion.p 
              className="text-sm opacity-90"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              Agradeça a 3 pessoas hoje
            </motion.p>
          </motion.div>
          
          {/* Content */}
          <div className="flex-1 p-4 space-y-4">
            <motion.div 
              className="bg-secondary/50 rounded-xl p-4"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
            >
              <h4 className="font-medium text-sm mb-2">Como fazer:</h4>
              <ul className="space-y-2">
                {['Pense em 3 pessoas importantes', 'Escreva ou fale sua gratidão', 'Poste sua evidência'].map((item, i) => (
                  <motion.li 
                    key={i}
                    className="flex items-center gap-2 text-xs text-muted-foreground"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + i * 0.1 }}
                  >
                    <CheckCircle className="w-3 h-3 text-[hsl(var(--perma-m))]" />
                    {item}
                  </motion.li>
                ))}
              </ul>
            </motion.div>
            
            <motion.button 
              className="w-full bg-gradient-to-r from-primary to-accent text-white rounded-xl py-3 font-medium text-sm flex items-center justify-center gap-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 }}
              whileHover={{ scale: 1.02 }}
            >
              <Camera className="w-4 h-4" />
              Enviar Evidência
            </motion.button>
          </div>
        </div>
      )
    },
    {
      id: 'ranking',
      title: 'Ranking',
      content: (
        <div className="h-full flex flex-col bg-background p-4 space-y-4">
          {/* Header */}
          <motion.div 
            className="text-center"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h3 className="font-bold">Ranking Semanal</h3>
            <p className="text-xs text-muted-foreground">Sua turma no TOP 5!</p>
          </motion.div>
          
          {/* Podium */}
          <motion.div 
            className="flex items-end justify-center gap-2 h-24"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            {/* 2nd Place */}
            <motion.div 
              className="flex flex-col items-center"
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5, type: "spring" }}
            >
              <div className="w-10 h-10 rounded-full bg-secondary border-2 border-[hsl(var(--perma-r))]" />
              <div className="w-12 h-12 bg-gradient-to-t from-[hsl(var(--perma-r))]/30 to-[hsl(var(--perma-r))]/10 rounded-t-lg mt-1 flex items-end justify-center pb-1">
                <span className="text-xs font-bold">2º</span>
              </div>
            </motion.div>
            
            {/* 1st Place */}
            <motion.div 
              className="flex flex-col items-center"
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4, type: "spring" }}
            >
              <Trophy className="w-4 h-4 text-[hsl(var(--perma-p))] mb-1" />
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent border-2 border-[hsl(var(--perma-p))]" />
              <div className="w-14 h-16 bg-gradient-to-t from-primary/30 to-primary/10 rounded-t-lg mt-1 flex items-end justify-center pb-1">
                <span className="text-sm font-bold">1º</span>
              </div>
            </motion.div>
            
            {/* 3rd Place */}
            <motion.div 
              className="flex flex-col items-center"
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6, type: "spring" }}
            >
              <div className="w-10 h-10 rounded-full bg-secondary border-2 border-[hsl(var(--perma-m))]" />
              <div className="w-12 h-8 bg-gradient-to-t from-[hsl(var(--perma-m))]/30 to-[hsl(var(--perma-m))]/10 rounded-t-lg mt-1 flex items-end justify-center pb-1">
                <span className="text-xs font-bold">3º</span>
              </div>
            </motion.div>
          </motion.div>
          
          {/* Turma Highlight */}
          <motion.div 
            className="bg-gradient-to-r from-[hsl(var(--perma-m))]/10 to-transparent border-l-4 border-[hsl(var(--perma-m))] rounded-r-lg p-3"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.8 }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Sua turma</p>
                <p className="font-bold text-sm">9º Ano A</p>
              </div>
              <div className="text-right">
                <p className="text-[hsl(var(--perma-m))] font-bold">5º lugar</p>
                <p className="text-xs text-muted-foreground">2,450 XP</p>
              </div>
            </div>
          </motion.div>
          
          {/* Stats */}
          <motion.div 
            className="flex gap-2"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
          >
            <div className="flex-1 bg-card border border-border rounded-lg p-3 text-center">
              <Flame className="w-4 h-4 text-destructive mx-auto mb-1" />
              <p className="text-lg font-bold">7</p>
              <p className="text-[10px] text-muted-foreground">dias streak</p>
            </div>
            <div className="flex-1 bg-card border border-border rounded-lg p-3 text-center">
              <Award className="w-4 h-4 text-[hsl(var(--perma-p))] mx-auto mb-1" />
              <p className="text-lg font-bold">12</p>
              <p className="text-[10px] text-muted-foreground">badges</p>
            </div>
          </motion.div>
        </div>
      )
    }
  ];
  
  // Auto-advance screens
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentScreen((prev) => (prev + 1) % appScreens.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative">
      {/* Glow Effect */}
      <motion.div 
        className="absolute -inset-4 bg-gradient-to-r from-primary/20 via-accent/20 to-[hsl(var(--perma-m))]/20 rounded-[3rem] blur-2xl"
        animate={{
          opacity: [0.3, 0.6, 0.3],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
      
      {/* Phone Frame */}
      <motion.div 
        className="relative bg-gradient-to-b from-zinc-800 to-zinc-900 rounded-[2.5rem] p-2 shadow-2xl"
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, type: "spring" }}
      >
        {/* Screen Bezel */}
        <div className="relative bg-background rounded-[2rem] overflow-hidden">
          {/* Notch */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-6 bg-zinc-900 rounded-b-xl z-20" />
          
          {/* Status Bar */}
          <div className="relative z-10 flex items-center justify-between px-8 pt-2 pb-1 text-[10px] text-muted-foreground">
            <span>9:41</span>
            <div className="flex items-center gap-1">
              <div className="w-4 h-2 border border-muted-foreground rounded-sm">
                <div className="w-3/4 h-full bg-muted-foreground rounded-sm" />
              </div>
            </div>
          </div>
          
          {/* Screen Content */}
          <div className="relative h-[420px] w-[200px] overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentScreen}
                className="absolute inset-0"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.4 }}
              >
                {appScreens[currentScreen].content}
              </motion.div>
            </AnimatePresence>
          </div>
          
          {/* Bottom Bar */}
          <div className="h-6 bg-background flex items-center justify-center">
            <div className="w-24 h-1 bg-foreground/20 rounded-full" />
          </div>
        </div>
      </motion.div>
      
      {/* Screen Indicators */}
      <div className="flex justify-center gap-2 mt-6">
        {appScreens.map((screen, index) => (
          <motion.button
            key={screen.id}
            className={cn(
              "h-2 rounded-full transition-all duration-300",
              currentScreen === index 
                ? "w-8 bg-primary" 
                : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50"
            )}
            onClick={() => setCurrentScreen(index)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          />
        ))}
      </div>
      
      {/* Screen Labels */}
      <motion.p 
        className="text-center mt-3 text-sm text-muted-foreground"
        key={currentScreen}
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {appScreens[currentScreen].title}
      </motion.p>
    </div>
  );
};

// ============================================
// DEMO SECTION
// ============================================
const DemoSection = () => {
  const features = [
    {
      icon: Gamepad2,
      title: "Missões Diárias",
      description: "Práticas PERMA+V que viram hábito"
    },
    {
      icon: Camera,
      title: "Sistema de Evidências",
      description: "Poste, valide, ganhe XP coletivo"
    },
    {
      icon: Trophy,
      title: "Ranking por Turma",
      description: "Competição saudável, sem exposição"
    }
  ];

  return (
    <Section className="overflow-hidden relative">
      {/* Background Effects */}
      <GradientOrb className="w-[600px] h-[600px] -top-40 -left-40" color="primary" />
      <GradientOrb className="w-[400px] h-[400px] bottom-0 right-0" color="perma-m" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left: Content */}
          <div className="order-2 lg:order-1">
            {/* Header */}
            <motion.div
              className="mb-8"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <span className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 text-primary text-sm font-medium rounded-full mb-4">
                <Play className="w-4 h-4" />
                DEMONSTRAÇÃO AO VIVO
              </span>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-4">
                Veja o app
                <span className="block gradient-text-accent">em ação.</span>
              </h2>
              <p className="text-muted-foreground text-lg">
                Uma jornada gamificada que transforma hábitos em cultura de bem-estar.
              </p>
            </motion.div>
            
            {/* Feature Cards */}
            <div className="space-y-4">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  className="flex items-start gap-4 p-4 rounded-xl bg-card/50 border border-border/50 backdrop-blur-sm hover:bg-card/80 transition-colors"
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-bold font-display mb-1">{feature.title}</h4>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
            
            {/* CTA */}
            <motion.div
              className="mt-8"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
            >
              <Link to="/auth">
                <Button size="lg" className="bg-gradient-to-r from-primary to-accent hover:opacity-90 group">
                  <Gamepad2 className="mr-2 w-5 h-5" />
                  Experimentar Agora
                  <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </motion.div>
          </div>
          
          {/* Right: Phone Mockup */}
          <div className="order-1 lg:order-2 flex justify-center">
            <AnimatedPhoneMockup />
          </div>
        </div>
      </div>
    </Section>
  );
};

// ============================================
// METHODOLOGY SECTION - Now using the premium MetodologiaFloralSection
// ============================================
const MethodologySection = () => {
  return <MetodologiaFloralSection />;
};

// ============================================
// LEAGUES SECTION
// ============================================
const LeaguesSection = () => {
  return (
    <Section id="ligas">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.h2 
            className="text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-2"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            70% Cooperação.
          </motion.h2>
          <motion.h3
            className="text-2xl md:text-3xl lg:text-4xl font-display font-bold gradient-text-accent"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            30% Competição Saudável.
          </motion.h3>
          <motion.p
            className="text-lg text-muted-foreground max-w-2xl mx-auto mt-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            Rankings por liga e por escola/turma — nunca por indivíduo. Ninguém perde sozinho, todos ganham juntos.
          </motion.p>
        </div>

        {/* Leagues Grid */}
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Liga das Turmas */}
          <GlowCard glowColor="perma-p">
            <div className="w-12 h-12 rounded-xl bg-[hsl(var(--perma-p))]/10 text-[hsl(var(--perma-p))] flex items-center justify-center mb-4">
              <Users className="w-6 h-6" />
            </div>
            
            <h3 className="text-xl font-bold font-display mb-1">Liga das Turmas</h3>
            <p className="text-sm text-[hsl(var(--perma-p))] font-bold mb-4">ESTUDANTES & FAMÍLIAS</p>
            
            <ul className="space-y-2 mb-6">
              {["Missões PERMA+V diárias", "Sequências (streaks) por turma", "Embaixadores e comunidade"].map((item) => (
                <li key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle className="w-4 h-4 text-[hsl(var(--perma-p))]" />
                  {item}
                </li>
              ))}
            </ul>

            <div className="text-xs text-muted-foreground uppercase tracking-widest mb-2">Fórmula de Pontuação</div>
            <div className="h-3 rounded-full bg-secondary overflow-hidden">
              <div className="h-full w-[70%] bg-gradient-to-r from-[hsl(var(--perma-p))] via-[hsl(var(--perma-e))] to-[hsl(var(--perma-a))]" />
            </div>
          </GlowCard>

          {/* Liga das Gestões */}
          <GlowCard glowColor="accent">
            <div className="w-12 h-12 rounded-xl bg-accent/10 text-accent flex items-center justify-center mb-4">
              <BarChart3 className="w-6 h-6" />
            </div>
            
            <h3 className="text-xl font-bold font-display mb-1">Liga das Gestões</h3>
            <p className="text-sm text-accent font-bold mb-4">DIREÇÃO, DOCENTES & STAFF</p>
            
            <ul className="space-y-2 mb-6">
              {["Missões de clima psicossocial", "Planos de intervenção baseados em dados", "Protocolos de cuidado docente"].map((item) => (
                <li key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle className="w-4 h-4 text-accent" />
                  {item}
                </li>
              ))}
            </ul>

            <p className="text-xs text-muted-foreground italic">
              "Comparação saudável baseada em práticas, não em pessoas."
            </p>
          </GlowCard>
        </div>
      </div>
    </Section>
  );
};

// ============================================
// PERMA SCIENCE SECTION
// ============================================
const PermaSection = () => {
  const factors = [
    { letter: "P", name: "Emoções Positivas", description: "Práticas curtas para elevar energia e esperança.", color: "perma-p" },
    { letter: "E", name: "Engajamento", description: "Flow: foco e desafio na medida certa.", color: "perma-e" },
    { letter: "R", name: "Relacionamentos", description: "Conexões que sustentam a aprendizagem.", color: "perma-r" },
    { letter: "M", name: "Significado", description: "Propósito conectado à comunidade e ao ODS.", color: "perma-m" },
    { letter: "A", name: "Realização", description: "Progresso visível, metas e celebração.", color: "perma-a" },
  ];

  return (
    <Section id="ciencia" className="bg-gradient-to-b from-secondary/20 to-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div>
            <motion.h2 
              className="text-3xl md:text-4xl font-display font-bold mb-4"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              Ciência do florescimento,
              <span className="block gradient-text-accent">traduzida em jogo.</span>
            </motion.h2>
            <motion.p
              className="text-muted-foreground mb-6"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              Não inventamos a roda. Utilizamos o modelo PERMA do Dr. Martin Seligman (UPenn) e o adaptamos para a linguagem da Geração Z.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              <Button variant="outline" className="group">
                Conhecer nossa metodologia
                <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </motion.div>
          </div>

          {/* Right - PERMA Cards */}
          <div className="space-y-4">
            {factors.map((factor, index) => (
              <motion.div
                key={factor.letter}
                className="flex items-start gap-4 p-4 rounded-xl bg-card/50 border border-border/50 hover:bg-card transition-colors"
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <div className={cn(
                  "w-10 h-10 rounded-lg flex items-center justify-center text-lg font-bold text-white flex-shrink-0",
                  factor.color === "perma-p" && "bg-[hsl(var(--perma-p))]",
                  factor.color === "perma-e" && "bg-[hsl(var(--perma-e))]",
                  factor.color === "perma-r" && "bg-[hsl(var(--perma-r))]",
                  factor.color === "perma-m" && "bg-[hsl(var(--perma-m))]",
                  factor.color === "perma-a" && "bg-[hsl(var(--perma-a))]",
                )}>
                  {factor.letter}
                </div>
                <div>
                  <h4 className={cn(
                    "font-bold mb-1",
                    factor.color === "perma-p" && "text-[hsl(var(--perma-p))]",
                    factor.color === "perma-e" && "text-[hsl(var(--perma-e))]",
                    factor.color === "perma-r" && "text-[hsl(var(--perma-r))]",
                    factor.color === "perma-m" && "text-[hsl(var(--perma-m))]",
                    factor.color === "perma-a" && "text-[hsl(var(--perma-a))]",
                  )}>
                    {factor.name}
                  </h4>
                  <p className="text-sm text-muted-foreground">{factor.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
};

// ============================================
// INSTITUTE SECTION
// ============================================
const InstituteSection = () => {
  const testimonials = [
    {
      quote: "Uma ferramenta construída cientificamente. Temos um material muito rico para definir desafios.",
      author: "Joaquim Trindade",
      role: "Ouvidoria"
    },
    {
      quote: "Está sendo um trabalho lindo, que impressiona muito. Pretendemos utilizar os dados da FIB em outras iniciativas.",
      author: "Dra. Fátima Bezerra",
      role: "Secretária de Educação"
    },
    {
      quote: "As políticas públicas impactam a felicidade? A pesquisa foi muito bem-sucedida em responder isso.",
      author: "Henrique Ziller",
      role: "Controlador-Geral"
    }
  ];

  const stats = [
    { value: 110, suffix: "k+", label: "PARTICIPANTES (FIB)" },
    { value: 219, suffix: "", label: "MUNICÍPIOS" },
    { value: 700, suffix: "+", label: "ORGANIZAÇÕES" },
    { value: 13, suffix: "k+", label: "PROJETOS ODS" },
  ];

  return (
    <Section className="overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Badge */}
        <motion.div
          className="flex items-center gap-2 mb-8"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <Trophy className="w-5 h-5 text-[hsl(var(--perma-p))]" />
          <span className="text-sm font-bold text-[hsl(var(--perma-p))] uppercase tracking-widest">Com Recorde Mundial</span>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Left - Institute Info */}
          <div>
            <motion.div
              className="flex items-center gap-3 mb-6"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <div>
                <div className="text-xs text-primary font-bold uppercase tracking-widest">INSTITUTO</div>
                <div className="text-2xl font-display font-bold">FELICIDADE</div>
                <div className="text-2xl font-display font-bold text-primary">PARA TODOS</div>
              </div>
            </motion.div>

            <motion.h2
              className="text-2xl md:text-3xl font-display font-bold mb-4"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              Transformando dados em
              <span className="block gradient-text-accent">florescimento humano.</span>
            </motion.h2>

            <motion.p
              className="text-muted-foreground mb-6"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              O Instituto Felicidade Para Todos é uma organização de impacto social com a missão de ativar e animar ecossistemas sustentáveis de felicidade humana, socioambiental e organizacional. Unimos ciência, dados e tecnologia através de quatro pilares: Mensuração, Educação, Transformação e Evolução.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              <Button variant="outline" className="group">
                Saber Mais sobre o Instituto
                <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </motion.div>
          </div>

          {/* Right - Testimonials */}
          <div className="space-y-4">
            {testimonials.map((t, index) => (
              <motion.div
                key={t.author}
                className="p-4 rounded-xl bg-card/50 border border-border/50"
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
              >
                <p className="text-sm italic text-foreground mb-3">"{t.quote}"</p>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold">
                    {t.author.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-bold">{t.author}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Stats */}
        <motion.div
          className="mt-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="text-center mb-8">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
              IMPACTO SISTÊMICO COMPROVADO
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                className="p-6 rounded-2xl bg-card border border-border text-center"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <p className="text-3xl md:text-4xl font-display font-bold gradient-text-primary">
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                </p>
                <p className="text-xs text-muted-foreground uppercase tracking-widest mt-2">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </Section>
  );
};

// ============================================
// REGISTRATION SECTION - Per-profile signup
// ============================================
const RegistrationSection = () => {
  const roles = [
    { role: 'estudante', label: 'Estudante', icon: GraduationCap, color: 'perma-p', desc: 'Comece sua jornada de florescimento' },
    { role: 'professor_mentor', label: 'Professor Mentor', icon: BookOpen, color: 'accent', desc: 'Seja o guardião do clima emocional' },
    { role: 'gestor_escolar', label: 'Gestor Escolar', icon: BarChart3, color: 'perma-r', desc: 'Gerencie o bem-estar com dados' },
    { role: 'familia', label: 'Família', icon: Heart, color: 'perma-m', desc: 'Acompanhe o cuidado além da escola' },
    { role: 'lider_estudantil', label: 'Líder Estudantil', icon: Star, color: 'perma-e', desc: 'Inspire sua turma como embaixador' },
    { role: 'funcionario', label: 'Funcionário', icon: Users, color: 'primary', desc: 'Participe do ecossistema escolar' },
  ];

  return (
    <Section id="cadastro" className="bg-gradient-to-b from-secondary/20 to-background">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <motion.span
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/30 text-sm font-medium text-primary mb-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <UserPlus className="w-4 h-4" />
            CADASTRE-SE GRATUITAMENTE
          </motion.span>
          <motion.h2
            className="text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            Escolha seu perfil.
            <span className="block gradient-text-accent">Comece a transformação.</span>
          </motion.h2>
          <motion.p
            className="text-lg text-muted-foreground max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            Selecione o perfil que melhor descreve sua atuação para uma experiência personalizada desde o primeiro acesso.
          </motion.p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {roles.map((r, index) => {
            const colorClasses = {
              bg: r.color === 'perma-p' ? 'bg-[hsl(var(--perma-p))]/10' : r.color === 'accent' ? 'bg-accent/10' : r.color === 'perma-r' ? 'bg-[hsl(var(--perma-r))]/10' : r.color === 'perma-m' ? 'bg-[hsl(var(--perma-m))]/10' : r.color === 'perma-e' ? 'bg-[hsl(var(--perma-e))]/10' : 'bg-primary/10',
              text: r.color === 'perma-p' ? 'text-[hsl(var(--perma-p))]' : r.color === 'accent' ? 'text-accent' : r.color === 'perma-r' ? 'text-[hsl(var(--perma-r))]' : r.color === 'perma-m' ? 'text-[hsl(var(--perma-m))]' : r.color === 'perma-e' ? 'text-[hsl(var(--perma-e))]' : 'text-primary',
              border: r.color === 'perma-p' ? 'border-[hsl(var(--perma-p))]/30' : r.color === 'accent' ? 'border-accent/30' : r.color === 'perma-r' ? 'border-[hsl(var(--perma-r))]/30' : r.color === 'perma-m' ? 'border-[hsl(var(--perma-m))]/30' : r.color === 'perma-e' ? 'border-[hsl(var(--perma-e))]/30' : 'border-primary/30',
            };
            
            return (
              <motion.div
                key={r.role}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
              >
                <Link to={`/auth?role=${r.role}&mode=signup`}>
                  <div className={cn(
                    "group relative p-5 rounded-2xl border bg-card/50 backdrop-blur-sm hover:bg-card transition-all duration-300 cursor-pointer",
                    "hover:shadow-lg hover:-translate-y-1",
                    colorClasses.border
                  )}>
                    <div className="flex items-center gap-4">
                      <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0", colorClasses.bg, colorClasses.text)}>
                        <r.icon className="w-6 h-6" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold font-display text-foreground">{r.label}</h3>
                        <p className="text-xs text-muted-foreground truncate">{r.desc}</p>
                      </div>
                      <ArrowRight className={cn("w-5 h-5 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all", colorClasses.text)} />
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          className="mt-8 text-center"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
        >
          <p className="text-sm text-muted-foreground mb-3">Já tem uma conta?</p>
          <Link to="/auth">
            <Button variant="outline" size="lg" className="group">
              Fazer Login
              <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </motion.div>
      </div>
    </Section>
  );
};

// ============================================
// CTA SECTION
// ============================================
const CTASection = () => {
  return (
    <Section className="relative overflow-hidden">
      <GradientOrb className="w-[600px] h-[600px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" color="primary" />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <motion.span
          className="text-sm font-bold text-muted-foreground uppercase tracking-widest"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          ONE MORE THING...
        </motion.span>

        <motion.h2 
          className="text-3xl md:text-4xl lg:text-5xl font-display font-bold mt-6 mb-4"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
        >
          A Rede do Bem-Estar não é só um jogo.
        </motion.h2>

        <motion.p
          className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
        >
          É um painel de gestão com relatórios auditáveis para escola, rede e parceiros. Pronto para escalar.
        </motion.p>

        <motion.div
          className="flex flex-wrap justify-center gap-4"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
        >
          <Link to="/auth?mode=signup">
            <Button size="lg" className="bg-white text-background hover:bg-white/90 text-lg px-8 h-14">
              Cadastrar Escola
            </Button>
          </Link>
          <a href="#cadastro">
            <Button size="lg" variant="outline" className="text-lg px-8 h-14">
              Ver Perfis Disponíveis
            </Button>
          </a>
        </motion.div>
      </div>
    </Section>
  );
};

// ============================================
// FOOTER - Premium with Instituto branding
// ============================================
const Footer = () => {
  return (
    <footer className="border-t border-border bg-card/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Main footer content */}
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          {/* Brand column */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img 
                src={institutoFlowerLogo} 
                alt="Instituto Felicidade para Todos" 
                className="w-12 h-12 object-contain"
              />
              <div>
                <div className="text-xs text-primary font-bold uppercase tracking-widest">Instituto</div>
                <div className="text-lg font-display font-bold">FELICIDADE</div>
              </div>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Ativando e animando ecossistemas sustentáveis de felicidade humana, socioambiental e organizacional.
            </p>
          </div>
          
          {/* Contact column */}
          <div>
            <h4 className="font-bold text-foreground mb-4">Contato</h4>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>Impact HUB Brasília</p>
              <p>SGAN 601, Lote H Edifício Íon, Ala Amarela</p>
              <p>Asa Norte, Brasília/DF - Brasil</p>
              <p className="flex items-center gap-2 mt-3">
                <span className="font-medium text-foreground">Tel:</span>
                (61) 3550-8779
              </p>
            </div>
          </div>
          
          {/* Links column */}
          <div>
            <h4 className="font-bold text-foreground mb-4">Links</h4>
            <div className="space-y-2">
              <a 
                href="https://www.felicidadeparatodos.com.br" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                <Globe className="w-4 h-4" />
                www.felicidadeparatodos.com.br
              </a>
              <a 
                href="https://instagram.com/felicidadeparatodosbr" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                <Instagram className="w-4 h-4" />
                @felicidadeparatodosbr
              </a>
            </div>
          </div>
        </div>
        
        {/* Bottom bar */}
        <div className="pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            © 2025 - Instituto Felicidade para Todos. Todos os direitos reservados.
          </p>
          <div className="flex items-center gap-6">
            <a href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
              Privacidade
            </a>
            <a href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
              Termos de Uso
            </a>
            <a href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
              LGPD
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

// ============================================
// MAIN LANDING PAGE
// ============================================
const Landing = () => {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <Navigation />
      <HeroSection />
      <SilentCrisisSection />
      <BaseCientificaSection />
      <HowItWorksSection />
      <ProfilesSection />
      <CycleSection />
      <DemoSection />
      <MethodologySection />
      <Nr1OxfordSection />
      <LeaguesSection />
      <PermaSection />
      <RegistrationSection />
      <InstituteSection />
      <PricingSection />
      <CTASection />
      <Footer />
      <StickyCTA />
      <AlegrIAChatWidget />
    </div>
  );
};

export default Landing;
