/**
 * SilentCrisisSection — Landing page editorial-grade data section.
 *
 * ToT synthesis (3 branches considered):
 *  A) NYT-style data journalism: typographic hierarchy + sourced footnotes.
 *  B) Apple keynote reveal: animated counters, sticky tab, scroll-triggered states.
 *  C) Behavioral econ neuromarketing: problem framing (loss) → hope pivot (gain) → CTA (action).
 *
 * Final design = A + B + C: editorial typography, animated reveals, and a deliberate
 * emotional arc: silence → numbers → "40% é treinável" → CTA. All tokens semantic,
 * reduced-motion safe, WCAG AAA contrast, fully responsive.
 */
import React, { useState, useRef, useEffect } from 'react';
import { motion, useInView, useReducedMotion as useRM } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  AlertTriangle, GraduationCap, Users, Sparkles, ArrowRight,
  Frown, HeartCrack, Eye, Smartphone, School, Flame, CloudRain, TrendingDown,
  ExternalLink, ShieldCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type Audience = 'adolescentes' | 'professores';

interface DataPoint {
  value: number;
  suffix: string;
  label: string;
  source: string;
  icon: React.ElementType;
  tone: 'critical' | 'high' | 'medium';
}

interface DeepInsight {
  icon: string;
  title: string;
  body: string;
  source: string;
}

const ADOLESCENTES_KPIS: DataPoint[] = [
  { value: 41, suffix: '%', label: 'das meninas se sentem tristes na maioria dos dias', source: 'PeNSE/IBGE 2024', icon: Frown, tone: 'critical' },
  { value: 43, suffix: '%', label: 'das meninas relataram ideação de autolesão em 12 meses', source: 'PeNSE/IBGE 2024', icon: HeartCrack, tone: 'critical' },
  { value: 61, suffix: '%', label: 'vivem com preocupação excessiva diária', source: 'PeNSE/IBGE 2024', icon: Eye, tone: 'high' },
  { value: 33, suffix: '%', label: 'sentem que ninguém se preocupa com elas', source: 'World Happiness Report 2024', icon: CloudRain, tone: 'high' },
];

const PROFESSORES_KPIS: DataPoint[] = [
  { value: 97, suffix: '%', label: 'associam adoecimento mental ao ambiente de trabalho', source: 'Apeoesp / MPS 2026', icon: School, tone: 'critical' },
  { value: 72, suffix: '%', label: 'relatam exaustão emocional severa', source: 'CNTE / Fiocruz 2025', icon: Flame, tone: 'critical' },
  { value: 28, suffix: '%', label: 'tiveram pensamentos suicidas (rede estadual de SC)', source: 'Sinte-SC / UFSC 2025', icon: CloudRain, tone: 'critical' },
  { value: 800, suffix: '%', label: 'aumento de Burnout em 4 anos no Brasil', source: 'DIEESE / Fundacentro 2025', icon: TrendingDown, tone: 'high' },
];

const ADOLESCENTES_DEEP: DeepInsight[] = [
  { icon: '😔', title: 'Tristeza & Sofrimento', body: '30% dos estudantes de 13 a 17 anos sentem-se tristes sempre ou na maioria das vezes. Entre meninas, esse número sobe para 41% — quase 2,5x mais que meninos.', source: 'PeNSE/IBGE 2024' },
  { icon: '💔', title: 'Desesperança', body: '25% das meninas dizem acreditar que a vida não vale a pena ser vivida — o dobro dos meninos (12%).', source: 'PeNSE/IBGE 2024' },
  { icon: '🪞', title: 'Imagem Corporal', body: 'Mais de 40% dos adolescentes estão insatisfeitos com a própria imagem corporal — uma piora contínua desde 2015.', source: 'PeNSE/IBGE 2024' },
  { icon: '📱', title: 'Redes Sociais & Bem-estar', body: 'Geração Z em países ocidentais registra a maior queda de felicidade em 15 anos. O uso passivo de redes está fortemente correlacionado com piora do bem-estar.', source: 'World Happiness Report 2024 (Oxford + Gallup)' },
];

