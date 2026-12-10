// ============================================================
// SPRINT 16 UI: Fairness & Bias Audit Dashboard
// Premium admin panel for AI demographic parity monitoring
// ============================================================
import React, { useMemo } from "react";
import { useFairnessAudit } from "@/hooks/useFairnessAudit";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ShieldAlert, ShieldCheck, AlertTriangle, RefreshCw, CheckCircle2, Scale, Activity, type LucideIcon } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { errorMessage } from '@/lib/errors';

const SEVERITY_STYLES: Record<string, string> = {
  critical: "bg-destructive/10 text-destructive border-destructive/30",
  warning: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30",
  info: "bg-primary/10 text-primary border-primary/30",
};

const AdminFairness: React.FC = () => {
  const { audits, findings, isLoading, runAudit, acknowledgeFinding, summary } = useFairnessAudit();

  const groupedAudits = useMemo(() => {
    const map = new Map<string, typeof audits>();
    audits.forEach((a) => {
      const key = a.protected_attribute;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(a);
    });
    return map;
  }, [audits]);

  const handleRun = async () => {
    try {
      await runAudit.mutateAsync();
      toast({ title: "Auditoria executada", description: "Novos resultados processados." });
    } catch (e) {
      toast({ title: "Erro", description: errorMessage(e), variant: "destructive" });
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl space-y-6">
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Scale className="h-8 w-8 text-primary" />
            Fairness & Bias Audit
          </h1>
          <p className="text-muted-foreground mt-1">
            Monitoramento de paridade demográfica em recomendações de IA — DI Ratio (regra 4/5) & SPD
          </p>
        </div>
        <Button onClick={handleRun} disabled={runAudit.isPending} size="lg">
          <RefreshCw className={`h-4 w-4 mr-2 ${runAudit.isPending ? "animate-spin" : ""}`} />
          Executar Auditoria
        </Button>
      </header>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Auditorias" value={summary.totalAudits} icon={Activity} tone="primary" />
        <KpiCard label="Alertas Ativos" value={summary.activeAlerts} icon={AlertTriangle} tone={summary.activeAlerts > 0 ? "warning" : "success"} />
        <KpiCard label="Críticos" value={summary.criticalFindings} icon={ShieldAlert} tone={summary.criticalFindings > 0 ? "destructive" : "success"} />
        <KpiCard label="Pendentes" value={summary.pendingFindings} icon={ShieldCheck} tone="muted" />
      </div>

      <Tabs defaultValue="findings" className="w-full">
        <TabsList>
          <TabsTrigger value="findings">Descobertas ({findings.length})</TabsTrigger>
          <TabsTrigger value="audits">Métricas ({audits.length})</TabsTrigger>
          <TabsTrigger value="methodology">Metodologia</TabsTrigger>
        </TabsList>

        {/* FINDINGS */}
        <TabsContent value="findings" className="space-y-3 mt-4">
          {findings.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <CheckCircle2 className="h-12 w-12 mx-auto mb-3 text-emerald-500" />
                Nenhuma descoberta pendente. Sistema dentro dos parâmetros éticos.
              </CardContent>
            </Card>
          ) : (
            findings.map((f) => (
              <Card key={f.id} className={`border-l-4 ${SEVERITY_STYLES[f.severity]}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <CardTitle className="text-base flex items-center gap-2">
                        <Badge variant="outline" className={SEVERITY_STYLES[f.severity]}>
                          {f.severity.toUpperCase()}
                        </Badge>
                        {f.title}
                      </CardTitle>
                      <CardDescription className="mt-1">
                        {format(new Date(f.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                      </CardDescription>
                    </div>
                    {!f.acknowledged_at && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => acknowledgeFinding.mutate({ findingId: f.id })}
                      >
                        Reconhecer
                      </Button>
                    )}
                    {f.acknowledged_at && !f.resolved_at && (
                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => acknowledgeFinding.mutate({ findingId: f.id, resolved: true })}
                      >
                        Resolver
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <p>{f.description}</p>
                  {f.recommended_action && (
                    <div className="p-3 rounded-md bg-muted/50">
                      <strong className="text-xs uppercase text-muted-foreground">Ação recomendada</strong>
                      <p className="mt-1">{f.recommended_action}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        {/* AUDITS */}
        <TabsContent value="audits" className="space-y-4 mt-4">
          {Array.from(groupedAudits.entries()).map(([attr, items]) => (
            <Card key={attr}>
              <CardHeader>
                <CardTitle className="capitalize">Atributo protegido: {attr}</CardTitle>
                <CardDescription>{items.length} comparações</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Métrica</TableHead>
                      <TableHead>Ref. → Comp.</TableHead>
                      <TableHead className="text-right">DI Ratio</TableHead>
                      <TableHead className="text-right">SPD</TableHead>
                      <TableHead className="text-right">Amostra</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((a) => (
                      <TableRow key={a.id}>
                        <TableCell className="font-medium">{a.metric_name}</TableCell>
                        <TableCell className="text-xs">
                          {a.reference_group} → {a.comparison_group}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {a.disparate_impact_ratio?.toFixed(3) ?? "—"}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {a.statistical_parity_diff !== null
                            ? (a.statistical_parity_diff * 100).toFixed(1) + "%"
                            : "—"}
                        </TableCell>
                        <TableCell className="text-right text-xs text-muted-foreground">
                          {a.sample_size_ref}/{a.sample_size_cmp}
                        </TableCell>
                        <TableCell>
                          {a.alert_triggered ? (
                            <Badge variant="destructive">Alerta</Badge>
                          ) : (
                            <Badge variant="outline" className="text-emerald-600">OK</Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          ))}
          {audits.length === 0 && !isLoading && (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                Nenhuma auditoria executada ainda. Clique em "Executar Auditoria" acima.
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* METHODOLOGY */}
        <TabsContent value="methodology" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Metodologia de Auditoria</CardTitle>
              <CardDescription>Frameworks adotados</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm leading-relaxed">
              <Alert>
                <Scale className="h-4 w-4" />
                <AlertTitle>Disparate Impact Ratio (Regra 4/5)</AlertTitle>
                <AlertDescription>
                  Razão entre a taxa positiva do grupo de comparação e a do grupo de referência.
                  Valores abaixo de <strong>0.80</strong> ou acima de <strong>1.25</strong> indicam viés
                  potencial conforme EEOC (Equal Employment Opportunity Commission).
                </AlertDescription>
              </Alert>
              <Alert>
                <Activity className="h-4 w-4" />
                <AlertTitle>Statistical Parity Difference (SPD)</AlertTitle>
                <AlertDescription>
                  Diferença absoluta entre as taxas de seleção. Limite ético configurado em{" "}
                  <strong>±10%</strong>. Valores fora desse intervalo geram findings automáticos.
                </AlertDescription>
              </Alert>
              <Alert>
                <ShieldCheck className="h-4 w-4" />
                <AlertTitle>Atributos protegidos</AlertTitle>
                <AlertDescription>
                  Auditados: gênero, raça/etnia auto-declarada, faixa etária, região, faixa
                  socioeconômica. Coleta sempre baseada em consentimento explícito (LGPD Art. 11).
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

const KpiCard: React.FC<{ label: string; value: number; icon: LucideIcon; tone: "primary" | "warning" | "success" | "destructive" | "muted" }> = ({ label, value, icon: Icon, tone }) => {
  const toneClass = {
    primary: "text-primary bg-primary/10",
    warning: "text-amber-600 bg-amber-500/10",
    success: "text-emerald-600 bg-emerald-500/10",
    destructive: "text-destructive bg-destructive/10",
    muted: "text-muted-foreground bg-muted",
  }[tone];
  return (
    <Card>
      <CardContent className="p-4 flex items-center gap-3">
        <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${toneClass}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <div className="text-2xl font-bold tabular-nums">{value}</div>
          <div className="text-xs text-muted-foreground">{label}</div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AdminFairness;
