import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export const IAMentoraBanner: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="rounded-2xl border border-border bg-gradient-to-r from-card via-accent/5 to-card p-5 mb-6 flex flex-col sm:flex-row items-center gap-4">
      <div className="w-14 h-14 rounded-2xl bg-primary/15 flex items-center justify-center shrink-0">
        <Sparkles className="h-7 w-7 text-primary animate-pulse" />
      </div>

      <div className="flex-1 text-center sm:text-left">
        <Badge variant="outline" className="text-[10px] border-primary/30 text-primary mb-1">
          🎓 IA Mentora + Academia = Aprendizagem Completa
        </Badge>
        <h3 className="text-sm font-bold text-foreground">
          Transforme teoria em prática com a AlegrIA
        </h3>
        <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
          Cada módulo que você estuda ganha uma camada extra de profundidade: flashcards com repetição
          espaçada, simulações de decisão reais e trilhas de 90 dias geradas pela sua IA Mentora pessoal.
        </p>
        <div className="flex flex-wrap gap-1 mt-2 justify-center sm:justify-start">
          {['Quiz', 'Flashcards', 'VideoLab', 'Simulador', 'Poesia', 'Debate', 'Co-design'].map(d => (
            <span key={d} className="text-[9px] px-1.5 py-0.5 bg-secondary rounded text-muted-foreground border border-border">
              {d}
            </span>
          ))}
        </div>
      </div>

      <Button
        size="sm"
        onClick={() => navigate('/ia-mentora')}
        className="gap-1.5 shrink-0"
      >
        <Sparkles className="h-3.5 w-3.5" />
        Aprofundar →
      </Button>
    </div>
  );
};
