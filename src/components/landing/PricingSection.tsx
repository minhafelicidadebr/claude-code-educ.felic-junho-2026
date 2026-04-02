import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, X, Zap, MessageCircle, ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PRICING_PLANS, formatPrice } from '@/lib/pricing-data';

const WHATSAPP_URL = 'https://wa.me/5561933803550?text=Olá,%20quero%20conhecer%20o%20plano%20Rede%20para%20minha%20secretaria';
const ANNUAL_DISCOUNT_PCT = 10;

export const PricingSection: React.FC = () => {
  const [annual, setAnnual] = useState(false);
  const navigate = useNavigate();

  const handleCTA = (plan: typeof PRICING_PLANS[0]) => {
    if (plan.cta_action === 'contact') {
      window.open(WHATSAPP_URL, '_blank');
      return;
    }
    const params = new URLSearchParams({
      mode: 'signup',
      plan: plan.id,
      ...(plan.cta_action === 'trial' ? { trial: 'true' } : {}),
    });
    navigate(`/auth?${params.toString()}`);
  };

  return (
    <section className="py-20 px-4 bg-background">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="text-center mb-12">
          <Badge className="mb-4 bg-primary/20 text-primary border-primary/30 text-xs">
            Planos e Preços
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
            Invista no florescimento da sua escola
          </h2>
          <p className="text-muted-foreground max-w-lg mx-auto text-sm">
            30 dias grátis · Sem cartão de crédito · Cancele quando quiser
          </p>

          {/* Toggle mensal / anual */}
          <div className="flex items-center justify-center gap-3 mt-6">
            <span className={`text-sm ${!annual ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
              Mensal
            </span>
            <button
              onClick={() => setAnnual(a => !a)}
              className={`relative w-11 h-6 rounded-full transition-colors ${annual ? 'bg-primary' : 'bg-border'}`}
              aria-label="Alternar cobrança anual"
            >
              <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${annual ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
            </button>
            <span className={`text-sm flex items-center gap-1.5 ${annual ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
              Anual
              <Badge className="text-[10px] bg-emerald-500/20 text-emerald-600 border-emerald-500/30 px-1.5 py-0">
                -{ANNUAL_DISCOUNT_PCT}%
              </Badge>
            </span>
          </div>
        </div>

        {/* Cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {PRICING_PLANS.map((plan, i) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07 }}
              className={`relative flex flex-col rounded-2xl border p-6 ${
                plan.highlight
                  ? 'border-primary bg-primary/5 shadow-lg shadow-primary/10'
                  : 'border-border bg-card'
              }`}
            >
              {/* Badge de destaque */}
              {plan.badge && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] font-bold px-3 py-1 rounded-full bg-primary text-primary-foreground whitespace-nowrap">
                  {plan.badge}
                </span>
              )}

              {/* Cabeçalho do card */}
              <div className="mb-5">
                <h3 className="text-base font-bold text-foreground">{plan.name}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">{plan.tagline}</p>
                <div className="mt-3">
                  <span className="text-2xl font-bold text-foreground">
                    {formatPrice(
                      annual && plan.price_annual !== null ? plan.price_annual : plan.price_monthly,
                      annual
                    )}
                  </span>
                  {annual && plan.price_annual !== null && plan.price_annual > 0 && (
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      *cobrado anualmente
                    </p>
                  )}
                </div>
              </div>

              {/* Lista de features */}
              <ul className="space-y-2.5 flex-1 mb-6">
                {plan.features.map((f, j) => (
                  <li key={j} className="flex items-start gap-2 text-xs">
                    {f.included
                      ? <Check className="h-3.5 w-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                      : <X className="h-3.5 w-3.5 text-muted-foreground/30 flex-shrink-0 mt-0.5" />
                    }
                    <span className={f.included ? 'text-foreground' : 'text-muted-foreground/50'}>
                      {f.label}
                    </span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <Button
                onClick={() => handleCTA(plan)}
                variant={plan.highlight ? 'default' : 'outline'}
                className="w-full gap-2 text-sm"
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
            </motion.div>
          ))}
        </div>

        {/* Nota setor público */}
        <div className="mt-10 text-center">
          <p className="text-sm text-muted-foreground">
            Setor público? Emitimos nota fiscal e aceitamos empenho. Processo simplificado.{' '}
            <button
              onClick={() => window.open(WHATSAPP_URL, '_blank')}
              className="text-primary underline underline-offset-4 hover:no-underline transition-all"
            >
              Fale conosco →
            </button>
          </p>
          <p className="text-xs text-muted-foreground/60 mt-2">
            Todos os planos incluem suporte por e-mail · LGPD compliant · Dados no Brasil
          </p>
        </div>

      </div>
    </section>
  );
};
