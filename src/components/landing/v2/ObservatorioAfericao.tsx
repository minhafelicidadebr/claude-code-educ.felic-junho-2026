/**
 * ObservatorioAfericao — Constelação orbital dos instrumentos de aferição.
 *
 * Substitui o antigo Anel PERMA na V2, mostrando o arsenal completo:
 * FIB Escolar · PERMA+V · VIA Character · COPSOQ II (NR-1) · Pulse diário.
 * Convergem para um índice central "Florescimento". Números marcados como
 * ilustrativos (agregado sintético). Motion respeita prefers-reduced-motion.
 */
import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Sparkles, Users, HeartHandshake, ShieldCheck, Activity,
} from 'lucide-react';

type Node = {
  key: string;
  label: string;
  sub: string;
  desc: string;
  angle: number;
  color: string;
  icon: React.ComponentType<{ className?: string }>;
};

const NODES: Node[] = [
  { key: 'fib', label: 'FIB Escolar', sub: 'Bem-estar subjetivo · N=8 itens', desc: 'Escala validada de Felicidade Interna Bruta adaptada ao contexto escolar. Aplicação semestral, comparável entre séries e escolas.', angle: -90, color: '#2E7D5B', icon: Sparkles },
  { key: 'perma', label: 'PERMA+V', sub: 'Ontologia de florescimento · Seligman', desc: '6 dimensões: Emoções positivas, Engajamento, Relacionamentos, Meaning, Achievement e Vitalidade. Base de todo o dado da plataforma.', angle: -30, color: '#C7742E', icon: HeartHandshake },
  { key: 'via', label: 'VIA Character', sub: '24 forças · Peterson & Seligman', desc: 'Forças de caráter validadas em 60+ países. Insumo para as trilhas VIA da Academia e para o passaporte pessoal do estudante.', angle: 30, color: '#E6A83B', icon: Users },
  { key: 'copsoq', label: 'COPSOQ II', sub: 'Riscos psicossociais · NR-1 ready', desc: 'Diagnóstico psicossocial validado internacionalmente, com crosswalk proprietário para os fatores de risco da NR-1 brasileira.', angle: 90, color: '#B4452F', icon: ShieldCheck },
  { key: 'pulse', label: 'Pulse Diário', sub: 'Check-in · 90 segundos', desc: 'Micro-medição diária de humor e energia. Alimenta o painel da turma sem sobrecarregar aluno ou professor.', angle: 150, color: '#7BA45C', icon: Activity },
];

