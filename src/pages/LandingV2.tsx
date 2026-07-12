// ==========================================================================
// FLORESCER OS — Landing Premium (Bloco C)
// Sistema Operacional do Florescimento Educacional
// ==========================================================================
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
  AnimatePresence,
  type MotionValue,
} from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import {
  ArrowRight,
  Sparkles,
  ShieldCheck,
  BadgeCheck,
  Radar,
  CalendarClock,
  ChevronDown,
  Leaf,
  BookOpenCheck,
  Building2,
  GraduationCap,
  HeartHandshake,
  Landmark,
  Users,
} from 'lucide-react';
import {
  estimateFine,
  estimateTurnoverCost,
  brl,
} from '@/config/nr1-exposure';
import { useAnonymousAnalytics } from '@/hooks/useAnonymousAnalytics';
import { PRICING_PLANS, formatSeatPrice } from '@/lib/pricing-data';
import SilentCrisisSection from '@/components/landing/SilentCrisisSection';
import ObservatorioAfericao from '@/components/landing/v2/ObservatorioAfericao';
import NR1AnchorSection from '@/components/landing/v2/NR1AnchorSection';
import InovacoesShowcase from '@/components/landing/v2/InovacoesShowcase';
import BaseCientificaV2Section from '@/components/landing/v2/BaseCientificaV2Section';
import professoraImg from '@/assets/landing-v2/professora-alivio.jpg';
import adolescentesImg from '@/assets/landing-v2/adolescentes-escola.jpg';

// Bloco B (Radar NR-1) já existe e é público — o CTA aponta direto pra
// lá, cumprindo de verdade a promessa "sem cadastro" da copy.
const RADAR_CTA_TO = '/radar';

// ─────────────────────────────────────────────────────────────
// Persona
// ─────────────────────────────────────────────────────────────
type Persona = 'mantenedor' | 'pedagogico' | 'rh' | 'rede' | 'publica';
const PERSONAS: { id: Persona; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'mantenedor', label: 'Sou mantenedor(a)', icon: Building2 },
  { id: 'pedagogico', label: 'Sou coordenador(a) pedagógico(a)', icon: BookOpenCheck },
  { id: 'rh', label: 'Sou do RH / SESMT', icon: ShieldCheck },
  { id: 'rede', label: 'Represento uma rede', icon: Users },
  { id: 'publica', label: 'Sou do setor público', icon: Landmark },
];

const HEROES: Record<Persona, string> = {
  mantenedor: 'Escolas medem notas há 200 anos. Chegou a hora de medir o que as notas não veem.',
  pedagogico: 'O currículo socioemocional que roda em 3 minutos por dia — mapeado à BNCC.',
  rh: 'Sua escola já tem inventário de riscos psicossociais? A NR-1 acha que deveria.',
  rede: 'Uma rede de ensino. Um painel de florescimento. Todas as unidades.',
  publica: 'Política pública de saúde mental escolar — com dados, não com achismo.',
};

// ─────────────────────────────────────────────────────────────
// Anel do Florescimento (SVG PERMA+V progressivo por scroll)
// ─────────────────────────────────────────────────────────────
const PERMA_PETALS = [
  { key: 'P', label: 'Positive', color: '#E6A83B', angle: 0 },
  { key: 'E', label: 'Engagement', color: '#C7742E', angle: 60 },
  { key: 'R', label: 'Relationships', color: '#B4452F', angle: 120 },
  { key: 'M', label: 'Meaning', color: '#2E7D5B', angle: 180 },
  { key: 'A', label: 'Achievement', color: '#3B6FA0', angle: 240 },
  { key: 'V', label: 'Vitality', color: '#7BA45C', angle: 300 },
];

