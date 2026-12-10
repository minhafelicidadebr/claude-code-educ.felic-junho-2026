import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Sparkles, FileDown, ShieldAlert, Users, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useNr1Campaigns } from '@/hooks/useNr1Campaigns';
import { useNr1CampaignRawResponses } from '@/hooks/useNr1Results';
import { aggregateCampaign, DOMAIN_LABEL, RISK_BAND_LABEL, type SubscaleScore } from '@/lib/nr1/copsoq-scoring';
import { exportCopsoqPdf } from '@/lib/nr1/copsoq-pdf';
import type { PdfBranding } from '@/lib/pdf/pdf-branding';
import { errorMessage } from '@/lib/errors';

interface Props {
  orgId: string | null;
  orgName?: string;
  /** Marca da organização no PDF (só chega aqui com a flag pdfBranding ligada). */
  pdfBranding?: PdfBranding;
}

const BAND_CLASS: Record<SubscaleScore['band'], string> = {
  low: 'bg-emerald-500',
  moderate: 'bg-amber-500',
  high: 'bg-red-500',
};

const BAND_BADGE: Record<SubscaleScore['band'], 'default' | 'secondary' | 'destructive'> = {
  low: 'secondary',
  moderate: 'default',
  high: 'destructive',
};

export function CampaignResultsDashboard({ orgId, orgName, pdfBranding }: Props) {
  const { data: campaigns = [] } = useNr1Campaigns(orgId);
  const [campaignId, setCampaignId] = useState<string | null>(null);
  const [aiNarrative, setAiNarrative] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const activeCampaigns = useMemo(
    () => campaigns.filter((c) => c.status === 'active' || c.status === 'closed'),
    [campaigns],
  );

  const selectedCampaign = useMemo(
    () => campaigns.find((c) => c.id === campaignId) ?? null,
    [campaigns, campaignId],
  );

  const { data: result, isLoading } = useNr1CampaignRawResponses(campaignId);

  const aggregate = useMemo(() => {
    if (!result || result.status !== 'ready' || !result.rows) return null;
    return aggregateCampaign(result.rows);
  }, [result]);

  const handleAskElias = async () => {
    if (!campaignId || !aggregate) return;
    setAiLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('nr1-elias-analysis', {
        body: { campaign_id: campaignId },
      });
      if (error) throw error;
      const narrative = (data as { narrative?: string } | null)?.narrative ?? null;
      if (!narrative) throw new Error('Sem resposta da IA');
      setAiNarrative(narrative);
      toast.success('Análise AlegrIA gerada.');
    } catch (e) {
      toast.error(errorMessage(e, 'Falha ao consultar AlegrIA.'));
    } finally {
      setAiLoading(false);
    }
  };

  const handleDownloadPdf = () => {
    if (!aggregate || !selectedCampaign) return;
    const blob = exportCopsoqPdf({
      campaignTitle: selectedCampaign.title,
      orgName,
      aggregate,
      narrative: aiNarrative,
      branding: pdfBranding,
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nr1-copsoq-${selectedCampaign.title.replace(/\s+/g, '-').toLowerCase()}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('PDF gerado.');
  };

  if (!orgId) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">
          Vincule-se a uma organização para visualizar resultados.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5" /> Resultados COPSOQ II · NR-1
          </CardTitle>
          <CardDescription>
            Agregado anônimo por subescala. Bloqueia visualização quando a amostra é menor que N=5 (LGPD).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="min-w-[280px] flex-1">
              <Select value={campaignId ?? ''} onValueChange={(v) => { setCampaignId(v); setAiNarrative(null); }}>
                <SelectTrigger><SelectValue placeholder="Selecione uma campanha" /></SelectTrigger>
                <SelectContent>
                  {activeCampaigns.length === 0 ? (
                    <div className="px-3 py-2 text-xs text-muted-foreground">Nenhuma campanha ativa/encerrada.</div>
                  ) : activeCampaigns.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.title} — {c.status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              variant="outline"
              size="sm"
              disabled={!aggregate || aiLoading}
              onClick={handleAskElias}
            >
              {aiLoading ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Sparkles className="h-4 w-4 mr-1" />}
              Leitura AlegrIA
            </Button>
            <Button size="sm" disabled={!aggregate} onClick={handleDownloadPdf}>
              <FileDown className="h-4 w-4 mr-1" /> Exportar PDF
            </Button>
          </div>

          {!campaignId && (
            <p className="text-xs text-muted-foreground">Escolha uma campanha para ver os resultados.</p>
          )}

          {campaignId && isLoading && (
            <div className="space-y-2"><Skeleton className="h-6 w-1/2" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-full" /></div>
          )}

          {campaignId && result?.status === 'insufficient_sample' && (
            <Alert>
              <Users className="h-4 w-4" />
              <AlertTitle>Amostra insuficiente</AlertTitle>
              <AlertDescription>
                {result.response_count}/{result.min_cell_size} respostas. Resultados serão exibidos quando atingirem o mínimo de 5
                para preservar o anonimato.
              </AlertDescription>
            </Alert>
          )}

          {campaignId && result?.status === 'not_authorized' && (
            <Alert variant="destructive">
              <AlertTitle>Acesso restrito</AlertTitle>
              <AlertDescription>Você não tem permissão para visualizar os resultados desta campanha.</AlertDescription>
            </Alert>
          )}

          {aggregate && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
              <Card><CardContent className="p-4">
                <div className="text-xs text-muted-foreground">Respostas válidas</div>
                <div className="text-2xl font-semibold">{aggregate.totalResponses}</div>
              </CardContent></Card>
              <Card><CardContent className="p-4">
                <div className="text-xs text-muted-foreground">Índice global de risco</div>
                <div className="text-2xl font-semibold">{aggregate.overallRisk}/100</div>
                <Progress value={aggregate.overallRisk} className="mt-2 h-2" />
              </CardContent></Card>
              <Card><CardContent className="p-4">
                <div className="text-xs text-muted-foreground">Setores com N≥5</div>
                <div className="text-2xl font-semibold">{aggregate.sectors.length}</div>
              </CardContent></Card>
            </div>
          )}
        </CardContent>
      </Card>

      {aggregate && (
        <Tabs defaultValue="risks">
          <TabsList>
            <TabsTrigger value="risks">Principais riscos</TabsTrigger>
            <TabsTrigger value="all">Todas as subescalas</TabsTrigger>
            <TabsTrigger value="sectors">Por setor</TabsTrigger>
            {aiNarrative && <TabsTrigger value="ai">AlegrIA</TabsTrigger>}
          </TabsList>

          <TabsContent value="risks" className="mt-3">
            <Card><CardContent className="p-4 space-y-2">
              {aggregate.topRisks.length === 0 && (
                <p className="text-sm text-muted-foreground">Nenhum fator com risco moderado/elevado identificado.</p>
              )}
              {aggregate.topRisks.map((s) => (
                <SubscaleRow key={s.id} s={s} />
              ))}
            </CardContent></Card>
          </TabsContent>

          <TabsContent value="all" className="mt-3">
            <Card><CardContent className="p-4 space-y-2">
              {aggregate.subscales
                .slice()
                .sort((a, b) => b.riskScore - a.riskScore)
                .map((s) => <SubscaleRow key={s.id} s={s} />)}
            </CardContent></Card>
          </TabsContent>

          <TabsContent value="sectors" className="mt-3 space-y-3">
            {aggregate.sectors.length === 0 && (
              <Card><CardContent className="p-4 text-sm text-muted-foreground">
                Nenhum setor atingiu o mínimo de 5 respostas.
              </CardContent></Card>
            )}
            {aggregate.sectors.map((sec) => (
              <Card key={sec.sector}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center justify-between">
                    <span>{sec.sector}</span>
                    <Badge variant="outline">n={sec.n} · risco {sec.overallRisk}/100</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {sec.subscales
                    .slice()
                    .sort((a, b) => b.riskScore - a.riskScore)
                    .slice(0, 6)
                    .map((s) => <SubscaleRow key={s.id} s={s} compact />)}
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {aiNarrative && (
            <TabsContent value="ai" className="mt-3">
              <Card><CardContent className="p-4">
                <h4 className="font-medium mb-2 flex items-center gap-1.5"><Sparkles className="h-4 w-4" /> Leitura técnica</h4>
                <div className="text-sm whitespace-pre-wrap leading-relaxed">{aiNarrative}</div>
                <p className="text-xs text-muted-foreground mt-3">
                  Insumo de apoio. Não substitui análise de responsável técnico em SST nem diagnóstico clínico individual.
                </p>
              </CardContent></Card>
            </TabsContent>
          )}
        </Tabs>
      )}
    </div>
  );
}

function SubscaleRow({ s, compact = false }: { s: SubscaleScore; compact?: boolean }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2 text-sm">
        <div className="flex items-center gap-2 min-w-0">
          <span className="truncate font-medium">{s.name}</span>
          {!compact && <span className="text-xs text-muted-foreground hidden md:inline">· {DOMAIN_LABEL[s.domain]}</span>}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Badge variant={BAND_BADGE[s.band]} className="text-[10px]">{RISK_BAND_LABEL[s.band]}</Badge>
          <span className="text-xs tabular-nums w-10 text-right">{s.riskScore}</span>
        </div>
      </div>
      <div className="h-2 bg-muted rounded overflow-hidden">
        <div className={`h-full ${BAND_CLASS[s.band]}`} style={{ width: `${s.riskScore}%` }} />
      </div>
    </div>
  );
}
