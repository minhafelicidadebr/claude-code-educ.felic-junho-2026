// ============================================
// VideoLab — TED + Quiz + Prática
// ============================================

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Video, ArrowRight, Loader2, CheckCircle2, Sparkles } from 'lucide-react';

interface VideoLabProps {
  currentModule: string;
  userName: string;
  onComplete: (xp: number) => void;
  onAskAI: (prompt: string) => void;
  aiResponse?: string;
}

interface VideoData {
  videoTitle: string;
  youtubeId: string;
  contextoPre: string;
}

type Stage = 'loading' | 'intro' | 'video' | 'complete';

export const VideoLab: React.FC<VideoLabProps> = ({
  currentModule, userName, onComplete, onAskAI, aiResponse
}) => {
  const [stage, setStage] = useState<Stage>('loading');
  const [videoData, setVideoData] = useState<VideoData | null>(null);

  useEffect(() => {
    const prompt = `Sugira um vídeo educativo do YouTube sobre "${currentModule}" para estudantes.
Responda SOMENTE em JSON puro:
{"videoTitle":"Título do vídeo","youtubeId":"ID_DO_YOUTUBE_11_CHARS","contextoPre":"2 frases motivacionais sobre por que assistir este vídeo"}`;
    onAskAI(prompt);
  }, []);

  useEffect(() => {
    if (!aiResponse || videoData) return;
    try {
      const match = aiResponse.match(/\{[\s\S]*\}/);
      if (match) {
        const parsed = JSON.parse(match[0]) as VideoData;
        setVideoData(parsed);
        setStage('intro');
      }
    } catch (e) {
      console.error('Failed to parse video JSON:', e);
    }
  }, [aiResponse]);

  if (stage === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4">
        <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 1.5, repeat: Infinity }}>
          <Video className="h-10 w-10 text-primary" />
        </motion.div>
        <p className="text-muted-foreground text-sm">Preparando VideoLab...</p>
      </div>
    );
  }

  if (!videoData) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-4 py-4">
      <Badge variant="outline" className="gap-1.5">
        <Video className="h-3 w-3" /> VideoLab · {currentModule}
      </Badge>

      {stage === 'intro' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
          <div className="bg-card border border-border rounded-2xl p-6 text-center">
            <h3 className="text-lg font-bold text-foreground mb-2">{videoData.videoTitle}</h3>
            <p className="text-sm text-muted-foreground mb-4">{videoData.contextoPre}</p>
            <Button onClick={() => setStage('video')} className="gap-1.5">
              Assistir Vídeo <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </motion.div>
      )}

      {stage === 'video' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
          <div className="aspect-video rounded-2xl overflow-hidden border border-border bg-black">
            <iframe
              src={`https://www.youtube.com/embed/${videoData.youtubeId}`}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title={videoData.videoTitle}
            />
          </div>
          <Button onClick={() => { setStage('complete'); onComplete(15); }} className="gap-1.5 w-full">
            <CheckCircle2 className="h-3.5 w-3.5" /> Já assisti, concluir (+15 XP)
          </Button>
        </motion.div>
      )}

      {stage === 'complete' && (
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-8 space-y-4">
          <Sparkles className="h-12 w-12 text-primary mx-auto" />
          <h3 className="text-lg font-bold text-foreground">VideoLab Completo! 🎉</h3>
          <p className="text-sm text-muted-foreground">
            Você ganhou <span className="font-bold text-xp">+15 XP</span> por assistir e refletir!
          </p>
        </motion.div>
      )}
    </div>
  );
};