function AnelFlorescimento({ compact = false }: { compact?: boolean }) {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const size = compact ? 140 : 360;
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.36;

  return (
    <div
      className={compact ? 'relative' : 'sticky top-24 hidden lg:block'}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size}>
        <defs>
          <radialGradient id="petal-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#2E7D5B" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#2E7D5B" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx={cx} cy={cy} r={r * 1.35} fill="url(#petal-glow)" />

        {/* Núcleo */}
        <circle cx={cx} cy={cy} r={r * 0.22} fill="#0E3B2E" />
        <circle cx={cx} cy={cy} r={r * 0.14} fill="#C79A3B" opacity={0.9} />

        {/* Anel base */}
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="#DCE5DF"
          strokeWidth={compact ? 6 : 10}
        />

        {PERMA_PETALS.map((p, i) => (
          <Petal
            key={p.key}
            petal={p}
            index={i}
            total={PERMA_PETALS.length}
            scrollYProgress={scrollYProgress}
            cx={cx}
            cy={cy}
            r={r}
            compact={compact}
            prefersReduced={!!prefersReduced}
          />
        ))}

        {/* Letras PERMA+V */}
        {PERMA_PETALS.map((p) => {
          const rad = ((p.angle + 30 - 90) * Math.PI) / 180;
          const lx = cx + Math.cos(rad) * (r + (compact ? 14 : 24));
          const ly = cy + Math.sin(rad) * (r + (compact ? 14 : 24));
          return (
            <text
              key={p.key}
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fontFamily="IBM Plex Mono, monospace"
              fontSize={compact ? 11 : 14}
              fontWeight={600}
              fill="#0E3B2E"
            >
              {p.key}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

// Um componente próprio por pétala: useTransform precisa ser chamado no
// topo de um componente/hook, nunca dentro de .map() (Rules of Hooks).
// Cada instância de Petal chama seus hooks incondicionalmente, sempre na
// mesma ordem — válido mesmo com N pétalas, já que PERMA_PETALS.length
// é fixo (6) e não muda entre renders.
function Petal({
  petal,
  index,
  total,
  scrollYProgress,
  cx,
  cy,
  r,
  compact,
  prefersReduced,
}: {
  petal: (typeof PERMA_PETALS)[number];
  index: number;
  total: number;
  scrollYProgress: MotionValue<number>;
  cx: number;
  cy: number;
  r: number;
  compact: boolean;
  prefersReduced: boolean;
}) {
  const start = index / total;
  const end = (index + 1) / total;
  const petalProgress = useTransform(scrollYProgress, [start * 0.9, end * 0.9], [0, 1]);
  const circumference = 2 * Math.PI * r;
  const segment = circumference / total;
  const dashOffset = useTransform(petalProgress, [0, 1], [segment, 0]);
  const rotation = petal.angle - 90;

  return (
    <motion.circle
      cx={cx}
      cy={cy}
      r={r}
      fill="none"
      stroke={petal.color}
      strokeWidth={compact ? 6 : 10}
      strokeLinecap="butt"
      strokeDasharray={`${segment} ${circumference}`}
      strokeDashoffset={prefersReduced ? 0 : dashOffset}
      transform={`rotate(${rotation} ${cx} ${cy})`}
      style={{ filter: 'drop-shadow(0 0 6px rgba(46,125,91,0.25))' }}
    />
  );
}

// ─────────────────────────────────────────────────────────────
// Utilitários UI
// ─────────────────────────────────────────────────────────────
const Section: React.FC<{
  id?: string;
  children: React.ReactNode;
  className?: string;
  dark?: boolean;
}> = ({ id, children, className = '', dark }) => (
  <section
    id={id}
    className={`relative w-full px-6 md:px-10 py-24 md:py-32 ${
      dark ? 'text-[color:var(--papel-fibra)]' : ''
    } ${className}`}
    style={dark ? { background: 'var(--verde-mata)' } : undefined}
  >
    <div className="mx-auto max-w-6xl">{children}</div>
  </section>
);

const Eyebrow: React.FC<{ children: React.ReactNode; light?: boolean }> = ({ children, light }) => (
  <div
    className="font-plex text-[11px] tracking-[0.22em] uppercase inline-flex items-center gap-2"
    style={{ color: light ? 'rgba(250,247,240,.75)' : 'var(--verde-folha)' }}
  >
    <span className="inline-block h-px w-8" style={{ background: 'currentColor' }} />
    {children}
  </div>
);

const PrimaryCTA: React.FC<{
  children: React.ReactNode;
  className?: string;
  to?: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement | HTMLButtonElement>;
}> = ({ children, className = '', to, onClick }) => {
  const cls = `inline-flex items-center gap-2 rounded-full font-sora font-semibold text-[color:var(--papel-fibra)] px-7 py-4 text-[15px] transition-all hover:translate-y-[-1px] hover:shadow-lg ${className}`;
  const style: React.CSSProperties = {
    background: 'var(--verde-folha)',
    boxShadow: '0 10px 30px -12px rgba(46,125,91,.55)',
  };
  if (to) return <Link to={to} className={cls} style={style} onClick={onClick}>{children}</Link>;
  return (
    <button className={cls} style={style} onClick={onClick}>
      {children}
    </button>
  );
};

const GhostCTA: React.FC<{ to?: string; children: React.ReactNode; light?: boolean }> = ({
  to,
  children,
  light,
}) => {
  const cls = `inline-flex items-center gap-2 rounded-full font-sora font-medium px-6 py-4 text-[15px] transition-all border`;
  const style: React.CSSProperties = light
    ? { color: 'var(--papel-fibra)', borderColor: 'rgba(250,247,240,.35)' }
    : { color: 'var(--verde-mata)', borderColor: 'rgba(14,59,46,.25)' };
  if (to) return <Link to={to} className={cls} style={style}>{children}</Link>;
  return <button className={cls} style={style}>{children}</button>;
};

// ─────────────────────────────────────────────────────────────
// Contadores animados
// ─────────────────────────────────────────────────────────────
function AnimatedCount({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf: number;
    const start = performance.now();
    const dur = 1400;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      setN(Math.floor(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return (
    <span className="font-plex tabular-nums">
      {n.toLocaleString('pt-BR')}
      {suffix}
    </span>
  );
}

// ─────────────────────────────────────────────────────────────
// Calculadora de exposição
// ─────────────────────────────────────────────────────────────
function CalculadoraExposicao() {
  const [emp, setEmp] = useState(80);
  const fine = useMemo(() => estimateFine(emp), [emp]);
  const churn = useMemo(() => estimateTurnoverCost(emp), [emp]);

  return (
    <div
      className="rounded-2xl p-8 md:p-10"
      style={{
        background: 'var(--papel-fibra)',
        border: '1px solid rgba(180,69,47,.35)',
        boxShadow: '0 24px 60px -30px rgba(180,69,47,.35)',
      }}
    >
      <div className="flex items-center gap-3 mb-6">
        <div
          className="h-9 w-9 rounded-full flex items-center justify-center"
          style={{ background: 'rgba(180,69,47,.12)', color: 'var(--alerta-nr1)' }}
        >
          <Radar className="h-4 w-4" />
        </div>
        <p className="font-plex text-xs tracking-[0.2em] uppercase" style={{ color: 'var(--alerta-nr1)' }}>
          Calculadora de exposição
        </p>
      </div>

      <label className="block">
        <span className="font-sora text-sm text-[color:var(--tinta)]/80">
          Quantos funcionários sua escola tem?
        </span>
        <div className="mt-3 flex items-center gap-4">
          <input
            type="range"
            min={10}
            max={2000}
            step={5}
            value={emp}
            onChange={(e) => setEmp(Number(e.target.value))}
            className="flex-1 accent-[color:var(--alerta-nr1)]"
            aria-label="Número de funcionários"
          />
          <span className="font-plex text-lg font-semibold w-20 text-right">{emp}</span>
        </div>
      </label>

      <div className="mt-8 grid gap-4">
        <Row
          label="Exposição estimada a autuações"
          value={`${brl(fine.min)} — ${brl(fine.max)}`}
          tone="danger"
        />
        <Row
          label="Custo médio de rotatividade docente / ano"
          value={brl(churn)}
        />
        <Row
          label="Dias até a próxima fiscalização programada do MTE"
          value="Consulte no Radar"
          muted
        />
      </div>

      <p className="mt-6 font-sora text-xs text-[color:var(--tinta)]/60">
        Estimativas educativas com base em dados públicos do MTE (Portaria MTP 423/2021) e do setor educacional (IBGE/INEP).
        O Radar gratuito calcula o seu cenário real.
      </p>

      <div className="mt-6">
        <Link
          to={RADAR_CTA_TO}
          className="inline-flex items-center gap-2 font-sora font-semibold text-[color:var(--alerta-nr1)] hover:gap-3 transition-all"
        >
          Calcular meu cenário real no Radar <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

const Row: React.FC<{ label: string; value: string; tone?: 'danger'; muted?: boolean }> = ({
  label,
  value,
  tone,
  muted,
}) => (
  <div
    className="flex items-baseline justify-between gap-4 pb-3 border-b border-[color:var(--nevoa)]"
  >
    <span className="font-sora text-sm text-[color:var(--tinta)]/80">{label}</span>
    <span
      className="font-plex font-semibold text-base md:text-lg"
      style={{
        color: tone === 'danger' ? 'var(--alerta-nr1)' : muted ? 'rgba(26,31,29,.55)' : 'var(--verde-mata)',
      }}
    >
      {value}
    </span>
  </div>
);

// ─────────────────────────────────────────────────────────────
// FAQ
// ─────────────────────────────────────────────────────────────
const FAQ_ITEMS = [
  {
    q: 'Meus professores não têm tempo para mais uma plataforma.',
    a: 'Concordamos — e projetamos por isso. Nenhuma tarefa docente passa de 3 minutos por dia, e medimos esse tempo como métrica de saúde do produto. O que consome tempo hoje (relatórios, evidências para o GRO, planos de ação) o sistema gera sozinho.',
  },
  {
    q: 'E a LGPD, com dados de menores?',
    a: 'Consentimento granular por responsável legal, portal de titularidade com exportação e exclusão em um clique, dados individuais nunca visíveis a gestores — só agregados por turma com k-anonimato. Nossa DPIA está publicada e o encarregado de dados responde em até 48h.',
  },
  {
    q: 'Isso substitui o psicólogo escolar?',
    a: 'Nunca. A plataforma não diagnostica, não trata e não rotula. Ela identifica padrões coletivos, sugere práticas de psicologia positiva e, diante de qualquer sinal de crise, direciona imediatamente para adultos de confiança e para o CVV 188. Psicólogos escolares ganham um painel — não um concorrente.',
  },
  {
    q: 'Como isso conversa com meu sistema acadêmico?',
    a: 'SSO com Google Workspace for Education, API pública documentada e webhooks para os principais sistemas do mercado. Importação de turmas em CSV no primeiro dia.',
  },
  {
    q: 'O que exatamente eu apresento numa fiscalização do MTE?',
    a: 'O inventário de riscos psicossociais atualizado, o plano de ação com trilha de auditoria, as evidências de implementação e — no plano Floresta — o laudo assinado por profissional habilitado. Tudo exportável em PDF com um clique.',
  },
  {
    q: 'E se não funcionar com a minha comunidade?',
    a: 'Por isso todo contrato de rede começa com um piloto científico de 90 dias, com medição pré/pós COPSOQ II. Se os dados não mostrarem movimento, você encerra sem multa. Nós preferimos provar a prometer.',
  },
];

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const { trackEvent } = useAnonymousAnalytics('/florescer-os');
  return (
    <div className="divide-y" style={{ borderColor: 'var(--nevoa)' }}>
      {FAQ_ITEMS.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={i} className="py-2">
            <button
              onClick={() => {
                setOpen(isOpen ? null : i);
                if (!isOpen) trackEvent('faq_open', { index: i });
              }}
              className="w-full flex items-start justify-between gap-6 py-5 text-left group"
              aria-expanded={isOpen}
            >
              <span className="font-fraunces text-xl md:text-2xl leading-snug text-[color:var(--verde-mata)]">
                {item.q}
              </span>
              <ChevronDown
                className={`h-5 w-5 mt-2 flex-none transition-transform ${isOpen ? 'rotate-180' : ''}`}
                style={{ color: 'var(--verde-folha)' }}
              />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                  className="overflow-hidden"
                >
                  <p className="font-sora text-[15px] leading-relaxed pb-6 max-w-3xl text-[color:var(--tinta)]/80">
                    {item.a}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Barra sticky
// ─────────────────────────────────────────────────────────────
function StickyBar() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      const p = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight);
      setVisible(p > 0.25 && p < 0.94);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: -60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -60, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed top-0 inset-x-0 z-50 h-14 flex items-center justify-between px-6 backdrop-blur-md"
          style={{ background: 'rgba(250,247,240,.85)', borderBottom: '1px solid var(--nevoa)' }}
        >
          <div className="flex items-center gap-2 font-fraunces text-lg">
            <Leaf className="h-4 w-4" style={{ color: 'var(--verde-folha)' }} />
            <span>Florescer <span className="font-plex text-sm">OS</span></span>
          </div>
          <Link
            to={RADAR_CTA_TO}
            className="inline-flex items-center gap-2 rounded-full px-4 py-2 font-sora font-semibold text-sm"
            style={{ background: 'var(--verde-folha)', color: 'var(--papel-fibra)' }}
          >
            Radar NR-1 gratuito <ArrowRight className="h-4 w-4" />
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─────────────────────────────────────────────────────────────
// PÁGINA
// ─────────────────────────────────────────────────────────────
export default function LandingV2() {
  const [params, setParams] = useSearchParams();
  const initial = (params.get('p') as Persona) || 'mantenedor';
  const [persona, setPersona] = useState<Persona>(
    (['mantenedor', 'pedagogico', 'rh', 'rede', 'publica'] as Persona[]).includes(initial) ? initial : 'mantenedor'
  );
  const { trackEvent } = useAnonymousAnalytics('/florescer-os');

  useEffect(() => {
    trackEvent('landing_view', { variant: 'v2', persona });
  }, [persona, trackEvent]);

  const changePersona = (p: Persona) => {
    setPersona(p);
    const next = new URLSearchParams(params);
    next.set('p', p);
    setParams(next, { replace: true });
    trackEvent('persona_select', { persona: p });
  };

  return (
    <div className="florescer-scope font-sora min-h-screen">
      <Helmet>
        <title>Florescer OS — o sistema operacional do florescimento educacional | NR-1 ready</title>
        <meta
          name="description"
          content="A plataforma que transforma a NR-1 em cultura de florescimento — ciência PERMA+V, diagnóstico COPSOQ II e engajamento real."
        />
        <meta property="og:title" content="Florescer OS — Sistema Operacional do Florescimento Educacional" />
        <meta property="og:description" content="Compliance é o mínimo. Florescer é o padrão." />
        <link rel="canonical" href="/florescer-os" />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: FAQ_ITEMS.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        })}</script>
      </Helmet>

      <StickyBar />

      {/* ────────── SEÇÃO 1 · HERO CINÉTICO ────────── */}
      <Section id="hero" className="pt-32 md:pt-40 pb-20">
        <div className="grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-12 lg:gap-16 items-center">
          <div className="max-w-2xl">
            <Eyebrow>
              Infraestrutura de bem-estar para a educação · NR-1 ready
            </Eyebrow>

            <div className="mt-6 min-h-[220px] md:min-h-[280px]">
              <AnimatePresence mode="wait">
                <motion.h1
                  key={persona}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3 }}
                  className="font-fraunces text-[color:var(--verde-mata)] font-semibold leading-[1.02]"
                  style={{ fontSize: 'clamp(2.4rem, 5.4vw, 4.2rem)' }}
                >
                  {HEROES[persona]}
                </motion.h1>
              </AnimatePresence>
            </div>

            <p className="mt-8 max-w-xl font-sora text-[17px] md:text-[19px] leading-relaxed text-[color:var(--tinta)]/85">
              A plataforma que transforma a obrigação da NR-1 em cultura de florescimento — com ciência
              PERMA+V, diagnóstico COPSOQ II e o engajamento que a sua comunidade escolar nunca teve.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <PrimaryCTA to={RADAR_CTA_TO} onClick={() => trackEvent('radar_cta_click', { placement: 'hero' })}>
                Fazer o Radar NR-1 gratuito — 5 minutos <ArrowRight className="h-4 w-4" />
              </PrimaryCTA>
              <GhostCTA to="/auth">
                <Sparkles className="h-4 w-4" /> Começar como pessoa
              </GhostCTA>
            </div>
            <p className="mt-4 font-plex text-xs text-[color:var(--tinta)]/55">
              Sem cadastro. Sem cartão. PDF executivo na hora.
            </p>

            {/* Seletor de persona */}
            <div className="mt-10 flex flex-wrap gap-2">
              {PERSONAS.map((p) => {
                const active = p.id === persona;
                const Icon = p.icon;
                return (
                  <button
                    key={p.id}
                    onClick={() => changePersona(p.id)}
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-sora transition-all border ${
                      active ? 'text-[color:var(--papel-fibra)]' : 'text-[color:var(--tinta)]/70 hover:text-[color:var(--verde-mata)]'
                    }`}
                    style={{
                      background: active ? 'var(--verde-mata)' : 'transparent',
                      borderColor: active ? 'var(--verde-mata)' : 'var(--nevoa)',
                    }}
                  >
                    <Icon className="h-3.5 w-3.5" /> {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Retrato editorial fotorrealista */}
          <div className="relative">
            <div
              className="relative overflow-hidden rounded-[2rem]"
              style={{ boxShadow: '0 40px 100px -40px rgba(14,59,46,.55)' }}
            >
              <img
                src={professoraImg}
                alt="Professora brasileira em sala de aula com expressão de alívio e esperança"
                width={1280}
                height={1024}
                className="w-full h-auto object-cover"
                loading="eager"
              />
              <div
                className="absolute inset-0"
                style={{ background: 'linear-gradient(180deg, transparent 45%, rgba(14,59,46,.65) 100%)' }}
              />
              <figcaption className="absolute bottom-5 left-5 right-5 font-plex text-[11px] tracking-[0.15em] uppercase text-[color:var(--papel-fibra)]/90">
                Quem cuida de quem aprende também precisa florescer.
              </figcaption>
            </div>
            {/* Anel compact ao lado como assinatura */}
            <div className="absolute -bottom-6 -left-6 hidden md:block rounded-2xl p-3" style={{ background: 'var(--papel-fibra)', border: '1px solid var(--nevoa)', boxShadow: '0 20px 40px -20px rgba(14,59,46,.35)' }}>
              <AnelFlorescimento compact />
            </div>
          </div>
        </div>
      </Section>

      {/* ────────── SEÇÃO 2 · DOR REAL (dados verificados) ────────── */}
      <SilentCrisisSection variant="florescer" />

      {/* ────────── SEÇÃO 3 · ÂNCORA NR-1 (B2B) ────────── */}
      <NR1AnchorSection />

      {/* ────────── SEÇÃO 3.b · CALCULADORA DE EXPOSIÇÃO ────────── */}
      <Section id="exposicao" className="pt-0 md:pt-0 pb-24 md:pb-32">
        <div className="grid lg:grid-cols-5 gap-12 items-start">
          <div className="lg:col-span-2">
            <Eyebrow>Custo do inatendimento</Eyebrow>
            <h2 className="mt-5 font-fraunces font-semibold text-[color:var(--verde-mata)] leading-[1.05]" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>
              Ponha um número na sua exposição.
            </h2>
            <p className="mt-6 font-sora text-[17px] leading-relaxed text-[color:var(--tinta)]/80">
              Estimativa educativa com base em dados públicos do MTE e do setor educacional.
              Depois, calcule o seu cenário real no Radar — gratuito, sem cadastro.
            </p>
          </div>
          <div className="lg:col-span-3">
            <CalculadoraExposicao />
          </div>
        </div>
      </Section>

      {/* ────────── SEÇÃO 4 · OBSERVATÓRIO DE AFERIÇÃO ────────── */}
      <Section id="observatorio" className="pt-8 md:pt-12">
        <ObservatorioAfericao />
      </Section>


      {/* ────────── SEÇÃO 4 · MANIFESTO + LOOPS ────────── */}
      <Section id="virada" dark className="py-32 md:py-40">
        <div className="max-w-4xl">
          <Eyebrow light>A virada</Eyebrow>
          <div className="mt-10 space-y-16 md:space-y-24">
            {[
              'Compliance é o mínimo. Florescer é o padrão.',
              'Onde a lei exige gestão de risco, nós instalamos gestão de florescimento.',
              'Não é um app. É o sistema operacional da escola que cuida de quem ensina e de quem aprende.',
            ].map((line, i) => (
              <motion.p
                key={i}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-15%' }}
                transition={{ duration: 0.7, delay: i * 0.1 }}
                className="font-fraunces font-medium leading-[1.05]"
                style={{ fontSize: 'clamp(2rem, 4.5vw, 3.4rem)' }}
              >
                {line}
              </motion.p>
            ))}
          </div>

          <div className="mt-24 grid md:grid-cols-4 gap-4">
            {[
              { t: '3 min / dia', d: 'check-in emocional e micro-prática' },
              { t: '20 min / semana', d: 'missão coletiva da turma' },
              { t: '8 semanas', d: 'expedição por tradições mundiais de felicidade' },
              { t: '1 ano letivo', d: 'certificação Escola que Floresce™' },
            ].map((l, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="rounded-xl p-6"
                style={{ background: 'rgba(250,247,240,.06)', border: '1px solid rgba(250,247,240,.15)' }}
              >
                <div className="font-plex text-xs tracking-widest uppercase" style={{ color: 'var(--ouro-selo)' }}>
                  Loop {i + 1}
                </div>
                <div className="mt-3 font-fraunces text-2xl">{l.t}</div>
                <div className="mt-2 font-sora text-sm text-[color:var(--papel-fibra)]/70">{l.d}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* ────────── SEÇÃO 5 · SCROLLYTELLING ────────── */}
      <Section id="dia" className="py-32">
        <Eyebrow>Um dia. Três telas.</Eyebrow>
        <h2 className="mt-5 font-fraunces font-semibold text-[color:var(--verde-mata)] leading-[1.05]" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>
          Como o Florescer OS acontece na prática.
        </h2>

        <div className="mt-16 space-y-24">
          <Scene
            time="7h42"
            actor="A aluna · Lívia, 7º ano"
            body="Faz o check-in no celular antes da primeira aula. Dois toques: como está o coração, quanta energia no corpo. A missão do dia sugere uma prática de gratidão de 90 segundos. A sequência dela: 34 dias."
            visual={<MockCheckin />}
          />
          <Scene
            reverse
            time="12h15"
            actor="O professor · Prof. Anderson"
            body="Abre o painel da turma. O Maestro — copiloto de IA — sinaliza que a dimensão Relacionamentos caiu na 7ª B e sugere um círculo de diálogo com roteiro pronto. Preparação: 3 minutos. Nenhum dado individual exposto."
            visual={<MockTurmaPanel />}
          />
          <Scene
            time="17h30"
            actor="A diretora · Diretora Regina"
            body="Revisa o painel executivo: índice de florescimento da escola, inventário NR-1 atualizado automaticamente, plano de ação com dois itens vencendo. O relatório para a mantenedora sai em um clique — assinado pela ciência, não pelo achismo."
            visual={<MockExecPanel />}
          />
        </div>

        <p className="mt-20 max-w-2xl font-fraunces text-2xl md:text-3xl text-[color:var(--verde-mata)] leading-snug">
          Três pessoas. Três minutos cada. Um sistema inteiro florescendo.
        </p>
      </Section>

      {/* ────────── SEÇÃO 5.b · IMAGEM EDITORIAL — ADOLESCENTES ────────── */}
      <section aria-hidden className="relative w-full px-6 md:px-10 pb-16 md:pb-24">
        <div className="mx-auto max-w-6xl">
          <div className="relative overflow-hidden rounded-[2rem]" style={{ boxShadow: '0 40px 100px -40px rgba(14,59,46,.5)' }}>
            <img
              src={adolescentesImg}
              alt="Adolescentes brasileiros conversando em corredor de escola pública"
              width={1280}
              height={1024}
              loading="lazy"
              className="w-full h-[380px] md:h-[520px] object-cover"
            />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(14,59,46,.15) 0%, rgba(14,59,46,.75) 100%)' }} />
            <div className="absolute bottom-8 left-8 right-8 md:bottom-12 md:left-12 md:right-12">
              <p className="font-plex text-[11px] tracking-[0.22em] uppercase text-[color:var(--ouro-selo)]">
                O florescimento é uma competência
              </p>
              <p className="mt-3 font-fraunces text-[color:var(--papel-fibra)] leading-[1.05] max-w-2xl" style={{ fontSize: 'clamp(1.6rem, 3.4vw, 2.6rem)' }}>
                E competência se ensina, se treina e se mede — antes que o silêncio vire crise.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ────────── SEÇÃO 5.c · INOVAÇÕES ────────── */}
      <InovacoesShowcase />



      {/* ────────── SEÇÃO 5.d · BASE CIENTÍFICA (números, linguagem clara) ────────── */}
      <BaseCientificaV2Section />

      {/* ────────── SEÇÃO 6 · EVIDÊNCIA CIENTÍFICA (metodologias, para quem quer o detalhe técnico) ────────── */}
      <Section id="ciencia">
        <Eyebrow>Evidência</Eyebrow>
        <h2 className="mt-5 font-fraunces font-semibold text-[color:var(--verde-mata)] leading-[1.05]" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>
          Construído sobre ciência publicada. Não sobre tendência.
        </h2>

        <div className="mt-14 grid md:grid-cols-2 gap-6">
          {[
            {
              t: 'PERMA+V',
              d: 'O modelo de florescimento de Martin Seligman, estendido com Vitalidade, é a ontologia de todos os nossos dados — não um slogan de marketing.',
            },
            {
              t: 'COPSOQ II',
              d: 'Diagnóstico psicossocial validado internacionalmente, com crosswalk proprietário para os fatores de risco da NR-1.',
            },
            {
              t: 'ISO 45003 & NR-1 / GRO',
              d: 'Cada indicador do painel mapeia para uma exigência normativa. Auditoria sem tradução.',
            },
            {
              t: 'Ciência do aprendizado',
              d: 'Repetição espaçada (SM-2) na formação docente — a mesma engenharia do Duolingo, a serviço do bem-estar.',
            },
          ].map((c) => (
            <div key={c.t} className="rounded-xl p-8" style={{ border: '1px solid var(--nevoa)' }}>
              <div className="font-plex text-xs tracking-[0.2em] uppercase text-[color:var(--verde-folha)]">Fundamento</div>
              <h3 className="mt-3 font-fraunces text-2xl text-[color:var(--verde-mata)]">{c.t}</h3>
              <p className="mt-3 font-sora text-[15px] leading-relaxed text-[color:var(--tinta)]/75">{c.d}</p>
            </div>
          ))}
        </div>

        <p className="mt-10 max-w-3xl font-sora text-[15px] leading-relaxed text-[color:var(--tinta)]/75">
          Toda a nossa IA opera sob contrato de governança público: limites clínicos, auditoria de equidade e
          redirecionamento imediato ao CVV 188 em sinais de crise.{' '}
          <Link to="/admin/fairness" className="underline decoration-[color:var(--verde-folha)] underline-offset-4">
            Ler nosso Relatório de IA Responsável →
          </Link>
        </p>
      </Section>

      {/* ────────── SEÇÃO 7 · CERTIFICAÇÃO (dark) ────────── */}
      <Section id="certificacao" dark>
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <Eyebrow light>Certificação</Eyebrow>
            <h2 className="mt-5 font-fraunces font-semibold leading-[1.02]" style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.4rem)', color: 'var(--ouro-selo)' }}>
              Escola que Floresce™
            </h2>
            <p className="mt-6 font-sora text-[17px] leading-relaxed text-[color:var(--papel-fibra)]/85">
              Bronze, Prata e Ouro. Critérios auditáveis, evidências reais, credencial verificável publicamente por
              qualquer família — no padrão Open Badges.
            </p>
            <p className="mt-4 font-sora text-[17px] leading-relaxed text-[color:var(--papel-fibra)]/70">
              Não é um troféu de participação. É a prova, assinada por dados, de que a sua escola cuida de gente antes
              de cuidar de ranking.
            </p>
            <p className="mt-8 font-plex text-xs tracking-[0.2em] uppercase" style={{ color: 'var(--ouro-selo)' }}>
              Turma de certificação 2027 · inscrições abertas para escolas fundadoras
            </p>
            <div className="mt-8">
              <Link
                to="/certificacao"
                className="inline-flex items-center gap-2 rounded-full px-6 py-4 font-sora font-semibold"
                style={{ border: '1px solid var(--ouro-selo)', color: 'var(--ouro-selo)' }}
              >
                Conhecer os critérios de certificação <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="flex justify-center">
            <SeloEscolaFloresce />
          </div>
        </div>
      </Section>

      {/* ────────── SEÇÃO 8 · PLANOS ────────── */}
      <Section id="planos">
        <Eyebrow>Planos</Eyebrow>
        <h2 className="mt-5 font-fraunces font-semibold text-[color:var(--verde-mata)] leading-[1.05]" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>
          Preço público. Como deve ser.
        </h2>

        {/* Fonte única de preço: PRICING_PLANS (mesmo catálogo do checkout /contratar
            e do backend mp-create-preference) — nunca hardcodar valores aqui. */}
        <div className="mt-14 grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {PRICING_PLANS.map((p) => {
            const meta = PLAN_CARD_META[p.id] ?? PLAN_CARD_META.free;
            return (
              <PlanCard
                key={p.id}
                featured={p.highlight}
                name={p.name}
                audience={meta.audience}
                price={formatSeatPrice(p.price_per_student)}
                unit={p.price_per_student ? `/aluno/mês · min. ${p.min_seats?.toLocaleString('pt-BR')} usuários` : undefined}
                highlight={meta.highlight}
                ctaLabel={meta.ctaLabel}
                ctaTo={p.id === 'free' ? '/auth' : `/contratar?plan=${p.id}`}
              />
            );
          })}
        </div>

        <p className="mt-8 font-sora text-sm text-[color:var(--tinta)]/70">
          Plano anual (2 meses por nossa conta) disponível na proposta comercial — o checkout online é mensal.
          Sem taxa de implantação nos planos Semente e Broto. LGPD nativa em todos.
        </p>
        <p className="mt-3 font-plex text-xs tracking-wider text-[color:var(--tinta)]/50 uppercase">
          Add-ons · Escola de Pais · Devolutiva Executiva por IA · Formação docente certificada 40h
        </p>
      </Section>

      {/* ────────── SEÇÃO 9 · FAQ ────────── */}
      <Section id="faq">
        <Eyebrow>Objeções</Eyebrow>
        <h2 className="mt-5 font-fraunces font-semibold text-[color:var(--verde-mata)] leading-[1.05]" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>
          As perguntas que um bom diretor faz antes de assinar.
        </h2>
        <div className="mt-12">
          <Faq />
        </div>
      </Section>

      {/* ────────── SEÇÃO 10 · FECHO ────────── */}
      <Section id="fecho" dark className="py-32 md:py-44 text-center">
        <div className="flex justify-center mb-10">
          <AnelFlorescimento compact />
        </div>
        <h2 className="mx-auto max-w-3xl font-fraunces font-semibold leading-[1.02]" style={{ fontSize: 'clamp(2.4rem, 5vw, 4rem)' }}>
          A sua escola já cumpre a lei? Melhor: ela já floresce?
        </h2>
        <div className="mt-12 flex flex-wrap justify-center gap-4">
          <PrimaryCTA to={RADAR_CTA_TO} onClick={() => trackEvent('radar_cta_click', { placement: 'final' })}>
            Fazer o Radar NR-1 gratuito — 5 minutos <ArrowRight className="h-4 w-4" />
          </PrimaryCTA>
          <GhostCTA to="/contratar" light>
            <CalendarClock className="h-4 w-4" /> Agendar demonstração executiva
          </GhostCTA>
        </div>
        <p className="mt-10 font-plex text-xs tracking-[0.2em] uppercase text-[color:var(--papel-fibra)]/60">
          Radar sem cadastro · Piloto de 90 dias com garantia de dados · LGPD nativa
        </p>
      </Section>

      {/* Rodapé mínimo */}
      <footer className="px-6 py-16 border-t" style={{ borderColor: 'var(--nevoa)' }}>
        <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-2 font-fraunces text-xl">
            <Leaf className="h-4 w-4" style={{ color: 'var(--verde-folha)' }} />
            Florescer <span className="font-plex text-sm">OS</span>
          </div>
          <nav className="flex flex-wrap gap-6 font-sora text-sm text-[color:var(--tinta)]/70">
            <Link to="/admin/fairness">IA Responsável</Link>
            <Link to="/privacidade">Privacidade & DPIA</Link>
            <Link to="/privacidade">Termos</Link>
            <a href="mailto:dpo@felicidadeparatodos.com.br">Encarregado de dados</a>
          </nav>
          <span className="font-plex text-xs text-[color:var(--tinta)]/50">
            Instituto Felicidade Para Todos
          </span>
        </div>
      </footer>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Auxiliares visuais
// ─────────────────────────────────────────────────────────────
const StatBlock: React.FC<{ n: number; label: string }> = ({ n, label }) => (
  <div>
    <div className="font-plex text-4xl md:text-5xl font-semibold text-[color:var(--verde-mata)]">
      <AnimatedCount target={n} />
    </div>
    <div className="mt-3 font-sora text-sm text-[color:var(--tinta)]/70">{label}</div>
  </div>
);

const Scene: React.FC<{
  time: string;
  actor: string;
  body: string;
  visual: React.ReactNode;
  reverse?: boolean;
}> = ({ time, actor, body, visual, reverse }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-10%' }}
    transition={{ duration: 0.6 }}
    className={`grid lg:grid-cols-2 gap-10 items-center ${reverse ? 'lg:[direction:rtl]' : ''}`}
  >
    <div className="[direction:ltr]">
      <div className="font-plex text-xs tracking-[0.2em] uppercase text-[color:var(--verde-folha)]">{time}</div>
      <h3 className="mt-3 font-fraunces text-3xl md:text-4xl text-[color:var(--verde-mata)]">{actor}</h3>
      <p className="mt-5 font-sora text-[17px] leading-relaxed text-[color:var(--tinta)]/80 max-w-lg">{body}</p>
    </div>
    <div className="[direction:ltr] rounded-2xl overflow-hidden" style={{ background: '#FCFAF4', border: '1px solid var(--nevoa)', boxShadow: '0 24px 60px -40px rgba(14,59,46,.35)' }}>
      {visual}
    </div>
  </motion.div>
);

// Mock dashboards (SVG puros — sem imagem externa)
function MockDashboard() {
  return (
    <div className="grid md:grid-cols-3 gap-4">
      <div className="col-span-1 rounded-lg p-4" style={{ background: '#FAF7F0', border: '1px solid var(--nevoa)' }}>
        <div className="font-plex text-[10px] tracking-widest uppercase text-[color:var(--tinta)]/60">Índice de Florescimento</div>
        <div className="mt-2 font-plex text-3xl font-semibold text-[color:var(--verde-mata)]">7,3<span className="text-base text-[color:var(--tinta)]/50">/10</span></div>
        <div className="mt-3 h-2 rounded-full" style={{ background: 'var(--nevoa)' }}>
          <div className="h-2 rounded-full" style={{ width: '73%', background: 'var(--verde-folha)' }} />
        </div>
      </div>
      <div className="col-span-2 rounded-lg p-4" style={{ background: '#FAF7F0', border: '1px solid var(--nevoa)' }}>
        <div className="font-plex text-[10px] tracking-widest uppercase text-[color:var(--tinta)]/60">PERMA+V · últimos 30 dias</div>
        <div className="mt-4 grid grid-cols-6 gap-2 items-end h-24">
          {[62, 78, 55, 81, 70, 74].map((v, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <div className="w-full rounded-t" style={{ height: `${v}%`, background: PERMA_PETALS[i].color }} />
              <span className="font-plex text-[10px] text-[color:var(--tinta)]/60">{PERMA_PETALS[i].key}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="col-span-3 rounded-lg p-4" style={{ background: '#FAF7F0', border: '1px solid var(--nevoa)' }}>
        <div className="flex justify-between items-center">
          <div className="font-plex text-[10px] tracking-widest uppercase text-[color:var(--tinta)]/60">NR-1 · Inventário de riscos psicossociais</div>
          <span className="font-plex text-[10px] px-2 py-0.5 rounded-full" style={{ background: 'rgba(46,125,91,.15)', color: 'var(--verde-mata)' }}>atualizado hoje</span>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-3 font-plex text-xs">
          {['Demandas', 'Autonomia', 'Suporte', 'Reconhecimento'].map((l, i) => (
            <div key={l} className="rounded p-2" style={{ background: 'var(--papel-fibra)' }}>
              <div className="text-[color:var(--tinta)]/60">{l}</div>
              <div className="mt-1 text-lg font-semibold text-[color:var(--verde-mata)]">{[68, 72, 81, 59][i]}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function MockCheckin() {
  return (
    <div className="p-8 flex flex-col items-center">
      <div className="font-plex text-[10px] uppercase tracking-widest text-[color:var(--tinta)]/60">Check-in de bem-estar</div>
      <div className="mt-4 flex gap-4 text-3xl">
        {['🙂', '😌', '🥰', '😔', '⚡'].map((e, i) => (
          <span key={i} className={`h-14 w-14 rounded-full flex items-center justify-center ${i === 2 ? 'ring-2 ring-[color:var(--verde-folha)]' : ''}`} style={{ background: 'var(--papel-fibra)' }}>{e}</span>
        ))}
      </div>
      <div className="mt-6 flex items-center gap-2 font-plex text-sm">
        🔥 <span className="font-semibold text-[color:var(--verde-mata)]">34 dias</span> de sequência
      </div>
      <div className="mt-4 rounded-lg px-4 py-3 font-sora text-sm text-[color:var(--tinta)]/80" style={{ background: 'rgba(46,125,91,.08)' }}>
        Missão de hoje · 90s de gratidão
      </div>
    </div>
  );
}
function MockTurmaPanel() {
  return (
    <div className="p-6">
      <div className="flex items-center justify-between">
        <div className="font-plex text-[10px] tracking-widest uppercase text-[color:var(--tinta)]/60">7ª B · Painel do professor</div>
        <span className="font-plex text-[10px] px-2 py-0.5 rounded-full" style={{ background: 'rgba(180,69,47,.12)', color: 'var(--alerta-nr1)' }}>alerta suave</span>
      </div>
      <div className="mt-4 grid grid-cols-6 gap-2 items-end h-20">
        {[70, 68, 45, 72, 75, 71].map((v, i) => (
          <div key={i} className="flex flex-col items-center gap-1">
            <div className={`w-full rounded-t ${i === 2 ? 'opacity-100' : 'opacity-60'}`} style={{ height: `${v}%`, background: PERMA_PETALS[i].color }} />
            <span className="font-plex text-[10px]">{PERMA_PETALS[i].key}</span>
          </div>
        ))}
      </div>
      <div className="mt-5 rounded-lg p-4" style={{ background: 'rgba(46,125,91,.08)' }}>
        <div className="font-plex text-[10px] uppercase tracking-widest text-[color:var(--verde-folha)]">Sugestão do Maestro</div>
        <div className="mt-1 font-sora text-sm text-[color:var(--verde-mata)]">Círculo de diálogo · roteiro pronto · 20 min</div>
      </div>
    </div>
  );
}
function MockExecPanel() {
  return (
    <div className="p-6">
      <div className="font-plex text-[10px] tracking-widest uppercase text-[color:var(--tinta)]/60">Painel executivo · Colégio Aurora</div>
      <div className="mt-4 grid grid-cols-3 gap-3">
        {[
          ['Florescimento', '7,3'],
          ['NR-1 GRO', '92%'],
          ['Adesão docente', '86%'],
        ].map(([l, v]) => (
          <div key={l} className="rounded-lg p-3" style={{ background: 'var(--papel-fibra)' }}>
            <div className="font-plex text-[10px] uppercase tracking-widest text-[color:var(--tinta)]/60">{l}</div>
            <div className="mt-1 font-plex text-2xl font-semibold text-[color:var(--verde-mata)]">{v}</div>
          </div>
        ))}
      </div>
      <div className="mt-5 space-y-2 font-sora text-sm">
        <div className="flex justify-between p-3 rounded" style={{ background: 'var(--papel-fibra)' }}>
          <span>Plano de ação · Reconhecimento docente</span>
          <span className="font-plex text-xs" style={{ color: 'var(--alerta-nr1)' }}>vence em 4 dias</span>
        </div>
        <div className="flex justify-between p-3 rounded" style={{ background: 'var(--papel-fibra)' }}>
          <span>Plano de ação · Círculo restaurativo 7ª B</span>
          <span className="font-plex text-xs" style={{ color: 'var(--verde-folha)' }}>em andamento</span>
        </div>
      </div>
    </div>
  );
}

function SeloEscolaFloresce() {
  const reduced = useReducedMotion();
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  return (
    <div className="relative flex flex-col items-center">
      <motion.div
        className="relative"
        style={{ perspective: 900 }}
        onMouseMove={(e) => {
          if (reduced) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width - 0.5;
          const py = (e.clientY - rect.top) / rect.height - 0.5;
          setTilt({ x: py * -14, y: px * 14 });
        }}
        onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      >
        {/* halo dourado pulsante atrás do selo */}
        <motion.div
          aria-hidden
          className="absolute inset-0 -z-10 rounded-full blur-3xl"
          style={{ background: 'radial-gradient(closest-side, rgba(199,154,59,.38), transparent)' }}
          animate={reduced ? undefined : { opacity: [0.4, 0.65, 0.4], scale: [1, 1.05, 1] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        />

        <motion.div
          animate={{ rotateX: tilt.x, rotateY: tilt.y }}
          transition={{ type: 'spring', stiffness: 120, damping: 14 }}
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/*
           * Redesign minimal-premium (feedback do fundador: a 1ª versão
           * ficou poluída — arcos prismáticos largos pareciam adesivos e
           * as 6 bolinhas PERMA, confete). Linguagem nova: medalha de
           * linha — anéis dourados FINOS, um único arco de brilho fino
           * varrendo o perímetro, e uma flor geométrica de contorno no
           * lugar das bolinhas. Ouro + verde-mata apenas; as cores PERMA
           * vivem no Observatório, não no selo.
           */}
          <svg
            viewBox="0 0 300 300"
            width={320}
            height={320}
            role="img"
            aria-label="Exemplo ilustrativo do selo Escola que Floresce, nível Ouro"
          >
            <defs>
              <linearGradient id="selo-ouro" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#E8C374" />
                <stop offset="50%" stopColor="#C79A3B" />
                <stop offset="100%" stopColor="#8A6524" />
              </linearGradient>
              <radialGradient id="selo-disco" cx="38%" cy="30%" r="80%">
                <stop offset="0%" stopColor="#155440" />
                <stop offset="100%" stopColor="#0A2C22" />
              </radialGradient>
              {/* brilho que varre o anel — um traço fino, não uma faixa */}
              <linearGradient id="selo-sheen" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FFF3D6" stopOpacity="0" />
                <stop offset="50%" stopColor="#FFF3D6" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#FFF3D6" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* disco central */}
            <circle cx="150" cy="150" r="112" fill="url(#selo-disco)" />
            <circle cx="150" cy="150" r="112" fill="none" stroke="url(#selo-ouro)" strokeWidth="1.5" />

            {/* anéis finos de medalha */}
            <circle cx="150" cy="150" r="140" fill="none" stroke="url(#selo-ouro)" strokeWidth="2.5" />
            <circle cx="150" cy="150" r="132" fill="none" stroke="url(#selo-ouro)" strokeWidth="0.75" opacity="0.55" />

            {/* arco de brilho fino girando no espaço entre os anéis */}
            <motion.circle
              cx="150"
              cy="150"
              r="136"
              fill="none"
              stroke="url(#selo-sheen)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="90 764"
              style={{ transformOrigin: '150px 150px' }}
              animate={reduced ? undefined : { rotate: 360 }}
              transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
            />

            {/* flor de contorno — 6 pétalas elípticas finas em ouro */}
            <motion.g
              style={{ transformOrigin: '150px 112px' }}
              animate={reduced ? undefined : { scale: [1, 1.03, 1] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              {[0, 60, 120, 180, 240, 300].map((deg) => (
                <ellipse
                  key={deg}
                  cx="150"
                  cy="86"
                  rx="11"
                  ry="26"
                  fill="rgba(232,195,116,0.10)"
                  stroke="#E8C374"
                  strokeWidth="1.4"
                  transform={`rotate(${deg} 150 112)`}
                />
              ))}
              <circle cx="150" cy="112" r="6" fill="url(#selo-ouro)" />
            </motion.g>

            {/* sparkles discretos, defasados */}
            {[{ x: 218, y: 78, d: 0 }, { x: 74, y: 196, d: 1.6 }].map((s) => (
              <motion.path
                key={`${s.x}-${s.y}`}
                d={`M ${s.x} ${s.y - 6} L ${s.x + 1.6} ${s.y - 1.6} L ${s.x + 6} ${s.y} L ${s.x + 1.6} ${s.y + 1.6} L ${s.x} ${s.y + 6} L ${s.x - 1.6} ${s.y + 1.6} L ${s.x - 6} ${s.y} L ${s.x - 1.6} ${s.y - 1.6} Z`}
                fill="#FFF3D6"
                animate={reduced ? { opacity: 0.5 } : { opacity: [0, 0.9, 0], scale: [0.6, 1, 0.6] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut', delay: s.d }}
                style={{ transformOrigin: `${s.x}px ${s.y}px` }}
              />
            ))}

            {/* tipografia — abaixo da flor, com respiro */}
            <text x="150" y="172" textAnchor="middle" fontFamily="Fraunces" fontSize="17" fill="#FAF7F0" fontWeight="500" letterSpacing="0.5">
              Escola que
            </text>
            <text x="150" y="196" textAnchor="middle" fontFamily="Fraunces" fontSize="23" fill="#E8C374" fontWeight="700">
              Floresce™
            </text>
            <line x1="118" y1="212" x2="182" y2="212" stroke="#C79A3B" strokeWidth="0.75" opacity="0.6" />
            <text x="150" y="230" textAnchor="middle" fontFamily="IBM Plex Mono" fontSize="9.5" fill="#E8C374" letterSpacing="5">
              OURO · 2027
            </text>
          </svg>
        </motion.div>
      </motion.div>

      {/* SeloEscolaFloresce só é usado dentro da seção "Certificação", que é
          <Section dark> (fundo var(--verde-mata)) — por isso a legenda usa
          papel-fibra (claro), não tinta (quase preto, ficava ilegível). */}
      <p className="mt-4 font-plex text-[10px] tracking-wider uppercase text-center" style={{ color: 'var(--papel-fibra)', opacity: 0.6 }}>
        Exemplo ilustrativo · critérios reais em /certificacao
      </p>
    </div>
  );
}

/** Copy de apresentação por plano — preços/nomes vêm SEMPRE de PRICING_PLANS. */
const PLAN_CARD_META: Record<string, { audience: string; highlight: string; ctaLabel: string }> = {
  free: {
    audience: 'conhecer sem risco',
    highlight: 'Até 50 usuários · gamificação + Loop Semanal + diagnóstico PERMA+V',
    ctaLabel: 'Começar grátis',
  },
  starter: {
    audience: 'escolas em início de jornada',
    highlight: 'Gamificação completa + AlegrIA + VIA Strengths + relatórios PDF',
    ctaLabel: 'Calcular meu plano',
  },
  pro: {
    audience: 'a escola completa (NR-1)',
    highlight: 'NR-1/GRO/PGR + COPSOQ II + plano de ação + certificação Bronze/Prata/Ouro',
    ctaLabel: 'Calcular meu plano',
  },
  rede: {
    audience: 'redes, secretarias e mantenedoras',
    highlight: 'Multi-escola + white-label + SSO/API + Customer Success dedicado',
    ctaLabel: 'Falar com especialista de redes',
  },
};

const PlanCard: React.FC<{
  name: string;
  audience: string;
  price: string;
  unit?: string;
  highlight: string;
  ctaLabel: string;
  ctaTo: string;
  featured?: boolean;
}> = ({ name, audience, price, unit, highlight, ctaLabel, ctaTo, featured }) => (
  <div
    className="rounded-2xl p-6 flex flex-col"
    style={{
      background: featured ? 'var(--verde-mata)' : 'var(--papel-fibra)',
      color: featured ? 'var(--papel-fibra)' : 'var(--tinta)',
      border: `1px solid ${featured ? 'transparent' : 'var(--nevoa)'}`,
      boxShadow: featured ? '0 30px 60px -30px rgba(14,59,46,.5)' : 'none',
    }}
  >
    <div className="font-plex text-xs tracking-[0.2em] uppercase" style={{ color: featured ? 'var(--ouro-selo)' : 'var(--verde-folha)' }}>
      {name}
    </div>
    <div className="mt-2 font-sora text-sm opacity-70">Para {audience}</div>
    <div className="mt-6 font-fraunces text-3xl font-semibold">
      {price} {unit && <span className="font-sora text-sm opacity-70">{unit}</span>}
    </div>
    <div className="mt-4 font-sora text-sm opacity-85 flex-1">{highlight}</div>
    <Link
      to={ctaTo}
      className="mt-6 inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 font-sora font-semibold text-sm"
      style={{
        background: featured ? 'var(--ouro-selo)' : 'var(--verde-folha)',
        color: featured ? 'var(--verde-mata)' : 'var(--papel-fibra)',
      }}
    >
      {ctaLabel} <ArrowRight className="h-4 w-4" />
    </Link>
  </div>
);