export default function ObservatorioAfericao() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState<string>(NODES[0].key);
  const size = 520;
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.34;
  const activeNode = NODES.find((n) => n.key === active) ?? NODES[0];

  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-10 lg:gap-16 items-center">
      {/* ============ CONSTELAÇÃO ============ */}
      <div className="relative mx-auto" style={{ width: size, maxWidth: '100%', aspectRatio: '1 / 1' }}>
        <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full" role="img" aria-label="Constelação de instrumentos de aferição">
          <defs>
            <radialGradient id="obs-core" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#2E7D5B" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#2E7D5B" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="obs-halo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#C79A3B" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#C79A3B" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* halos */}
          <circle cx={cx} cy={cy} r={r * 1.6} fill="url(#obs-core)" />
          <circle cx={cx} cy={cy} r={r * 0.9} fill="url(#obs-halo)" />

          {/* órbitas concêntricas */}
          {[0.55, 0.78, 1.0].map((k) => (
            <circle
              key={k}
              cx={cx}
              cy={cy}
              r={r * k}
              fill="none"
              stroke="#0E3B2E"
              strokeOpacity={0.12}
              strokeDasharray="2 5"
            />
          ))}

          {/* linhas convergindo ao núcleo */}
          {NODES.map((n) => {
            const rad = (n.angle * Math.PI) / 180;
            const x = cx + Math.cos(rad) * r;
            const y = cy + Math.sin(rad) * r;
            const isActive = n.key === active;
            return (
              <motion.line
                key={`line-${n.key}`}
                x1={cx}
                y1={cy}
                x2={x}
                y2={y}
                stroke={n.color}
                strokeWidth={isActive ? 1.4 : 0.6}
                strokeOpacity={isActive ? 0.9 : 0.35}
                initial={reduced ? false : { pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.1, delay: 0.15, ease: 'easeOut' }}
              />
            );
          })}

          {/* núcleo */}
          <circle cx={cx} cy={cy} r={r * 0.22} fill="#0E3B2E" />
          <circle cx={cx} cy={cy} r={r * 0.16} fill="#0E3B2E" stroke="#C79A3B" strokeWidth={1.2} />

          <text x={cx} y={cy - 6} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9" letterSpacing="2" fill="#C79A3B">
            ÍNDICE
          </text>
          <text x={cx} y={cy + 12} textAnchor="middle" fontFamily="Fraunces, serif" fontSize="20" fontWeight="600" fill="#FAF7F0">
            Florescer
          </text>
          <text x={cx} y={cy + 30} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="8" fill="#FAF7F0" opacity="0.55">
            0—100 · ilustrativo
          </text>

          {/* nós */}
          {NODES.map((n, i) => {
            const rad = (n.angle * Math.PI) / 180;
            const x = cx + Math.cos(rad) * r;
            const y = cy + Math.sin(rad) * r;
            const isActive = n.key === active;
            return (
              <motion.g
                key={n.key}
                initial={reduced ? false : { opacity: 0, scale: 0.6 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.4 + i * 0.08 }}
                style={{ cursor: 'pointer' }}
                onMouseEnter={() => setActive(n.key)}
                onFocus={() => setActive(n.key)}
                tabIndex={0}
                role="button"
                aria-label={`Instrumento ${n.label}`}
              >
                {isActive && !reduced && (
                  <motion.circle
                    cx={x}
                    cy={y}
                    r={22}
                    fill={n.color}
                    opacity={0.25}
                    animate={{ r: [22, 28, 22], opacity: [0.25, 0.05, 0.25] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                  />
                )}
                <circle cx={x} cy={y} r={isActive ? 15 : 11} fill={n.color} stroke="#FAF7F0" strokeWidth={2} />
                <text
                  x={x}
                  y={y - 26}
                  textAnchor="middle"
                  fontFamily="IBM Plex Mono, monospace"
                  fontSize="10"
                  letterSpacing="1.5"
                  fill="#0E3B2E"
                  style={{ textTransform: 'uppercase', fontWeight: 600 }}
                >
                  {n.label}
                </text>
              </motion.g>
            );
          })}
        </svg>
      </div>

      {/* ============ PAINEL LATERAL ============ */}
      <div>
        <div className="font-plex text-[11px] tracking-[0.22em] uppercase inline-flex items-center gap-2" style={{ color: 'var(--verde-folha)' }}>
          <span className="inline-block h-px w-8" style={{ background: 'currentColor' }} />
          Observatório de aferição
        </div>

        <h2
          className="mt-5 font-fraunces font-semibold text-[color:var(--verde-mata)] leading-[1.05]"
          style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}
        >
          Cinco instrumentos validados. Um só índice.
        </h2>

        <p className="mt-5 font-sora text-[16px] md:text-[17px] leading-relaxed text-[color:var(--tinta)]/80 max-w-lg">
          Cada nó da constelação é um instrumento de medição publicado em periódico
          revisado por pares. Convergem para um índice de florescimento comparável
          entre turmas, escolas e séries — sem misturar métricas incompatíveis.
        </p>

        {/* seletor */}
        <div role="tablist" aria-label="Selecionar instrumento" className="mt-8 flex flex-wrap gap-2">
          {NODES.map((n) => {
            const isActive = n.key === active;
            const Icon = n.icon;
            return (
              <button
                key={n.key}
                role="tab"
                aria-selected={isActive}
                onClick={() => setActive(n.key)}
                onMouseEnter={() => setActive(n.key)}
                className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-sora transition-all border"
                style={{
                  background: isActive ? n.color : 'transparent',
                  color: isActive ? '#FAF7F0' : 'var(--tinta)',
                  borderColor: isActive ? n.color : 'var(--nevoa)',
                }}
              >
                <Icon className="h-3.5 w-3.5" /> {n.label}
              </button>
            );
          })}
        </div>

        {/* card do ativo */}
        <motion.div
          key={activeNode.key}
          initial={reduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mt-6 rounded-2xl p-6"
          style={{ border: `1px solid ${activeNode.color}55`, background: 'rgba(250,247,240,.6)' }}
        >
          <div className="flex items-center gap-3">
            <span
              className="h-9 w-9 rounded-full flex items-center justify-center"
              style={{ background: activeNode.color, color: '#FAF7F0' }}
            >
              <activeNode.icon className="h-4 w-4" />
            </span>
            <div>
              <div className="font-fraunces text-xl text-[color:var(--verde-mata)]">{activeNode.label}</div>
              <div className="font-plex text-[11px] tracking-wider uppercase text-[color:var(--tinta)]/60">
                {activeNode.sub}
              </div>
            </div>
          </div>
          <p className="mt-4 font-sora text-[15px] leading-relaxed text-[color:var(--tinta)]/80">
            {activeNode.desc}
          </p>
        </motion.div>

        <p className="mt-6 font-plex text-[11px] tracking-wider uppercase text-[color:var(--tinta)]/50">
          Números da constelação são ilustrativos. O índice real de cada escola é calculado sobre dados agregados com k-anonimato (mín. N=5).
        </p>
      </div>
    </div>
  );
}
