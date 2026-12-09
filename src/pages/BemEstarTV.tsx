import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, X, Tv, Search, Plus, CheckCircle, Trophy, Sparkles, 
  Lightbulb, HelpCircle, Target, Clock, Star, Zap, ChevronRight,
  Award, Brain, GraduationCap
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { useGamification } from '@/contexts/GamificationContext';
import { TED_VIDEOS, TEDVideo, TV_LABELS, getTotalXP } from '@/lib/bemestartv-data';
import { VideoThumbnail } from '@/components/tv/VideoThumbnail';
import { VideoLearningTools, scheduleRecall, getPendingRecallCount } from '@/components/tv/VideoLearningTools';

// ============================================
// VIDEO MODAL COMPONENT - Premium Interactive
// ============================================
interface VideoModalProps {
  video: TEDVideo | null;
  isOpen: boolean;
  onClose: () => void;
}

const VideoModal: React.FC<VideoModalProps> = ({ video, isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'watch' | 'quiz' | 'practice' | 'learn'>('watch');
  const [showCaptionsTip, setShowCaptionsTip] = useState(true);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [revealedHints, setRevealedHints] = useState<Set<number>>(new Set());
  const [practiceAccepted, setPracticeAccepted] = useState(false);
  
  const { addXp } = useGamification();

  if (!video) return null;

  const handleQuizAnswer = (questionIndex: number, choiceIndex: number) => {
    if (quizSubmitted) return;
    setQuizAnswers(prev => ({ ...prev, [questionIndex]: choiceIndex }));
  };

  const handleSubmitQuiz = async () => {
    setQuizSubmitted(true);
    const correctCount = video.quiz.filter((q, i) => quizAnswers[i] === q.correctIndex).length;
    const isPerfect = correctCount === video.quiz.length;
    const xpEarned = isPerfect ? video.xpReward.quiz + 50 : video.xpReward.quiz;
    await addXp(xpEarned, `Quiz: ${video.title}`);
    // Agenda recall espaçado (SM-2) — qualidade proporcional ao acerto
    const ratio = correctCount / Math.max(1, video.quiz.length);
    const quality: 0 | 3 | 4 | 5 = ratio === 1 ? 5 : ratio >= 0.66 ? 4 : ratio >= 0.33 ? 3 : 0;
    scheduleRecall(video, quality);
  };

  const handleAcceptPractice = async () => {
    setPracticeAccepted(true);
    await addXp(video.practice.xp, `Prática: ${video.practice.title}`);
  };

  const revealHint = (index: number) => {
    setRevealedHints(prev => new Set([...prev, index]));
  };

  const resetModal = () => {
    setActiveTab('watch');
    setQuizAnswers({});
    setQuizSubmitted(false);
    setRevealedHints(new Set());
    setPracticeAccepted(false);
    setShowCaptionsTip(true);
  };

  const handleClose = () => {
    resetModal();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-6xl max-h-[95vh] overflow-hidden bg-card/98 backdrop-blur-2xl border-border/50 p-0">
        <div className="flex flex-col lg:flex-row h-full max-h-[90vh]">
          {/* Video Side */}
          <div className="lg:w-3/5 relative bg-black flex-shrink-0">
            {activeTab === 'watch' ? (
              <div className="relative aspect-video">
                <iframe
                  src={`https://www.youtube.com/embed/${video.youtubeId}?rel=0&modestbranding=1`}
                  title={video.title}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
                
                {/* Captions Tip */}
                <AnimatePresence>
                  {showCaptionsTip && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                      className="absolute bottom-4 left-4 right-4 bg-destructive/90 backdrop-blur-sm rounded-xl p-4"
                    >
                      <div className="flex items-start gap-3">
                        <Lightbulb className="w-5 h-5 text-destructive-foreground mt-0.5 flex-shrink-0" />
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-destructive-foreground">{TV_LABELS.captions_tip.title}</p>
                          <p className="text-xs text-destructive-foreground/80 mt-1">{TV_LABELS.captions_tip.body}</p>
                          <button 
                            onClick={() => setShowCaptionsTip(false)}
                            className="text-xs text-destructive-foreground/60 hover:text-destructive-foreground mt-2 underline"
                          >
                            Entendi, fechar
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="aspect-video relative">
                <div className="absolute inset-0">
                  <VideoThumbnail src={video.thumbnail} title={video.title} speaker={video.speaker} />
                </div>
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-20 h-20 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center mx-auto mb-4">
                      {activeTab === 'quiz' ? (
                        <HelpCircle className="w-10 h-10 text-white" />
                      ) : activeTab === 'practice' ? (
                        <Target className="w-10 h-10 text-white" />
                      ) : (
                        <GraduationCap className="w-10 h-10 text-white" />
                      )}
                    </div>
                    <p className="text-white text-lg font-medium">
                      {activeTab === 'quiz' ? 'Quiz do Vídeo' : activeTab === 'practice' ? 'Prática Interativa' : 'Aprendizagem Profunda'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Content Side */}
          <div className="lg:w-2/5 flex flex-col overflow-hidden">
            {/* Tabs Header */}
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)} className="flex flex-col h-full">
              <TabsList className="w-full rounded-none border-b border-border bg-card/50 p-0 h-12 flex-shrink-0">
                <TabsTrigger 
                  value="watch" 
                  className="flex-1 h-full rounded-none data-[state=active]:bg-secondary/50 data-[state=active]:border-b-2 data-[state=active]:border-primary gap-2"
                >
                  <Play className="w-4 h-4" />
                  ASSISTIR
                </TabsTrigger>
                <TabsTrigger 
                  value="quiz" 
                  className="flex-1 h-full rounded-none data-[state=active]:bg-secondary/50 data-[state=active]:border-b-2 data-[state=active]:border-primary gap-2"
                >
                  <HelpCircle className="w-4 h-4" />
                  QUIZ
                </TabsTrigger>
                <TabsTrigger 
                  value="practice" 
                  className="flex-1 h-full rounded-none data-[state=active]:bg-secondary/50 data-[state=active]:border-b-2 data-[state=active]:border-primary gap-2"
                >
                  <Target className="w-4 h-4" />
                  PRÁTICA
                </TabsTrigger>
                <TabsTrigger 
                  value="learn" 
                  className="flex-1 h-full rounded-none data-[state=active]:bg-secondary/50 data-[state=active]:border-b-2 data-[state=active]:border-primary gap-2"
                >
                  <GraduationCap className="w-4 h-4" />
                  APRENDER
                </TabsTrigger>
              </TabsList>

              {/* Tab Content */}
              <div className="flex-1 overflow-y-auto custom-scrollbar">
                <TabsContent value="watch" className="p-6 space-y-6 m-0">
                  <div>
                    <h2 className="text-2xl font-display font-bold">{video.title}</h2>
                    <p className="text-muted-foreground text-sm mt-1">{video.speaker}</p>
                  </div>

                  <p className="text-foreground/80 text-sm leading-relaxed">{video.summary}</p>

                  {/* Key Insight */}
                  <div className="bg-[hsl(var(--perma-p))]/10 border border-[hsl(var(--perma-p))]/30 rounded-xl p-4">
                    <p className="text-xs font-bold text-[hsl(var(--perma-p))] uppercase tracking-wider mb-2 flex items-center gap-2">
                      <Lightbulb className="w-4 h-4" />
                      FATO CHAVE
                    </p>
                    <p className="text-sm text-foreground/90 italic">"{video.keyInsight}"</p>
                  </div>

                  <Button 
                    onClick={() => setActiveTab('quiz')}
                    className="w-full bg-gradient-to-r from-primary to-accent hover:opacity-90"
                  >
                    {TV_LABELS.cta_done_go_quiz}
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </TabsContent>

                <TabsContent value="quiz" className="p-6 space-y-6 m-0">
                  {video.quiz.map((question, qIndex) => {
                    const isAnswered = quizAnswers[qIndex] !== undefined;
                    const isCorrect = quizSubmitted && quizAnswers[qIndex] === question.correctIndex;
                    const isWrong = quizSubmitted && isAnswered && !isCorrect;
                    const showHint = revealedHints.has(qIndex) || isWrong;

                    return (
                      <motion.div 
                        key={qIndex}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: qIndex * 0.1 }}
                        className="space-y-3"
                      >
                        <p className="font-medium text-sm">
                          <span className="text-primary font-bold">{qIndex + 1}.</span> {question.question}
                        </p>

                        <div className="space-y-2">
                          {question.choices.map((choice, cIndex) => {
                            const isSelected = quizAnswers[qIndex] === cIndex;
                            const isThisCorrect = question.correctIndex === cIndex;
                            
                            return (
                              <button
                                key={cIndex}
                                onClick={() => handleQuizAnswer(qIndex, cIndex)}
                                disabled={quizSubmitted}
                                className={cn(
                                  "w-full text-left p-3 rounded-lg border text-sm transition-all",
                                  !quizSubmitted && !isSelected && "bg-secondary/30 border-border hover:border-primary/50",
                                  !quizSubmitted && isSelected && "bg-primary/20 border-primary",
                                  quizSubmitted && isThisCorrect && "bg-emerald-500/20 border-emerald-500",
                                  quizSubmitted && isSelected && !isThisCorrect && "bg-destructive/20 border-destructive"
                                )}
                              >
                                {choice}
                              </button>
                            );
                          })}
                        </div>

                        {/* Hint */}
                        {!quizSubmitted && !showHint && (
                          <button 
                            onClick={() => revealHint(qIndex)}
                            className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1"
                          >
                            <Lightbulb className="w-3 h-3" />
                            Mostrar dica
                          </button>
                        )}
                        {showHint && (
                          <p className="text-xs text-[hsl(var(--perma-p))] italic bg-[hsl(var(--perma-p))]/10 p-2 rounded">
                            💡 {question.hint}
                          </p>
                        )}

                        {/* Explanation after submit */}
                        {quizSubmitted && (
                          <motion.p 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="text-xs text-muted-foreground bg-secondary/50 p-3 rounded-lg"
                          >
                            <strong>Explicação:</strong> {question.explanation}
                          </motion.p>
                        )}
                      </motion.div>
                    );
                  })}

                  {!quizSubmitted ? (
                    <Button 
                      onClick={handleSubmitQuiz}
                      disabled={Object.keys(quizAnswers).length !== video.quiz.length}
                      className="w-full bg-gradient-to-r from-primary to-accent hover:opacity-90"
                    >
                      {TV_LABELS.cta_check_answers}
                    </Button>
                  ) : (
                    <motion.div
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="text-center space-y-4"
                    >
                      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/20 text-emerald-400">
                        <CheckCircle className="w-5 h-5" />
                        <span className="font-bold">+{video.xpReward.quiz} XP</span>
                      </div>
                      <Button 
                        onClick={() => setActiveTab('practice')}
                        className="w-full bg-gradient-to-r from-emerald-500 to-accent hover:opacity-90"
                      >
                        Ir para Prática
                        <ChevronRight className="w-4 h-4 ml-2" />
                      </Button>
                    </motion.div>
                  )}
                </TabsContent>

                <TabsContent value="practice" className="p-6 space-y-6 m-0">
                  <div className="text-center">
                    <div className="w-16 h-16 rounded-full bg-[hsl(var(--perma-m))]/20 flex items-center justify-center mx-auto mb-4">
                      <Trophy className="w-8 h-8 text-[hsl(var(--perma-m))]" />
                    </div>
                    <h3 className="text-xl font-display font-bold">{video.practice.title}</h3>
                    <p className="text-muted-foreground text-sm mt-2">{video.summary.split('.')[0]}.</p>
                  </div>

                  <div className="bg-secondary/30 rounded-xl p-4 space-y-3">
                    {video.practice.steps.map((step, index) => (
                      <div key={index} className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold flex-shrink-0">
                          {index + 1}
                        </div>
                        <p className="text-sm text-foreground/80">{step}</p>
                      </div>
                    ))}
                  </div>

                  <div className="bg-secondary/20 rounded-xl p-4 border border-border/50">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Prompt de evidência:</p>
                    <p className="text-sm text-foreground/80 italic">{video.practice.evidencePrompt}</p>
                  </div>

                  {!practiceAccepted ? (
                    <Button 
                      onClick={handleAcceptPractice}
                      className="w-full bg-gradient-to-r from-emerald-500 to-[hsl(var(--perma-m))] hover:opacity-90 text-white"
                      size="lg"
                    >
                      <Sparkles className="w-5 h-5 mr-2" />
                      {TV_LABELS.cta_accept_practice}
                    </Button>
                  ) : (
                    <motion.div
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="text-center space-y-4"
                    >
                      <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-emerald-500/20 to-[hsl(var(--perma-m))]/20 text-emerald-400">
                        <Award className="w-6 h-6" />
                        <span className="text-lg font-bold">+{video.practice.xp} XP Conquistado!</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Parabéns! Continue sua jornada de bem-estar.
                      </p>
                      <Button onClick={handleClose} variant="outline" className="w-full">
                        {TV_LABELS.cta_close}
                      </Button>
                    </motion.div>
                  )}
                </TabsContent>

                <TabsContent value="learn" className="p-6 m-0">
                  <VideoLearningTools video={video} allVideos={TED_VIDEOS} />
                </TabsContent>
              </div>
            </Tabs>
          </div>
        </div>

        {/* Close button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/70 transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>
      </DialogContent>
    </Dialog>
  );
};

// ============================================
// VIDEO CARD COMPONENT
// ============================================
interface VideoCardProps {
  video: TEDVideo;
  onClick: () => void;
}

const VideoCard: React.FC<VideoCardProps> = ({ video, onClick }) => {
  return (
    <motion.div
      whileHover={{ scale: 1.03, y: -5 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="group cursor-pointer"
    >
      <div className="relative aspect-video rounded-xl overflow-hidden mb-3">
        <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-110">
          <VideoThumbnail src={video.thumbnail} title={video.title} speaker={video.speaker} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />
        
        {/* Duration badge */}
        <div className="absolute bottom-2 right-2 px-2 py-1 rounded bg-black/70 text-white text-xs font-medium flex items-center gap-1">
          <Clock className="w-3 h-3" />
          {video.duration} min
        </div>

        {/* Play overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
            <Play className="w-7 h-7 text-white fill-white" />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="space-y-2">
        <Badge variant="secondary" className="text-[10px] uppercase tracking-wider bg-primary/20 text-primary border-0">
          Lote {video.lote}
        </Badge>
        <h3 className="font-display font-bold text-sm line-clamp-2 group-hover:text-primary transition-colors">
          {video.title}
        </h3>
        <p className="text-xs text-muted-foreground">{video.speaker}</p>
        <div className="flex items-center gap-1 text-[hsl(var(--xp-gold))]">
          <Zap className="w-3 h-3" />
          <span className="text-xs font-medium">+{getTotalXP(video)} XP</span>
        </div>
      </div>
    </motion.div>
  );
};

// ============================================
// HERO SECTION
// ============================================
const HeroSection: React.FC<{ video: TEDVideo; onWatch: () => void }> = ({ video, onWatch }) => {
  return (
    <div className="relative h-[400px] md:h-[500px] rounded-2xl overflow-hidden mb-8">
      {/* Background */}
      <div className="absolute inset-0">
        <VideoThumbnail src={video.thumbnail} title={video.title} speaker={video.speaker} />
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />

      {/* Content */}
      <div className="relative z-10 h-full flex flex-col justify-end p-8 max-w-2xl">
        <Badge className="w-fit mb-4 bg-secondary/80 text-foreground border-0">
          Estreia da Temporada
        </Badge>
        
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl md:text-5xl font-display font-bold mb-4"
        >
          {video.title}
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-foreground/80 text-sm md:text-base mb-6 line-clamp-3"
        >
          {video.summary}
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex gap-3"
        >
          <Button 
            onClick={onWatch}
            size="lg" 
            className="bg-white text-black hover:bg-white/90"
          >
            <Play className="w-5 h-5 mr-2 fill-black" />
            {TV_LABELS.cta_watch_now}
          </Button>
          <Button size="lg" variant="outline" className="border-white/30 hover:bg-white/10">
            <Plus className="w-5 h-5 mr-2" />
            {TV_LABELS.cta_my_list}
          </Button>
        </motion.div>
      </div>
    </div>
  );
};

