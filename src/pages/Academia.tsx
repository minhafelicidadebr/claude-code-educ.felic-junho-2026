import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { LearningPathSummary } from '@/components/academy/LearningPathSummary';
import { IAMentoraBanner } from '@/components/academy/IAMentoraBanner';
import { VIACharacterStrengthsSection } from '@/components/dashboard/VIACharacterStrengthsSection';
import { VIALearningLab } from '@/components/dashboard/VIALearningLab';
import { useGamification } from '@/contexts/GamificationContext';
import { useAcademyProgress } from '@/hooks/useAcademyProgress';
import { 
  ALL_COURSES, 
  PILLAR_CONFIG, 
  getCourseById, 
  getModuleById,
  Course, 
  Module, 
  ContentItem,
  PillarType 
} from '@/lib/academy-data';
import { 
  BookOpen, Play, FileText, HelpCircle, PenTool, Lightbulb,
  Clock, Zap, ChevronRight, ArrowLeft, CheckCircle,
  Lock, Trophy, Star, GraduationCap, Target,
  Sun, Heart, Compass, Activity, Brain, Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

// Icon mapping
const CONTENT_ICONS: Record<string, React.ReactNode> = {
  VIDEO: <Play className="h-4 w-4" />,
  ARTICLE: <FileText className="h-4 w-4" />,
  QUIZ: <HelpCircle className="h-4 w-4" />,
  EXERCISE: <PenTool className="h-4 w-4" />,
  REFLECTION: <Lightbulb className="h-4 w-4" />,
};

const PILLAR_ICONS: Record<string, React.ElementType> = {
  BookOpen: BookOpen,
  Sun: Sun,
  Zap: Zap,
  Heart: Heart,
  Compass: Compass,
  Trophy: Trophy,
  Activity: Activity,
  Brain: Brain,
  Target: Target,
};

// ============================================
// COURSE CATALOG VIEW
// ============================================
const CourseCatalog: React.FC = () => {
  const navigate = useNavigate();
  const { getCourseProgress, isLoading } = useAcademyProgress();
  const [selectedPillar, setSelectedPillar] = useState<PillarType | 'ALL'>('ALL');

  // Scroll to hash target (e.g. /educar#via)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash?.replace('#', '');
    if (!hash) return;
    const tryScroll = () => {
      const el = document.getElementById(hash);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    const t = setTimeout(tryScroll, 200);
    return () => clearTimeout(t);
  }, []);

  const filteredCourses = selectedPillar === 'ALL' 
    ? ALL_COURSES 
    : ALL_COURSES.filter(c => c.pillar === selectedPillar);

  const pillars: (PillarType | 'ALL')[] = ['ALL', 'FOUNDATION', 'P', 'E', 'R', 'M', 'A', 'V'];

  // Calculate total contents for each course
  const getTotalContents = (course: Course): number => {
    return course.modules.reduce((acc, m) => acc + m.contents.length, 0);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero Banner — sempre a primeira seção */}
      <div className="relative bg-gradient-to-br from-accent/20 via-card to-primary/10 rounded-3xl p-8 md:p-12 border border-border overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-accent/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />

        <div className="relative z-10 max-w-2xl">
          <div className="flex items-center gap-2 mb-4">
            <GraduationCap className="h-8 w-8 text-accent" />
            <span className="text-xs font-bold text-accent uppercase tracking-widest">Academia da Felicidade</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-4 font-display">
            Domine a Ciência do Florescimento
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Cursos baseados em evidências sobre os pilares PERMA+V. Vídeos, artigos, quizzes e exercícios práticos
            para transformar seu bem-estar.
          </p>

          <div className="flex items-center gap-6 mt-8">
            <div className="flex items-center gap-2 px-4 py-2 bg-secondary rounded-full border border-border">
              <BookOpen className="h-5 w-5 text-primary" />
              <span className="font-bold text-foreground">{ALL_COURSES.length} Cursos</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-secondary rounded-full border border-border">
              <Zap className="h-5 w-5 text-xp" />
              <span className="font-bold text-foreground">
                {ALL_COURSES.reduce((acc, c) => acc + c.totalXp, 0)} XP Total
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Learning Path Progress */}
      <LearningPathSummary />

      {/* IA Mentora Banner */}
      <IAMentoraBanner />

      {/* Pillar Filters */}
      <div className="flex flex-wrap gap-2">
        {pillars.map((pillar) => {
          const isAll = pillar === 'ALL';
          const config = !isAll ? PILLAR_CONFIG[pillar] : null;
          const isActive = selectedPillar === pillar;

          return (
            <Button
              key={pillar}
              variant={isActive ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedPillar(pillar)}
              className={`gap-2 ${isActive ? '' : 'hover:bg-secondary'}`}
            >
              {isAll ? (
                <>
                  <BookOpen className="h-4 w-4" />
                  Todos
                </>
              ) : (
                <>
                  {React.createElement(PILLAR_ICONS[config?.icon || 'BookOpen'], { className: 'h-4 w-4' })}
                  {config?.name}
                </>
              )}
            </Button>
          );
        })}
      </div>

      {/* Course Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCourses.map((course) => {
          const totalContents = getTotalContents(course);
          const progress = getCourseProgress(course.id, totalContents, course.modules.length);

          return (
            <CourseCard
              key={course.id}
              course={course}
              progress={progress.progressPercent}
              isLoading={isLoading}
              onClick={() => navigate(`/academia/${course.id}`)}
            />
          );
        })}
      </div>

      {/* VIA · Caráter e Virtudes — última seção (aprofundamento premium) */}
      <div id="via" className="scroll-mt-24 pt-6 mt-4 border-t border-border/40">
        <VIACharacterStrengthsSection />
        <VIALearningLab />
      </div>
    </div>
  );
};

