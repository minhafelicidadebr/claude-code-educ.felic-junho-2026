/**
 * BaseCientificaV2Section — credibilidade científica em linguagem clara,
 * arco de neuromarketing (dor → mecanismo → prova → conexão com o produto).
 *
 * Números verificados manualmente em 2026-07-08 contra fontes primárias:
 * - "3.000+ artigos": Work Wellbeing Playbook v1 (Oxford Wellbeing Research
 *   Centre × World Wellbeing Movement × Indeed) revisou 3.000+ estudos; a
 *   v2.0 já cita 4.000+. Usar "3.000+" é a leitura conservadora, não a
 *   otimista — segura de afirmar.
 * - "12 caminhos": os 12 drivers do Playbook, já usados em
 *   src/lib/wwp/drivers.ts e Nr1OxfordSection.tsx.
 * - "25M+ pessoas": Indeed Work Wellbeing Score / Global Work Wellbeing
 *   Report 2024, confirmado via Indeed.com (25M+ respondentes).
 *
 * Deliberadamente SEM o "160+ países" que aparece em BaseCientificaSection
 * (homepage) — não encontrei essa fonte documentada em lugar nenhum do
 * repo nem da pesquisa externa; não repetir um número não verificado só
 * porque já existe em outro lugar do produto.
 */
import React from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { BookOpen, Compass, Users2, ArrowRight, ExternalLink } from 'lucide-react';

interface StatItem {
  numeric: number;
  suffix: string;
  label: string;
  source: string;
  icon: React.ComponentType<{ className?: string }>;
}

const STATS: StatItem[] = [
  {
    numeric: 3000,
    suffix: '+',
    label: 'Estudos científicos revisados',
    source: 'Wellbeing Research Centre · University of Oxford',
    icon: BookOpen,
  },
  {
    numeric: 12,
    suffix: '',
    label: 'Caminhos de bem-estar comprovados',
    source: 'Work Wellbeing Playbook · Regier et al. (2025)',
    icon: Compass,
  },
  {
    numeric: 25,
    suffix: 'M+',
    label: 'Pessoas nos estudos de base',
    source: 'Indeed × Oxford, dados reais de trabalho',
    icon: Users2,
  },
];

const Counter: React.FC<{ target: number; suffix: string; reduced: boolean }> = ({ target, suffix, reduced }) => {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-15%' });
  const [val, setVal] = React.useState(reduced ? target : 0);

  React.useEffect(() => {
    if (!inView || reduced) return;
    let raf: number;
    const start = performance.now();
    const dur = 1500;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduced, target]);

  return (
    <span ref={ref}>
      {val.toLocaleString('pt-BR')}
      {suffix}
    </span>
  );
};

export default function BaseCientificaV2Section() {
  const reduced = useReducedMotion();
  const fadeUp = {
    initial: reduced ? false : { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-10%' } as const,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
  };

  return (
    <section id="base-cientifica" aria-labelledby="base-cientifica-v2-title" className="relative w-full px-6 md:px-10 py-24 md:py-32">
      <div className="mx-auto max-w-5xl text-center">
        <motion.div {...fadeUp} className="font-plex text-[11px] tracking-[0.22em] uppercase inline-flex items-center gap-2" style={{ color: 'var(--verde-folha)' }}>
          <span className="inline-block h-px w-8" style={{ background: 'currentColor' }} />
          Base científica, não achismo
          <span className="inline-block h-px w-8" style={{ background: 'currentColor' }} />
        </motion.div>

        <motion.h2
          {...fadeUp}
          id="base-cientifica-v2-title"
          className="mt-6 font-fraunces font-semibold text-[color:var(--verde-mata)] leading-[1.05]"
          style={{ fontSize: 'clamp(2rem, 4.2vw, 3.2rem)' }}
        >
          Milhares de estudos. Milhões de pessoas.
          <br />Resumidos para a sua escola.
        </motion.h2>

        <motion.p
          {...fadeUp}
          transition={{ ...fadeUp.transition, delay: 0.08 }}
          className="mt-6 max-w-2xl mx-auto font-sora text-[16px] md:text-[18px] leading-relaxed text-[color:var(--tinta)]/80"
        >
          Antes de qualquer prática entrar na plataforma, ela passa pelo crivo do{' '}
          <strong className="text-[color:var(--verde-mata)]">Wellbeing Research Centre</strong>, da{' '}
          <strong className="text-[color:var(--verde-mata)]">Universidade de Oxford</strong> — um grupo de
          cientistas que passou anos lendo e cruzando milhares de estudos sobre bem-estar, só para separar o
          que funciona de verdade do que apenas soa bem.
        </motion.p>

        {/* Estatísticas */}
        <div className="mt-14 grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-5">
          {STATS.map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={s.label}
                initial={reduced ? false : { opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-10%' }}
                transition={{ duration: 0.55, delay: 0.1 * i, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-2xl p-6 md:p-7 text-left"
                style={{ background: 'rgba(250,247,240,.7)', border: '1px solid var(--nevoa)' }}
              >
                <span
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl mb-4"
                  style={{ background: 'rgba(46,125,91,.12)', color: 'var(--verde-folha)' }}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div className="font-fraunces font-bold leading-none text-[color:var(--verde-mata)]" style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)' }}>
                  <Counter target={s.numeric} suffix={s.suffix} reduced={!!reduced} />
                </div>
                <p className="mt-3 font-sora text-[15px] font-semibold text-[color:var(--tinta)]/90">{s.label}</p>
                <p className="mt-3 pt-3 font-plex text-[10px] uppercase tracking-wider text-[color:var(--tinta)]/50 border-t" style={{ borderColor: 'var(--nevoa)' }}>
                  Fonte · {s.source}
                </p>
              </motion.div>
            );
          })}
        </div>

        {/* Ponte: da ciência ao produto */}
        <motion.div
          {...fadeUp}
          transition={{ ...fadeUp.transition, delay: 0.2 }}
          className="mt-14 mx-auto max-w-2xl rounded-2xl p-6 md:p-8"
          style={{ background: 'var(--verde-mata)', color: 'var(--papel-fibra)' }}
        >
          <p className="font-sora text-[15px] md:text-[16px] leading-relaxed">
            Isso não fica preso num artigo acadêmico. Cada um dos 12 caminhos vira uma{' '}
            <strong>ação prática dentro do Game da Felicidade</strong> — ligada ao diagnóstico real da sua escola,
            com responsável e prazo definidos. Ciência que sai do papel.
          </p>
        </motion.div>

        <motion.div
          {...fadeUp}
          transition={{ ...fadeUp.transition, delay: 0.28 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-plex text-[11px] uppercase tracking-wider text-[color:var(--tinta)]/55"
        >
          <span>Revisão contínua · fonte aberta</span>
          <span className="opacity-50">·</span>
          <a
            href="https://wellbeing.hmc.ox.ac.uk/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold hover:underline"
            style={{ color: 'var(--verde-folha)' }}
          >
            Wellbeing Research Centre <ExternalLink className="h-3 w-3" />
          </a>
          <span className="opacity-50">·</span>
          <span className="inline-flex items-center gap-1">
            Ver na prática <ArrowRight className="h-3 w-3" />
          </span>
        </motion.div>
      </div>
    </section>
  );
}
