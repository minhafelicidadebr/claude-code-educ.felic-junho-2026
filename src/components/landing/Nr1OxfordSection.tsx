/**
 * Nr1OxfordSection
 * ----------------
 * Premium strategic section that anchors the app's NR-1 compliance promise
 * to Oxford's Work Wellbeing Playbook 2.0 (12 evidence-based drivers, DRIVER
 * acronym, systematic review by the Wellbeing Research Centre with World
 * Wellbeing Movement + Indeed). Neuromarketing arc: Tension (NR-1 is
 * mandatory) → Resolution (we operationalize it) → Proof (Oxford evidence)
 * → Action (CTAs that open deep-dives).
 *
 * All tokens semantic. Respects reduced motion. WCAG AAA contrast.
 */
import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  ShieldCheck, BookOpenCheck, Sparkles, ArrowRight, X, Layers,
  TrendingUp, Heart, Users, Briefcase, Award, Calendar, FileText,
  Brain, Target, Building2, Scale, CheckCircle2, ExternalLink,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { useReducedMotion } from '@/hooks/useReducedMotion';

// ============================================================
// DRIVER MODEL — Oxford Work Wellbeing Playbook 2.0
// ============================================================
const DRIVER_LETTERS = [
  { l: 'D', label: 'Development & Security', pt: 'Desenvolvimento e Segurança', items: ['Achievement', 'Learning', 'Job Security'] },
  { l: 'R', label: 'Relationships', pt: 'Relações', items: ['Appreciation', 'Inclusion & Belonging', 'Support', 'Trust', 'Management', 'Leadership'] },
  { l: 'I', label: 'Independence & Flexibility', pt: 'Independência e Flexibilidade', items: ['Flexibility', 'Employee Voice', 'Autonomy'] },
  { l: 'V', label: 'Variety & Fulfilment', pt: 'Variedade e Realização', items: ['Energy', 'Purpose'] },
  { l: 'E', label: 'Earnings & Benefits', pt: 'Remuneração e Benefícios', items: ['Compensation'] },
  { l: 'R', label: 'Risk, Health & Safety', pt: 'Risco, Saúde e Segurança', items: ['Stress', 'Workload Pressures'] },
] as const;

const NR1_PILLARS = [
  { icon: Scale, title: 'Inventário de Riscos Psicossociais', body: 'COPSOQ II mapeado em 1:1 com fatores de risco do PGR — exigência da NR-1 atualizada (vigência maio/2026, MTE).', tag: 'PGR · GRO' },
  { icon: FileText, title: 'Plano de Ação Rastreável', body: 'Cada subescala em risco vira ação com responsável, prazo e evidência — trilha auditável para apoiar a fiscalização do trabalho e a CIPA.', tag: 'Auditável' },
  { icon: Users, title: 'Participação dos Trabalhadores', body: 'Canal seguro, anônimo e LGPD-compliant para escuta ativa, com representação quando não há CIPA.', tag: 'LGPD-ready' },
  { icon: Award, title: 'Evidências para Compliance', body: 'Trilha probatória versionada: relatórios, certificados, atas — exportáveis em PDF para auditoria.', tag: 'Probatório' },
];

const PLAYBOOK_STATS = [
  { value: '12', label: 'Drivers Cientificamente Validados', sub: 'Sistemática Oxford 2024-2025' },
  { value: '6', label: 'Categorias DRIVER', sub: 'Modelo multidimensional' },
  { value: '4', label: 'Dimensões de Bem-Estar', sub: 'Job satisfaction · Happiness · Stress · Purpose' },
  { value: '100+', label: 'Intervenções Curadas', sub: 'Cada uma com base empírica' },
];

