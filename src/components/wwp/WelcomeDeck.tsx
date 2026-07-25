/**
 * WelcomeDeck · 5 slides 1920×1080 escalados, in-app.
 * Controles: setas, Space, ESC. Auto-play opcional.
 */
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Coins, ShieldCheck, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { WWP_DRIVERS } from '@/lib/wwp/drivers';
import { DriverIcon3D, toneFromDriverGradient } from './DriverIcon3D';
import { MaestroAvatar } from './MaestroAvatar';

const SLIDE_W = 1920;
const SLIDE_H = 1080;

function ScaledStage({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    function update() {
      const el = ref.current;
      if (!el) return;
      const w = el.clientWidth;
      const h = el.clientHeight;
      setScale(Math.min(w / SLIDE_W, h / SLIDE_H));
    }
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return (
    <div ref={ref} className="relative w-full h-full overflow-hidden bg-black">
      <div
        className="slide-content absolute"
        style={{
          width: SLIDE_W,
          height: SLIDE_H,
          left: '50%',
          top: '50%',
          marginLeft: -SLIDE_W / 2,
          marginTop: -SLIDE_H / 2,
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
        }}
      >
        {children}
      </div>
    </div>
  );
}

// ── Slide 1: Manifesto ──
function SlideManifesto() {
  return (
    <div className="w-full h-full relative aurora-bg flex flex-col items-center justify-center p-32">
      <div className="text-center">
        <div className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-amber-500/20 border border-amber-300/40 mb-12">
          <span className="text-amber-300 text-2xl">✦</span>
          <span className="text-amber-100 text-2xl tracking-[0.25em] uppercase font-medium">Manifesto</span>
        </div>
        <h1 className="text-[180px] font-bold leading-[0.9] tracking-tight text-white">
          Florescer
        </h1>
        <h2
          className="text-[180px] font-bold leading-[0.9] tracking-tight bg-clip-text text-transparent"
          style={{
            backgroundImage:
              'linear-gradient(120deg, hsl(180 75% 60%), hsl(45 95% 65%) 60%, hsl(180 75% 60%))',
          }}
        >
          no Trabalho
        </h2>
        <p className="text-4xl text-white/80 mt-12 italic">
          "Pequenos passos, grandes sistemas."
        </p>
      </div>
      <div className="absolute bottom-16 left-0 right-0 flex items-center justify-between px-32">
        <p className="text-white/60 text-2xl tracking-wider">Game da Felicidade · 2026</p>
        <p className="text-white/60 text-2xl tracking-wider">Oxford × Indeed · método validado</p>
      </div>
    </div>
  );
}

// ── Slide 2: O Problema ──
function SlideProblema() {
  return (
    <div className="w-full h-full bg-gradient-to-br from-[#0a1628] via-[#0e2235] to-[#0a1628] flex flex-col justify-center px-32 py-24">
      <p className="text-amber-300 uppercase text-2xl tracking-[0.25em] font-bold mb-8">A urgência</p>
      <h2 className="text-7xl font-bold text-white leading-tight max-w-4xl mb-16">
        1 em 5 trabalhadores está em sofrimento psíquico hoje.
      </h2>
      <div className="grid grid-cols-3 gap-12 max-w-6xl">
        <div className="border-l-4 border-rose-400 pl-8">
          <p className="text-7xl font-bold text-rose-300">+38%</p>
          <p className="text-2xl text-white/70 mt-2">de afastamentos por causas psicossociais (2019→2024)</p>
        </div>
        <div className="border-l-4 border-amber-400 pl-8">
          <p className="text-7xl font-bold text-amber-300">R$ 4 tri</p>
          <p className="text-2xl text-white/70 mt-2">custo global anual de baixo bem-estar (OMS, 2022)</p>
        </div>
        <div className="border-l-4 border-emerald-400 pl-8">
          <p className="text-7xl font-bold text-emerald-300">NR-1</p>
          <p className="text-2xl text-white/70 mt-2">risco psicossocial obrigatório no GRO/PGR (MTE, 2026)</p>
        </div>
      </div>
      <p className="text-3xl text-white/70 mt-16 max-w-5xl italic">
        "Bem-estar deixou de ser benefício. É infraestrutura — e agora, conformidade."
      </p>
    </div>
  );
}

// ── Slide 3: Os 12 Caminhos (constelação) ──
function SlideCaminhos() {
  const cx = SLIDE_W / 2;
  const cy = SLIDE_H / 2 + 40;
  const rOrbit = 380;
  return (
    <div className="w-full h-full bg-gradient-to-br from-[#0a2027] via-[#0d2530] to-[#0a2027] relative overflow-hidden">
      <div className="absolute top-24 left-0 right-0 text-center">
        <p className="text-amber-300 uppercase text-2xl tracking-[0.25em] font-bold mb-4">O método</p>
        <h2 className="text-7xl font-bold text-white">Os 12 Caminhos da Felicidade</h2>
        <p className="text-2xl text-white/70 mt-4">cada caminho com 9 jornadas pedagógicas e mentor IA</p>
      </div>

      {/* Constelação */}
      <svg
        className="absolute inset-0"
        width={SLIDE_W}
        height={SLIDE_H}
        viewBox={`0 0 ${SLIDE_W} ${SLIDE_H}`}
      >
        {/* Órbita */}
        <circle cx={cx} cy={cy} r={rOrbit} fill="none" stroke="hsl(180 50% 60% / 0.15)" strokeWidth="2" strokeDasharray="6 6" />
        {/* Linhas radiais */}
        {WWP_DRIVERS.map((_, i) => {
          const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
          const x = cx + rOrbit * Math.cos(a);
          const y = cy + rOrbit * Math.sin(a);
          return (
            <line
              key={i}
              x1={cx} y1={cy} x2={x} y2={y}
              stroke="hsl(180 50% 60% / 0.08)" strokeWidth="1"
            />
          );
        })}
      </svg>

      {/* Centro */}
      <div
        className="absolute"
        style={{ left: cx - 90, top: cy - 90, width: 180, height: 180 }}
      >
        <div className="w-full h-full rounded-full bg-gradient-to-br from-amber-400 via-amber-500 to-amber-700 flex items-center justify-center shadow-2xl border-4 border-amber-200/40">
          <Sparkles className="h-20 w-20 text-white" strokeWidth={2} />
        </div>
        <p className="text-center text-3xl font-bold text-white mt-4">VOCÊ</p>
      </div>

      {/* Drivers em órbita */}
      {WWP_DRIVERS.map((d, i) => {
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
        const x = cx + rOrbit * Math.cos(a);
        const y = cy + rOrbit * Math.sin(a);
        return (
          <div
            key={d.slug}
            className="absolute flex flex-col items-center"
            style={{ left: x - 60, top: y - 60, width: 120 }}
          >
            <DriverIcon3D iconName={d.iconName} tone={toneFromDriverGradient(d.gradient)} size="lg" hover={false} />
            <p className="text-center text-base text-white font-semibold mt-2 leading-tight">{d.shortPt}</p>
          </div>
        );
      })}
    </div>
  );
}

// ── Slide 4: Como Funciona ──
function SlideComoFunciona() {
  return (
    <div className="w-full h-full bg-gradient-to-br from-[#f8fafb] to-[#e8f4f5] flex flex-col px-32 py-24">
      <p className="text-teal-700 uppercase text-2xl tracking-[0.25em] font-bold mb-6">A jornada</p>
      <h2 className="text-7xl font-bold text-slate-900 mb-20">Como o método funciona</h2>

      <div className="grid grid-cols-3 gap-12 mb-16">
        {[
          { n: '01', t: 'Diagnosticar', d: 'COPSOQ II + FIB Escolar mapeiam onde investir. Bandas verde/amarelo/vermelho.', icon: 'Activity' },
          { n: '02', t: 'Aprender', d: '12 caminhos × 9 jornadas pedagógicas com IA mentora. Quizzes, cenários, micro-ações.', icon: 'GraduationCap' },
          { n: '03', t: 'Florescer', d: 'Hábitos sustentados via Loop Semanal + IFT + comunidade. Métricas em dashboards.', icon: 'Sprout' },
        ].map((s) => (
          <div key={s.n} className="bg-white rounded-3xl p-10 shadow-xl border border-teal-200/40">
            <div className="flex items-center justify-between mb-6">
              <span className="text-7xl font-bold text-teal-200">{s.n}</span>
              <DriverIcon3D iconName={s.icon} tone="teal" size="lg" hover={false} />
            </div>
            <h3 className="text-4xl font-bold text-slate-900 mb-3">{s.t}</h3>
            <p className="text-xl text-slate-600 leading-relaxed">{s.d}</p>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-center gap-6 mt-auto pt-8">
        <MaestroAvatar size="xl" pulse online />
        <div>
          <p className="text-3xl font-bold text-slate-900">MaestrIA do Bem-Estar</p>
          <p className="text-xl text-slate-600 max-w-xl mt-1">
            IA orquestradora que conhece todo o ecossistema — sugere o próximo passo certo, no momento certo.
          </p>
        </div>
      </div>
    </div>
  );
}

// ── Slide 5: Comece Agora ──
function SlideComece() {
  return (
    <div className="w-full h-full relative aurora-bg flex flex-col items-center justify-center p-32">
      <p className="text-amber-300 uppercase text-2xl tracking-[0.25em] font-bold mb-8">Próximo passo</p>
      <h2 className="text-9xl font-bold text-white text-center leading-[0.95] mb-12">
        Entre no Universo<br />do Bem-Estar.
      </h2>
      <div className="flex items-center gap-16 mt-12">
        <div className="text-center">
          <Coins className="h-16 w-16 text-amber-300 mx-auto mb-3" />
          <p className="text-4xl font-bold text-white">+50 IFT</p>
          <p className="text-xl text-white/70">no primeiro caminho</p>
        </div>
        <div className="w-px h-32 bg-white/20" />
        <div className="text-center">
          <Sparkles className="h-16 w-16 text-teal-200 mx-auto mb-3" />
          <p className="text-4xl font-bold text-white">9 jornadas</p>
          <p className="text-xl text-white/70">por caminho</p>
        </div>
        <div className="w-px h-32 bg-white/20" />
        <div className="text-center">
          <ShieldCheck className="h-16 w-16 text-emerald-300 mx-auto mb-3" />
          <p className="text-4xl font-bold text-white">Privacidade</p>
          <p className="text-xl text-white/70">sem leaderboard pessoal</p>
        </div>
      </div>
      <p className="text-3xl text-white/80 mt-16 italic">"Pequenos passos, grandes sistemas."</p>
    </div>
  );
}

const SLIDES = [SlideManifesto, SlideProblema, SlideCaminhos, SlideComoFunciona, SlideComece];
const TITLES = ['Manifesto', 'A Urgência', '12 Caminhos', 'Como Funciona', 'Comece Agora'];

export function WelcomeDeck({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [i, setI] = useState(0);
  const Slide = SLIDES[i];

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); setI((x) => Math.min(x + 1, SLIDES.length - 1)); }
      if (e.key === 'ArrowLeft') setI((x) => Math.max(x - 1, 0));
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => { if (open) setI(0); }, [open]);

  return (
    <Dialog open={open} onOpenChange={(b) => !b && onClose()}>
      <DialogContent className="max-w-[96vw] w-[96vw] max-h-[96vh] h-[96vh] p-0 bg-black border-amber-500/20 overflow-hidden">
        <DialogHeader className="sr-only"><DialogTitle>Apresentação · Florescer no Trabalho</DialogTitle></DialogHeader>
        <div className="relative w-full h-full">
          <ScaledStage>
            <AnimatePresence mode="wait">
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full h-full"
              >
                <Slide />
              </motion.div>
            </AnimatePresence>
          </ScaledStage>

          {/* Controles */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-black/60 backdrop-blur-md border border-white/10 rounded-full px-4 py-2 z-10">
            <Button
              size="sm" variant="ghost"
              className="text-white hover:bg-white/10 h-8 w-8 p-0"
              onClick={() => setI(Math.max(i - 1, 0))}
              disabled={i === 0}
              aria-label="Slide anterior"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            {SLIDES.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setI(idx)}
                aria-label={`Ir para slide ${idx + 1}: ${TITLES[idx]}`}
                className={`h-1.5 rounded-full transition-all ${idx === i ? 'w-8 bg-amber-400' : 'w-1.5 bg-white/30 hover:bg-white/60'}`}
              />
            ))}
            <Button
              size="sm" variant="ghost"
              className="text-white hover:bg-white/10 h-8 w-8 p-0"
              onClick={() => setI(Math.min(i + 1, SLIDES.length - 1))}
              disabled={i === SLIDES.length - 1}
              aria-label="Próximo slide"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <span className="text-[10px] text-white/60 ml-2 tracking-wider uppercase">
              {String(i + 1).padStart(2, '0')} / {String(SLIDES.length).padStart(2, '0')} · {TITLES[i]}
            </span>
          </div>

          <Button
            size="sm" variant="ghost"
            className="absolute top-4 right-4 text-white hover:bg-white/10 z-10"
            onClick={onClose}
            aria-label="Fechar apresentação"
          >
            <X className="h-4 w-4 mr-1" /> Fechar (Esc)
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
