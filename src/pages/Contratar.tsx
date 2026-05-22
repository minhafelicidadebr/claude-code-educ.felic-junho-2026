import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, ShieldCheck, ArrowRight, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import logo from "@/assets/logo-rede-bem-estar.png";

type PlanId = "starter" | "pro" | "rede";

const PLANS: Record<PlanId, {
  name: string; price: number; tag?: string; seats: string;
  highlights: string[]; popular?: boolean;
}> = {
  starter: {
    name: "Starter", price: 199, seats: "Até 100 usuários",
    highlights: [
      "Diagnóstico FIB Escolar + COPSOQ III",
      "Gamificação IFT e Loop Semanal",
      "Dashboard básico de bem-estar",
      "Suporte por e-mail",
    ],
  },
  pro: {
    name: "Pro", price: 599, tag: "Mais escolhido", popular: true,
    seats: "Até 500 usuários",
    highlights: [
      "Tudo do Starter",
      "IA Mentora AlegrIA (Gemini Pro)",
      "Conformidade NR-1 completa + Action Plan",
      "Relatórios PDF executivos",
      "Branding personalizado da escola",
      "Suporte prioritário",
    ],
  },
  rede: {
    name: "Rede", price: 1499, seats: "Até 2.000 usuários",
    highlights: [
      "Tudo do Pro",
      "Multi-escola e benchmarks de rede",
      "API Enterprise + Webhooks",
      "Customer Success dedicado",
      "SLA 99.9% e SSO SAML",
    ],
  },
};

export default function Contratar() {
  const [selected, setSelected] = useState<PlanId>("pro");
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    school_name: "", admin_name: "", admin_email: "",
    city: "Brasília", state: "DF", inep_code: "",
  });
  const { toast } = useToast();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.school_name || !form.admin_email || !form.admin_name) {
      toast({ title: "Preencha todos os campos obrigatórios", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const sandbox = new URLSearchParams(window.location.search).get("test") === "1";
      const { data, error } = await supabase.functions.invoke("mp-create-preference", {
        body: { plan: selected, ...form, sandbox },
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
            <img src={logo} alt="Rede do Bem-Estar" className="h-9 w-9" />
            <span className="font-bold font-display tracking-tight">Rede do Bem-Estar</span>
          </Link>
          <Link to="/auth" className="text-sm text-muted-foreground hover:text-foreground">
            Já tenho conta →
          </Link>
        </div>
      </header>

      <main className="container max-w-6xl mx-auto px-4 py-10 space-y-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-3 max-w-2xl mx-auto">
          <Badge variant="secondary" className="gap-1.5">
            <ShieldCheck className="h-3 w-3" /> Pagamento seguro Mercado Pago
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold font-display tracking-tight">
            Contrate a <span className="gradient-text-primary">Rede do Bem-Estar</span> para sua escola
          </h1>
          <p className="text-muted-foreground">
            Após o pagamento, o e-mail do administrador recebe acesso imediato para configurar
            a escola e convidar os perfis (gestores, professores, estudantes, famílias e funcionários).
          </p>
        </motion.div>

        {/* Planos */}
        <div className="grid md:grid-cols-3 gap-4">
          {(Object.keys(PLANS) as PlanId[]).map(id => {
            const p = PLANS[id];
            const active = selected === id;
            return (
              <Card
                key={id}
                onClick={() => setSelected(id)}
                className={`cursor-pointer transition-all relative ${
                  active ? "border-primary ring-2 ring-primary/30 shadow-lg" : "hover:border-primary/40"
                }`}>
                {p.tag && (
                  <Badge className="absolute -top-2 left-1/2 -translate-x-1/2 bg-primary">
                    {p.tag}
                  </Badge>
                )}
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{p.name}</span>
                    {active && <CheckCircle2 className="h-5 w-5 text-primary" />}
                  </CardTitle>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold">R$ {p.price}</span>
                    <span className="text-sm text-muted-foreground">/mês</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{p.seats}</p>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-1.5">
                    {p.highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Form */}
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
                  <Label>Nome da escola *</Label>
                  <Input
                    required value={form.school_name}
                    onChange={e => setForm(f => ({ ...f, school_name: e.target.value }))}
                    placeholder="Ex: Colégio Florescer" />
                </div>
                <div>
                  <Label>Nome do administrador *</Label>
                  <Input
                    required value={form.admin_name}
                    onChange={e => setForm(f => ({ ...f, admin_name: e.target.value }))} />
                </div>
                <div>
                  <Label>E-mail do administrador *</Label>
                  <Input
                    required type="email" value={form.admin_email}
                    onChange={e => setForm(f => ({ ...f, admin_email: e.target.value }))} />
                </div>
                <div>
                  <Label>Cidade</Label>
                  <Input value={form.city}
                    onChange={e => setForm(f => ({ ...f, city: e.target.value }))} />
                </div>
                <div>
                  <Label>UF</Label>
                  <Input maxLength={2} value={form.state}
                    onChange={e => setForm(f => ({ ...f, state: e.target.value.toUpperCase() }))} />
                </div>
                <div className="sm:col-span-2">
                  <Label>Código INEP (opcional)</Label>
                  <Input value={form.inep_code}
                    onChange={e => setForm(f => ({ ...f, inep_code: e.target.value }))} />
                </div>
              </div>

              <div className="border-t border-border pt-4 flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Plano selecionado</p>
                  <p className="font-bold">
                    {PLANS[selected].name} — R$ {PLANS[selected].price}/mês
                  </p>
                </div>
                <Button type="submit" size="lg" disabled={submitting} className="gap-2">
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                  Pagar com Mercado Pago
                </Button>
              </div>

              <p className="text-[11px] text-muted-foreground text-center">
                Ao continuar você concorda com nossa Política de Privacidade (LGPD).
                Pagamento processado pelo Mercado Pago. Cancele quando quiser.
              </p>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
