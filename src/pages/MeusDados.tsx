// ============================================================
// SPRINT 17 UI: LGPD Data Portal — User-facing
// Art. 18 LGPD: acesso, exportação, portabilidade, eliminação
// ============================================================
import React, { useState } from "react";
import { useLGPDPortal, type LGPDRequestType } from "@/hooks/useLGPDPortal";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Download, FileJson, Trash2, Edit3, Eye, Copy, Lock, Clock, CheckCircle2, type LucideIcon } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { format, formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { errorMessage } from '@/lib/errors';

const REQUEST_TYPES: { type: LGPDRequestType; icon: LucideIcon; label: string; description: string; tone: string; article: string }[] = [
  { type: "access", icon: Eye, label: "Acessar dados", description: "Confirmação de quais dados pessoais possuímos sobre você", tone: "primary", article: "Art. 18, I" },
  { type: "export", icon: FileJson, label: "Exportar dados", description: "Receba uma cópia completa em formato JSON estruturado", tone: "primary", article: "Art. 18, II" },
  { type: "portability", icon: Copy, label: "Portabilidade", description: "Transferir seus dados para outro serviço (formato interoperável)", tone: "primary", article: "Art. 18, V" },
  { type: "rectification", icon: Edit3, label: "Corrigir dados", description: "Solicitar correção de informações incorretas ou desatualizadas", tone: "primary", article: "Art. 18, III" },
  { type: "deletion", icon: Trash2, label: "Eliminar dados", description: "Solicitar anonimização irreversível dos seus dados pessoais", tone: "destructive", article: "Art. 18, VI" },
];

const STATUS_BADGE: Record<string, { label: string; variant: BadgeProps['variant'] }> = {
  pending: { label: "Pendente", variant: "outline" },
  processing: { label: "Processando", variant: "secondary" },
  ready: { label: "Pronto", variant: "default" },
  delivered: { label: "Entregue", variant: "default" },
  expired: { label: "Expirado", variant: "outline" },
  failed: { label: "Falhou", variant: "destructive" },
  rejected: { label: "Rejeitado", variant: "destructive" },
};

const MeusDados: React.FC = () => {
  const { requests, isLoading, createRequest, downloadExport, downloading } = useLGPDPortal();
  const [selectedType, setSelectedType] = useState<LGPDRequestType | null>(null);
  const [reason, setReason] = useState("");
  const [open, setOpen] = useState(false);

  const handleSubmit = async () => {
    if (!selectedType) return;
    try {
      await createRequest.mutateAsync({ type: selectedType, reason: reason.trim() || undefined });
      toast({ title: "Solicitação enviada", description: "Você receberá uma notificação quando estiver pronta." });
      setOpen(false);
      setReason("");
      setSelectedType(null);
    } catch (e) {
      toast({ title: "Erro", description: errorMessage(e), variant: "destructive" });
    }
  };

  const handleDownload = async (id: string) => {
    try {
      const res = await downloadExport(id);
      toast({ title: "Download iniciado", description: `SHA-256: ${res.sha256.slice(0, 16)}…` });
    } catch (e) {
      toast({ title: "Erro no download", description: errorMessage(e), variant: "destructive" });
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
          <Lock className="h-8 w-8 text-primary" />
          Meus Dados Pessoais
        </h1>
        <p className="text-muted-foreground mt-1">
          Exerça seus direitos garantidos pela LGPD (Lei 13.709/2018) e GDPR
        </p>
      </header>

      <Alert>
        <CheckCircle2 className="h-4 w-4" />
        <AlertTitle>Você está no controle</AlertTitle>
        <AlertDescription>
          Solicitações são processadas em até 15 dias. Exportações ficam disponíveis por 30 dias com
          verificação de integridade SHA-256.
        </AlertDescription>
      </Alert>

      {/* Request types */}
      <section>
        <h2 className="text-xl font-semibold mb-3">Solicitar uma ação</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {REQUEST_TYPES.map((rt) => (
            <Card
              key={rt.type}
              className="cursor-pointer hover:border-primary transition-colors"
              onClick={() => {
                setSelectedType(rt.type);
                setOpen(true);
              }}
            >
              <CardContent className="p-4 space-y-2">
                <div className="flex items-start justify-between">
                  <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${rt.tone === "destructive" ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"}`}>
                    <rt.icon className="h-5 w-5" />
                  </div>
                  <Badge variant="outline" className="text-[10px]">{rt.article}</Badge>
                </div>
                <div>
                  <h3 className="font-semibold">{rt.label}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{rt.description}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Request history */}
      <section>
        <h2 className="text-xl font-semibold mb-3">Histórico de solicitações</h2>
        {isLoading ? (
          <Card><CardContent className="py-8 text-center text-muted-foreground">Carregando…</CardContent></Card>
        ) : requests.length === 0 ? (
          <Card><CardContent className="py-8 text-center text-muted-foreground">Nenhuma solicitação ainda.</CardContent></Card>
        ) : (
          <div className="space-y-2">
            {requests.map((r) => {
              const status = STATUS_BADGE[r.status];
              const isReady = r.status === "ready" || r.status === "delivered";
              return (
                <Card key={r.id}>
                  <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium capitalize">{r.request_type}</span>
                        <Badge variant={status.variant}>{status.label}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 flex items-center gap-2">
                        <Clock className="h-3 w-3" />
                        Solicitado {formatDistanceToNow(new Date(r.requested_at), { locale: ptBR, addSuffix: true })}
                        {" · expira em "}
                        {format(new Date(r.expires_at), "dd/MM/yyyy", { locale: ptBR })}
                      </p>
                    </div>
                    {isReady && (r.request_type === "export" || r.request_type === "portability") && (
                      <Button onClick={() => handleDownload(r.id)} disabled={downloading} size="sm">
                        <Download className="h-4 w-4 mr-2" />
                        Baixar
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Confirmation dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar solicitação</DialogTitle>
            <DialogDescription>
              {selectedType === "deletion"
                ? "⚠️ Sua solicitação será registrada e entra em análise — seus dados NÃO são apagados agora. Quando processada, a eliminação anonimiza os dados de forma irreversível e não pode ser desfeita."
                : "Sua solicitação será registrada e entra em análise, conforme a LGPD."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <label htmlFor="meus-dados-motivo-opcional" className="text-sm font-medium">Motivo (opcional)</label>
            <Textarea id="meus-dados-motivo-opcional"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Descreva brevemente o motivo da solicitação"
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button
              onClick={handleSubmit}
              disabled={createRequest.isPending}
              variant={selectedType === "deletion" ? "destructive" : "default"}
            >
              Confirmar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MeusDados;