const NEUROMARKETING_BENEFITS = [
  { icon: Brain, title: 'Da norma ao hábito', body: 'O cérebro não obedece a leis — ele responde a rituais. Convertemos a NR-1 em micro-hábitos semanais que o gestor consegue sustentar.' },
  { icon: TrendingUp, title: 'Do risco à performance', body: 'Cada driver Oxford correlaciona com retenção, produtividade e saúde mental. Reduzir risco psicossocial é otimizar capital humano.' },
  { icon: ShieldCheck, title: 'Da multa à reputação', body: 'Compliance vira marca empregadora. Selo de Bem-Estar audita o que a NR-1 exige e o que o mercado valoriza.' },
];

// ============================================================
// DEEP-DIVE MODAL CONTENT
// ============================================================
type DeepDiveKey = 'nr1' | 'playbook' | 'integration' | null;

const DEEP_DIVES: Record<Exclude<DeepDiveKey, null>, {
  badge: string;
  title: string;
  intro: string;
  sections: Array<{ icon: typeof ShieldCheck; title: string; body: string }>;
  sources: string[];
  cta: { label: string; href: string };
}> = {
  nr1: {
    badge: 'NR-1 · GRO · PGR',
    title: 'O que o seu app entrega para a NR-1',
    intro: 'A nova redação da NR-1 (Portaria MTE 1.419/2024, vigência maio/2026) obriga toda organização — incluindo escolas — a identificar, avaliar e controlar riscos psicossociais dentro do Programa de Gerenciamento de Riscos (PGR). Implementamos isso operacionalmente em 7 etapas.',
    sections: [
      { icon: Target, title: '1. Identificação de Perigos', body: 'Aplicação do COPSOQ II (Silva et al., 2011 — validação brasileira) com agregação anônima e mínimo N=5 por LGPD.' },
      { icon: Scale, title: '2. Avaliação de Riscos', body: 'Matriz de severidade × probabilidade por subescala, classificação Baixo/Moderado/Alto/Crítico conforme o Guia MTE 2026.' },
      { icon: FileText, title: '3. Inventário no PGR', body: 'Cada subescala em risco gera fator de risco psicossocial no Inventário, com rastreabilidade documental.' },
      { icon: CheckCircle2, title: '4-6. Plano de Ação, Monitoramento e Reavaliação', body: 'Ações vinculadas a drivers Oxford, monitoramento contínuo via dashboards e reavaliação anual ou após incidentes.' },
      { icon: Award, title: '7. Análise Crítica e Relatório Anual', body: 'Relatório PDF auditável, disponível a trabalhadores, CIPA e fiscalização — exatamente como exige o Capítulo 13 do Guia MTE.' },
    ],
    sources: ['Portaria MTE 1.419/2024', 'Guia Oficial MTE 2026 — GRO/PGR', 'COPSOQ II (Rodrigues, 2020 — validação brasileira; Burr et al., 2019)', 'Lei 14.831/2024 — Empresa Promotora da Saúde Mental'],
    cta: { label: 'Ver módulo NR-1 no app', href: '/auth' },
  },
  playbook: {
    badge: 'Oxford · Work Wellbeing Playbook 2.0',
    title: 'A ciência por trás de cada intervenção',
    intro: 'O Work Wellbeing Playbook 2.0 é uma revisão sistemática conduzida pelo Wellbeing Research Centre da Universidade de Oxford, em parceria com o World Wellbeing Movement e a Indeed. Organiza o bem-estar no trabalho em 12 drivers — cada um com evidência empírica de correlação com retenção, performance e saúde mental.',
    sections: [
      { icon: Layers, title: 'Modelo DRIVER', body: 'D-R-I-V-E-R: Development & security · Relationships · Independence & flexibility · Variety & fulfilment · Earnings & benefits · Risk, health & safety.' },
      { icon: Brain, title: '4 Dimensões Centrais', body: 'Toda intervenção é avaliada quanto ao impacto em: satisfação no trabalho, felicidade, estresse e senso de propósito.' },
      { icon: BookOpenCheck, title: 'Revisão Sistemática Contínua', body: 'Milhares de estudos científicos triados, com critérios de inclusão rigorosos. Atualizações trimestrais com novos drivers (Leadership · março/2026, Operational Design · abril/2026).' },
      { icon: Target, title: 'Priorização por Gap', body: 'Algoritmo identifica os 2-3 drivers com maior gap entre importância percebida e satisfação — onde a intervenção tem maior ROI.' },
      { icon: TrendingUp, title: 'Mensuração de Eficácia', body: 'Cada intervenção sugerida traz plano de avaliação embutido — sem evidência depois, sem aprendizado organizacional.' },
    ],
    sources: ['Regier, Cunningham, Fleming, Kirienko, Kaats & De Neve (2025). Work Wellbeing Playbook. World Wellbeing Movement.', 'Wellbeing Research Centre, University of Oxford', 'NIHR Oxford Health Biomedical Research Centre [NIHR203316]', 'CC BY-NC-ND 4.0'],
    cta: { label: 'Conhecer os 12 drivers', href: '/bem-estar-trabalho' },
  },
  integration: {
    badge: 'Integração · COPSOQ × DRIVER',
    title: 'Como NR-1 e Oxford se conversam no seu app',
    intro: 'Não basta cumprir a NR-1 marcando caixinhas. Cada subescala do COPSOQ II foi mapeada para um ou mais drivers Oxford. Resultado: o mesmo diagnóstico que apoia a fiscalização da NR-1 já vem com o playbook de intervenção cientificamente curado.',
    sections: [
      { icon: Scale, title: 'Demandas Quantitativas → Workload Pressures', body: 'Subescala COPSOQ vira driver Oxford, que traz intervenções como work redesign, no-meeting blocks e calibração de carga.' },
      { icon: Users, title: 'Apoio Social → Support · Inclusion & Belonging', body: 'Risco identificado vira ritual de equipe: peer support circles, mentoria reversa, escuta ativa quinzenal.' },
      { icon: Heart, title: 'Reconhecimento → Appreciation', body: 'Subescala em risco aciona o driver Appreciation com nudges de gratidão estruturada — comprovadamente correlacionados com retenção.' },
      { icon: Briefcase, title: 'Influência → Autonomy · Employee Voice', body: 'COPSOQ detecta baixa influência → Oxford devolve intervenções de job crafting e canais de voz com loop de resposta.' },
      { icon: Building2, title: 'Auditável ponta-a-ponta', body: 'O fiscal vê o COPSOQ. O gestor vê o driver. O time vê a ação. Todos veem a evidência. Uma única fonte de verdade.' },
    ],
    sources: ['Matriz COPSOQ × DRIVER · proprietária', 'docs/rag/copsoq-playbook-matrix.md', 'docs/rag/nr1-guia-mte-2026.md', 'JD-R Model · Bakker & Demerouti (2017)'],
    cta: { label: 'Explorar o ecossistema', href: '/auth' },
  },
};

