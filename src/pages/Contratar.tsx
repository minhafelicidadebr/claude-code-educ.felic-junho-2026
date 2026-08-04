import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import {
  CheckCircle2, ShieldCheck, ArrowRight, Loader2, Sparkles, TrendingDown,
  Users, GraduationCap, Award, Lock, Clock, Percent, ShieldAlert,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { PRICING_PLANS, volumeDiscount, formatSeatPrice, type PricingPlan } from "@/lib/pricing-data";
import { isSelfServiceCheckoutEnabled, isPaidPlanTrialOfferEnabled } from "@/lib/feature-flags";
import { resolveContratarSubmitAction } from "@/lib/contratar-checkout";
import logo from "@/assets/logo-rede-bem-estar.png";

type PaidPlanId = "starter" | "pro" | "rede";
const PAID_PLAN_IDS: PaidPlanId[] = ["starter", "pro", "rede"];

const PAID_PLANS = PRICING_PLANS.filter((p) => PAID_PLAN_IDS.includes(p.id as PaidPlanId)) as Array<
  PricingPlan & { price_per_student: number; price_per_staff: number; min_seats: number }
>;

const BRL = (cents: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 }).format(cents / 100);

function computeMonthly(plan: typeof PAID_PLANS[number], students: number, staff: number) {
  const totalSeats = students + staff;
  const discount = volumeDiscount(totalSeats);
  const rawCents = students * plan.price_per_student + staff * plan.price_per_staff;
  const discountedCents = Math.round(rawCents * (1 - discount));
  return { totalSeats, discount, rawCents, discountedCents };
}