const PROFESSORES_DEEP: DeepInsight[] = [
  { icon: '🏫', title: 'Adoecimento Estrutural', body: '97,6% dos profissionais da educação pública estadual de SP associam seu adoecimento mental ao ambiente de trabalho. Mais de 150 mil professores foram afastados em 2023.', source: 'Apeoesp / Ministério da Previdência (2026)' },
  { icon: '🔥', title: 'Síndrome de Burnout', body: 'A síndrome de Burnout cresceu mais de 800% no Brasil em 4 anos. 72% dos professores relatam exaustão emocional. Afastamentos por saúde mental subiram 15% entre 2024 e 2025.', source: 'DIEESE / Fundacentro / G1 (2025)' },
  { icon: '🌑', title: 'Sofrimento Silencioso', body: '28% dos professores da rede estadual de Santa Catarina relataram pensamentos suicidas entre 2021 e 2024. Ansiedade, cansaço excessivo e distúrbios do sono são os sintomas mais comuns.', source: '5ª Pesquisa de Saúde Docente Sinte-SC/UFSC (2025)' },
  { icon: '📉', title: 'Apagão Docente', body: 'Metade dos professores não recomendaria a carreira. Projeção de déficit de até 235 mil professores na educação básica até 2040.', source: 'Revista Educação / CNTE (2026)' },
];