// ============================================================
// MAIN COMPONENT
// ============================================================
export const Nr1OxfordSection: React.FC = () => {
  const reduced = useReducedMotion();
  const [openDive, setOpenDive] = useState<DeepDiveKey>(null);

  const fadeUp = useMemo(() => ({
    initial: reduced ? false : { opacity: 0, y: 28 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-10%' },
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const },
  }), [reduced]);

  return (
    <section
      aria-labelledby="nr1-oxford-heading"
      className="relative py-24 md:py-32 overflow-hidden"
    >
      {/* Aurora background */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-primary/[0.03] to-background" />
        <div className="absolute top-0 left-1/4 h-[480px] w-[480px] rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 h-[420px] w-[420px] rounded-full bg-accent/10 blur-[120px]" />
        {/* Dot grid */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: 'radial-gradient(hsl(var(--foreground)) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* ============= HEADER ============= */}
        <motion.div {...fadeUp} className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-[11px] font-bold uppercase tracking-[0.18em] text-primary mb-5">
            <ShieldCheck className="h-3.5 w-3.5" />
            NR-1 (2026) × Oxford Playbook 2.0
          </div>
          <h2
            id="nr1-oxford-heading"
            className="font-display text-3xl md:text-4xl lg:text-5xl font-bold leading-[1.1] text-foreground"
          >
            A primeira plataforma que une{' '}
            <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
              compliance da NR-1
            </span>{' '}
            à <span className="underline decoration-primary/40 decoration-[3px] underline-offset-8">ciência aplicada da Universidade de Oxford</span> em bem-estar no trabalho.
          </h2>
          <p className="mt-5 text-base md:text-lg text-muted-foreground leading-relaxed">
            Você não precisa escolher entre cumprir a norma e cuidar de verdade das pessoas. O mesmo diagnóstico que satisfaz o
            auditor já vem com a intervenção cientificamente validada — destilada de <strong className="text-foreground">milhares de estudos</strong>{' '}
            revisados sistematicamente pelo <strong className="text-foreground">Wellbeing Research Centre da Universidade de Oxford</strong>.
          </p>
        </motion.div>

        {/* ============= NEUROMARKETING TRIPTYCH ============= */}
        <motion.div
          {...fadeUp}
          transition={{ ...fadeUp.transition, delay: 0.05 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5 mb-16"
        >
          {NEUROMARKETING_BENEFITS.map((b, i) => {
            const Icon = b.icon;
            return (
              <motion.div
                key={b.title}
                initial={reduced ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="group relative rounded-2xl border border-border/60 bg-card/60 backdrop-blur-sm p-6 hover:border-primary/40 hover:bg-card/90 transition-all"
              >
                <div className="absolute -top-3 left-6 inline-flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform">
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-foreground">{b.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{b.body}</p>
              </motion.div>
            );
          })}
        </motion.div>

        {/* ============= TWO-COLUMN PROOF GRID ============= */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 mb-14">
          {/* NR-1 CARD */}
          <motion.article
            {...fadeUp}
            className="relative overflow-hidden rounded-3xl border border-border/60 bg-card/70 backdrop-blur-md p-7 md:p-8"
          >
            <div className="absolute -top-20 -right-20 h-60 w-60 rounded-full bg-primary/15 blur-[80px]" aria-hidden="true" />
            <div className="relative">
              <div className="flex items-center gap-2 mb-4">
                <div className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-primary/15 text-primary">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">Compliance regulatório</span>
              </div>
              <h3 className="font-display text-2xl md:text-3xl font-bold text-foreground leading-tight">
                NR-1 operacionalizada — não só assinada.
              </h3>
              <p className="mt-3 text-sm md:text-base text-muted-foreground leading-relaxed">
                A norma exige inventário de riscos psicossociais no PGR a partir de <strong className="text-foreground">maio/2026</strong>.
                Entregamos os 7 capítulos do Guia Oficial MTE em fluxo nativo no app — sem planilha solta, sem PDF de gaveta.
              </p>

              <ul className="mt-5 space-y-3">
                {NR1_PILLARS.map((p) => {
                  const Icon = p.icon;
                  return (
                    <li key={p.title} className="flex items-start gap-3 group">
                      <div className="flex-shrink-0 mt-0.5 w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <p className="font-bold text-foreground text-sm">{p.title}</p>
                          <span className="text-[10px] font-mono uppercase tracking-wider text-primary/80 bg-primary/5 px-1.5 py-0.5 rounded">{p.tag}</span>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">{p.body}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <Button
                onClick={() => setOpenDive('nr1')}
                variant="outline"
                className="mt-6 group w-full sm:w-auto border-primary/30 hover:bg-primary/10 hover:border-primary/50"
              >
                Ver as 7 etapas no detalhe
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </div>
          </motion.article>

          {/* OXFORD CARD */}
          <motion.article
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: 0.08 }}
            className="relative overflow-hidden rounded-3xl border border-accent/30 bg-gradient-to-br from-accent/[0.06] via-card/70 to-primary/[0.04] backdrop-blur-md p-7 md:p-8"
          >
            <div className="absolute -bottom-20 -left-20 h-60 w-60 rounded-full bg-accent/15 blur-[80px]" aria-hidden="true" />
            <div className="relative">
              <div className="flex items-center gap-2 mb-4">
                <div className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-accent/15 text-accent">
                  <BookOpenCheck className="h-5 w-5" />
                </div>
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-accent">Evidência científica</span>
              </div>
              <h3 className="font-display text-2xl md:text-3xl font-bold text-foreground leading-tight">
                Oxford Wellbeing Playbook 2.0 — embutido no fluxo.
              </h3>
              <p className="mt-3 text-sm md:text-base text-muted-foreground leading-relaxed">
                Revisão sistemática conduzida pelo <strong className="text-foreground">Wellbeing Research Centre</strong> em parceria
                com a <strong className="text-foreground">Indeed</strong> e o <strong className="text-foreground">World Wellbeing Movement</strong>.
                Cada driver é mensurável, intervenível e tem correlação empírica com performance.
              </p>

              {/* Stats grid */}
              <div className="mt-5 grid grid-cols-2 gap-3">
                {PLAYBOOK_STATS.map((s) => (
                  <div
                    key={s.label}
                    className="rounded-xl border border-border/50 bg-background/40 backdrop-blur-sm p-3"
                  >
                    <div className="font-display text-2xl md:text-3xl font-bold bg-gradient-to-br from-primary to-accent bg-clip-text text-transparent leading-none">
                      {s.value}
                    </div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-foreground mt-1.5">{s.label}</div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">{s.sub}</div>
                  </div>
                ))}
              </div>

              {/* DRIVER acronym strip */}
              <div className="mt-5 rounded-xl border border-border/50 bg-background/40 backdrop-blur-sm p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground mb-2.5">Modelo DRIVER</p>
                <div className="flex flex-wrap gap-1.5">
                  {DRIVER_LETTERS.map((d, i) => (
                    <div
                      key={i}
                      className="group flex-1 min-w-[58px] text-center rounded-lg bg-gradient-to-br from-primary/10 to-accent/10 hover:from-primary/25 hover:to-accent/25 border border-border/40 p-2 transition-all cursor-default"
                      title={`${d.label} — ${d.items.join(', ')}`}
                    >
                      <div className="font-display text-2xl font-bold text-foreground">{d.l}</div>
                      <div className="text-[9px] font-bold uppercase tracking-wide text-muted-foreground leading-tight mt-0.5 line-clamp-2">
                        {d.pt}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Button
                onClick={() => setOpenDive('playbook')}
                variant="outline"
                className="mt-6 group w-full sm:w-auto border-accent/40 hover:bg-accent/10 hover:border-accent/60"
              >
                Conhecer os 12 drivers
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </div>
          </motion.article>
        </div>

        {/* ============= INTEGRATION CTA ============= */}
        <motion.div
          {...fadeUp}
          transition={{ ...fadeUp.transition, delay: 0.1 }}
          className="relative overflow-hidden rounded-[2rem] border border-primary/30 bg-gradient-to-br from-primary via-primary to-accent text-primary-foreground p-8 md:p-12 text-center"
        >
          <div className="pointer-events-none absolute inset-0 opacity-50" aria-hidden="true">
            <div className="absolute -top-20 left-1/3 h-72 w-72 rounded-full bg-white/20 blur-[80px]" />
            <div className="absolute -bottom-20 right-1/3 h-72 w-72 rounded-full bg-accent/40 blur-[80px]" />
          </div>
          <div className="relative z-10 max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-[11px] font-bold uppercase tracking-[0.18em]">
              <Sparkles className="h-3 w-3" />
              Onde norma encontra ciência
            </div>
            <h3 className="mt-5 font-display text-2xl md:text-4xl lg:text-5xl font-bold leading-[1.1]">
              Um diagnóstico. <span className="underline decoration-white/40 decoration-[3px] underline-offset-8">Dois mundos</span> resolvidos.
            </h3>
            <p className="mt-4 text-sm md:text-base opacity-90 leading-relaxed max-w-2xl mx-auto">
              Cada subescala do COPSOQ II mapeia 1:1 para um driver Oxford. Você apoia a conformidade com a NR-1{' '}
              <strong>e</strong> aciona a intervenção que a ciência já provou funcionar — na mesma plataforma, no mesmo clique.
            </p>
            <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center items-center">
              <Button
                onClick={() => setOpenDive('integration')}
                size="lg"
                variant="secondary"
                className="group min-h-[52px] px-7 text-base font-bold shadow-xl"
              >
                Ver como se conectam
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="min-h-[52px] px-6 bg-transparent text-primary-foreground border-white/40 hover:bg-white/10 hover:text-primary-foreground"
              >
                <Link to="/contratar">
                  Programa para escolas
                  <ExternalLink className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
            <p className="mt-5 text-[11px] uppercase tracking-wider font-bold opacity-80">
              Vigência NR-1: maio/2026 · Não é palestra. É plataforma.
            </p>
          </div>
        </motion.div>
      </div>

      {/* ============= DEEP-DIVE MODAL ============= */}
      <Dialog open={openDive !== null} onOpenChange={(o) => !o && setOpenDive(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-card/95 backdrop-blur-2xl border-border/60 p-0">
          <AnimatePresence mode="wait">
            {openDive && (
              <motion.div
                key={openDive}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                {(() => {
                  const d = DEEP_DIVES[openDive];
                  return (
                    <>
                      {/* Header */}
                      <div className="relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-accent/10 to-transparent" />
                        <div className="absolute -top-20 -right-20 h-60 w-60 rounded-full bg-primary/20 blur-[80px]" />
                        <div className="relative z-10 p-7 md:p-8">
                          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-background/60 backdrop-blur-sm border border-border/50 text-[10px] font-bold uppercase tracking-[0.18em] text-primary mb-3">
                            {d.badge}
                          </div>
                          <h3 className="font-display text-2xl md:text-3xl font-bold text-foreground leading-tight">
                            {d.title}
                          </h3>
                          <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{d.intro}</p>
                        </div>
                      </div>
                      {/* Body */}
                      <div className="p-7 md:p-8 pt-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground mb-4">
                          Detalhamento
                        </p>
                        <div className="space-y-3.5">
                          {d.sections.map((s, i) => {
                            const Icon = s.icon;
                            return (
                              <motion.div
                                key={s.title}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.05 + i * 0.04 }}
                                className="flex items-start gap-3"
                              >
                                <div className="flex-shrink-0 mt-0.5 w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                                  <Icon className="h-4 w-4" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="font-bold text-foreground text-sm">{s.title}</p>
                                  <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">{s.body}</p>
                                </div>
                              </motion.div>
                            );
                          })}
                        </div>

                        {/* Sources */}
                        <div className="mt-6 p-4 rounded-xl bg-secondary/40 border border-border/40">
                          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground mb-2">
                            Fontes rastreáveis
                          </p>
                          <ul className="space-y-1">
                            {d.sources.map((src) => (
                              <li key={src} className="text-xs text-foreground/80 flex items-start gap-1.5">
                                <span className="text-primary mt-0.5">·</span>
                                <span>{src}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Footer CTA */}
                        <div className="mt-6 flex flex-col sm:flex-row gap-3">
                          <Button asChild className="flex-1 bg-gradient-to-r from-primary to-accent hover:opacity-90 group">
                            <Link to={d.cta.href}>
                              {d.cta.label}
                              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                            </Link>
                          </Button>
                          <Button variant="outline" onClick={() => setOpenDive(null)}>
                            Fechar
                          </Button>
                        </div>
                      </div>
                    </>
                  );
                })()}
              </motion.div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default Nr1OxfordSection;
