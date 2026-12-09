/**
 * /radar — Radar NR-1 Educacional (ferramenta pública, sem login).
 *
 * 4 passos:
 *   0. Abertura + porte da escola
 *   1. 12 perguntas (uma por tela, escala 0..3)
 *   2. Processamento teatral (2.5s)
 *   3. Resultado + gauge + radar hexagonal + exposição + gaps + CTA + modal de lead
 *
 * Reusa: config/nr1-exposure.ts, config/radar-nr1.ts, RadarPremium,
 * useAnonymousAnalytics, radar-pdf, edge function radar-submit.
 */
import React, { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, ShieldCheck, Download, Sparkles, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { useAnonymousAnalytics } from '@/hooks/useAnonymousAnalytics';
import {
  RADAR_FACTORS,
  RADAR_DIMENSIONS,
  MATURITY_LEVELS,
  ANSWER_SCALE,
  computeRadarScore,
  REFERENCE_BENCHMARK,
  type MaturityAnswer,
  type RadarDimension,
} from '@/config/radar-nr1';
import { estimateFine, estimateTurnoverCost, brl } from '@/config/nr1-exposure';
import RadarPremium, { type RadarDatum } from '@/components/diagnostics/viz/RadarPremium';
import { generateRadarPdf } from '@/lib/radar-pdf';
import { untypedDb } from '@/integrations/supabase/untyped';
import { errorMessage } from '@/lib/errors';

type Phase = 'intro' | 'questions' | 'processing' | 'result';

const Radar: React.FC = () => {
  const { trackEvent } = useAnonymousAnalytics('radar');
  const [phase, setPhase] = useState<Phase>('intro');
  const [staffCount, setStaffCount] = useState(80);
  const [answers, setAnswers] = useState<Record<number, MaturityAnswer>>({});
  const [qIdx, setQIdx] = useState(0);
  const [leadOpen, setLeadOpen] = useState(false);
  const [lead, setLead] = useState({ name: '', email: '', school: '', website: '' });
  const [submitting, setSubmitting] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [benchmarkN, setBenchmarkN] = useState<number | null>(null);
  const [benchmarkPercentile, setBenchmarkPercentile] = useState<number | null>(null);

  const score = useMemo(() => computeRadarScore(answers), [answers]);
  const totalQuestions = RADAR_FACTORS.length;
  const progressPct = phase === 'questions' ? (qIdx / totalQuestions) * 100 : phase === 'result' ? 100 : 0;

  // fire radar_start uma vez ao montar
  useEffect(() => {
    trackEvent('radar_page_view');
  }, [trackEvent]);

  const handleStart = () => {
    trackEvent('radar_start', { staff_count: staffCount });
    setPhase('questions');
    setQIdx(0);
  };

  const handleAnswer = (value: MaturityAnswer) => {
    const factor = RADAR_FACTORS[qIdx];
    const next = { ...answers, [factor.id]: value };
    setAnswers(next);
    trackEvent(`radar_question_${factor.id}`, { value }, { dedupe: false });
    if (qIdx + 1 < totalQuestions) {
      setTimeout(() => setQIdx(qIdx + 1), 180);
    } else {
      setPhase('processing');
      trackEvent('radar_complete', { pct: computeRadarScore(next).overallPct });
      setTimeout(() => setPhase('result'), 2500);
    }
  };

  const handleBack = () => {
    if (qIdx > 0) setQIdx(qIdx - 1);
    else setPhase('intro');
  };

  // Benchmark simples ao entrar em result
  useEffect(() => {
    if (phase !== 'result') return;
    (async () => {
      try {
        const { count } = await untypedDb
          .from('radar_leads')
          .select('id', { count: 'exact', head: true });
        setBenchmarkN(count ?? 0);
        if ((count ?? 0) >= 50) {
          const { count: below } = await untypedDb
            .from('radar_leads')
            .select('id', { count: 'exact', head: true })
            .lt('maturity_level', score.maturity);
          setBenchmarkPercentile(
            count && count > 0 ? Math.round(((below ?? 0) / count) * 100) : null,
          );
        }
      } catch {
        setBenchmarkN(0);
      }
    })();
  }, [phase, score.maturity]);

  const submitLead = async () => {
    if (submitting) return;
    if (!lead.name.trim() || !lead.email.trim() || !lead.school.trim()) {
      toast.error('Preencha nome, e-mail e nome da escola.');
      return;
    }
    setSubmitting(true);
    try {
      const utm = Object.fromEntries(
        Array.from(new URLSearchParams(window.location.search).entries()).filter(([k]) =>
          k.startsWith('utm_') || k === 'ref',
        ),
      );
      const { error } = await untypedDb.functions.invoke('radar-submit', {
        body: {
          school_name: lead.school,
          contact_name: lead.name,
          email: lead.email,
          staff_count: staffCount,
          answers,
          maturity_level: score.maturity,
          score_breakdown: {
            overall_pct: score.overallPct,
            by_dimension: score.byDimension,
          },
          utm,
          website: lead.website, // honeypot
        },
      });
      if (error) throw error;

      // Gera e baixa PDF
      const pdf = generateRadarPdf({
        schoolName: lead.school,
        contactName: lead.name,
        staffCount,
        answers,
        score,
      });
      pdf.save(`radar-nr1-${lead.school.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.pdf`);
      trackEvent('radar_pdf_download', { maturity: score.maturity });
      setDownloaded(true);
      setLeadOpen(false);
      toast.success('Diagnóstico enviado. O PDF baixou automaticamente.');
    } catch (e) {
      const msg = errorMessage(e)?.includes('rate_limited')
        ? 'Muitas submissões deste IP. Tente novamente em 1 hora.'
        : 'Não conseguimos processar agora. Tente novamente em instantes.';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const radarData: RadarDatum[] = (Object.keys(RADAR_DIMENSIONS) as RadarDimension[]).map((d) => ({
    label: RADAR_DIMENSIONS[d].short,
    fullLabel: RADAR_DIMENSIONS[d].label,
    value: score.byDimension[d].score05,
  }));

  const fine = estimateFine(staffCount);
  const turnover = estimateTurnoverCost(staffCount);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/30">
      <Helmet>
        <title>Radar NR-1 Educacional · Diagnóstico gratuito em 5 minutos</title>
        <meta
          name="description"
          content="12 perguntas, 5 minutos. Descubra em que nível sua escola está para a NR-1 e receba um diagnóstico executivo em PDF — sem cadastro."
        />
        <meta property="og:title" content="Radar NR-1 Educacional" />
        <meta
          property="og:description"
          content="Ferramenta gratuita para diretores escolares avaliarem a maturidade da escola frente à NR-1."
        />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      {/* Barra de progresso fina */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-muted/40 z-50">
        <motion.div
          className="h-full bg-primary"
          initial={false}
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>

      <header className="max-w-4xl mx-auto px-4 pt-8 pb-4 flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4" /> Voltar ao início
        </Link>
        <div className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <ShieldCheck className="w-3.5 h-3.5" /> Sem cadastro · Sem cookies de rastreio
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pb-16">
        <AnimatePresence mode="wait">
          {/* ===== INTRO ===== */}
          {phase === 'intro' && (
            <motion.section
              key="intro"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4 }}
              className="pt-8 md:pt-16"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary mb-6">
                <Sparkles className="w-3.5 h-3.5" /> Radar NR-1 Educacional
              </div>
              <h1 className="text-3xl md:text-5xl font-bold leading-tight tracking-tight mb-4">
                Sua escola está pronta para uma fiscalização da NR-1?
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-10">
                12 perguntas. 5 minutos. Diagnóstico executivo em PDF, na hora, sem cadastro.
              </p>

              <div className="rounded-2xl border bg-card p-6 md:p-8 max-w-xl shadow-sm">
                <label htmlFor="staff" className="block text-sm font-semibold mb-1">
                  Quantos funcionários CLT sua escola tem?
                </label>
                <p className="text-xs text-muted-foreground mb-6">
                  Usado para estimar sua exposição financeira (multas + rotatividade).
                </p>
                <div className="flex items-baseline justify-between mb-3">
                  <span className="text-4xl font-bold tabular-nums text-primary">{staffCount}</span>
                  <span className="text-xs text-muted-foreground">funcionários</span>
                </div>
                <input
                  id="staff"
                  type="range"
                  min={10}
                  max={2000}
                  step={5}
                  value={staffCount}
                  onChange={(e) => setStaffCount(Number(e.target.value))}
                  aria-label="Número de funcionários CLT"
                  aria-valuetext={`${staffCount} funcionários`}
                  className="w-full accent-primary h-2"
                />
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>10</span><span>500</span><span>1.000</span><span>2.000</span>
                </div>

                <button
                  onClick={handleStart}
                  className="mt-8 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground py-4 px-6 font-semibold hover:bg-primary/95 transition-colors min-h-[48px]"
                >
                  Começar o Radar <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <ul className="mt-10 grid gap-3 md:grid-cols-3 max-w-3xl text-sm">
                <li className="flex items-start gap-2 text-muted-foreground">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  Baseado na NR-1 (Portaria MTE 1.419/2024) e no COPSOQ II.
                </li>
                <li className="flex items-start gap-2 text-muted-foreground">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  Dados só saem do seu navegador quando você pedir o PDF.
                </li>
                <li className="flex items-start gap-2 text-muted-foreground">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  Instrumento educativo, não substitui laudo técnico.
                </li>
              </ul>
            </motion.section>
          )}

          {/* ===== QUESTIONS ===== */}
          {phase === 'questions' && (
            <motion.section
              key={`q-${qIdx}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="pt-10"
            >
              <div className="flex items-center justify-between mb-6 text-sm text-muted-foreground">
                <button
                  onClick={handleBack}
                  className="inline-flex items-center gap-1.5 hover:text-foreground min-h-[44px] px-2 -ml-2"
                  aria-label="Voltar à pergunta anterior"
                >
                  <ArrowLeft className="w-4 h-4" /> Voltar
                </button>
                <span className="tabular-nums font-medium">
                  {qIdx + 1} / {totalQuestions}
                </span>
              </div>

              <p className="text-xs uppercase tracking-widest text-primary font-semibold mb-3">
                {RADAR_DIMENSIONS[RADAR_FACTORS[qIdx].dimension].label}
              </p>
              <h2 className="text-2xl md:text-3xl font-bold leading-snug mb-3">
                {RADAR_FACTORS[qIdx].question}
              </h2>
              <p className="text-muted-foreground mb-8 max-w-2xl">{RADAR_FACTORS[qIdx].hint}</p>

              <div role="radiogroup" aria-label="Escala de maturidade" className="grid gap-3">
                {ANSWER_SCALE.map((opt) => {
                  const selected = answers[RADAR_FACTORS[qIdx].id] === opt.value;
                  return (
                    <button
                      key={opt.value}
                      role="radio"
                      aria-checked={selected}
                      onClick={() => handleAnswer(opt.value)}
                      className={`text-left rounded-xl border p-4 md:p-5 transition-all min-h-[64px] hover:border-primary hover:bg-primary/5 ${
                        selected ? 'border-primary bg-primary/10 ring-2 ring-primary/20' : 'border-border bg-card'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-6 h-6 rounded-full border-2 shrink-0 mt-0.5 flex items-center justify-center ${
                            selected ? 'border-primary bg-primary' : 'border-muted-foreground/40'
                          }`}
                        >
                          {selected && <CheckCircle2 className="w-4 h-4 text-primary-foreground" />}
                        </div>
                        <div>
                          <div className="font-semibold text-base">{opt.label}</div>
                          <div className="text-sm text-muted-foreground">{opt.description}</div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <p className="mt-8 text-xs text-muted-foreground">
                Fonte: {RADAR_FACTORS[qIdx].refs.join(' · ')}
              </p>
            </motion.section>
          )}

          {/* ===== PROCESSING ===== */}
          {phase === 'processing' && (
            <motion.section
              key="processing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pt-24 md:pt-32 flex flex-col items-center text-center"
            >
              <Loader2 className="w-12 h-12 text-primary animate-spin mb-8" aria-hidden />
              <div className="space-y-3 max-w-md">
                {[
                  'Cruzando suas respostas com a matriz de maturidade NR-1…',
                  `Calculando exposição para ${staffCount} funcionários…`,
                  'Gerando seu diagnóstico executivo…',
                ].map((line, i) => (
                  <motion.p
                    key={line}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 + i * 0.6, duration: 0.4 }}
                    className="text-muted-foreground"
                  >
                    {line}
                  </motion.p>
                ))}
              </div>
            </motion.section>
          )}

          {/* ===== RESULT ===== */}
          {phase === 'result' && (
            <motion.section
              key="result"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="pt-8 md:pt-12 space-y-10"
            >
              {/* Gauge + Radar */}
              <div className="grid md:grid-cols-2 gap-8 items-center">
                <div className="rounded-2xl border bg-card p-6 md:p-8 text-center">
                  <p className="text-xs uppercase tracking-widest text-muted-foreground font-semibold mb-2">
                    Nível de Maturidade
                  </p>
                  <div
                    role="meter"
                    aria-valuenow={score.maturity}
                    aria-valuemin={1}
                    aria-valuemax={5}
                    aria-valuetext={`Nível ${score.maturity} de 5 — ${MATURITY_LEVELS[score.maturity].label}`}
                    className="text-7xl md:text-8xl font-bold text-primary tabular-nums leading-none"
                  >
                    {score.maturity}
                  </div>
                  <p className="mt-3 text-lg font-semibold">{MATURITY_LEVELS[score.maturity].label}</p>
                  <p className="mt-2 text-sm text-muted-foreground max-w-xs mx-auto">
                    {MATURITY_LEVELS[score.maturity].description}
                  </p>
                  <div className="mt-4 flex justify-center gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <div
                        key={n}
                        className={`h-1.5 w-8 rounded-full ${n <= score.maturity ? 'bg-primary' : 'bg-muted'}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border bg-card p-4 flex justify-center">
                  <RadarPremium
                    data={radarData}
                    max={5}
                    size={340}
                    centerLabel={`${score.overallPct}%`}
                    centerSubLabel="Geral"
                    ariaLabel={`Radar de 6 dimensões, pontuação geral ${score.overallPct}%.`}
                  />
                </div>
              </div>

              {/* Exposição */}
              <div className="rounded-2xl border bg-gradient-to-br from-destructive/5 to-amber-500/5 p-6 md:p-8">
                <div className="flex items-start gap-3 mb-4">
                  <AlertTriangle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-xl font-bold">Exposição estimada</h3>
                    <p className="text-sm text-muted-foreground">
                      Para {staffCount} funcionários CLT, considerando maturidade nível {score.maturity}.
                    </p>
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="rounded-xl bg-background/60 p-4">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Multa NR-1 (por infração)</p>
                    <p className="text-2xl font-bold tabular-nums">
                      {brl(fine.min)} — {brl(fine.max)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-background/60 p-4">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Rotatividade docente/ano</p>
                    <p className="text-2xl font-bold tabular-nums">{brl(turnover)}</p>
                  </div>
                </div>
                <p className="mt-4 text-xs text-muted-foreground">
                  Estimativa educativa. Base: porte × infrações típicas NR-1 (Portaria MTP 423/2021) e turnover setorial 18%/ano (PNAD/IBGE 2024).
                </p>
              </div>

              {/* Gaps */}
              <div>
                <h3 className="text-xl font-bold mb-4">Os 3 gaps mais críticos</h3>
                {score.gaps.length === 0 ? (
                  <div className="rounded-xl border bg-primary/5 p-6 text-primary">
                    Nenhum gap crítico detectado. Sua escola está no caminho do estado da arte. 🌱
                  </div>
                ) : (
                  <div className="space-y-3">
                    {score.gaps.map((g, i) => (
                      <div key={g.id} className="rounded-xl border bg-card p-5">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-destructive/10 text-destructive font-bold flex items-center justify-center shrink-0">
                            {i + 1}
                          </div>
                          <div className="flex-1">
                            <p className="font-semibold">{g.question}</p>
                            <p className="text-sm text-muted-foreground mt-1">Risco: {g.riskCopy}</p>
                            <p className="text-sm text-primary font-semibold mt-2">
                              Primeira ação: {g.firstAction}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Benchmark */}
              <div className="rounded-xl border bg-muted/30 p-5 text-sm">
                {benchmarkN != null && benchmarkN >= 50 && benchmarkPercentile != null ? (
                  <>
                    Sua escola está no <strong className="text-primary">percentil {benchmarkPercentile}</strong> entre {benchmarkN} escolas que já fizeram o Radar.
                  </>
                ) : (
                  <>
                    Benchmark de referência setorial: mediana de <strong className="text-primary">{REFERENCE_BENCHMARK.median}%</strong> — {REFERENCE_BENCHMARK.source}. Sua pontuação: <strong>{score.overallPct}%</strong>.
                  </>
                )}
              </div>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                {!downloaded ? (
                  <button
                    onClick={() => {
                      trackEvent('radar_lead_open');
                      setLeadOpen(true);
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground py-4 px-6 font-semibold hover:bg-primary/95 min-h-[48px]"
                  >
                    <Download className="w-4 h-4" /> Baixar diagnóstico em PDF
                  </button>
                ) : (
                  <Link
                    to={`/contratar?utm_source=radar&utm_medium=cta_result&utm_content=level_${score.maturity}`}
                    onClick={() => trackEvent('radar_cta_contratar', { maturity: score.maturity })}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground py-4 px-6 font-semibold hover:bg-primary/95 min-h-[48px]"
                  >
                    Ver o plano completo para sair do nível {score.maturity} <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
                <button
                  onClick={() => {
                    setPhase('intro');
                    setAnswers({});
                    setQIdx(0);
                    setDownloaded(false);
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border py-4 px-6 font-semibold hover:bg-muted min-h-[48px]"
                >
                  Refazer o diagnóstico
                </button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Modal de lead */}
      <AnimatePresence>
        {leadOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
            onClick={() => !submitting && setLeadOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="lead-title"
          >
            <motion.div
              initial={{ scale: 0.96, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 10 }}
              className="bg-card rounded-2xl border shadow-xl w-full max-w-md p-6 md:p-7"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 id="lead-title" className="text-xl font-bold mb-1">Para onde enviamos seu PDF?</h3>
              <p className="text-sm text-muted-foreground mb-5">
                Só pedimos essas informações depois de te entregar o resultado. Zero spam.
              </p>
              <div className="space-y-3">
                <label className="block">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Nome</span>
                  <input
                    type="text"
                    value={lead.name}
                    onChange={(e) => setLead({ ...lead, name: e.target.value })}
                    className="mt-1 w-full rounded-lg border bg-background px-3 py-2.5 min-h-[44px]"
                    autoComplete="name"
                    autoFocus
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">E-mail institucional</span>
                  <input
                    type="email"
                    value={lead.email}
                    onChange={(e) => setLead({ ...lead, email: e.target.value })}
                    className="mt-1 w-full rounded-lg border bg-background px-3 py-2.5 min-h-[44px]"
                    autoComplete="email"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Nome da escola</span>
                  <input
                    type="text"
                    value={lead.school}
                    onChange={(e) => setLead({ ...lead, school: e.target.value })}
                    className="mt-1 w-full rounded-lg border bg-background px-3 py-2.5 min-h-[44px]"
                    autoComplete="organization"
                  />
                </label>
                {/* Honeypot */}
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={lead.website}
                  onChange={(e) => setLead({ ...lead, website: e.target.value })}
                  className="hidden"
                  aria-hidden
                />
              </div>
              <div className="flex gap-2 mt-6">
                <button
                  onClick={() => setLeadOpen(false)}
                  disabled={submitting}
                  className="flex-1 rounded-lg border py-3 px-4 font-medium hover:bg-muted min-h-[44px]"
                >
                  Cancelar
                </button>
                <button
                  onClick={submitLead}
                  disabled={submitting}
                  className="flex-1 rounded-lg bg-primary text-primary-foreground py-3 px-4 font-semibold hover:bg-primary/95 min-h-[44px] inline-flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                  {submitting ? 'Enviando…' : 'Baixar PDF'}
                </button>
              </div>
              <p className="mt-4 text-[11px] text-muted-foreground">
                Ao continuar você concorda em receber o PDF por e-mail. Nunca compartilhamos seus dados. LGPD respeitada.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Radar;
