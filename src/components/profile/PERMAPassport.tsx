import React, { useRef } from 'react';
import html2canvas from 'html2canvas';
import { Button } from '@/components/ui/button';
import { Share2, Download } from 'lucide-react';
import { useProductAnalytics } from '@/hooks/useProductAnalytics';

interface PassportProps {
  userName: string;
  userId: string;
  permaScores: Record<string, number>;
  level: number;
  levelTitle: string;
  streak: number;
  overallScore: number;
  trigger?: string;
}

const PERMA_COLORS: Record<string, string> = {
  P: '#F59E0B', E: '#10B981', R: '#3B82F6', M: '#8B5CF6', A: '#EC4899', V: '#EF4444'
};

const PERMA_LABELS: Record<string, string> = {
  P: 'Positivas', E: 'Engajamento', R: 'Relacionamentos', M: 'Significado', A: 'Realização', V: 'Vitalidade'
};

export const PERMAPassport: React.FC<PassportProps> = ({ userName, userId, permaScores, level, levelTitle, streak, overallScore, trigger }) => {
  const passportRef = useRef<HTMLDivElement>(null);
  const { trackEvent } = useProductAnalytics();

  const generateCanvas = async () => {
    if (!passportRef.current) return null;
    return html2canvas(passportRef.current, { scale: 2, useCORS: true, backgroundColor: null, width: 540, height: 540 });
  };

  const handleDownload = async () => {
    const canvas = await generateCanvas();
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `perma-passport-${userName.toLowerCase().replace(/\s/g, '-')}.png`;
    link.href = canvas.toDataURL('image/png', 0.95);
    link.click();
    trackEvent('perma_passport_downloaded', { trigger });
  };

  const handleShare = async () => {
    const canvas = await generateCanvas();
    if (!canvas) return handleDownload();
    canvas.toBlob(async (blob) => {
      if (!blob) return handleDownload();
      const file = new File([blob], 'perma-passport.png', { type: 'image/png' });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({
            title: 'Meu Perfil de Bem-Estar PERMA',
            text: `Descobri meu perfil de bem-estar! Score: ${overallScore.toFixed(1)}/10 🌟`,
            url: `${window.location.origin}/?ref=${userId}`,
            files: [file]
          });
          trackEvent('perma_passport_shared', { method: 'web_share_api', trigger });
        } catch { handleDownload(); }
      } else {
        handleDownload();
      }
    }, 'image/png', 0.95);
  };

  // Radar SVG points
  const factors = ['P', 'E', 'R', 'M', 'A', 'V'];
  const center = 160;
  const maxR = 110;
  const radarPoints = factors.map((f, i) => {
    const angle = (Math.PI * 2 * i) / factors.length - Math.PI / 2;
    const val = (permaScores[f] || 0) / 10;
    return { x: center + Math.cos(angle) * maxR * val, y: center + Math.sin(angle) * maxR * val, label: PERMA_LABELS[f], score: permaScores[f] || 0, color: PERMA_COLORS[f] };
  });
  const radarPath = radarPoints.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ') + 'Z';

  return (
    <div>
      {/* Hidden render target for html2canvas */}
      <div ref={passportRef} style={{ width: 540, height: 540, background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)', borderRadius: 24, padding: 32, display: 'flex', flexDirection: 'column', position: 'absolute', left: -9999, fontFamily: 'system-ui, sans-serif' }} aria-hidden="true">
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <div style={{ color: '#fff', fontSize: 20, fontWeight: 700 }}>🌸 Game da Felicidade</div>
          <div style={{ background: 'rgba(139,92,246,0.3)', color: '#C4B5FD', padding: '4px 12px', borderRadius: 999, fontSize: 13, fontWeight: 600 }}>Nv. {level} — {levelTitle}</div>
        </div>
        <div style={{ color: '#94A3B8', fontSize: 14, marginBottom: 16 }}>{userName} • 🔥 {streak} dias de streak</div>

        {/* Radar Chart SVG */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
          <svg width={320} height={320} viewBox="0 0 320 320">
            {/* Grid circles */}
            {[0.25, 0.5, 0.75, 1].map(r => (
              <circle key={r} cx={center} cy={center} r={maxR * r} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={1} />
            ))}
            {/* Axis lines */}
            {factors.map((_, i) => {
              const angle = (Math.PI * 2 * i) / factors.length - Math.PI / 2;
              return <line key={i} x1={center} y1={center} x2={center + Math.cos(angle) * maxR} y2={center + Math.sin(angle) * maxR} stroke="rgba(255,255,255,0.15)" />;
            })}
            {/* Data polygon */}
            <path d={radarPath} fill="rgba(139,92,246,0.25)" stroke="#8B5CF6" strokeWidth={2.5} />
            {/* Labels & dots */}
            {radarPoints.map((p, i) => {
              const angle = (Math.PI * 2 * i) / factors.length - Math.PI / 2;
              const lx = center + Math.cos(angle) * (maxR + 22);
              const ly = center + Math.sin(angle) * (maxR + 22);
              return (
                <g key={i}>
                  <circle cx={p.x} cy={p.y} r={4} fill={p.color} />
                  <text x={lx} y={ly} textAnchor="middle" dominantBaseline="central" fill="#E2E8F0" fontSize={11} fontWeight={600}>{factors[i]}: {p.score.toFixed(1)}</text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Score bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 'auto' }}>
          <div style={{ flex: 1, height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
            <div style={{ width: `${(overallScore / 10) * 100}%`, height: '100%', borderRadius: 4, background: 'linear-gradient(90deg, #8B5CF6, #EC4899)' }} />
          </div>
          <div style={{ color: '#fff', fontWeight: 700, fontSize: 18 }}>{overallScore.toFixed(1)}<span style={{ fontSize: 12, color: '#94A3B8' }}>/10</span></div>
        </div>
        <div style={{ color: '#64748B', fontSize: 11, marginTop: 8, textAlign: 'center' }}>gamedafelicidade.com.br • Descubra seu perfil de bem-estar</div>
      </div>

      {/* Visible share buttons */}
      <div className="flex gap-3">
        <Button onClick={handleShare} className="flex-1" size="sm">
          <Share2 className="h-4 w-4 mr-2" />Compartilhar PERMA Passport
        </Button>
        <Button variant="outline" size="sm" onClick={handleDownload}>
          <Download className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};
