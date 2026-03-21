import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, MessageCircle, ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export const IAMentoraCTA: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="rounded-2xl border border-primary/20 bg-gradient-to-r from-primary/10 via-accent/5 to-primary/10 p-5 mb-6 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />
      
      <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-primary/15 flex items-center justify-center shrink-0">
          <MessageCircle className="h-7 w-7 text-primary" />
        </div>

        <div className="flex-1">
          <Badge variant="outline" className="text-[10px] border-primary/30 text-primary mb-1">
            ✨ Sua Mentora Pessoal em Ciência da Felicidade
          </Badge>
          <h3 className="text-sm font-bold text-foreground">
            Quer aprofundar essa ferramenta com a AlegrIA?
          </h3>
          <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
            Cada ferramenta PERMA+V pode ser explorada em 10 dinâmicas diferentes: quiz adaptativo,
            flashcards com repetição espaçada, simulações de decisão, poesia pedagógica, debate
            socrático e muito mais.
          </p>
          <div className="flex flex-wrap gap-1 mt-2">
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
          Conversar com AlegrIA
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
};
