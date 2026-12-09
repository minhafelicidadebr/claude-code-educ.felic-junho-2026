import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { RecommendedTools } from '@/components/ferramentas/RecommendedTools';
import { IAMentoraCTA } from '@/components/ferramentas/IAMentoraCTA';
import { CelebrationParticles } from '@/components/checkin/CelebrationParticles';
import { useGamification } from '@/contexts/GamificationContext';
import { 
  ALL_TOOLS, 
  getToolById, 
  getToolsByPillar,
  ToolData,
  ToolStep
} from '@/lib/tools-data';
import { PERMA_CONFIG } from '@/lib/gamification-data';
import { 
  LayoutTemplate, Heart, Zap, Users, Target, Trophy, Activity,
  Play, ChevronRight, ChevronLeft, Clock, Star, BookOpen, Sparkles,
  ArrowLeft, CheckCircle, Lightbulb, Mail, Compass, Flame, Moon,
  Dumbbell, FolderHeart, Ear, PenTool, Brain, Award, Lock,
  Info, X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

// Icon mapping
const TOOL_ICONS: Record<string, React.ElementType> = {
  Heart, Zap, Users, Target, Trophy, Activity, Sparkles, Lightbulb,
  Mail, Compass, Flame, Moon, Dumbbell, FolderHeart, Ear, Brain, Award
};

// ============================================
// TOOL CATALOG VIEW
// ============================================
const ToolCatalog: React.FC = () => {
  const navigate = useNavigate();
  const [selectedPillar, setSelectedPillar] = useState<'ALL' | 'P' | 'E' | 'R' | 'M' | 'A' | 'V'>('ALL');
  const [hoveredTool, setHoveredTool] = useState<string | null>(null);

  const filteredTools = selectedPillar === 'ALL' 
    ? ALL_TOOLS 
    : getToolsByPillar(selectedPillar);

  const pillars = ['ALL', 'P', 'E', 'R', 'M', 'A', 'V'] as const;

  // Simulated user progress (would come from backend)
  const getUserProgress = (toolId: string) => {
    const stored = localStorage.getItem(`tool_progress_${toolId}`);
    return stored ? parseInt(stored) : 0;
  };

  return (
    <div className="space-y-8 animate-fade-in pb-20 md:pb-0">
      {/* AI-Powered Recommendations */}
      <RecommendedTools wellbeingState="STABLE" />




      {/* Hero Header */}
      <div className="relative bg-gradient-to-br from-card via-secondary to-primary/5 rounded-3xl p-8 md:p-12 border border-border overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/10 rounded-full blur-[80px] pointer-events-none" />
        
        {/* Floating icons animation */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {['P', 'E', 'R', 'M', 'A', 'V'].map((pillar, idx) => (
            <div
              key={pillar}
              className={`absolute animate-float opacity-20`}
              style={{
                left: `${15 + idx * 15}%`,
                top: `${20 + (idx % 3) * 25}%`,
                animationDelay: `${idx * 0.5}s`
              }}
            >
              <div className={`w-12 h-12 rounded-xl ${PERMA_CONFIG[pillar as keyof typeof PERMA_CONFIG].bgColor} flex items-center justify-center`}>
                <span className={`text-lg font-bold ${PERMA_CONFIG[pillar as keyof typeof PERMA_CONFIG].color}`}>
                  {pillar}
                </span>
              </div>
            </div>
          ))}
        </div>
        
        <div className="relative z-10 max-w-2xl">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 bg-primary/20 rounded-lg">
              <LayoutTemplate className="h-6 w-6 text-primary" />
            </div>
            <span className="text-xs font-bold text-primary uppercase tracking-widest">Toolkit PERMA+V</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-4 font-display">
            Ferramentas de <span className="gradient-text-primary">Florescimento</span>
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Práticas interativas baseadas em evidências científicas para fortalecer cada pilar do seu bem-estar.
            Cada ferramenta foi desenhada para gerar transformação real.
          </p>
          
          <div className="flex flex-wrap items-center gap-4 mt-8">
            <div className="flex items-center gap-2 px-4 py-2 bg-secondary rounded-full border border-border">
              <PenTool className="h-5 w-5 text-primary" />
              <span className="font-bold text-foreground">{ALL_TOOLS.length} Ferramentas</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-secondary rounded-full border border-border">
              <Zap className="h-5 w-5 text-xp" />
              <span className="font-bold text-foreground">
                {ALL_TOOLS.reduce((acc, t) => acc + t.xpReward, 0)}+ XP
              </span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-accent/20 rounded-full border border-accent/30">
              <Sparkles className="h-5 w-5 text-accent" />
              <span className="font-bold text-accent">{ALL_TOOLS.filter(t => t.isNew).length} Novas</span>
            </div>
          </div>
        </div>
      </div>

      {/* PERMA Pillar Filters */}
      <div className="flex flex-wrap gap-2">
        {pillars.map((pillar) => {
          const isAll = pillar === 'ALL';
          const config = !isAll ? PERMA_CONFIG[pillar] : null;
          const isActive = selectedPillar === pillar;
          const count = isAll ? ALL_TOOLS.length : getToolsByPillar(pillar).length;
          
          return (
            <Button
              key={pillar}
              variant={isActive ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedPillar(pillar)}
              className={cn(
                "gap-2 transition-all",
                isActive ? '' : 'hover:bg-secondary',
                !isAll && !isActive && `hover:border-current/30 ${config?.color}`
              )}
            >
              {isAll ? (
                <>
                  <LayoutTemplate className="h-4 w-4" />
                  Todas ({count})
                </>
              ) : (
                <>
                  <div className={cn(
                    "w-5 h-5 rounded flex items-center justify-center text-[10px] font-bold",
                    isActive ? "bg-white/20" : config?.bgColor
                  )}>
                    {pillar}
                  </div>
                  <span className="hidden sm:inline">{config?.label}</span>
                  <span className="text-xs opacity-60">({count})</span>
                </>
              )}
            </Button>
          );
        })}
      </div>

      {/* Tools Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTools.map((tool) => (
          <ToolCard 
            key={tool.id} 
            tool={tool} 
            progress={getUserProgress(tool.id)}
            isHovered={hoveredTool === tool.id}
            onHover={() => setHoveredTool(tool.id)}
            onLeave={() => setHoveredTool(null)}
            onClick={() => navigate(`/ferramentas/${tool.id}`)} 
          />
        ))}
      </div>

      {/* IA Mentora CTA — after tools grid */}
      <IAMentoraCTA />

      {/* CTA to Academia */}
      <Card className="bg-gradient-to-r from-primary/10 via-accent/5 to-primary/10 border-primary/20 overflow-hidden relative">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjAgMjBMMjAgMjBMMjAgMjBMMjAgMjAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzg4OCIgc3Ryb2tlLXdpZHRoPSIwLjUiLz48L3N2Zz4=')] opacity-10" />
        <CardContent className="p-8 relative z-10">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="flex-shrink-0">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <BookOpen className="h-10 w-10 text-white" />
              </div>
            </div>
            <div className="flex-1 text-center md:text-left">
              <h3 className="text-xl font-bold text-foreground mb-2">Quer aprender a teoria por trás das ferramentas?</h3>
              <p className="text-muted-foreground">
                Acesse a Academia da Felicidade para cursos completos sobre cada pilar PERMA+V 
                com vídeos, artigos e quizzes.
              </p>
            </div>
            <Button 
              size="lg" 
              className="gap-2 bg-gradient-to-r from-primary to-accent hover:opacity-90"
              onClick={() => navigate('/academia')}
            >
              Explorar Academia <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// ============================================
// TOOL CARD COMPONENT
// ============================================
interface ToolCardProps {
  tool: ToolData;
  progress: number;
  isHovered: boolean;
  onHover: () => void;
  onLeave: () => void;
  onClick: () => void;
}

const ToolCard: React.FC<ToolCardProps> = ({ tool, progress, isHovered, onHover, onLeave, onClick }) => {
  const permaStyle = PERMA_CONFIG[tool.permaFactor];
  const IconComponent = TOOL_ICONS[tool.icon] || Heart;
  
  return (
    <Card 
      className={cn(
        "group cursor-pointer overflow-hidden border-border transition-all duration-500 relative",
        "hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5",
        isHovered && "scale-[1.02]"
      )}
      onClick={onClick}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
    >
      {/* Premium/New Badge */}
      {(tool.isNew || tool.isPremium) && (
        <div className="absolute -top-0 -right-0 z-10">
          {tool.isNew && (
            <div className="bg-accent text-accent-foreground text-[10px] font-bold px-3 py-1 rounded-bl-lg flex items-center gap-1">
              <Sparkles className="h-3 w-3" />
              NOVO
            </div>
          )}
          {tool.isPremium && !tool.isNew && (
            <div className="bg-gradient-to-r from-amber-500 to-yellow-400 text-white text-[10px] font-bold px-3 py-1 rounded-bl-lg flex items-center gap-1">
              <Star className="h-3 w-3 fill-current" />
              PREMIUM
            </div>
          )}
        </div>
      )}

      {/* Gradient Top Bar */}
      <div className={cn("h-2 bg-gradient-to-r", tool.gradient)} />
      
      <CardContent className="p-6 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className={cn(
            "p-3 rounded-xl transition-all duration-300",
            permaStyle.bgColor, 
            "group-hover:scale-110"
          )}>
            <IconComponent className={cn("h-6 w-6", permaStyle.color)} />
          </div>
          <div className="flex flex-col items-end gap-1">
            <div className="flex items-center gap-1 text-xp">
              <Zap className="h-3 w-3" />
              <span className="text-xs font-bold">{tool.xpReward} XP</span>
            </div>
            <Badge variant="outline" className={cn("text-[10px]", permaStyle.color, "border-current/30")}>
              {permaStyle.label}
            </Badge>
          </div>
        </div>

        {/* Content */}
        <div>
          <h3 className="font-bold text-lg text-foreground mb-1 group-hover:text-primary transition-colors">
            {tool.title}
          </h3>
          <p className="text-xs text-muted-foreground mb-2">{tool.subtitle}</p>
          <p className="text-sm text-muted-foreground line-clamp-2">
            {tool.description}
          </p>
        </div>

        {/* Progress */}
        {progress > 0 && (
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Progresso</span>
              <span className="font-bold text-foreground">{progress}%</span>
            </div>
            <Progress value={progress} className="h-1.5" />
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-border">
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {tool.duration}
            </span>
            <span className="flex items-center gap-1">
              <PenTool className="h-3 w-3" />
              {tool.steps.length} passos
            </span>
          </div>
          <div className={cn(
            "h-9 w-9 rounded-full flex items-center justify-center transition-all duration-300",
            "bg-secondary text-muted-foreground",
            "group-hover:bg-gradient-to-r group-hover:from-primary group-hover:to-accent group-hover:text-white",
            "group-hover:scale-110"
          )}>
            <Play className="h-4 w-4" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// ============================================
// TOOL DETAIL VIEW
// ============================================
const ToolDetail: React.FC<{ toolId: string }> = ({ toolId }) => {
  const navigate = useNavigate();
  const { addXp } = useGamification();
  const tool = getToolById(toolId);
  
  const [currentStep, setCurrentStep] = useState(0);
  const [responses, setResponses] = useState<Record<string, StepValue>>({});
  const [isComplete, setIsComplete] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  
  useEffect(() => {
    // Load saved progress
    const saved = localStorage.getItem(`tool_responses_${toolId}`);
    if (saved) {
      setResponses(JSON.parse(saved));
    }
  }, [toolId]);
  
  if (!tool) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-foreground mb-4">Ferramenta não encontrada</h2>
        <Button onClick={() => navigate('/ferramentas')}>Voltar para Ferramentas</Button>
      </div>
    );
  }
  
  const permaStyle = PERMA_CONFIG[tool.permaFactor];
  const IconComponent = TOOL_ICONS[tool.icon] || Heart;
  const step = tool.steps[currentStep];
  const progress = ((currentStep) / tool.steps.length) * 100;
  
  const handleNext = () => {
    // Save progress
    localStorage.setItem(`tool_responses_${toolId}`, JSON.stringify(responses));
    localStorage.setItem(`tool_progress_${toolId}`, String(Math.round(((currentStep + 1) / tool.steps.length) * 100)));
    
    if (currentStep < tool.steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Complete!
      setIsComplete(true);
      addXp(tool.xpReward, 'ferramenta');
      toast.success(`🎉 +${tool.xpReward} XP! Ferramenta concluída!`, {
        description: 'Continue praticando para fortalecer este pilar!'
      });
    }
  };
  
  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };
  
  const updateResponse = (value: StepValue) => {
    setResponses(prev => ({
      ...prev,
      [step.id]: value
    }));
  };
  
  const isStepComplete = () => {
    if (!step.required) return true;
    const response = responses[step.id];
    if (response === undefined || response === null || response === '') return false;
    if (Array.isArray(response) && response.length === 0) return false;
    return true;
  };
  
  if (isComplete) {
    return <ToolCompletion tool={tool} responses={responses} onBack={() => navigate('/ferramentas')} />;
  }
  
  return (
    <div className="space-y-6 animate-fade-in pb-20 md:pb-0">
      {/* Back Button */}
      <Button 
        variant="ghost" 
        size="sm" 
        onClick={() => navigate('/ferramentas')}
        className="gap-2 -ml-2"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar para Ferramentas
      </Button>
      
      {/* Tool Header */}
      <div className={cn("relative bg-gradient-to-br rounded-2xl p-6 md:p-8 overflow-hidden", tool.gradient)}>
        <div className="absolute inset-0 bg-black/30" />
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-[80px] pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl">
              <IconComponent className="h-8 w-8 text-white" />
            </div>
            <div>
              <Badge className="bg-white/20 text-white border-0 mb-2">
                {permaStyle.label}
              </Badge>
              <h1 className="text-2xl md:text-3xl font-bold text-white font-display">
                {tool.title}
              </h1>
              <p className="text-white/80 mt-1">{tool.subtitle}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="icon" aria-label={showInfo ? "Ocultar informações" : "Mostrar informações"} aria-expanded={showInfo}
              className="text-white/80 hover:text-white hover:bg-white/20"
              onClick={() => setShowInfo(!showInfo)}
            >
              <Info className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full">
              <Zap className="h-5 w-5 text-white" />
              <span className="font-bold text-white">{tool.xpReward} XP</span>
            </div>
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="relative z-10 mt-6">
          <div className="flex justify-between text-xs text-white/80 mb-2">
            <span>Passo {currentStep + 1} de {tool.steps.length}</span>
            <span>{Math.round(progress)}% completo</span>
          </div>
          <div className="h-2 bg-white/20 rounded-full overflow-hidden">
            <div 
              className="h-full bg-white rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
      
      {/* Info Panel (collapsible) */}
      {showInfo && (
        <Card className="bg-card border-border animate-in slide-in-from-top-2">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Sobre esta ferramenta</CardTitle>
              <Button variant="ghost" size="icon" aria-label="Fechar informações" onClick={() => setShowInfo(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">{tool.longDescription}</p>
            
            <div>
              <h4 className="font-bold text-sm mb-2">Benefícios:</h4>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {tool.benefits.map((benefit, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <CheckCircle className="h-4 w-4 text-perma-m flex-shrink-0 mt-0.5" />
                    {benefit}
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="p-4 bg-secondary rounded-lg">
              <h4 className="font-bold text-sm mb-1 flex items-center gap-2">
                <Brain className="h-4 w-4 text-primary" />
                Base Científica
              </h4>
              <p className="text-xs text-muted-foreground">{tool.scienceNote}</p>
            </div>
            
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span><strong>Frequência recomendada:</strong> {tool.frequencyRecommendation}</span>
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Step Content */}
      <Card className="bg-card border-border">
        <CardHeader>
          <div className="flex items-center gap-2 mb-2">
            <div className={cn(
              "w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm",
              "bg-gradient-to-br", tool.gradient, "text-white"
            )}>
              {currentStep + 1}
            </div>
            <Badge variant="outline">{step.inputType.replace('_', ' ')}</Badge>
            {step.required && <Badge variant="outline" className="text-destructive border-destructive/30">Obrigatório</Badge>}
          </div>
          <CardTitle className="text-xl">{step.title}</CardTitle>
          <CardDescription className="text-base">{step.instruction}</CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <StepInput 
            step={step} 
            value={responses[step.id]} 
            onChange={updateResponse}
            gradient={tool.gradient}
          />
          
          <Separator />
          
          {/* Navigation */}
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStep === 0}
              className="gap-2"
            >
              <ChevronLeft className="h-4 w-4" />
              Anterior
            </Button>
            
            <div className="flex items-center gap-2">
              {tool.steps.map((_, idx) => (
                <div
                  key={idx}
                  className={cn(
                    "w-2 h-2 rounded-full transition-all",
                    idx === currentStep 
                      ? "w-6 bg-primary" 
                      : idx < currentStep 
                        ? "bg-perma-m" 
                        : "bg-muted"
                  )}
                />
              ))}
            </div>
            
            <Button
              onClick={handleNext}
              disabled={!isStepComplete()}
              className={cn("gap-2 bg-gradient-to-r", tool.gradient, "hover:opacity-90")}
            >
              {currentStep === tool.steps.length - 1 ? (
                <>
                  Concluir <CheckCircle className="h-4 w-4" />
                </>
              ) : (
                <>
                  Próximo <ChevronRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// ============================================
// STEP INPUT COMPONENT
// ============================================
/** Resposta de um passo: texto/opção, número (slider/rating) ou lista (multi-seleção). */
type StepValue = string | number | string[] | undefined;

interface StepInputProps {
  step: ToolStep;
  value: StepValue;
  onChange: (value: StepValue) => void;
  gradient: string;
}

const StepInput: React.FC<StepInputProps> = ({ step, value, onChange, gradient }) => {
  switch (step.inputType) {
    case 'TEXT':
      return (
        <Input
          placeholder={step.placeholder}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          className="text-lg py-6"
        />
      );
      
    case 'TEXTAREA':
      return (
        <Textarea
          placeholder={step.placeholder}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          className="min-h-[150px] text-base"
        />
      );
      
    case 'SLIDER': {
      const sliderValue = (typeof value === 'number' && value) || step.min || 1;
      return (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">{step.min}</span>
            <div className={cn(
              "px-6 py-3 rounded-xl bg-gradient-to-r text-white font-bold text-2xl",
              gradient
            )}>
              {sliderValue}
            </div>
            <span className="text-sm text-muted-foreground">{step.max}</span>
          </div>
          <Slider
            value={[sliderValue]}
            min={step.min || 1}
            max={step.max || 10}
            step={1}
            onValueChange={([val]) => onChange(val)}
            className="py-4"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Baixo</span>
            <span>Alto</span>
          </div>
        </div>
      );
      
    }
    case 'SINGLE_SELECT':
      return (
        <RadioGroup
          value={typeof value === 'string' ? value : ''}
          onValueChange={onChange}
          className="space-y-3"
        >
          {step.options?.map((option, idx) => (
            <div 
              key={idx}
              className={cn(
                "flex items-center space-x-3 p-4 rounded-xl border transition-all cursor-pointer",
                value === option 
                  ? "border-primary bg-primary/5" 
                  : "border-border hover:bg-secondary"
              )}
              onClick={() => onChange(option)}
            >
              <RadioGroupItem value={option} id={`${step.id}-${idx}`} />
              <Label htmlFor={`${step.id}-${idx}`} className="flex-1 cursor-pointer font-medium">
                {option}
              </Label>
            </div>
          ))}
        </RadioGroup>
      );
      
    case 'MULTI_SELECT':
    case 'CHECKBOX_LIST': {
      const selected = Array.isArray(value) ? value : [];
      return (
        <div className="space-y-3">
          {step.options?.map((option, idx) => {
            const isSelected = selected.includes(option);
            return (
              <div 
                key={idx}
                className={cn(
                  "flex items-center space-x-3 p-4 rounded-xl border transition-all cursor-pointer",
                  isSelected 
                    ? "border-primary bg-primary/5" 
                    : "border-border hover:bg-secondary"
                )}
                onClick={() => {
                  if (isSelected) {
                    onChange(selected.filter((s: string) => s !== option));
                  } else {
                    onChange([...selected, option]);
                  }
                }}
              >
                <Checkbox 
                  checked={isSelected}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      onChange([...selected, option]);
                    } else {
                      onChange(selected.filter((s: string) => s !== option));
                    }
                  }}
                />
                <Label className="flex-1 cursor-pointer">{option}</Label>
              </div>
            );
          })}
        </div>
      );
      
    }
    case 'RATING': {
      const ratingValue = typeof value === 'number' ? value : 0;
      return (
        <div className="flex items-center justify-center gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onClick={() => onChange(star)}
              className={cn(
                "p-2 rounded-lg transition-all",
                star <= ratingValue 
                  ? "text-xp scale-110" 
                  : "text-muted-foreground hover:text-xp/50"
              )}
            >
              <Star className={cn("h-8 w-8", star <= ratingValue && "fill-current")} />
            </button>
          ))}
        </div>
      );
      
    }
    default:
      return <p className="text-muted-foreground">Tipo de input não suportado</p>;
  }
};

// ============================================
// TOOL COMPLETION VIEW
// ============================================
interface ToolCompletionProps {
  tool: ToolData;
  responses: Record<string, StepValue>;
  onBack: () => void;
}

const ToolCompletion: React.FC<ToolCompletionProps> = ({ tool, responses, onBack }) => {
  const navigate = useNavigate();
  const permaStyle = PERMA_CONFIG[tool.permaFactor];
  const IconComponent = TOOL_ICONS[tool.icon] || Heart;
  
  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fade-in py-8 relative">
      <CelebrationParticles />
      {/* Celebration Header */}
      <div className="text-center space-y-4 relative z-10">
        <div className="relative inline-block">
          <div className={cn(
            "w-24 h-24 rounded-3xl bg-gradient-to-br flex items-center justify-center mx-auto",
            tool.gradient
          )}>
            <IconComponent className="h-12 w-12 text-white" />
          </div>
          <div className="absolute -top-2 -right-2 w-10 h-10 bg-xp rounded-full flex items-center justify-center animate-bounce">
            <CheckCircle className="h-6 w-6 text-white" />
          </div>
        </div>
        
        <h1 className="text-3xl md:text-4xl font-bold text-foreground font-display">
          Parabéns! 🎉
        </h1>
        <p className="text-xl text-muted-foreground">
          Você completou o <span className={permaStyle.color}>{tool.title}</span>
        </p>
        
        <div className={cn(
          "inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r text-white font-bold text-lg",
          tool.gradient
        )}>
          <Zap className="h-5 w-5" />
          +{tool.xpReward} XP Conquistados!
        </div>
      </div>
      
      {/* Summary Card */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5 text-xp" />
            Resumo da Prática
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-secondary rounded-xl">
              <div className="text-2xl font-bold text-foreground">{tool.steps.length}</div>
              <div className="text-xs text-muted-foreground">Passos Completados</div>
            </div>
            <div className="text-center p-4 bg-secondary rounded-xl">
              <div className="text-2xl font-bold text-foreground">{tool.duration}</div>
              <div className="text-xs text-muted-foreground">Investidos</div>
            </div>
            <div className="text-center p-4 bg-secondary rounded-xl">
              <div className={cn("text-2xl font-bold", permaStyle.color)}>{tool.permaFactor}</div>
              <div className="text-xs text-muted-foreground">Pilar Fortalecido</div>
            </div>
            <div className="text-center p-4 bg-xp/10 rounded-xl">
              <div className="text-2xl font-bold text-xp">+{tool.xpReward}</div>
              <div className="text-xs text-muted-foreground">XP Ganhos</div>
            </div>
          </div>
          
          <Separator />
          
          <div className="p-4 bg-primary/5 rounded-xl border border-primary/20">
            <h4 className="font-bold text-sm mb-2 flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              Próxima Prática
            </h4>
            <p className="text-sm text-muted-foreground">
              <strong>Recomendação:</strong> {tool.frequencyRecommendation}
            </p>
          </div>
        </CardContent>
      </Card>
      
      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Button
          variant="outline"
          size="lg"
          onClick={onBack}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para Ferramentas
        </Button>
        <Button
          size="lg"
          onClick={() => navigate('/missoes')}
          className={cn("gap-2 bg-gradient-to-r", tool.gradient, "hover:opacity-90")}
        >
          Ver Missões Relacionadas
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
      
      {/* Related Tools */}
      <div className="space-y-4">
        <h3 className="font-bold text-lg text-center">Outras ferramentas de {permaStyle.label}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {getToolsByPillar(tool.permaFactor)
            .filter(t => t.id !== tool.id)
            .slice(0, 2)
            .map(relatedTool => (
              <Card 
                key={relatedTool.id}
                className="cursor-pointer hover:border-primary/30 transition-all"
                onClick={() => {
                  navigate(`/ferramentas/${relatedTool.id}`);
                  window.location.reload(); // Reset state
                }}
              >
                <CardContent className="p-4 flex items-center gap-4">
                  <div className={cn("p-2 rounded-lg", permaStyle.bgColor)}>
                    {React.createElement(TOOL_ICONS[relatedTool.icon] || Heart, {
                      className: cn("h-5 w-5", permaStyle.color)
                    })}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-sm">{relatedTool.title}</h4>
                    <p className="text-xs text-muted-foreground">{relatedTool.duration} • {relatedTool.xpReward} XP</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </CardContent>
              </Card>
            ))}
        </div>
      </div>
    </div>
  );
};

// ============================================
// MAIN FERRAMENTAS COMPONENT
// ============================================
const Ferramentas: React.FC = () => {
  const { id } = useParams();
  
  if (id) {
    return <ToolDetail toolId={id} />;
  }
  
  return <ToolCatalog />;
};

export default Ferramentas;
