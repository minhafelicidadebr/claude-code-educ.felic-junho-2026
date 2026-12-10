// ============================================================
// SPRINT 18 UI: Verifiable Credentials Manager
// W3C VC 2.0 + Open Badges 3.0 — user wallet
// ============================================================
import React, { useState } from "react";
import { useVerifiableCredentials, type SharePlatform } from "@/hooks/useVerifiableCredentials";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Award, Linkedin, Twitter, MessageCircle, Mail, Link2, QrCode, ShieldCheck, Calendar, Copy, type LucideIcon } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { errorMessage } from '@/lib/errors';

const STATUS_BADGE: Record<string, { label: string; variant: BadgeProps['variant'] }> = {
  active: { label: "Ativa", variant: "default" },
  revoked: { label: "Revogada", variant: "destructive" },
  expired: { label: "Expirada", variant: "outline" },
  suspended: { label: "Suspensa", variant: "secondary" },
};

const SHARE_PLATFORMS: { p: SharePlatform; icon: LucideIcon; label: string }[] = [
  { p: "linkedin", icon: Linkedin, label: "LinkedIn" },
  { p: "twitter", icon: Twitter, label: "Twitter" },
  { p: "whatsapp", icon: MessageCircle, label: "WhatsApp" },
  { p: "email", icon: Mail, label: "Email" },
  { p: "direct_link", icon: Link2, label: "Copiar link" },
  { p: "qr_code", icon: QrCode, label: "QR Code" },
];

const MinhasCredenciais: React.FC = () => {
  const { credentials, isLoading, trackShare, buildShareURL } = useVerifiableCredentials();
  const [shareTarget, setShareTarget] = useState<typeof credentials[0] | null>(null);

  const handleShare = async (platform: SharePlatform) => {
    if (!shareTarget) return;
    const url = buildShareURL(shareTarget, platform);
    try {
      await trackShare.mutateAsync({ credentialId: shareTarget.id, platform });
      if (platform === "direct_link" || platform === "qr_code") {
        await navigator.clipboard.writeText(url);
        toast({ title: "Link copiado", description: url });
      } else {
        window.open(url, "_blank", "noopener");
      }
    } catch (e) {
      toast({ title: "Erro", description: errorMessage(e), variant: "destructive" });
    }
  };

  const copyJWT = (jwt: string) => {
    navigator.clipboard.writeText(jwt);
    toast({ title: "JWT copiado", description: "Cole onde precisar verificar a credencial." });
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
          <Award className="h-8 w-8 text-primary" />
          Minhas Credenciais
        </h1>
        <p className="text-muted-foreground mt-1">
          Certificados verificáveis baseados em W3C VC 2.0 e Open Badges 3.0
        </p>
      </header>

      {isLoading ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground">Carregando credenciais…</CardContent></Card>
      ) : credentials.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Award className="h-16 w-16 mx-auto mb-4 text-muted-foreground/30" />
            <h3 className="font-semibold text-lg">Nenhuma credencial ainda</h3>
            <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
              Conclua trilhas, missões e certificações para conquistar credenciais verificáveis
              compartilháveis no LinkedIn e outras plataformas.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {credentials.map((c) => {
            const status = STATUS_BADGE[c.status];
            return (
              <Card key={c.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="h-2 bg-gradient-to-r from-primary via-primary/70 to-primary/40" />
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <Award className="h-6 w-6 text-primary" />
                    </div>
                    <Badge variant={status.variant} className="text-[10px]">
                      {status.label}
                    </Badge>
                  </div>
                  <CardTitle className="text-base mt-2 line-clamp-2">{c.achievement_name}</CardTitle>
                  <CardDescription className="text-xs flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {format(new Date(c.issued_at), "dd MMM yyyy", { locale: ptBR })}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {c.achievement_description && (
                    <p className="text-xs text-muted-foreground line-clamp-3">
                      {c.achievement_description}
                    </p>
                  )}
                  <div className="flex items-center gap-1 text-xs text-emerald-600">
                    <ShieldCheck className="h-3 w-3" />
                    Assinatura criptográfica verificável
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() => setShareTarget(c)}
                      disabled={c.status !== "active"}
                    >
                      Compartilhar
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyJWT(c.proof_jwt)}
                      title="Copiar JWT"
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Share dialog */}
      <Dialog open={!!shareTarget} onOpenChange={(o) => !o && setShareTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Compartilhar credencial</DialogTitle>
            <DialogDescription>{shareTarget?.achievement_name}</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-3 gap-3">
            {SHARE_PLATFORMS.map((sp) => (
              <Button
                key={sp.p}
                variant="outline"
                className="h-20 flex-col gap-2"
                onClick={() => handleShare(sp.p)}
              >
                <sp.icon className="h-6 w-6" />
                <span className="text-xs">{sp.label}</span>
              </Button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MinhasCredenciais;
