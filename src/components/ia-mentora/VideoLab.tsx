// ============================================
// VideoLab Premium — TED Embed + Quiz + Prática + CTA Bem-Estar TV
// ============================================

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useGamification } from '@/contexts/GamificationContext';
import { TED_VIDEOS, TEDVideo } from '@/lib/bemestartv-data';
import { PERMA_CONFIG } from '@/lib/gamification-data';
import { CelebrationParticles } from '@/components/checkin/CelebrationParticles';
import {
  Play, Tv, CheckCircle, ArrowRight, Sparkles, Clock,
  Lightbulb, Zap, Trophy, ExternalLink
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { onActivateKey } from "@/lib/a11y/activate-on-key";

interface VideoLabProps {
  currentModule: string; // 'P'|'E'|'R'|'M'|'A'|'V'
  userName: string;
  onComplete: (xp: number) => void;
}

type Stage = 'select' | 'intro' | 'watching' | 'quiz' | 'practice' | 'complete';

const PILLAR_LABELS: Record<string, string> = {
  P: 'Emoções Positivas', E: 'Engajamento', R: 'Relacionamentos',
  M: 'Significado', A: 'Realização', V: 'Vitalidade',
};

export const VideoLab: React.FC<VideoLabProps> = ({ currentModule, userName, onComplete }) => {
  const [stage, setStage] = useState<Stage>('select');
  const [selectedVideo, setSelectedVideo] = useState<TEDVideo | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [practiceNote, setPracticeNote] = useState('');
  const [totalXp, setTotalXp] = useState(0);
  const { addXp } = useGamification();
  const navigate = useNavigate();

  const pillarName = PILLAR_LABELS[currentModule] || 'Engajamento';
  const pillarConfig = PERMA_CONFIG[currentModule];

  const filteredVideos = useMemo(() =>
    TED_VIDEOS.filter(v => (v.categories as readonly string[]).includes(currentModule)).slice(0, 4),
    [currentModule]
  );

  const handleSelectVideo = (video: TEDVideo) => {
    setSelectedVideo(video);
    setStage('intro');
  };

  const handleWatchDone = () => {
    if (!selectedVideo) return;
    const xp = selectedVideo.xpReward.watch;
    addXp(xp, 'VideoLab: ' + selectedVideo.title);
    setTotalXp(prev => prev + xp);
    toast.success(`+${xp} IFT por assistir!`);
    setStage('quiz');
  };

  const handleQuizSubmit = () => {
    if (!selectedVideo) return;
    setQuizSubmitted(true);
    const correct = selectedVideo.quiz.filter((q, i) => quizAnswers[i] === q.correctIndex).length;
    const xp = Math.round((correct / selectedVideo.quiz.length) * selectedVideo.xpReward.quiz);
    addXp(xp, 'VideoLab Quiz');
    setTotalXp(prev => prev + xp);
    toast.success(`Quiz: ${correct}/${selectedVideo.quiz.length} · +${xp} IFT`);
    setTimeout(() => setStage('practice'), 1500);
  };

  const handleAcceptPractice = () => {
    if (!selectedVideo) return;
    const xp = selectedVideo.practice.xp;
    addXp(xp, 'Prática: ' + selectedVideo.practice.title);
    setTotalXp(prev => prev + xp);
    setStage('complete');
    onComplete(totalXp + xp);
  };

  // STAGE: SELECT
  if (stage === 'select') {
    return (
      <div className="space-y-4 animate-fade-in py-4 max-w-2xl mx-auto">
        <div className="flex items-center gap-2">
          <Play className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-bold text-foreground">🎬 VideoLab — {pillarName}</h2>
        </div>
        <p className="text-sm text-muted-foreground">Escolha um vídeo TED para começar sua jornada de aprendizagem</p>

        {/* CTA Bem-Estar TV */}
        <div className="bg-gradient-to-r from-primary/15 to-accent/10 border border-primary/30 rounded-2xl p-4 flex items-center gap-3">
          <Tv className="h-5 w-5 text-primary shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-bold text-foreground">📺 Explorar toda a Bem-Estar TV</p>
            <p className="text-xs text-muted-foreground">45+ vídeos TED organizados por pilar PERMA+V com quiz e prática</p>
          </div>
          <Button size="sm" variant="outline" onClick={() => navigate('/bemestartv')} className="shrink-0">
            Abrir Bem-Estar TV →
          </Button>
        </div>

        {/* Video Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filteredVideos.map(video => (
            <div
              key={video.id}
              onClick={() => handleSelectVideo(video)}
              role="button"
              tabIndex={0}
              onKeyDown={onActivateKey(() => handleSelectVideo(video))}
              className="cursor-pointer group rounded-2xl border border-border bg-card hover:border-primary/40 hover:bg-primary/5 transition-all p-3 flex gap-3"
            >
              <div className="w-24 h-16 rounded-xl bg-secondary shrink-0 relative overflow-hidden">
                <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Play className="h-5 w-5 text-white" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-foreground line-clamp-2">{video.title}</p>
                <p className="text-xs text-muted-foreground">{video.speaker}</p>
                <div className="flex gap-1 mt-1">
                  {pillarConfig && <Badge className={cn("text-[9px]", pillarConfig.bgColor, pillarConfig.color)}>{currentModule}</Badge>}
                  <Badge variant="outline" className="text-[9px]">{video.duration} min</Badge>
                </div>
                <p className="text-xs text-primary font-bold mt-0.5">+{video.xpReward.watch + video.xpReward.quiz + video.xpReward.practice} IFT</p>
              </div>
            </div>
          ))}
        </div>

        {filteredVideos.length === 0 && (
          <p className="text-center text-sm text-muted-foreground py-8">Nenhum vídeo encontrado para o pilar {pillarName}.</p>
        )}
      </div>
    );
  }

  if (!selectedVideo) return null;

  // STAGE: INTRO
  if (stage === 'intro') {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-xl mx-auto space-y-4 py-4">
        <div className="rounded-2xl overflow-hidden border border-border">
          <img src={selectedVideo.thumbnail} alt={selectedVideo.title} className="w-full h-48 object-cover" />
          <div className="p-4">
            {pillarConfig && <Badge className={cn("text-[10px] mb-2", pillarConfig.bgColor, pillarConfig.color)}>{pillarName}</Badge>}
            <h2 className="text-xl font-bold text-foreground">{selectedVideo.title}</h2>
            <p className="text-xs text-muted-foreground mt-1">{selectedVideo.speaker} · {selectedVideo.duration} min</p>
          </div>
        </div>

        <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 italic text-sm text-muted-foreground">
          {selectedVideo.summary}
        </div>

        <div className="bg-card border border-border rounded-xl p-3 flex items-start gap-2">
          <Lightbulb className="h-4 w-4 text-primary mt-0.5 shrink-0" />
          <p className="text-sm text-foreground">{selectedVideo.keyInsight}</p>
        </div>

        <Button size="lg" className="w-full gap-2" onClick={() => setStage('watching')}>
          Assistir Agora (+{selectedVideo.xpReward.watch} IFT) ▶
        </Button>
        <p className="text-xs text-muted-foreground text-center">📌 Dica: ative as legendas em PT-BR no player TED</p>
      </motion.div>
    );
  }

  // STAGE: WATCHING
  if (stage === 'watching') {
    const embedSrc = selectedVideo.tedSlug
      ? `https://embed.ted.com/talks/${selectedVideo.tedSlug}?language=pt-br`
      : `https://www.youtube.com/embed/${selectedVideo.youtubeId}`;

    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 max-w-2xl mx-auto py-4">
        <div className="rounded-2xl overflow-hidden border border-border bg-black">
          <div className="relative" style={{ paddingBottom: '56.25%' }}>
            <iframe
              src={embedSrc}
              className="absolute inset-0 w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title={selectedVideo.title}
            />
          </div>
        </div>
        <p className="text-xs text-muted-foreground text-center">Assista até o final para ir ao quiz</p>
        <Button variant="outline" size="lg" className="w-full" onClick={handleWatchDone}>
          Já assisti! Ir para o Quiz →
        </Button>
      </motion.div>
    );
  }

  // STAGE: QUIZ
  if (stage === 'quiz') {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-xl mx-auto space-y-4 py-4">
        <h3 className="text-lg font-bold text-foreground">🎯 Quiz — {selectedVideo.title}</h3>
        <Progress value={quizSubmitted ? 100 : (Object.keys(quizAnswers).length / selectedVideo.quiz.length) * 100} className="h-1.5" />

        {selectedVideo.quiz.map((q, qi) => (
          <div key={qi} className="bg-card border border-border rounded-xl p-4 space-y-3">
            <p className="text-sm font-semibold text-foreground">{qi + 1}. {q.question}</p>
            <div className="grid gap-2">
              {q.choices.map((choice, ci) => {
                const isSelected = quizAnswers[qi] === ci;
                const isCorrect = ci === q.correctIndex;
                const showResult = quizSubmitted;
                return (
                  <button
                    key={ci}
                    onClick={() => !quizSubmitted && setQuizAnswers(prev => ({ ...prev, [qi]: ci }))}
                    disabled={quizSubmitted}
                    className={cn(
                      "text-left p-3 rounded-lg border text-sm transition-all",
                      showResult && isCorrect && "border-green-500/50 bg-green-500/10",
                      showResult && isSelected && !isCorrect && "border-red-500/50 bg-red-500/10",
                      !showResult && isSelected && "border-primary/50 bg-primary/10",
                      !showResult && !isSelected && "border-border hover:border-primary/30",
                    )}
                  >
                    <span className="font-mono text-xs mr-2">{String.fromCharCode(65 + ci)}.</span>
                    {choice}
                  </button>
                );
              })}
            </div>
            {quizSubmitted && (
              <p className="text-xs italic text-muted-foreground bg-secondary/50 rounded-lg p-2">
                💡 {q.explanation}
              </p>
            )}
          </div>
        ))}

        {!quizSubmitted && (
          <Button
            className="w-full"
            disabled={Object.keys(quizAnswers).length < selectedVideo.quiz.length}
            onClick={handleQuizSubmit}
          >
            Verificar Respostas
          </Button>
        )}
      </motion.div>
    );
  }

  // STAGE: PRACTICE
  if (stage === 'practice') {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-md mx-auto space-y-4 py-4">
        <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-5">
          <h3 className="text-lg font-bold text-foreground">🔓 Prática Desbloqueada: {selectedVideo.practice.title}</h3>
          <div className="flex items-center gap-2 mt-2">
            <Badge variant="outline" className="text-[10px] gap-1"><Clock className="h-3 w-3" />{selectedVideo.practice.duration}</Badge>
            <Badge variant="outline" className="text-[10px] gap-1"><Zap className="h-3 w-3" />+{selectedVideo.practice.xp} IFT</Badge>
          </div>

          <ol className="mt-4 space-y-2">
            {selectedVideo.practice.steps.map((step, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                <CheckCircle className="h-4 w-4 text-green-400 mt-0.5 shrink-0" />
                {step}
              </li>
            ))}
          </ol>

          <Textarea
            value={practiceNote}
            onChange={e => setPracticeNote(e.target.value)}
            placeholder={selectedVideo.practice.evidencePrompt}
            className="mt-4 min-h-[80px]"
          />
          <p className="text-[10px] text-muted-foreground mt-1">🛡️ Privacidade por design: seu relato fica apenas com você.</p>

          <Button size="lg" className="w-full mt-4 gap-1.5" onClick={handleAcceptPractice}>
            <Sparkles className="h-4 w-4" />
            Aceito o Desafio! (+{selectedVideo.practice.xp} IFT)
          </Button>

          <Button variant="outline" size="sm" className="w-full mt-2 gap-2" onClick={() => navigate('/bemestartv')}>
            📺 Ver mais vídeos na Bem-Estar TV
          </Button>
        </div>
      </motion.div>
    );
  }

  // STAGE: COMPLETE
  return (
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-md mx-auto py-8 space-y-6">
      <CelebrationParticles />
      <Trophy className="h-16 w-16 text-xp mx-auto" />
      <h2 className="text-2xl font-bold text-foreground">VideoLab Completo! 🎉</h2>
      <div className="bg-card border border-border rounded-2xl p-4 space-y-2">
        <div className="flex justify-between text-sm"><span className="text-muted-foreground">Assistido</span><span className="font-bold text-xp">+{selectedVideo.xpReward.watch} IFT</span></div>
        <div className="flex justify-between text-sm"><span className="text-muted-foreground">Quiz</span><span className="font-bold text-xp">+quiz IFT</span></div>
        <div className="flex justify-between text-sm"><span className="text-muted-foreground">Prática</span><span className="font-bold text-xp">+{selectedVideo.practice.xp} IFT</span></div>
        <div className="flex justify-between text-sm border-t border-border pt-2 mt-2"><span className="font-bold text-foreground">Total</span><span className="font-bold text-xp text-lg">+{totalXp} IFT</span></div>
      </div>

      <div className="flex flex-col gap-2">
        <Button onClick={() => { setStage('select'); setSelectedVideo(null); setQuizAnswers({}); setQuizSubmitted(false); setTotalXp(0); }}>
          Próximo Vídeo do Pilar {currentModule} →
        </Button>
        <Button variant="outline" className="gap-2" onClick={() => navigate('/bemestartv')}>
          <Tv className="h-4 w-4" /> 📺 Explorar Bem-Estar TV completa
        </Button>
        <p className="text-[10px] text-muted-foreground">45+ vídeos organizados por pilar PERMA+V com quiz e prática guiada</p>
      </div>
    </motion.div>
  );
};
