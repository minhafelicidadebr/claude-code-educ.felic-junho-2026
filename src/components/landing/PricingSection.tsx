import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, X, Zap, MessageCircle, ArrowRight, Shield, Sparkles, Award } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PRICING_PLANS, formatSeatPrice, volumeDiscount } from '@/lib/pricing-data';
import { isPaidPlanTrialOfferEnabled } from '@/lib/feature-flags';

const WHATSAPP_URL = 'https://wa.me/5561933803550?text=Olá,%20quero%20agendar%20uma%20apresentação%20do%20Game%20da%20Felicidade%20para%20minha%20escola';
const ANNUAL_DISCOUNT_PCT = 17;

export const PricingSection: React.FC = () => {
  // Padrão MENSAL: é o preço que o checkout (/contratar, Mercado Pago) cobra
  // de fato. A condição anual existe, mas é fechada na proposta comercial —
  // exibi-la por padrão seria anunciar um preço não-contratável online.
  const [annual, setAnnual] = useState(false);
  const [seats, setSeats] = useState(300);
  const navigate = useNavigate();

  const handleCTA = (plan: typeof PRICING_PLANS[0]) => {
    if (plan.cta_action === 'contact') {
      window.open(WHATSAPP_URL, '_blank');
      return;
    }
    // Planos pagos vão direto ao checkout (/contratar) — antes o funil
    // terminava em signup e o visitante nunca via o pagamento (Onda 1).
    if (plan.price_per_student) {
      navigate(`/contratar?plan=${plan.id}`);
      return;
    }
    const params = new URLSearchParams({ mode: 'signup', plan: plan.id });
    navigate(`/auth?${params.toString()}`);
  };

  const discount = volumeDiscount(seats);
  const annualMultiplier = annual ? (1 - ANNUAL_DISCOUNT_PCT / 100) : 1;

  const computeEstimate = (plan: typeof PRICING_PLANS[0]) => {
    if (plan.price_per_student === null || plan.price_per_student === 0) return null;
    // 90% alunos, 10% colaboradores (média escolar)
    const students = Math.round(seats * 0.9);
    const staff = seats - students;
    const monthlyCents =
      students * plan.price_per_student + staff * (plan.price_per_staff ?? 0);
    const discounted = monthlyCents * (1 - discount) * annualMultiplier;
    return discounted / 100;
  };

  return (
    <section id="pricing" className="py-20 px-4 bg-gradient-to-b from-background via-background to-primary/[0.03] relative overflow-hidden">
      {/* Aura NR-1 de fundo */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent pointer-events-none" />

      <div className="max-w-6xl mx-auto relative">

        {/* Header — neuromarketing */}
        <div className="text-center mb-10">
          <Badge className="mb-4 bg-primary/15 text-primary border-primary/30 text-xs font-semibold gap-1.5 px-3 py-1">
            <Shield className="h-3 w-3" /> Conformidade NR-1 desde R$ 9/aluno
          </Badge>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-3 tracking-tight">
            Invista no florescimento da sua escola
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-base">
            Bem-estar mensurável, gamificação validada e <strong className="text-foreground">apoio estruturado à gestão NR-1</strong> —
            num único sistema.{' '}
            {/* Onda 6: promessa de trial em plano pago atrás de flag
                (default false) — não existe mecanismo real de trial pago. */}
            {isPaidPlanTrialOfferEnabled()
              ? <><span className="text-primary font-semibold">30 dias grátis</span> · Sem cartão · Cancele quando quiser.</>
              : <>Plano <span className="text-primary font-semibold">Semente gratuito</span> para começar · Planos pagos com proposta assistida.</>}
          </p>

          {/* Prova social / trust strip — só claims com lastro verificável.
              Removidos "+12.000 alunos"/"+38% engajamento": números de
              tração sem fonte no banco (Onda 2, nr1-copsoq-defensibility-guard). */}
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 mt-5 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5"><Award className="h-3.5 w-3.5 text-primary" /> COPSOQ II (Silva et al., 2011)</span>
            <span className="flex items-center gap-1.5"><Shield className="h-3.5 w-3.5 text-primary" /> LGPD · Dados no Brasil</span>
          </div>

          {/* Toggle mensal / anual */}
          <div className="flex items-center justify-center gap-3 mt-7">
            <span className={`text-sm ${!annual ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
              Mensal
            </span>
            <button
              onClick={() => setAnnual(a => !a)}
              className={`relative w-12 h-6 rounded-full transition-colors ${annual ? 'bg-primary' : 'bg-border'}`}
              aria-label="Alternar cobrança anual"
            >
              <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${annual ? 'translate-x-[26px]' : 'translate-x-0.5'}`} />
            </button>
            <span className={`text-sm flex items-center gap-1.5 ${annual ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
              Anual
              <Badge className="text-[10px] bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 px-1.5 py-0 font-bold">
                economize {ANNUAL_DISCOUNT_PCT}%
              </Badge>
            </span>
          </div>
          {annual && (
            <p className="mt-2 text-xs text-muted-foreground max-w-md mx-auto">
              Condição anual (2 meses por nossa conta) fechada na proposta comercial —
              o checkout online cobra mensal, sem fidelidade.
            </p>
          )}

          {/* Calculadora de seats */}
          <div className="mt-6 max-w-md mx-auto bg-card/60 backdrop-blur border border-border rounded-2xl p-4">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-muted-foreground">
                Tamanho da escola
              </label>
              <span className="text-sm font-bold text-foreground tabular-nums">
                {seats.toLocaleString('pt-BR')} pessoas
                {discount > 0 && (
                  <span className="ml-2 text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                    −{Math.round(discount * 100)}% volume
                  </span>
                )}
              </span>
            </div>
            <input
              type="range"
              min={50}
              max={5000}
              step={50}
              value={seats}
              onChange={(e) => setSeats(Number(e.target.value))}
              className="w-full accent-primary"
              aria-label="Número de seats"
            />
            <div className="flex justify-between text-[10px] text-muted-foreground/70 mt-1">
              <span>50</span><span>1.000</span><span>5.000+</span>
            </div>
          </div>
        </div>

        {/* Cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mt-8">
          {PRICING_PLANS.map((plan, i) => {
            const estimate = computeEstimate(plan);
            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
                className={`relative flex flex-col rounded-2xl border p-6 transition-all ${
                  plan.highlight
                    ? 'border-primary bg-gradient-to-b from-primary/[0.08] to-primary/[0.02] shadow-xl shadow-primary/20 lg:scale-[1.03] lg:-translate-y-1'
                    : 'border-border bg-card hover:border-primary/40 hover:-translate-y-0.5'
                }`}
              >
                {/* Badge */}
                {plan.badge && (
                  <span className={`absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] font-bold px-3 py-1 rounded-full whitespace-nowrap flex items-center gap-1 ${
                    plan.highlight
                      ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/30'
                      : 'bg-foreground/90 text-background'
                  }`}>
                    {plan.nr1_compliant && <Shield className="h-3 w-3" />}
                    {plan.badge}
                  </span>
                )}

                {/* Cabeçalho */}
                <div className="mb-5">
                  <h3 className="text-lg font-bold text-foreground">{plan.name}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5 min-h-[2.5em]">{plan.tagline}</p>

                  {/* Preço per-seat */}
                  <div className="mt-3">
                    {plan.id === 'free' ? (
                      <span className="text-3xl font-bold text-foreground">Grátis</span>
                    ) : plan.price_per_student === null ? (
                      <span className="text-2xl font-bold text-foreground">Sob consulta</span>
                    ) : (
                      <>
                        <div className="flex items-baseline gap-1">
                          <span className="text-3xl font-bold text-foreground tabular-nums">
                            {formatSeatPrice(plan.price_per_student)}
                          </span>
                          <span className="text-xs text-muted-foreground">/aluno/mês</span>
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          + {formatSeatPrice(plan.price_per_staff)}/colaborador
                        </p>
                        {estimate !== null && (
                          <div className="mt-2 pt-2 border-t border-border/50">
                            <p className="text-[10px] text-muted-foreground uppercase tracking-wide">
                              estimativa para {seats.toLocaleString('pt-BR')} seats
                            </p>
                            <p className="text-sm font-bold text-primary tabular-nums">
                              ≈ {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(estimate)}
                              <span className="text-[10px] font-normal text-muted-foreground">/mês</span>
                            </p>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {/* Features */}
                <ul className="space-y-2 flex-1 mb-5">
                  {plan.features.map((f, j) => (
                    <li key={j} className="flex items-start gap-2 text-xs">
                      {f.included
                        ? <Check className={`h-3.5 w-3.5 flex-shrink-0 mt-0.5 ${f.highlight ? 'text-primary' : 'text-emerald-500'}`} />
                        : <X className="h-3.5 w-3.5 text-muted-foreground/30 flex-shrink-0 mt-0.5" />
                      }
                      <span className={
                        !f.included ? 'text-muted-foreground/50'
                        : f.highlight ? 'text-foreground font-semibold'
                        : 'text-foreground'
                      }>
                        {f.label}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <Button
                  onClick={() => handleCTA(plan)}
                  variant={plan.highlight ? 'default' : 'outline'}
                  className={`w-full gap-2 text-sm ${plan.highlight ? 'shadow-lg shadow-primary/30' : ''}`}
                  size="sm"
                >
                  {plan.cta_action === 'contact'
                    ? <MessageCircle className="h-4 w-4" />
                    : plan.id === 'free'
                      ? <ArrowRight className="h-4 w-4" />
                      : <Zap className="h-4 w-4" />
                  }
                  {plan.cta_label}
                </Button>

                {plan.highlight && (
                  <p className="text-[10px] text-center text-muted-foreground mt-2 flex items-center justify-center gap-1">
                    <Sparkles className="h-3 w-3 text-primary" /> Plano mais completo · NR-1 + COPSOQ II
                  </p>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Faixa de valor sistêmico — NR-1 hero */}
        <div className="mt-12 rounded-2xl border border-primary/30 bg-gradient-to-r from-primary/[0.08] via-primary/[0.04] to-transparent p-6 md:p-8">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-primary/15 flex items-center justify-center flex-shrink-0">
              <Shield className="h-7 w-7 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg md:text-xl font-bold text-foreground mb-1">
                NR-1 não é despesa. É gestão de risco com trilha auditável.
              </h3>
              <p className="text-sm text-muted-foreground">
                A NR-1 atualizada (2024) exige avaliação de riscos psicossociais no GRO/PGR.
                Multas: <strong className="text-foreground">R$ 4.025 a R$ 402.502 por infração</strong>.
                Nosso sistema entrega COPSOQ II, matriz 5×5, plano de ação e trilha auditável para apoiar a fiscalização do trabalho.
              </p>
            </div>
            <Button
              onClick={() => window.open(WHATSAPP_URL, '_blank')}
              className="flex-shrink-0 gap-2 shadow-lg shadow-primary/20"
            >
              <MessageCircle className="h-4 w-4" />
              Agendar diagnóstico
            </Button>
          </div>
        </div>

        {/* Nota setor público */}
        <div className="mt-8 text-center">
          <p className="text-sm text-muted-foreground">
            Secretaria de Educação ou mantenedora? Emitimos nota fiscal, aceitamos empenho e oferecemos POC piloto.{' '}
            <button
              onClick={() => window.open(WHATSAPP_URL, '_blank')}
              className="text-primary underline underline-offset-4 hover:no-underline font-semibold"
            >
              Fale com consultor →
            </button>
          </p>
          <p className="text-xs text-muted-foreground/60 mt-2">
            Todos os planos · Suporte por e-mail · LGPD · ISO 27001 em curso · Dados no Brasil
          </p>
        </div>

      </div>
    </section>
  );
};
