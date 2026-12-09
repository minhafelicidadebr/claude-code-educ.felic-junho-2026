import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { TED_VIDEOS } from '@/lib/bemestartv-data';
import { PERMA_CONFIG } from '@/lib/gamification-data';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, ExternalLink, Tv, FlaskConical, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EvidenceExplorerProps {
  currentPillar?: 'P' | 'E' | 'R' | 'M' | 'A' | 'V';
  onNavigateBemEstarTV?: () => void;
}

const PILLAR_LABELS: Record<string, string> = {
  P: 'Emoções Positivas', E: 'Engajamento', R: 'Relacionamentos',
  M: 'Significado', A: 'Realização', V: 'Vitalidade',
};

export const EvidenceExplorer: React.FC<EvidenceExplorerProps> = ({
  currentPillar = 'P',
  onNavigateBemEstarTV,
}) => {
  const navigate = useNavigate();
  const [selectedPillar, setSelectedPillar] = useState<'ALL' | 'P' | 'E' | 'R' | 'M' | 'A' | 'V'>(currentPillar || 'ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const evidence = useMemo(() => {
    return TED_VIDEOS.map(v => ({
      id: v.id,
      title: v.title,
      speaker: v.speaker,
      type: 'video_ted' as const,
      permaFactors: v.categories.filter(c => 'PERMAV'.includes(c)) as ('P' | 'E' | 'R' | 'M' | 'A' | 'V')[],
      summary: v.summary,
      keyInsight: v.keyInsight,
      duration: v.duration,
      tedSlug: (v as { tedSlug?: string }).tedSlug,
      youtubeId: v.youtubeId,
      linkStatus: 'VERIFIED' as const,
    }));
  }, []);

  const filtered = useMemo(() => {
    return evidence.filter(e => {
      const pillarMatch = selectedPillar === 'ALL' || (e.permaFactors as readonly string[]).includes(selectedPillar);
      const searchMatch = !searchQuery ||
        e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.speaker.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.summary.toLowerCase().includes(searchQuery.toLowerCase());
      return pillarMatch && searchMatch;
    });
  }, [evidence, selectedPillar, searchQuery]);

  const pillars = ['ALL', 'P', 'E', 'R', 'M', 'A', 'V'] as const;

  return (
    <div className="space-y-4 py-4 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-2">
        <FlaskConical className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-bold text-foreground">
          Evidence Explorer
        </h2>
        <Badge variant="outline" className="text-[10px]">
          {filtered.length} evidências
        </Badge>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {pillars.map(p => {
          const isAll = p === 'ALL';
          const isActive = selectedPillar === p;
          const config = !isAll ? PERMA_CONFIG[p] : null;
          return (
            <Button
              key={p}
              variant={isActive ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedPillar(p)}
              className={cn('text-xs', !isActive && !isAll && config?.color)}
            >
              {isAll ? 'Todos' : p}
            </Button>
          );
        })}
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar por tema, autor..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Cards */}
      <div className="space-y-3">
        {filtered.map(item => (
          <div key={item.id} className="bg-card border border-border rounded-2xl p-4 hover:border-primary/30 transition-all">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-bold text-foreground line-clamp-2">{item.title}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">{item.speaker} · {item.duration} min</p>
              </div>
              <Badge variant="outline" className="text-[9px] text-green-400 border-green-400/30 shrink-0">
                <CheckCircle2 className="h-2.5 w-2.5 mr-1" />
                OPEN
              </Badge>
            </div>

            <div className="flex gap-1 mt-2">
              {item.permaFactors.map(f => {
                const cfg = PERMA_CONFIG[f];
                return cfg ? (
                  <Badge key={f} className={cn('text-[9px]', cfg.bgColor, cfg.color)}>
                    {f}
                  </Badge>
                ) : null;
              })}
            </div>

            <p className="text-xs text-muted-foreground line-clamp-2 mt-2">{item.summary}</p>

            <div className="bg-primary/10 rounded-lg p-2 text-xs text-primary italic mt-2">
              💡 {item.keyInsight}
            </div>

            <div className="flex gap-2 mt-3">
              {item.tedSlug && (
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs gap-1.5"
                  onClick={() => window.open(`https://www.ted.com/talks/${item.tedSlug}`, '_blank')}
                >
                  <ExternalLink className="h-3 w-3" /> Acessar TED
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="text-xs gap-1.5"
                onClick={() => navigate('/bemestartv')}
              >
                <Tv className="h-3 w-3" /> Assistir na Bem-Estar TV
              </Button>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12">
          <FlaskConical className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">Nenhuma evidência encontrada para este filtro.</p>
        </div>
      )}
    </div>
  );
};
