import React from 'react';
import { motion } from 'framer-motion';

/**
 * HoloWellbeingDeck — projeção holográfica de dados de bem-estar
 * com silhuetas de comunidade escolar interagindo com gráficos flutuantes.
 * 100% SVG/CSS, sem imagens.
 */
export const HoloWellbeingDeck: React.FC = () => {
  return (
    <div className="relative w-full aspect-[4/5] select-none">
      {/* Ambient glow halo behind everything */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_55%,hsl(var(--primary)/0.35),transparent_60%)] blur-2xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_80%,hsl(var(--accent)/0.4),transparent_55%)] blur-3xl" />
      </div>

      {/* Holo container with chromatic + scanline overlay */}
      <div className="relative w-full h-full overflow-hidden rounded-[2rem] border border-primary/30 bg-[radial-gradient(ellipse_at_center,hsl(var(--primary)/0.08),transparent_70%)] backdrop-blur-xl shadow-[0_0_80px_-20px_hsl(var(--primary)/0.6)]">
        {/* Scanlines */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-25 mix-blend-screen"
          style={{
            backgroundImage:
              'repeating-linear-gradient(180deg, hsl(var(--primary)/0.18) 0px, hsl(var(--primary)/0.18) 1px, transparent 2px, transparent 4px)',
            animation: 'holoScan 6s linear infinite',
          }}
        />
        {/* Subtle chromatic noise */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-20 mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.1 0 0 0 0 0.85 0 0 0 0 0.78 0 0 0 0.6 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>\")",
          }}
        />

        {/* SVG holographic stage */}
        <svg
          viewBox="0 0 400 500"
          className="absolute inset-0 w-full h-full"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="holoCore" cx="50%" cy="40%" r="55%">
              <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.95" />
              <stop offset="55%" stopColor="hsl(var(--accent))" stopOpacity="0.45" />
              <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="holoBeam" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.5" />
              <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="holoStroke" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="hsl(var(--primary))" />
              <stop offset="100%" stopColor="hsl(var(--accent))" />
            </linearGradient>
            <filter id="holoGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2.5" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Emission beam from platform up */}
          <motion.polygon
            points="140,420 260,420 320,140 80,140"
            fill="url(#holoBeam)"
            opacity={0.45}
            animate={{ opacity: [0.35, 0.55, 0.35] }}
            transition={{ duration: 3, repeat: Infinity }}
          />

          {/* Holographic platform (base) — concentric rings */}
          <g transform="translate(200 420)">
            {[80, 60, 42, 26].map((r, i) => (
              <motion.ellipse
                key={r}
                cx="0"
                cy="0"
                rx={r}
                ry={r / 4.2}
                fill="none"
                stroke="url(#holoStroke)"
                strokeWidth={i === 0 ? 1.2 : 0.7}
                opacity={0.8 - i * 0.12}
                animate={{ rotate: i % 2 === 0 ? 360 : -360 }}
                transition={{ duration: 18 + i * 4, repeat: Infinity, ease: 'linear' }}
                style={{ transformOrigin: '0 0' }}
              />
            ))}
            <ellipse cx="0" cy="2" rx="86" ry="10" fill="hsl(var(--primary)/0.18)" filter="url(#holoGlow)" />
          </g>

          {/* === COMUNIDADE ESCOLAR (silhuetas interagindo) === */}
          {/* Student left — reaching up */}
          <g transform="translate(70 440)" opacity={0.92}>
            <path
              d="M0,0 C-2,-20 -10,-30 -8,-50 C-6,-65 6,-65 10,-50 C12,-30 6,-22 4,-2 L10,-2 L16,-40 L22,-42 L18,-2 Z M-2,-60 a8,8 0 1,0 16,0 a8,8 0 1,0 -16,0"
              fill="hsl(var(--primary)/0.55)"
            />
            {/* arm up to hologram */}
            <motion.line
              x1="14" y1="-50" x2="48" y2="-130"
              stroke="hsl(var(--primary))" strokeWidth="3" strokeLinecap="round"
              animate={{ x2: [46, 52, 46] }}
              transition={{ duration: 2.4, repeat: Infinity }}
            />
            <motion.circle cx="48" cy="-130" r="3" fill="hsl(var(--accent))"
              animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.8, repeat: Infinity }} />
          </g>

          {/* Teacher center-right — pointing at chart */}
          <g transform="translate(320 445)" opacity={0.92}>
            <path
              d="M0,0 C-2,-22 -12,-32 -10,-55 C-8,-72 8,-72 12,-55 C14,-32 8,-24 6,-2 L12,-2 L18,-44 L24,-46 L20,-2 Z M-2,-65 a9,9 0 1,0 18,0 a9,9 0 1,0 -18,0"
              fill="hsl(var(--accent)/0.6)"
            />
            <motion.line
              x1="-10" y1="-55" x2="-60" y2="-150"
              stroke="hsl(var(--accent))" strokeWidth="3" strokeLinecap="round"
              animate={{ y2: [-148, -154, -148] }}
              transition={{ duration: 2.8, repeat: Infinity }}
            />
            <motion.circle cx="-60" cy="-150" r="3.5" fill="hsl(var(--primary))"
              animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 2, repeat: Infinity }} />
          </g>

          {/* Student middle-left — swiping data stream */}
          <g transform="translate(165 450)" opacity={0.88}>
            <path
              d="M0,0 C-2,-18 -8,-28 -6,-46 C-4,-60 6,-60 8,-46 C10,-28 4,-20 2,-2 L8,-2 L14,-36 L18,-38 L16,-2 Z M-2,-56 a7,7 0 1,0 14,0 a7,7 0 1,0 -14,0"
              fill="hsl(var(--primary)/0.45)"
            />
            <motion.line
              x1="12" y1="-46" x2="40" y2="-100"
              stroke="hsl(var(--primary)/0.85)" strokeWidth="2.5" strokeLinecap="round"
              animate={{ x2: [38, 44, 38], y2: [-98, -104, -98] }}
              transition={{ duration: 2.2, repeat: Infinity }}
            />
          </g>

          {/* === HOLOGRAMA CENTRAL: nucleo de bem-estar === */}
          {/* Orb core */}
          <motion.circle
            cx="200" cy="220" r="70"
            fill="url(#holoCore)"
            animate={{ scale: [1, 1.04, 1] }}
            transition={{ duration: 4, repeat: Infinity }}
            style={{ transformOrigin: '200px 220px' }}
            filter="url(#holoGlow)"
          />
          {/* Orbiting rings around core (rotated) */}
          <motion.g
            animate={{ rotate: 360 }}
            transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
            style={{ transformOrigin: '200px 220px' }}
          >
            <ellipse cx="200" cy="220" rx="90" ry="32" fill="none" stroke="url(#holoStroke)" strokeWidth="1" opacity="0.7" />
          </motion.g>
          <motion.g
            animate={{ rotate: -360 }}
            transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
            style={{ transformOrigin: '200px 220px' }}
          >
            <ellipse cx="200" cy="220" rx="88" ry="30" fill="none" stroke="hsl(var(--accent))" strokeWidth="0.8" opacity="0.6" transform="rotate(60 200 220)" />
            <ellipse cx="200" cy="220" rx="88" ry="30" fill="none" stroke="hsl(var(--primary))" strokeWidth="0.8" opacity="0.5" transform="rotate(-60 200 220)" />
          </motion.g>

          {/* === PERMA RADAR CHART (flutuante topo) === */}
          <g transform="translate(200 120)" filter="url(#holoGlow)">
            {[1, 0.75, 0.5, 0.25].map((s) => (
              <polygon
                key={s}
                points={[
                  [0, -38 * s],
                  [36 * s, -12 * s],
                  [22 * s, 30 * s],
                  [-22 * s, 30 * s],
                  [-36 * s, -12 * s],
                ].map((p) => p.join(',')).join(' ')}
                fill="none"
                stroke="hsl(var(--primary)/0.4)"
                strokeWidth="0.8"
              />
            ))}
            <motion.polygon
              points="0,-32 32,-8 18,24 -18,22 -30,-10"
              fill="hsl(var(--accent)/0.35)"
              stroke="hsl(var(--accent))"
              strokeWidth="1.5"
              animate={{ opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 3, repeat: Infinity }}
            />
            {['P', 'E', 'R', 'M', 'A'].map((label, i) => {
              const angles = [-90, -18, 54, 126, 198];
              const a = (angles[i] * Math.PI) / 180;
              return (
                <text
                  key={label}
                  x={Math.cos(a) * 46}
                  y={Math.sin(a) * 46 + 3}
                  textAnchor="middle"
                  fontSize="9"
                  fontFamily="ui-monospace, monospace"
                  fill="hsl(var(--primary))"
                  opacity="0.95"
                >
                  {label}
                </text>
              );
            })}
          </g>

          {/* === BAR CHART flutuando à esquerda === */}
          <g transform="translate(60 200)" filter="url(#holoGlow)">
            <rect x="-2" y="-2" width="62" height="64" fill="hsl(var(--primary)/0.05)" stroke="hsl(var(--primary)/0.4)" strokeWidth="0.6" rx="4" />
            {[28, 42, 22, 50, 36].map((h, i) => (
              <motion.rect
                key={i}
                x={4 + i * 11}
                y={60 - h}
                width="7"
                height={h}
                fill="url(#holoStroke)"
                animate={{ height: [h, h + 6, h], y: [60 - h, 60 - h - 6, 60 - h] }}
                transition={{ duration: 2 + i * 0.3, repeat: Infinity }}
                rx="1"
              />
            ))}
            <text x="30" y="-6" textAnchor="middle" fontSize="7" fontFamily="ui-monospace, monospace" fill="hsl(var(--primary))">IFT WEEKLY</text>
          </g>

          {/* === GAUGE / percentage flutuando à direita === */}
          <g transform="translate(330 210)" filter="url(#holoGlow)">
            <circle r="28" fill="none" stroke="hsl(var(--primary)/0.25)" strokeWidth="3" />
            <motion.circle
              r="28"
              fill="none"
              stroke="hsl(var(--accent))"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="176"
              strokeDashoffset="60"
              transform="rotate(-90)"
              animate={{ strokeDashoffset: [80, 40, 80] }}
              transition={{ duration: 4, repeat: Infinity }}
            />
            <text textAnchor="middle" y="2" fontSize="13" fontWeight="700" fontFamily="ui-monospace, monospace" fill="hsl(var(--primary))">73%</text>
            <text textAnchor="middle" y="14" fontSize="6" fontFamily="ui-monospace, monospace" fill="hsl(var(--primary)/0.7)">BEM-ESTAR</text>
          </g>

          {/* Data stream particles */}
          {Array.from({ length: 18 }).map((_, i) => {
            const x = 100 + (i * 13) % 220;
            const delay = (i * 0.25) % 4;
            return (
              <motion.circle
                key={i}
                cx={x}
                cy={420}
                r="1.4"
                fill="hsl(var(--primary))"
                animate={{ cy: [420, 140], opacity: [0, 1, 0] }}
                transition={{ duration: 4, delay, repeat: Infinity, ease: 'easeOut' }}
              />
            );
          })}

          {/* Glitch ticker text bottom */}
          <g transform="translate(200 470)" opacity={0.7}>
            <text textAnchor="middle" fontSize="7" fontFamily="ui-monospace, monospace" fill="hsl(var(--primary))" letterSpacing="3">
              ▮ LIVE • PERMA+V • N=1.247 • OK
            </text>
          </g>
        </svg>

        {/* Edge vignette */}
        <div className="pointer-events-none absolute inset-0 rounded-[2rem] shadow-[inset_0_0_80px_-10px_hsl(var(--primary)/0.4)]" />
      </div>

      {/* Keyframes */}
      <style>{`
        @keyframes holoScan {
          0% { background-position-y: 0; }
          100% { background-position-y: 200px; }
        }
      `}</style>
    </div>
  );
};

export default HoloWellbeingDeck;