// ============================================
// COURSE CARD
// ============================================
interface CourseCardProps {
  course: Course;
  progress: number;
  isLoading: boolean;
  onClick: () => void;
}

const CourseCard: React.FC<CourseCardProps> = ({ course, progress, isLoading, onClick }) => {
  const config = PILLAR_CONFIG[course.pillar];
  const IconComponent = PILLAR_ICONS[course.icon] || BookOpen;
  
  return (
    <Card 
      className="group cursor-pointer overflow-hidden border-border hover:border-primary/50 transition-all duration-300 card-interactive bg-card"
      onClick={onClick}
    >
      {/* Cover Gradient */}
      <div className={`h-32 bg-gradient-to-br ${config.gradient} relative overflow-hidden`}>
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-white/20 backdrop-blur-sm rounded-lg">
              <IconComponent className="h-6 w-6 text-white" />
            </div>
          </div>
          {course.featured && (
            <Badge className="bg-xp/80 text-white border-0">
              <Star className="h-3 w-3 mr-1 fill-current" />
              Destaque
            </Badge>
          )}
        </div>
      </div>
      
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2 mb-1">
          <Badge variant="outline" className={`text-[10px] ${config.color} border-current/30`}>
            {config.name}
          </Badge>
          <Badge variant="outline" className="text-[10px]">
            {course.difficulty}
          </Badge>
        </div>
        <CardTitle className="text-lg group-hover:text-primary transition-colors line-clamp-2">
          {course.title}
        </CardTitle>
        <CardDescription className="line-clamp-2">
          {course.subtitle}
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {course.totalTime}
          </div>
          <div className="flex items-center gap-1">
            <Zap className="h-4 w-4 text-xp" />
            <span className="font-bold text-xp">{course.totalXp} XP</span>
          </div>
        </div>
        
        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">{course.modules.length} módulos</span>
            {isLoading ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <span className="font-bold text-foreground">{progress}%</span>
            )}
          </div>
          <Progress value={progress} className="h-1.5" />
        </div>
        
        <div className="flex items-center text-xs font-bold uppercase tracking-wider text-muted-foreground group-hover:text-foreground transition-colors gap-2 pt-2">
          {progress > 0 ? 'Continuar' : 'Começar'} <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </div>
      </CardContent>
    </Card>
  );
};