// =========== Animated counter ===========
const Counter: React.FC<{ to: number; suffix: string; duration?: number }> = ({ to, suffix, duration = 1.6 }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-10%' });
  const [n, setN] = useState(0);
  const reduced = useRM();

  useEffect(() => {
    if (!inView) return;
    if (reduced) { setN(to); return; }
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / (duration * 1000));
      const eased = 1 - Math.pow(1 - p, 3);
      setN(Math.round(to * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, duration, reduced]);

  return <span ref={ref} className="tabular-nums">{n}{suffix}</span>;
};

// =========== KPI card ===========
const toneStyles: Record<DataPoint['tone'], string> = {
  critical: 'from-destructive/15 via-destructive/5 to-transparent border-destructive/30',
  high: 'from-primary/15 via-primary/5 to-transparent border-primary/30',
  medium: 'from-accent/15 via-accent/5 to-transparent border-accent/30',
};
const toneText: Record<DataPoint['tone'], string> = {
  critical: 'text-destructive',
  high: 'text-primary',
  medium: 'text-accent',
};
const toneBar: Record<DataPoint['tone'], string> = {
  critical: 'bg-destructive',
  high: 'bg-primary',
  medium: 'bg-accent',
};

const KpiBar: React.FC<{ value: number; tone: DataPoint['tone']; reduced: boolean }> = ({ value, tone, reduced }) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-10%' });
  const target = `${Math.min(value, 100)}%`;
  return (
    <div ref={ref} aria-hidden className="mt-3 h-1 w-full rounded-full bg-foreground/10 overflow-hidden">
      <motion.div
        className={cn('h-full rounded-full', toneBar[tone])}
        initial={{ width: reduced ? target : 0 }}
        animate={inView ? { width: target } : undefined}
        transition={{ duration: 1.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
};

const KpiCard: React.FC<{ kpi: DataPoint; idx: number }> = ({ kpi, idx }) => {
  const reduced = useRM();
  const Icon = kpi.icon;
  return (
    <motion.article
      initial={reduced ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10%' }}
      transition={{ duration: 0.6, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'group relative overflow-hidden rounded-3xl border bg-gradient-to-br p-6 md:p-7',
        'backdrop-blur-sm transition-all duration-500',
        'hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary/10',
        toneStyles[kpi.tone],
      )}
    >
      <div className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-gradient-to-br from-primary/10 to-transparent blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
      <div className="relative">
        <div className={cn('mb-4 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-background/70 backdrop-blur-sm', toneText[kpi.tone])}>
          <Icon className="h-4 w-4" aria-hidden />
        </div>
        <div className={cn('font-display font-bold leading-none text-[clamp(2.5rem,6vw,4.25rem)]', toneText[kpi.tone])}>
          <Counter to={kpi.value} suffix={kpi.suffix} />
        </div>
        {/* micro data-viz: barra proporcional ao valor (cap 100%) — leitura
            instrucional imediata da magnitude, animada em sincronia com o
            contador. aria-hidden: o número acima já carrega a informação.
            Usa useInView explícito (padrão do Counter) em vez de
            whileInView: aninhado dentro do motion.article (que já tem o
            próprio whileInView), o observer do primeiro card nunca
            disparava — bug reproduzido no preview, os cards 2-4 animavam
            e o 1º ficava travado em width 0. */}
        <KpiBar value={kpi.value} tone={kpi.tone} reduced={reduced ?? false} />
        <p className="mt-3 text-sm md:text-[15px] leading-snug text-foreground/90 font-medium">
          {kpi.label}
        </p>
        <p className="mt-3 inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.15em] font-bold text-muted-foreground">
          <ExternalLink className="h-2.5 w-2.5" /> {kpi.source}
        </p>
      </div>
    </motion.article>
  );
};

// =========== Deep insight card ===========
const DeepCard: React.FC<{ d: DeepInsight; idx: number }> = ({ d, idx }) => {
  const reduced = useRM();
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10%' }}
      transition={{ duration: 0.5, delay: idx * 0.06 }}
      className="rounded-2xl border border-border/70 bg-card/80 backdrop-blur-sm p-5 hover:border-primary/40 transition-colors"
    >
      <div className="flex items-start gap-3">
        <span className="text-2xl leading-none" aria-hidden>{d.icon}</span>
        <div className="flex-1 min-w-0">
          <h4 className="font-display text-base md:text-lg font-bold text-foreground">{d.title}</h4>
          <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{d.body}</p>
          <p className="mt-3 inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.15em] font-bold text-primary/80">
            <ExternalLink className="h-2.5 w-2.5" /> Fonte: {d.source}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

// =========== Main section ===========
interface SilentCrisisSectionProps {
  /**
   * 'app' (padrão): usa os tokens globais do app (--background/--foreground/
   * --destructive/--primary/--accent), o mesmo visual de sempre na homepage
   * — NÃO MUDAR sem pedido explícito, é a página congelada do fundador.
   *
   * 'florescer': sobrescreve esses MESMOS nomes de token com a paleta
   * "florescimento" (verde-mata) só dentro desta seção — reaproveita toda a lógica
   * de tonalidade (toneStyles/toneText/gradientes) sem duplicar componente.
   *
   * A 1ª iteração desta variante usava verde-mata como fundo da seção
   * inteira (espelhando o dark da homepage). Feedback do fundador: pesado
   * demais e sem equilíbrio com a página, que é predominantemente clara
   * (papel-fibra). Esta 2ª iteração é CLARA — fundo papel-fibra, cards
   * brancos, texto tinta — deixando o verde-mata para ilhas pontuais
   * (o hope pivot no fim da seção, o selo, a seção Certificação).
   */
  variant?: 'app' | 'florescer';
}

const FLORESCER_TOKEN_OVERRIDES: React.CSSProperties = {
  ['--background' as string]: '42 50% 96%', // papel-fibra
  ['--foreground' as string]: '156 9% 11%', // tinta
  ['--card' as string]: '40 40% 99%', // branco quente (cards)
  ['--secondary' as string]: '152 25% 88%', // névoa verde clara (transição do gradiente de fundo)
  ['--muted-foreground' as string]: '155 8% 36%', // tinta suavizada
  ['--border' as string]: '150 14% 80%', // nevoa
  ['--destructive' as string]: '10 59% 45%', // alerta-nr1
  ['--primary' as string]: '163 62% 14%', // verde-mata (CTAs e pivô escuros = ilhas de contraste)
  ['--accent' as string]: '154 46% 34%', // verde-folha
  ['--primary-foreground' as string]: '42 50% 96%', // papel-fibra
};

export const SilentCrisisSection: React.FC<SilentCrisisSectionProps> = ({ variant = 'app' }) => {
  const [audience, setAudience] = useState<Audience>('adolescentes');
  const reduced = useRM();
  const kpis = audience === 'adolescentes' ? ADOLESCENTES_KPIS : PROFESSORES_KPIS;
  const deep = audience === 'adolescentes' ? ADOLESCENTES_DEEP : PROFESSORES_DEEP;
  const florescer = variant === 'florescer';

  return (
    <section
      id="crise-silenciosa"
      aria-labelledby="crise-silenciosa-title"
      // isolate: prende o backdrop -z-10 dentro do stacking context da própria
      // seção — sem isso, em página clara ele renderiza atrás do fundo da
      // página e some, deixando o texto claro ilegível sobre fundo claro.
      className="relative isolate overflow-hidden py-20 md:py-28 bg-background text-foreground"
      style={florescer ? FLORESCER_TOKEN_OVERRIDES : undefined}
    >
      {/* Ambient editorial backdrop */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-secondary/30 to-background" />
        <div className="absolute -top-32 left-1/4 h-[420px] w-[420px] rounded-full blur-[120px] opacity-40"
          style={{ background: 'radial-gradient(closest-side, hsl(var(--destructive) / 0.35), transparent)' }} />
        <div className="absolute -bottom-32 right-1/4 h-[480px] w-[480px] rounded-full blur-[120px] opacity-40"
          style={{ background: 'radial-gradient(closest-side, hsl(var(--primary) / 0.45), transparent)' }} />
        {/* dot grid */}
        <div className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: 'radial-gradient(hsl(var(--foreground)) 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
      </div>

      <div className="container mx-auto px-4 md:px-6 max-w-6xl">
        {/* ============ HEADER ============ */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto"
        >
          <Badge variant="outline" className="gap-1.5 border-destructive/40 bg-destructive/10 text-destructive font-bold text-[11px] uppercase tracking-wider">
            <AlertTriangle className="h-3 w-3" />
            Urgência Real · Dados oficiais 2024–2026
          </Badge>
          <h2
            id="crise-silenciosa-title"
            className="mt-5 font-display text-3xl md:text-5xl lg:text-6xl font-bold leading-[1.05] tracking-tight text-foreground"
          >
            Há uma{' '}
            <span className="relative inline-block">
              <span className="bg-gradient-to-r from-destructive via-destructive to-primary bg-clip-text text-transparent">
                crise silenciosa
              </span>
              <svg className="absolute -bottom-1 left-0 w-full" height="6" viewBox="0 0 200 6" preserveAspectRatio="none" aria-hidden>
                <path d="M0,3 Q50,0 100,3 T200,3" stroke="hsl(var(--destructive))" strokeWidth="2" fill="none" opacity="0.5" />
              </svg>
            </span>
            <br />nas escolas brasileiras.
          </h2>
          <p className="mt-5 text-base md:text-lg text-muted-foreground leading-relaxed">
            Os números que você está prestes a ver vêm do{' '}
            <strong className="text-foreground">IBGE, Oxford, CNTE e Fiocruz</strong>.
            Não são opinião. São o retrato de quem precisa de você — e de quem cuida deles.
          </p>
        </motion.div>

        {/* ============ AUDIENCE TOGGLE ============ */}
        <div className="mt-10 flex justify-center">
          <div role="tablist" aria-label="Escolha o público" className="inline-flex items-center gap-1 p-1.5 rounded-full border border-border bg-card/80 backdrop-blur-sm shadow-sm">
            {([
              { key: 'adolescentes' as const, label: 'Adolescentes', icon: GraduationCap },
              { key: 'professores' as const, label: 'Professores', icon: Users },
            ]).map((tab) => {
              const active = audience === tab.key;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.key}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setAudience(tab.key)}
                  className={cn(
                    'relative inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold transition-all duration-300',
                    'min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                    active ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="crisis-tab-bg"
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-primary to-accent"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ============ KPI GRID ============ */}
        <motion.div
          key={audience}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5"
        >
          {kpis.map((k, i) => <KpiCard key={`${audience}-${i}`} kpi={k} idx={i} />)}
        </motion.div>

        {/* ============ DEEP INSIGHTS ============ */}
        <motion.div
          key={`deep-${audience}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-12"
        >
          <div className="flex items-center justify-between gap-4 mb-5 flex-wrap">
            <div>
              <Badge variant="outline" className="text-[10px] uppercase tracking-[0.18em] border-primary/40 text-primary font-bold">
                <ShieldCheck className="h-3 w-3 mr-1" /> Dados científicos
              </Badge>
              <h3 className="mt-2 font-display text-2xl md:text-3xl font-bold text-foreground">
                {audience === 'adolescentes' ? 'Adolescentes em silêncio' : 'Professores no limite'}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground max-w-2xl">
                {audience === 'adolescentes'
                  ? 'O que a PeNSE/IBGE e o World Happiness Report de Oxford revelam sobre a geração que mais sofre — e por quê meninas estão na linha de frente da dor.'
                  : 'Apeoesp e CNTE/Fiocruz mostram um colapso silencioso: quem cuida dos jovens está adoecendo na mesma proporção. Cuidar de quem ensina é cuidar do futuro.'}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
            {deep.map((d, i) => <DeepCard key={`${audience}-deep-${i}`} d={d} idx={i} />)}
          </div>
        </motion.div>

        {/* ============ APOIO IMEDIATO (comunicação responsável sobre suicídio) ============ */}
        <motion.aside
          initial={reduced ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          aria-label="Apoio emocional imediato"
          className="mt-8 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-2xl border border-border/70 bg-card/60 backdrop-blur-sm px-5 py-4 text-center text-sm text-muted-foreground"
        >
          <span>
            Se você ou alguém que você conhece está em sofrimento, o{' '}
            <a
              href="https://cvv.org.br"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-foreground underline underline-offset-4 decoration-primary/60 hover:decoration-primary"
            >
              CVV
            </a>{' '}
            atende gratuitamente, 24h por dia:{' '}
            <a href="tel:188" className="font-bold text-foreground underline underline-offset-4 decoration-primary/60 hover:decoration-primary">
              ligue 188
            </a>
            .
          </span>
        </motion.aside>

        {/* ============ HOPE PIVOT / CTA ============ */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-15%' }}
          transition={{ duration: 0.7 }}
          className="mt-16 relative overflow-hidden rounded-[2rem] border border-primary/30 bg-gradient-to-br from-primary via-primary to-accent text-primary-foreground p-8 md:p-12"
        >
          {/* aurora */}
          <div className="pointer-events-none absolute inset-0 opacity-60">
            <div className="absolute -top-20 -left-20 h-72 w-72 rounded-full bg-white/20 blur-[80px]" />
            <div className="absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-accent/40 blur-[80px]" />
          </div>

          <div className="relative z-10 max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-[11px] font-bold uppercase tracking-[0.18em]">
              <Sparkles className="h-3 w-3" />
              A boa notícia que a ciência confirma
            </div>
            <p className="mt-5 text-base md:text-lg opacity-95">Os dados doem. Mas o cérebro aprende.</p>
            <h3 className="mt-2 font-display text-3xl md:text-5xl lg:text-6xl font-bold leading-[1.05]">
              <span className="underline decoration-white/40 decoration-[3px] underline-offset-8">40% da felicidade</span> é treinável.
            </h3>
            <p className="mt-5 text-sm md:text-base opacity-90 leading-relaxed max-w-2xl mx-auto">
              É o que mostra a <strong>Ciência da Felicidade</strong> — neurociência afetiva, psicologia positiva e
              economia comportamental convergem: cerca de <strong>50% vem da genética, 10% das circunstâncias</strong> e
              <strong> 40% dos hábitos, pensamentos e relações</strong> que cultivamos todos os dias (Lyubomirsky, 2008).
              Nossa metodologia floral <strong>Mensurar → Educar → Transformar → Evoluir</strong> traduz essa evidência em
              <strong> microaprendizagens, rituais semanais e diagnósticos validados</strong>, em português,
              gamificados e desenhados para a realidade do adolescente brasileiro e do educador que cuida dele.
            </p>

            <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center items-center">
              <Button asChild size="lg" variant="secondary" className="group min-h-[52px] px-7 text-base font-bold shadow-xl">
                <Link to="/auth">
                  <Sparkles className="mr-2 h-4 w-4" />
                  Começar minha transformação — é grátis
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
              {audience === 'professores' && (
                <Button asChild size="lg" variant="outline" className="min-h-[52px] px-6 bg-transparent text-primary-foreground border-white/40 hover:bg-white/10 hover:text-primary-foreground">
                  <Link to="/contratar">Programa para escolas</Link>
                </Button>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] uppercase tracking-wider font-bold opacity-80">
              <span className="inline-flex items-center gap-1"><ShieldCheck className="h-3 w-3" /> Sem cartão de crédito</span>
              <span>·</span>
              <span>Metodologia própria · FIB + PERMA+V + VIA + COPSOQ II</span>
              <span>·</span>
              <span>Ciência aplicada · LGPD-ready</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default SilentCrisisSection;
