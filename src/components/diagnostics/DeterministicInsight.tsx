/**
 * DeterministicInsight — zero-hallucination science panel.
 *
 * Renders a deterministic, citation-backed interpretation of a diagnostic
 * result based on lookup tables (no LLM calls). Includes a clearly-labeled
 * optional CTA to "Aprofundar com IA" which the parent owns.
 *
 * Design (ToT synthesis):
 *  - Branch A "Editorial paper": kicker + lede + footnote-style citations.
 *  - Branch B "Bento card": 2-column on desktop with strengths / focus areas.
 *  - Branch C "Action loop": 3 evidence-tagged recommendations.
 *  - Synthesis applied below.
 *
 * Tokens: HSL semantic. Reduced motion: no animations needed (static page).
 */
import React from 'react';
import { Award, AlertTriangle, BookOpen, Sparkles, Wand2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface DeterministicFactor {
  /** Stable factor id. */
  id: string;
  /** Display name. */
  name: string;
  /** Score on the survey scale. */
  score: number;
  /** Optional factor-level science blurb. */
  description?: string;
  /** Optional list of evidence-based tips. */
  tips?: string[];
}

export interface DeterministicInsightProps {
  surveyTitle: string;
  /** Headline interpretation label (e.g. "Florescendo"). */
  levelLabel: string;
  /** One-paragraph science description of the level. */
  levelDescription: string;
  /** Token used for level color, e.g. 'perma-m'. */
  levelToken: string;
  /** Top strengths (scored highest). */
  strengths: DeterministicFactor[];
  /** Focus areas (scored lowest). */
  focusAreas: DeterministicFactor[];
  /** 3 deterministic recommendations from the survey rubric. */
  recommendations: string[];
  /** Citation lines (Author, year). */
  citations: string[];
  /** Show the "Deepen with AI" CTA. */
  enableAI?: boolean;
  onDeepenWithAI?: () => void;
  className?: string;
}

export const DeterministicInsight: React.FC<DeterministicInsightProps> = ({
  surveyTitle,
  levelLabel,
  levelDescription,
  levelToken,
  strengths,
  focusAreas,
  recommendations,
  citations,
  enableAI = true,
  onDeepenWithAI,
  className,
}) => {
  return (
    <section
      className={cn('rounded-3xl border border-border bg-card overflow-hidden', className)}
      aria-labelledby="deterministic-insight-title"
    >
      {/* Editorial header */}
      <header
        className="px-6 md:px-8 py-6 border-b border-border"
        style={{
          background: `linear-gradient(180deg, hsl(var(--${levelToken}) / 0.10), transparent)`,
        }}
      >
        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-2">
          <BookOpen className="h-3.5 w-3.5" />
          Interpretação científica · sem IA
        </div>
        <h2
          id="deterministic-insight-title"
          className="font-display text-2xl md:text-3xl font-bold text-foreground leading-tight"
        >
          {surveyTitle}: <span style={{ color: `hsl(var(--${levelToken}))` }}>{levelLabel}</span>
        </h2>
        <p className="mt-2 text-sm md:text-base text-muted-foreground leading-relaxed max-w-3xl">
          {levelDescription}
        </p>
      </header>

      {/* Bento body */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-px bg-border">
        {/* Strengths */}
        <div className="bg-card p-6 md:p-8">
          <SectionTitle icon={<Award className="h-4 w-4" />} accentToken="perma-m">
            Suas forças
          </SectionTitle>
          <ul className="mt-4 space-y-3">
            {strengths.length === 0 && (
              <li className="text-sm text-muted-foreground italic">
                Conforme você avança, suas forças se destacarão aqui.
              </li>
            )}
            {strengths.map((f) => (
              <FactorRow key={f.id} factor={f} accentToken="perma-m" />
            ))}
          </ul>
        </div>

        {/* Focus */}
        <div className="bg-card p-6 md:p-8">
          <SectionTitle icon={<AlertTriangle className="h-4 w-4" />} accentToken="perma-a">
            Áreas de foco
          </SectionTitle>
          <ul className="mt-4 space-y-3">
            {focusAreas.length === 0 && (
              <li className="text-sm text-muted-foreground italic">
                Sem áreas críticas — continue cultivando seu equilíbrio.
              </li>
            )}
            {focusAreas.map((f) => (
              <FactorRow key={f.id} factor={f} accentToken="perma-a" />
            ))}
          </ul>
        </div>
      </div>

      {/* Recommendations strip */}
      <div className="px-6 md:px-8 py-6 border-t border-border bg-background/40">
        <SectionTitle icon={<Sparkles className="h-4 w-4" />} accentToken="primary">
          Recomendações baseadas em evidência
        </SectionTitle>
        <ol className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3 list-none">
          {recommendations.map((rec, i) => (
            <li
              key={i}
              className="rounded-2xl border border-border bg-card p-4 text-sm text-foreground/90 leading-relaxed"
            >
              <div className="flex items-center gap-2 mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                <span
                  className="inline-flex h-5 w-5 items-center justify-center rounded-full text-background"
                  style={{ backgroundColor: `hsl(var(--primary))` }}
                >
                  {i + 1}
                </span>
                Ação sugerida
              </div>
              {rec}
            </li>
          ))}
        </ol>
      </div>

      {/* AI deepening CTA */}
      {enableAI && (
        <div className="px-6 md:px-8 py-5 border-t border-border bg-muted/20 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-start gap-3">
            <span
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl shrink-0"
              style={{
                backgroundColor: `hsl(var(--accent) / 0.18)`,
                color: `hsl(var(--accent))`,
              }}
            >
              <Wand2 className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">
                Quer um aprofundamento personalizado pela IA?
              </p>
              <p className="text-xs text-muted-foreground mt-0.5 max-w-xl">
                A IA gera uma narrativa contextual usando sua pontuação e as referências científicas acima — sem inventar dados.
                Você pode revisar e descartar a qualquer momento.
              </p>
            </div>
          </div>
          <Button onClick={onDeepenWithAI} className="shrink-0" disabled={!onDeepenWithAI}>
            <Sparkles className="h-4 w-4 mr-2" />
            Aprofundar com IA
          </Button>
        </div>
      )}

      {/* Citations footer */}
      <footer className="px-6 md:px-8 py-4 border-t border-border">
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
          {citations.map((c, i) => (
            <span key={i} className="italic">
              {c}{i < citations.length - 1 && ' ·'}
            </span>
          ))}
        </div>
      </footer>
    </section>
  );
};

const SectionTitle: React.FC<{ icon: React.ReactNode; accentToken: string; children: React.ReactNode }> = ({
  icon, accentToken, children,
}) => (
  <h3 className="flex items-center gap-2 font-display text-sm font-bold text-foreground">
    <span
      className="inline-flex h-7 w-7 items-center justify-center rounded-lg"
      style={{
        backgroundColor: `hsl(var(--${accentToken}) / 0.14)`,
        color: `hsl(var(--${accentToken}))`,
      }}
    >
      {icon}
    </span>
    <span className="uppercase tracking-[0.14em] text-[11px]">{children}</span>
  </h3>
);

const FactorRow: React.FC<{ factor: DeterministicFactor; accentToken: string }> = ({ factor, accentToken }) => {
  const pct = (factor.score / 5) * 100;
  return (
    <li>
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm font-semibold text-foreground">{factor.name}</span>
        <span
          className="text-xs font-bold tabular-nums"
          style={{ color: `hsl(var(--${accentToken}))` }}
        >
          {factor.score.toFixed(1)}
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-muted/50 overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{
            width: `${pct}%`,
            backgroundColor: `hsl(var(--${accentToken}))`,
          }}
        />
      </div>
      {factor.tips && factor.tips[0] && (
        <p className="mt-1 text-[11px] text-muted-foreground italic line-clamp-1">
          💡 {factor.tips[0]}
        </p>
      )}
    </li>
  );
};

export default DeterministicInsight;