export default function Contratar() {
  // Pré-seleciona o plano vindo do CTA da landing (?plan=starter|pro|rede)
  const [searchParams] = useSearchParams();
  const planParam = searchParams.get("plan");
  const initialPlan: PaidPlanId = PAID_PLAN_IDS.includes(planParam as PaidPlanId)
    ? (planParam as PaidPlanId)
    : "pro";
  const [selectedId, setSelectedId] = useState<PaidPlanId>(initialPlan);
  const [students, setStudents] = useState(180);
  const [staff, setStaff] = useState(20);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    school_name: "", admin_name: "", admin_email: "",
    city: "Brasília", state: "DF", inep_code: "",
  });
  const { toast } = useToast();

  const selectedPlan = useMemo(
    () => PAID_PLANS.find((p) => p.id === selectedId) ?? PAID_PLANS[1],
    [selectedId],
  );

  const calc = useMemo(
    () => computeMonthly(selectedPlan, students, staff),
    [selectedPlan, students, staff],
  );

  const meetsMin = calc.totalSeats >= selectedPlan.min_seats;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.school_name.trim() || !form.admin_email.trim() || !form.admin_name.trim()) {
      toast({ title: "Preencha todos os campos obrigatórios", variant: "destructive" });
      return;
    }
    if (!meetsMin) {
      toast({
        title: `Plano ${selectedPlan.name} requer mínimo de ${selectedPlan.min_seats} usuários`,
        description: "Ajuste os controles ou escolha outro plano.",
        variant: "destructive",
      });
      return;
    }
    setSubmitting(true);

    // Plano Master Plus, Onda 1 Frente C: enquanto os gates de billing da
    // Onda 5 (catálogo único, entitlements server-side, cancelamento,
    // reconciliação) não fecharem, venda é consultiva — não automática.
    // Decisão isolada em resolveContratarSubmitAction (testável, Onda 2).
    const sandbox = new URLSearchParams(window.location.search).get("test") === "1";
    const action = resolveContratarSubmitAction({
      selfServiceEnabled: isSelfServiceCheckoutEnabled(),
      planId: selectedId,
      students,
      staff,
      form,
      planName: selectedPlan.name,
      totalSeats: calc.totalSeats,
      sandbox,
    });

    if (action.kind === "whatsapp_interest") {
      window.open(action.url, "_blank", "noopener,noreferrer");
      toast({
        title: "Quase lá!",
        description: "Abrimos o WhatsApp com seus dados prontos — nossa equipe finaliza a proposta com você.",
      });
      setSubmitting(false);
      return;
    }

    try {
      const { data, error } = await supabase.functions.invoke("mp-create-preference", {
        body: action.body,
      });
      const checkoutUrl = data?.checkout_url || data?.sandbox_init_point || data?.init_point;
      if (error || !checkoutUrl) {
        const backendMessage = data?.message || data?.details?.message;
        throw error || new Error(backendMessage || "Falha ao iniciar pagamento");
      }
      window.location.href = checkoutUrl;
    } catch (err) {
      toast({
        title: "Erro ao iniciar pagamento",
        description: (err as Error).message,
        variant: "destructive",
      });
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur sticky top-0 z-20">
        <div className="container max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="Game da Felicidade" className="h-9 w-9" />
            <span className="font-bold font-display tracking-tight">Game da Felicidade</span>
          </Link>
          <div className="flex items-center gap-3 text-xs">
            <a
              href="https://wa.me/5561933803550?text=Quero%20agendar%20uma%20apresenta%C3%A7%C3%A3o%20da%20Game%20da%20Felicidade"
              target="_blank" rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground hidden sm:inline">
              Agendar apresentação
            </a>
            <Link to="/auth" className="text-muted-foreground hover:text-foreground">
              Já tenho conta →
            </Link>
          </div>
        </div>
      </header>

      <main className="container max-w-6xl mx-auto px-4 py-10 space-y-10">
        {/* Hero com gatilhos de conversão */}
        <motion.div
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="flex flex-wrap justify-center gap-2">
            <Badge variant="secondary" className="gap-1.5">
              <ShieldCheck className="h-3 w-3" /> Pagamento seguro Mercado Pago
            </Badge>
            <Badge className="gap-1.5 bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30">
              <ShieldAlert className="h-3 w-3" /> NR-1 obrigatória desde 2026
            </Badge>
            {isPaidPlanTrialOfferEnabled() && (
              <Badge variant="outline" className="gap-1.5">
                <Clock className="h-3 w-3" /> 30 dias grátis · Sem cartão
              </Badge>
            )}
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold font-display tracking-tight">
            Contrate a <span className="gradient-text-primary">Game da Felicidade</span> para sua escola
          </h1>
          <p className="text-muted-foreground text-base leading-relaxed">
            Modelo justo <strong>por usuário ativo</strong>: você paga só pelo que usa, com desconto progressivo
            por volume. Após o pagamento, o administrador recebe acesso imediato para configurar a escola e
            convidar gestores, professores, estudantes, famílias e funcionários.
          </p>
          {/* Faixa de prova social */}
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground pt-2">
            <span className="flex items-center gap-1.5"><Lock className="h-3.5 w-3.5 text-emerald-500" /> LGPD · dados no Brasil</span>
            <span className="flex items-center gap-1.5"><Award className="h-3.5 w-3.5 text-violet-500" /> COPSOQ II (Silva et al., 2011)</span>
            <span className="flex items-center gap-1.5"><Sparkles className="h-3.5 w-3.5 text-primary" /> IA AlegrIA com Gemini Pro</span>
            <span className="flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-orange-500" /> Trilha NR-1 / GRO / PGR</span>
          </div>
        </motion.div>

        {/* Cards de plano (per-seat) */}
        <div className="grid md:grid-cols-3 gap-4">
          {PAID_PLANS.map((p) => {
            const active = selectedId === p.id;
            const cardCalc = computeMonthly(p, students, staff);
            return (
              <motion.div
                key={p.id}
                whileHover={{ y: -3 }}
                onClick={() => setSelectedId(p.id as PaidPlanId)}
                className="cursor-pointer">
                <Card className={`relative h-full transition-all ${
                  active
                    ? "border-primary ring-2 ring-primary/30 shadow-xl"
                    : "hover:border-primary/40"
                } ${p.highlight ? "border-primary/50" : ""}`}>
                  {p.badge && (
                    <Badge className={`absolute -top-2.5 left-1/2 -translate-x-1/2 ${
                      p.highlight ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"
                    }`}>
                      {p.badge}
                    </Badge>
                  )}
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        {p.name}
                        {p.nr1_compliant && (
                          <Badge variant="outline" className="text-[9px] border-orange-500/40 text-orange-600 dark:text-orange-400">
                            NR-1
                          </Badge>
                        )}
                      </span>
                      {active && <CheckCircle2 className="h-5 w-5 text-primary" />}
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">{p.tagline}</p>
                    {/* Anchor preço per-seat */}
                    <div className="pt-2 space-y-1">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-3xl font-bold">{formatSeatPrice(p.price_per_student)}</span>
                        <span className="text-xs text-muted-foreground">/aluno</span>
                        <span className="text-xs text-muted-foreground">+</span>
                        <span className="text-lg font-bold">{formatSeatPrice(p.price_per_staff)}</span>
                        <span className="text-xs text-muted-foreground">/colab.</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        Mín. {p.min_seats} usuários · Estimativa atual:{" "}
                        <strong className="text-foreground">{BRL(cardCalc.discountedCents)}/mês</strong>
                      </p>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-1.5">
                      {p.features.filter((f) => f.included).slice(0, 6).map((f, i) => (
                        <li key={i} className={`flex items-start gap-2 text-sm ${f.highlight ? "font-medium" : ""}`}>
                          <CheckCircle2 className={`h-4 w-4 mt-0.5 shrink-0 ${
                            f.highlight ? "text-orange-500" : "text-primary"
                          }`} />
                          <span>{f.label}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Calculadora interativa */}
        <Card className="max-w-3xl mx-auto border-primary/30 bg-gradient-to-br from-primary/[0.04] via-card to-accent/[0.04]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Sparkles className="h-5 w-5 text-primary" /> Calculadora — dimensione seu plano {selectedPlan.name}
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              Ajuste os controles abaixo. O desconto por volume é aplicado automaticamente.
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Alunos */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="flex items-center gap-2 text-sm">
                    <GraduationCap className="h-4 w-4 text-primary" /> Alunos
                  </Label>
                  <span className="text-lg font-bold tabular-nums">{students}</span>
                </div>
                <Slider
                  min={0} max={3000} step={10}
                  value={[students]}
                  onValueChange={(v) => setStudents(v[0])}
                />
                <p className="text-[10px] text-muted-foreground">
                  × {formatSeatPrice(selectedPlan.price_per_student)} = {BRL(students * selectedPlan.price_per_student)}/mês
                </p>
              </div>
              {/* Colaboradores */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="flex items-center gap-2 text-sm">
                    <Users className="h-4 w-4 text-primary" /> Colaboradores
                  </Label>
                  <span className="text-lg font-bold tabular-nums">{staff}</span>
                </div>
                <Slider
                  min={0} max={500} step={1}
                  value={[staff]}
                  onValueChange={(v) => setStaff(v[0])}
                />
                <p className="text-[10px] text-muted-foreground">
                  × {formatSeatPrice(selectedPlan.price_per_staff)} = {BRL(staff * selectedPlan.price_per_staff)}/mês
                  · NR-1 obriga avaliação psicossocial deste grupo
                </p>
              </div>
            </div>

            {/* Resumo */}
            <div className="rounded-xl border border-border bg-card/70 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Total de usuários</span>
                <span className="text-sm font-bold tabular-nums">{calc.totalSeats}</span>
              </div>
              {calc.discount > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Percent className="h-3 w-3 text-emerald-500" /> Desconto por volume
                  </span>
                  <span className="text-sm font-bold text-emerald-600 tabular-nums">
                    −{(calc.discount * 100).toFixed(0)}%
                  </span>
                </div>
              )}
              <div className="border-t border-border pt-3 flex items-end justify-between">
                <span className="text-xs text-muted-foreground">Investimento mensal estimado</span>
                <div className="text-right">
                  {calc.discount > 0 && (
                    <p className="text-xs text-muted-foreground line-through">{BRL(calc.rawCents)}</p>
                  )}
                  <p className="text-3xl font-bold gradient-text-primary tabular-nums">{BRL(calc.discountedCents)}</p>
                  <p className="text-[10px] text-muted-foreground">/mês · sem fidelidade</p>
                </div>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Prefere condição anual (2 meses por nossa conta)?{' '}
                <a
                  href="https://wa.me/5561933803550?text=Quero%20uma%20proposta%20anual%20da%20Game%20da%20Felicidade"
                  target="_blank" rel="noopener noreferrer"
                  className="underline underline-offset-2 hover:text-foreground"
                >
                  Peça uma proposta
                </a>.
              </p>
              {!meetsMin && (
                <div className="rounded-md border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-[11px] text-amber-700 dark:text-amber-300 flex items-start gap-2">
                  <ShieldAlert className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                  Plano {selectedPlan.name} requer mínimo de <strong>{selectedPlan.min_seats}</strong> usuários.
                  Reduza ou escolha outro plano.
                </div>
              )}
              {calc.discount > 0 && meetsMin && (
                <div className="rounded-md border border-emerald-500/30 bg-emerald-500/5 px-3 py-2 text-[11px] text-emerald-700 dark:text-emerald-300 flex items-start gap-2">
                  <TrendingDown className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                  Você economiza <strong>{BRL(calc.rawCents - calc.discountedCents)}/mês</strong> com o desconto progressivo.
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Form de contratação */}
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle>Dados da escola e administrador</CardTitle>
            <p className="text-sm text-muted-foreground">
              O administrador receberá um link de cadastro exclusivo após a confirmação do pagamento.
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <Label htmlFor="school_name">Nome da escola *</Label>
                  <Input
                    id="school_name"
                    required maxLength={120} value={form.school_name}
                    onChange={e => setForm(f => ({ ...f, school_name: e.target.value }))}
                    placeholder="Ex: Colégio Florescer" />
                </div>
                <div>
                  <Label htmlFor="admin_name">Nome do administrador *</Label>
                  <Input
                    id="admin_name"
                    required maxLength={120} value={form.admin_name}
                    onChange={e => setForm(f => ({ ...f, admin_name: e.target.value }))} />
                </div>
                <div>
                  <Label htmlFor="admin_email">E-mail do administrador *</Label>
                  <Input
                    id="admin_email"
                    required type="email" maxLength={255} value={form.admin_email}
                    onChange={e => setForm(f => ({ ...f, admin_email: e.target.value }))} />
                </div>
                <div>
                  <Label htmlFor="city">Cidade</Label>
                  <Input id="city" maxLength={80} value={form.city}
                    onChange={e => setForm(f => ({ ...f, city: e.target.value }))} />
                </div>
                <div>
                  <Label htmlFor="state">UF</Label>
                  <Input id="state" maxLength={2} value={form.state}
                    onChange={e => setForm(f => ({ ...f, state: e.target.value.toUpperCase() }))} />
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="inep_code">Código INEP (opcional)</Label>
                  <Input id="inep_code" maxLength={20} value={form.inep_code}
                    onChange={e => setForm(f => ({ ...f, inep_code: e.target.value }))} />
                </div>
              </div>

              <div className="border-t border-border pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-muted-foreground">Plano selecionado</p>
                  <p className="font-bold">
                    {selectedPlan.name} · {calc.totalSeats} usuários · <span className="text-primary">{BRL(calc.discountedCents)}/mês</span>
                  </p>
                </div>
                <Button type="submit" size="lg" disabled={submitting || !meetsMin} className="gap-2">
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                  {isSelfServiceCheckoutEnabled() ? "Pagar com Mercado Pago" : "Receber proposta institucional"}
                </Button>
              </div>

              <p className="text-[11px] text-muted-foreground text-center">
                Ao continuar você concorda com nossa Política de Privacidade (LGPD).
                Pagamento processado pelo Mercado Pago. Cancele quando quiser.
              </p>
            </form>
          </CardContent>
        </Card>

        {/* Garantia / Risk reversal */}
        <div className="max-w-3xl mx-auto grid sm:grid-cols-3 gap-3 text-center">
          {[
            // Onda 6: a promessa de trial em plano pago fica atrás de
            // VITE_PUBLIC_PAID_PLAN_TRIAL (default false) — não existe
            // mecanismo real de trial pago ainda. O fallback descreve o
            // que de fato acontece hoje: contratação assistida.
            isPaidPlanTrialOfferEnabled()
              ? { icon: Clock, title: "30 dias para testar", desc: "Sem fidelidade. Cancele com 1 clique." }
              : { icon: Clock, title: "Implantação acompanhada", desc: "Proposta e configuração assistidas, sem contratação automática." },
            { icon: ShieldCheck, title: "Gestão NR-1 defensável", desc: "Trilha auditável e apoio estruturado à gestão de riscos psicossociais." },
            { icon: Lock, title: "LGPD by design", desc: "Dados no Brasil · agregação N≥5." },
          ].map((g, i) => (
            <div key={i} className="rounded-xl border border-border bg-card/40 p-4">
              <g.icon className="h-5 w-5 text-primary mx-auto mb-2" />
              <p className="text-sm font-bold text-foreground">{g.title}</p>
              <p className="text-[11px] text-muted-foreground mt-1">{g.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
