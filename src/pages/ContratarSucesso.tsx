import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Clock, Copy, ArrowRight, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import logo from "@/assets/logo-rede-bem-estar.png";
import { untypedDb } from '@/integrations/supabase/untyped';

export default function ContratarSucesso() {
  const [params] = useSearchParams();
  const ref = params.get("ref");
  const { toast } = useToast();
  const [state, setState] = useState<{
    loading: boolean; status?: string; invite_token?: string;
    school_name?: string; admin_email?: string; plan?: string;
  }>({ loading: true });

  useEffect(() => {
    if (!ref) { setState({ loading: false }); return; }
    let tries = 0;
    const poll = async () => {
      tries++;
      const { data } = await untypedDb.rpc("get_invite_for_intent", { p_reference: ref });
      if (data?.ok) {
        setState({
          loading: false, status: data.status, invite_token: data.invite_token,
          school_name: data.school_name, admin_email: data.admin_email, plan: data.plan,
        });
        if (data.status !== "paid" && tries < 30) setTimeout(poll, 2000);
      } else if (tries < 30) {
        setTimeout(poll, 2000);
      } else {
        setState({ loading: false });
      }
    };
    poll();
  }, [ref]);

  const inviteUrl = state.invite_token
    ? `${window.location.origin}/auth?invite=${state.invite_token}`
    : null;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-10">
      <Card className="max-w-xl w-full">
        <CardHeader className="text-center space-y-2">
          <img src={logo} alt="Game da Felicidade" className="h-14 w-14 mx-auto" />
          {state.loading || state.status !== "paid" ? (
            <>
              <Clock className="h-10 w-10 text-primary mx-auto" />
              <CardTitle>Aguardando confirmação do pagamento…</CardTitle>
              <p className="text-sm text-muted-foreground">
                O Mercado Pago está processando. Esta página atualiza automaticamente.
              </p>
            </>
          ) : (
            <>
              <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto" />
              <CardTitle>Pagamento confirmado! 🎉</CardTitle>
              <p className="text-sm text-muted-foreground">
                Escola <strong>{state.school_name}</strong> ativada no plano{" "}
                <strong className="capitalize">{state.plan}</strong>.
              </p>
            </>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          {state.loading && (
            <div className="flex justify-center py-4">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          )}

          {inviteUrl && (
            <>
              <div className="bg-secondary/50 rounded-lg p-3 space-y-2">
                <p className="text-xs text-muted-foreground">
                  Link de cadastro do administrador ({state.admin_email}):
                </p>
                <div className="flex items-center gap-2">
                  <code className="text-xs flex-1 bg-background p-2 rounded border border-border truncate">
                    {inviteUrl}
                  </code>
                  <Button size="icon" aria-label="Copiar link de convite" variant="outline" onClick={() => {
                    navigator.clipboard.writeText(inviteUrl);
                    toast({ title: "Link copiado!" });
                  }}><Copy className="h-3.5 w-3.5" /></Button>
                </div>
              </div>
              <Button asChild className="w-full" size="lg">
                <Link to={`/auth?invite=${state.invite_token}`} className="gap-2">
                  Cadastrar Administrador <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <p className="text-[11px] text-muted-foreground text-center">
                Guarde este link — ele expira em 30 dias e só pode ser usado uma vez.
              </p>
            </>
          )}

          {!state.loading && !inviteUrl && state.status !== "paid" && (
            <p className="text-sm text-center text-muted-foreground">
              Caso o pagamento não confirme em alguns minutos, contate o suporte com a referência:{" "}
              <code className="text-xs">{ref}</code>
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
