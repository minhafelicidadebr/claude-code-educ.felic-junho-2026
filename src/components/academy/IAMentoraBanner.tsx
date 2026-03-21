import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const ALEGRIA_AVATAR = 'https://static.wixstatic.com/media/575677_a70d7ed8054e4759a5620b12f422e1cb~mv2.png/v1/fill/w_648,h_648,al_c,lg_1,q_90,enc_avif,quality_auto/avatares%20AI%20(7).png';

const DYNAMICS = ['Quiz', 'Flashcards', 'VideoLab', 'Simulador', 'Poesia', 'Debate', 'Co-design'];

export const IAMentoraBanner: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="rounded-2xl border border-border bg-card p-5 relative overflow-hidden group hover:border-primary/25 transition-colors">
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/5 rounded-full blur-[60px] pointer-events-none group-hover:bg-primary/10 transition-colors" />

      <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <img
          src={ALEGRIA_AVATAR}
          alt="AlegrIA — Mentora de Ciência da Felicidade"
          className="w-14 h-14 rounded-2xl object-cover shrink-0 ring-2 ring-primary/15 group-hover:ring-primary/30 transition-all"
          loading="lazy"
        />

        <div className="flex-1 min-w-0">
          <Badge variant="outline" className="text-[10px] border-primary/25 text-primary mb-1.5">
            🎓 IA Mentora + Academia = Aprendizagem Completa
          </Badge>
          <h3 className="text-sm font-bold text-foreground leading-snug">
            Transforme teoria em prática com a AlegrIA
          </h3>
          <p className="text-xs text-muted-foreground mt-1 leading-relaxed line-clamp-2">
            Cada módulo que você estuda ganha uma camada extra de profundidade: flashcards com repetição
            espaçada, simulações de decisão reais e trilhas de 90 dias geradas pela sua IA Mentora pessoal.
          </p>
          <div className="flex flex-wrap gap-1 mt-2">
            {DYNAMICS.map(d => (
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
          Aprofundar
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
};