// ============================================
// COURSE DETAIL VIEW
// ============================================
const CourseDetail: React.FC<{ courseId: string }> = ({ courseId }) => {
  const navigate = useNavigate();
  const { getModuleProgress, getCourseProgress, isLoading } = useAcademyProgress();
  const course = getCourseById(courseId);
  
  if (!course) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-foreground mb-4">Curso não encontrado</h2>
        <Button onClick={() => navigate('/academia')}>Voltar para Academia</Button>
      </div>
    );
  }
  
  const config = PILLAR_CONFIG[course.pillar];
  const IconComponent = PILLAR_ICONS[course.icon] || BookOpen;
  
  // Calculate total contents and progress
  const totalContents = course.modules.reduce((acc, m) => acc + m.contents.length, 0);
  const courseProgress = getCourseProgress(course.id, totalContents, course.modules.length);
  
  return (
    <div className="space-y-8 animate-fade-in">
      {/* Back Button */}
      <Button 
        variant="ghost" 
        size="sm" 
        onClick={() => navigate('/academia')}
        className="gap-2 -ml-2"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar para Academia
      </Button>
      
      {/* Course Header */}
      <div className={`relative bg-gradient-to-br ${config.gradient} rounded-3xl p-8 md:p-12 overflow-hidden`}>
        <div className="absolute inset-0 bg-black/30" />
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-[80px] pointer-events-none" />
        
        <div className="relative z-10 max-w-3xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl">
              <IconComponent className="h-8 w-8 text-white" />
            </div>
            <div>
              <Badge className="bg-white/20 text-white border-0 mb-1">
                {config.name}
              </Badge>
              <Badge className="bg-white/10 text-white border-0 ml-2">
                {course.difficulty}
              </Badge>
            </div>
          </div>
          
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3 font-display">
            {course.title}
          </h1>
          <p className="text-lg text-white/80 mb-6">
            {course.description}
          </p>
          
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full">
              <BookOpen className="h-5 w-5 text-white" />
              <span className="font-bold text-white">{course.modules.length} Módulos</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full">
              <Clock className="h-5 w-5 text-white" />
              <span className="font-bold text-white">{course.totalTime}</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full">
              <Zap className="h-5 w-5 text-white" />
              <span className="font-bold text-white">{course.totalXp} XP</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full">
              <CheckCircle className="h-5 w-5 text-white" />
              <span className="font-bold text-white">
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : `${courseProgress.progressPercent}%`}
              </span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Modules List */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-foreground font-display flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-primary" />
          Módulos do Curso
        </h2>
        
        <div className="space-y-4">
          {course.modules.map((module, idx) => {
            const moduleProgress = getModuleProgress(module.id, module.contents.length);
            const isLocked = idx > 0 && getModuleProgress(course.modules[idx - 1].id, course.modules[idx - 1].contents.length).progressPercent < 50;
            
            return (
              <ModuleCard 
                key={module.id} 
                module={module} 
                index={idx + 1}
                isLocked={isLocked}
                progress={moduleProgress.progressPercent}
                isLoading={isLoading}
                onClick={() => navigate(`/academia/${courseId}/${module.id}`)}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ============================================
// MODULE CARD
// ============================================
interface ModuleCardProps {
  module: Module;
  index: number;
  isLocked: boolean;
  progress: number;
  isLoading: boolean;
  onClick: () => void;
}

const ModuleCard: React.FC<ModuleCardProps> = ({ 
  module, 
  index, 
  isLocked, 
  progress, 
  isLoading, 
  onClick 
}) => {
  const config = PILLAR_CONFIG[module.pillar];
  
  return (
    <Card 
      className={`group cursor-pointer border-border transition-all duration-300 ${
        isLocked ? 'opacity-60' : 'hover:border-primary/50 card-interactive'
      }`}
      onClick={isLocked ? undefined : onClick}
    >
      <CardContent className="p-5">
        <div className="flex items-start gap-4">
          {/* Module Number */}
          <div className={`flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br ${module.coverGradient} flex items-center justify-center relative`}>
            {isLocked ? (
              <Lock className="h-5 w-5 text-white" />
            ) : progress === 100 ? (
              <CheckCircle className="h-6 w-6 text-white" />
            ) : (
              <span className="text-lg font-bold text-white">{index}</span>
            )}
          </div>
          
          {/* Module Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="outline" className={`text-[10px] ${config.color} border-current/30`}>
                {config.name}
              </Badge>
            </div>
            <h3 className="font-bold text-foreground mb-1 group-hover:text-primary transition-colors">
              {module.title}
            </h3>
            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
              {module.subtitle}
            </p>
            
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {module.estimatedTime}
              </span>
              <span className="flex items-center gap-1">
                <BookOpen className="h-3 w-3" />
                {module.contents.length} conteúdos
              </span>
              <span className="flex items-center gap-1">
                <Zap className="h-3 w-3 text-xp" />
                {module.xpTotal} XP
              </span>
            </div>
            
            {!isLocked && (
              <div className="mt-3 space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Progresso</span>
                  {isLoading ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <span className="font-bold text-foreground">{progress}%</span>
                  )}
                </div>
                <Progress value={progress} className="h-1.5" />
              </div>
            )}
          </div>
          
          {/* Arrow */}
          <div className="flex-shrink-0 self-center">
            <ChevronRight className={`h-5 w-5 text-muted-foreground transition-transform ${
              !isLocked ? 'group-hover:translate-x-1 group-hover:text-foreground' : ''
            }`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// ============================================
// MODULE DETAIL VIEW
// ============================================
const ModuleDetail: React.FC<{ courseId: string; moduleId: string }> = ({ courseId, moduleId }) => {
  const navigate = useNavigate();
  const { addXp } = useGamification();
  const { 
    isContentCompleted, 
    getCompletedContentIds, 
    completeContent,
    isLoading: isProgressLoading
  } = useAcademyProgress();
  
  const [activeContentIndex, setActiveContentIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const course = getCourseById(courseId);
  const module = getModuleById(moduleId);
  
  // Get completed contents from database
  const completedContents = getCompletedContentIds();
  
  if (!course || !module) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-foreground mb-4">Módulo não encontrado</h2>
        <Button onClick={() => navigate('/academia')}>Voltar para Academia</Button>
      </div>
    );
  }
  
  const activeContent = module.contents[activeContentIndex];
  const config = PILLAR_CONFIG[module.pillar];
  
  const handleComplete = async (quizScore?: number) => {
    if (completedContents.has(activeContent.id) || isSubmitting) {
      // Already completed, just move to next
      if (activeContentIndex < module.contents.length - 1) {
        setActiveContentIndex(activeContentIndex + 1);
      }
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Save progress to database
      const result = await completeContent(
        activeContent.id,
        moduleId,
        courseId,
        quizScore
      );
      
      if (result.success) {
        // Add XP via gamification context
        await addXp(activeContent.xpReward, 'academia');
        
        toast.success(`+${activeContent.xpReward} XP! Conteúdo concluído!`, {
          icon: <Zap className="h-5 w-5 text-xp" />
        });
        
        // Move to next content
        if (activeContentIndex < module.contents.length - 1) {
          setActiveContentIndex(activeContentIndex + 1);
        } else {
          toast.success('🎉 Módulo concluído! Parabéns!');
        }
      } else {
        toast.error('Erro ao salvar progresso. Tente novamente.');
      }
    } catch (error) {
      console.error('Error completing content:', error);
      toast.error('Erro ao salvar progresso.');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const completedCount = module.contents.filter(c => completedContents.has(c.id)).length;
  
  return (
    <div className="space-y-6 animate-fade-in pb-20 md:pb-0">
      {/* Back Button */}
      <Button 
        variant="ghost" 
        size="sm" 
        onClick={() => navigate(`/academia/${courseId}`)}
        className="gap-2 -ml-2"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar para {course.title}
      </Button>
      
      {/* Module Header */}
      <div className={`relative bg-gradient-to-br ${module.coverGradient} rounded-2xl p-6 overflow-hidden`}>
        <div className="absolute inset-0 bg-black/30" />
        <div className="relative z-10">
          <Badge className="bg-white/20 text-white border-0 mb-2">
            {config.name}
          </Badge>
          <h1 className="text-2xl font-bold text-white mb-1 font-display">
            {module.title}
          </h1>
          <p className="text-white/80 text-sm">
            {module.subtitle}
          </p>
        </div>
      </div>
      
      {/* Content Navigation */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar - Content List */}
        <div className="lg:col-span-1">
          <Card className="bg-card border-border sticky top-4">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold">Conteúdos</CardTitle>
              <CardDescription className="text-xs">
                {isProgressLoading ? (
                  <span className="flex items-center gap-1">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Carregando...
                  </span>
                ) : (
                  `${completedCount}/${module.contents.length} concluídos`
                )}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-2">
              <ScrollArea className="h-[300px] lg:h-[400px]">
                <div className="space-y-1">
                  {module.contents.map((content, idx) => {
                    const isActive = idx === activeContentIndex;
                    const isCompleted = completedContents.has(content.id);
                    
                    return (
                      <button
                        key={content.id}
                        className={`w-full text-left p-3 rounded-lg transition-all ${
                          isActive 
                            ? 'bg-primary/10 border border-primary/30' 
                            : 'hover:bg-secondary border border-transparent'
                        }`}
                        onClick={() => setActiveContentIndex(idx)}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${
                            isCompleted 
                              ? 'bg-perma-m/20 text-perma-m' 
                              : isActive 
                                ? 'bg-primary/20 text-primary' 
                                : 'bg-secondary text-muted-foreground'
                          }`}>
                            {isCompleted ? (
                              <CheckCircle className="h-4 w-4" />
                            ) : (
                              CONTENT_ICONS[content.type]
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={`text-xs font-medium truncate ${
                              isActive ? 'text-foreground' : 'text-muted-foreground'
                            }`}>
                              {content.title}
                            </p>
                            <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {content.duration}
                            </p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
        
        {/* Main Content Area */}
        <div className="lg:col-span-3">
          <ContentViewer 
            content={activeContent} 
            onComplete={handleComplete}
            isCompleted={completedContents.has(activeContent.id)}
            isSubmitting={isSubmitting}
          />
        </div>
      </div>
    </div>
  );
};

// ============================================
// CONTENT VIEWER
// ============================================
interface ContentViewerProps {
  content: ContentItem;
  onComplete: (quizScore?: number) => void;
  isCompleted: boolean;
  isSubmitting: boolean;
}

const ContentViewer: React.FC<ContentViewerProps> = ({ 
  content, 
  onComplete, 
  isCompleted,
  isSubmitting 
}) => {
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [reflectionText, setReflectionText] = useState('');
  
  // Reset state when content changes
  useEffect(() => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    setReflectionText('');
  }, [content.id]);
  
  const renderContent = () => {
    switch (content.type) {
      case 'VIDEO': {
        // Extract YouTube video ID from URL
        const getYouTubeId = (url: string): string | null => {
          const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
          const match = url.match(regExp);
          return (match && match[2].length === 11) ? match[2] : null;
        };
        
        const videoId = content.videoUrl ? getYouTubeId(content.videoUrl) : null;
        
        return (
          <div className="space-y-4">
            {videoId ? (
              <div className="aspect-video rounded-xl overflow-hidden border border-border shadow-lg">
                <iframe
                  className="w-full h-full"
                  src={`https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1`}
                  title={content.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="aspect-video bg-secondary rounded-xl flex items-center justify-center border border-border relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20" />
                <div className="relative z-10 text-center">
                  <div className="w-20 h-20 rounded-full bg-white/90 flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <Play className="h-8 w-8 text-primary ml-1" />
                  </div>
                  <p className="text-muted-foreground font-medium">Vídeo em breve</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    <Clock className="h-3 w-3 inline mr-1" />
                    {content.duration}
                  </p>
                </div>
              </div>
            )}
            
            <div className="prose prose-invert max-w-none">
              <p className="text-muted-foreground">{content.description}</p>
            </div>
          </div>
        );
        
      }
      case 'ARTICLE':
        return (
          <div className="prose prose-invert max-w-none">
            <ScrollArea className="h-[500px] pr-4">
              <div className="whitespace-pre-wrap text-muted-foreground leading-relaxed">
                {content.articleContent?.split('\n').map((line, i) => {
                  if (line.startsWith('# ')) {
                    return <h1 key={i} className="text-2xl font-bold text-foreground mt-6 mb-4 font-display">{line.slice(2)}</h1>;
                  }
                  if (line.startsWith('## ')) {
                    return <h2 key={i} className="text-xl font-bold text-foreground mt-5 mb-3">{line.slice(3)}</h2>;
                  }
                  if (line.startsWith('### ')) {
                    return <h3 key={i} className="text-lg font-bold text-foreground mt-4 mb-2">{line.slice(4)}</h3>;
                  }
                  if (line.startsWith('> ')) {
                    return (
                      <blockquote key={i} className="border-l-4 border-primary pl-4 italic my-4 text-foreground/80">
                        {line.slice(2)}
                      </blockquote>
                    );
                  }
                  if (line.startsWith('- ')) {
                    return <li key={i} className="ml-4">{line.slice(2)}</li>;
                  }
                  if (line.startsWith('---')) {
                    return <Separator key={i} className="my-6" />;
                  }
                  if (line.trim() === '') {
                    return <br key={i} />;
                  }
                  // Handle bold text
                  const boldRegex = /\*\*(.*?)\*\*/g;
                  if (boldRegex.test(line)) {
                    return (
                      <p key={i} className="mb-2" dangerouslySetInnerHTML={{
                        __html: line.replace(boldRegex, '<strong class="text-foreground">$1</strong>')
                      }} />
                    );
                  }
                  return <p key={i} className="mb-2">{line}</p>;
                })}
              </div>
            </ScrollArea>
          </div>
        );
        
      case 'QUIZ': {
        const calculateQuizScore = (): number => {
          if (!content.quizQuestions) return 0;
          const correct = content.quizQuestions.filter(q => quizAnswers[q.id] === q.correctIndex).length;
          return Math.round((correct / content.quizQuestions.length) * 100);
        };
        
        return (
          <div className="space-y-6">
            <p className="text-muted-foreground">{content.description}</p>
            
            <div className="space-y-8">
              {content.quizQuestions?.map((q, qIdx) => {
                const userAnswer = quizAnswers[q.id];
                const isCorrect = userAnswer === q.correctIndex;
                
                return (
                  <div key={q.id} className="space-y-4">
                    <h3 className="font-bold text-foreground">
                      {qIdx + 1}. {q.question}
                    </h3>
                    
                    <RadioGroup
                      value={userAnswer?.toString()}
                      onValueChange={(val) => {
                        if (!quizSubmitted) {
                          setQuizAnswers(prev => ({ ...prev, [q.id]: parseInt(val) }));
                        }
                      }}
                      disabled={quizSubmitted}
                    >
                      {q.options.map((opt, optIdx) => {
                        const isSelected = userAnswer === optIdx;
                        const showCorrect = quizSubmitted && optIdx === q.correctIndex;
                        const showWrong = quizSubmitted && isSelected && !isCorrect;
                        
                        return (
                          <div key={optIdx} className={`flex items-center space-x-3 p-3 rounded-lg border transition-colors ${
                            showCorrect ? 'bg-perma-m/10 border-perma-m' :
                            showWrong ? 'bg-destructive/10 border-destructive' :
                            isSelected ? 'bg-primary/10 border-primary' :
                            'border-border hover:bg-secondary'
                          }`}>
                            <RadioGroupItem value={optIdx.toString()} id={`${q.id}-${optIdx}`} />
                            <Label htmlFor={`${q.id}-${optIdx}`} className="flex-1 cursor-pointer">
                              {opt}
                            </Label>
                            {showCorrect && <CheckCircle className="h-5 w-5 text-perma-m" />}
                          </div>
                        );
                      })}
                    </RadioGroup>
                    
                    {quizSubmitted && (
                      <div className={`p-4 rounded-lg ${isCorrect ? 'bg-perma-m/10' : 'bg-accent/10'}`}>
                        <p className="text-sm">
                          <strong className={isCorrect ? 'text-perma-m' : 'text-accent'}>
                            {isCorrect ? '✓ Correto!' : '✗ Incorreto'}
                          </strong>
                        </p>
                        <p className="text-sm text-muted-foreground mt-1">
                          {q.explanation}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            
            {!quizSubmitted && (
              <Button 
                onClick={() => {
                  setQuizSubmitted(true);
                  // Auto-complete with score after quiz submission
                  setTimeout(() => {
                    onComplete(calculateQuizScore());
                  }, 1500);
                }}
                disabled={Object.keys(quizAnswers).length !== content.quizQuestions?.length}
                className="w-full"
              >
                Verificar Respostas
              </Button>
            )}
          </div>
        );
        
      }
      case 'EXERCISE':
      case 'REFLECTION':
        return (
          <div className="space-y-6">
            <ScrollArea className="h-[400px] pr-4">
              <div className="whitespace-pre-wrap text-muted-foreground leading-relaxed">
                {(content.exerciseInstructions || '')
                  .split('\n')
                  .map((line, i) => {
                    if (line.startsWith('## ')) {
                      return <h2 key={i} className="text-xl font-bold text-foreground mt-5 mb-3">{line.slice(3)}</h2>;
                    }
                    if (line.startsWith('### ')) {
                      return <h3 key={i} className="text-lg font-bold text-foreground mt-4 mb-2">{line.slice(4)}</h3>;
                    }
                    if (line.startsWith('⬜')) {
                      return (
                        <label key={i} className="flex items-center gap-2 mb-2 cursor-pointer">
                          <input type="checkbox" className="rounded border-border" />
                          <span>{line.slice(2)}</span>
                        </label>
                      );
                    }
                    if (line.includes('___')) {
                      return (
                        <div key={i} className="mb-2">
                          {line.split('___').map((part, pIdx, arr) => (
                            <React.Fragment key={pIdx}>
                              <span>{part}</span>
                              {pIdx < arr.length - 1 && (
                                <input 
                                  type="text" 
                                  className="border-b border-border bg-transparent px-2 py-1 w-32 focus:outline-none focus:border-primary"
                                  placeholder="..."
                                />
                              )}
                            </React.Fragment>
                          ))}
                        </div>
                      );
                    }
                    if (line.startsWith('---')) {
                      return <Separator key={i} className="my-6" />;
                    }
                    if (line.trim() === '') {
                      return <br key={i} />;
                    }
                    return <p key={i} className="mb-2">{line}</p>;
                  })}
              </div>
            </ScrollArea>
            
            {content.type === 'REFLECTION' && content.reflectionPrompts && (
              <div className="space-y-4 border-t border-border pt-4">
                <h3 className="font-bold text-foreground">Suas Reflexões</h3>
                {content.reflectionPrompts.map((prompt, idx) => (
                  <div key={idx} className="space-y-2">
                    <p className="text-sm text-muted-foreground">{prompt}</p>
                    <Textarea 
                      placeholder="Escreva sua reflexão..."
                      className="min-h-[100px]"
                      value={reflectionText}
                      onChange={(e) => setReflectionText(e.target.value)}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        );
        
      default:
        return <p>Tipo de conteúdo não suportado</p>;
    }
  };
  
  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <div className="flex items-center gap-2 mb-2">
          <Badge variant="outline" className="gap-1">
            {CONTENT_ICONS[content.type]}
            {content.type === 'VIDEO' && 'Vídeo'}
            {content.type === 'ARTICLE' && 'Artigo'}
            {content.type === 'QUIZ' && 'Quiz'}
            {content.type === 'EXERCISE' && 'Exercício'}
            {content.type === 'REFLECTION' && 'Reflexão'}
          </Badge>
          <Badge variant="outline" className="gap-1">
            <Clock className="h-3 w-3" />
            {content.duration}
          </Badge>
          <Badge variant="outline" className="gap-1 text-xp border-xp/30">
            <Zap className="h-3 w-3" />
            {content.xpReward} XP
          </Badge>
        </div>
        <CardTitle>{content.title}</CardTitle>
        <CardDescription>{content.description}</CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {renderContent()}
        
        <Separator />
        
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            {isCompleted ? (
              <span className="flex items-center gap-1 text-perma-m">
                <CheckCircle className="h-4 w-4" />
                Conteúdo concluído!
              </span>
            ) : (
              `Ganhe ${content.xpReward} XP ao concluir`
            )}
          </div>
          
          <Button 
            onClick={() => onComplete()}
            disabled={isCompleted || isSubmitting || (content.type === 'QUIZ' && !quizSubmitted)}
            className="gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Salvando...
              </>
            ) : isCompleted ? (
              <>
                <CheckCircle className="h-4 w-4" />
                Concluído
              </>
            ) : (
              <>
                Marcar como Concluído
                <ChevronRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

// ============================================
// MAIN ACADEMIA COMPONENT
// ============================================
const Academia: React.FC = () => {
  const { courseId, moduleId } = useParams();
  
  if (courseId && moduleId) {
    return <ModuleDetail courseId={courseId} moduleId={moduleId} />;
  }
  
  if (courseId) {
    return <CourseDetail courseId={courseId} />;
  }
  
  return <CourseCatalog />;
};

export default Academia;
