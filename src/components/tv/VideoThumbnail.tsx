/**
 * VideoThumbnail — Imagem robusta do TED com fallback em cascata.
 *
 * Cadeia:  maxresdefault → hqdefault → mqdefault → 0.jpg → SVG placeholder.
 * YouTube devolve um placeholder cinza 120×90 quando maxres não existe;
 * detectamos via `naturalWidth <= 120` e avançamos no fallback.
 *
 * Placeholder SVG é gerado a partir das iniciais do palestrante + tonalidade
 * derivada do título — visual coerente mesmo offline.
 */
import { useMemo, useState, useCallback } from 'react';
import { Play } from 'lucide-react';

interface Props {
  /** URL original (idealmente https://img.youtube.com/vi/{id}/maxresdefault.jpg). */
  src: string;
  /** Título do vídeo — usado no alt e no placeholder. */
  title: string;
  /** Nome do palestrante — usado nas iniciais do placeholder. */
  speaker?: string;
  className?: string;
  /** Renderiza um overlay com ícone de Play (útil em cards). */
  showPlayBadge?: boolean;
}

const QUALITY_CHAIN = ['maxresdefault', 'hqdefault', 'mqdefault', '0'] as const;

function extractYoutubeId(src: string): string | null {
  const m = src.match(/\/vi\/([^/]+)\//);
  return m?.[1] ?? null;
}

function initials(name?: string): string {
  if (!name) return 'TV';
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('') || 'TV';
}

/** Hash determinístico → matiz HSL estável por título. */
function hueFromString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h % 360;
}

export function VideoThumbnail({
  src,
  title,
  speaker,
  className = '',
  showPlayBadge = false,
}: Props) {
  const youtubeId = useMemo(() => extractYoutubeId(src), [src]);
  const [qualityIdx, setQualityIdx] = useState(0);
  const [failed, setFailed] = useState(false);

  const currentSrc = useMemo(() => {
    if (!youtubeId) return src;
    return `https://img.youtube.com/vi/${youtubeId}/${QUALITY_CHAIN[qualityIdx]}.jpg`;
  }, [youtubeId, qualityIdx, src]);

  const advance = useCallback(() => {
    setQualityIdx((i) => {
      if (i < QUALITY_CHAIN.length - 1) return i + 1;
      setFailed(true);
      return i;
    });
  }, []);

  const onLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    // YouTube serve um placeholder cinza 120×90 quando a qualidade pedida não existe.
    if (e.currentTarget.naturalWidth <= 120 && qualityIdx < QUALITY_CHAIN.length - 1) {
      advance();
    }
  }, [qualityIdx, advance]);

  if (failed) {
    const hue = hueFromString(title);
    const init = initials(speaker || title);
    return (
      <div
        role="img"
        aria-label={title}
        className={`relative w-full h-full overflow-hidden ${className}`}
        style={{
          background: `
            radial-gradient(at 30% 20%, hsl(${hue} 70% 45%) 0%, transparent 55%),
            radial-gradient(at 75% 80%, hsl(${(hue + 60) % 360} 65% 40%) 0%, transparent 60%),
            linear-gradient(135deg, hsl(${hue} 50% 22%), hsl(${(hue + 30) % 360} 60% 14%))
          `,
        }}
      >
        <div className="absolute inset-0 opacity-[0.18]" style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, hsl(0 0% 100% / 0.6) 1px, transparent 0)',
          backgroundSize: '14px 14px',
        }} />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center px-3">
            <div className="text-5xl font-display font-black text-white/95 drop-shadow-lg tracking-tight">
              {init}
            </div>
            <div className="mt-1 text-[10px] uppercase tracking-[0.18em] text-white/70">
              {speaker || 'Bem-Estar TV'}
            </div>
          </div>
        </div>
        {showPlayBadge && (
          <div className="absolute bottom-2 left-2 w-9 h-9 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center">
            <Play className="w-4 h-4 text-white fill-white" />
          </div>
        )}
      </div>
    );
  }

  return (
    <img
      src={currentSrc}
      alt={title}
      loading="lazy"
      onLoad={onLoad}
      onError={advance}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}

export default VideoThumbnail;