// ============================================
// FILTER TABS
// ============================================
const FILTER_OPTIONS = [
  'Todos', 
  'Lote 1', 
  'Neurociência', 
  'Paradoxos',
  'P', 'E', 'R', 'M', 'A'
];

const FilterTabs: React.FC<{ 
  activeFilter: string; 
  onFilterChange: (filter: string) => void;
}> = ({ activeFilter, onFilterChange }) => {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar">
      {FILTER_OPTIONS.map(filter => (
        <button
          key={filter}
          onClick={() => onFilterChange(filter)}
          className={cn(
            "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all",
            activeFilter === filter
              ? "bg-primary text-primary-foreground"
              : "bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground"
          )}
        >
          {filter}
        </button>
      ))}
    </div>
  );
};

// ============================================
// MAIN PAGE COMPONENT
// ============================================
const BemEstarTV: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('Todos');
  const [selectedVideo, setSelectedVideo] = useState<TEDVideo | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [pendingRecall, setPendingRecall] = useState<number>(0);

  useEffect(() => {
    const refresh = () => setPendingRecall(getPendingRecallCount());
    refresh();
    window.addEventListener('tv:recall-updated', refresh);
    return () => window.removeEventListener('tv:recall-updated', refresh);
  }, []);

  const featuredVideo = TED_VIDEOS[0];

  const filteredVideos = useMemo(() => {
    let videos = TED_VIDEOS;

    // Apply filter
    if (activeFilter !== 'Todos') {
      if (activeFilter.startsWith('Lote')) {
        const lote = parseInt(activeFilter.replace('Lote ', ''));
        videos = videos.filter(v => v.lote === lote);
      } else {
        videos = videos.filter(v => (v.categories as readonly string[]).includes(activeFilter));
      }
    }

    // Apply search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      videos = videos.filter(v => 
        v.title.toLowerCase().includes(query) ||
        v.speaker.toLowerCase().includes(query) ||
        v.summary.toLowerCase().includes(query)
      );
    }

    return videos;
  }, [activeFilter, searchQuery]);

  const openVideoModal = (video: TEDVideo) => {
    setSelectedVideo(video);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen pb-24 md:pb-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <Tv className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold">Bem-Estar TV</h1>
            <p className="text-sm text-muted-foreground">Netflix da Psicologia Positiva</p>
          </div>
        </div>
      </div>

      {/* Recall banner */}
      {pendingRecall > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 flex items-center gap-3 rounded-xl border border-primary/30 bg-primary/[0.06] px-4 py-3"
          role="status"
        >
          <Brain className="w-4 h-4 text-primary shrink-0" />
          <p className="text-sm text-foreground flex-1">
            Você tem <strong>{pendingRecall} insight{pendingRecall > 1 ? 's' : ''}</strong> agendado{pendingRecall > 1 ? 's' : ''} para revisão hoje (SM-2).
          </p>
          <Badge variant="outline" className="text-[10px]">Recall espaçado</Badge>
        </motion.div>
      )}

      {/* Hero Section */}
      <HeroSection 
        video={featuredVideo} 
        onWatch={() => openVideoModal(featuredVideo)} 
      />

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Pesquisar palestrante ou tema..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-secondary/50 border-border"
          />
        </div>
        <FilterTabs activeFilter={activeFilter} onFilterChange={setActiveFilter} />
      </div>

      {/* Video Grid */}
      <motion.div 
        layout
        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6"
      >
        <AnimatePresence mode="popLayout">
          {filteredVideos.map((video, index) => (
            <motion.div
              key={video.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: index * 0.05 }}
            >
              <VideoCard 
                video={video} 
                onClick={() => openVideoModal(video)} 
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Empty State */}
      {filteredVideos.length === 0 && (
        <div className="text-center py-16">
          <Brain className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-display font-bold mb-2">Nenhum vídeo encontrado</h3>
          <p className="text-muted-foreground text-sm">
            Tente ajustar seus filtros ou termos de busca.
          </p>
        </div>
      )}

      {/* Video Modal */}
      <VideoModal 
        video={selectedVideo}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default BemEstarTV;
