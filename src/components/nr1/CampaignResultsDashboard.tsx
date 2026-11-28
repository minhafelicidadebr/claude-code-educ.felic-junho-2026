import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { FileText, FileDown, Info, ShieldAlert, Users, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useNr1Campaigns } from '@/hooks/useNr1Campaigns';
import { useNr1CampaignResults } from '@/hooks/useNr1Results';
import { DOMAIN_LABEL, RISK_BAND_LABEL, type SubscaleScore } from '@/lib/nr1/copsoq-scoring';
import { exportCopsoqPdf } from '@/lib/nr1/copsoq-pdf';
import { WorkloadLearningCard } from './WorkloadLearningCard';

interface Props {
  orgId: string | null;
  orgName?: string;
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

export function CampaignResultsDashboard({ orgId, orgName }: Props) {
  const { data: campaigns = [] } = useNr1Campaigns(orgId);
  const [campaignId, setCampaignId] = useState<string | null>(null);
  const [preparedReading, setPreparedReading] = useState<{ campaignId: string; text: string } | null>(null);
  const [isPreparingReading, setIsPreparingReading] = useState(false);

  const activeCampaigns = useMemo(
    () => campaigns.filter((c: any) => c.status === 'active' || c.status === 'closed'),
    [campaigns],
  );

  const selectedCampaign = useMemo(
    () => campaigns.find((c: any) => c.id === campaignId) ?? null,
    [campaigns, campaignId],
  );

  const effectiveCampaignId = selectedCampaign?.org_id === orgId ? campaignId : null;
  const narrative = preparedReading?.campaignId === effectiveCampaignId ? preparedReading?.text : undefined;
  const { data: result, isLoading, isError, refetch } = useNr1CampaignResults(effectiveCampaignId);
  const aggregate = !isError && result?.status === 'ready' ? result.aggregate : null;
  const workload = aggregate?.subscales.find((s) => s.id === 'quantitative_demands');

  const handlePrepareReading = async () => {
    if (!effectiveCampaignId || !aggregate) return;
    setIsPreparingReading(true);
    try {
      const { data, error } = await supabase.functions.invoke('nr1-elias-analysis', {
        body: { campaign_id: effectiveCampaignId },
      });
      if (error) throw error;
      const narrative = typeof data?.narrative === 'string' ? data.narrative : null;
      if (!narrative) throw new Error('Leitura indisponível.');
      setPreparedReading({ campaignId: effectiveCampaignId, text: narrative });
      toast.success('Leitura técnica disponível.');
    } catch {
      toast.error('Falha ao preparar a leitura.');
    } finally {
      setIsPreparingReading(false);
    }
  };

  const handleDownloadPdf = () => {
    if (!aggregate || !selectedCampaign) return;
    const blob = exportCopsoqPdf({
      campaignTitle: (selectedCampaign as any).title,
      orgName,
      aggregate,
      narrative: narrative ?? null,
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nr1-copsoq-${(selectedCampaign as any).title.replace(/\s+/g, '-').toLowerCase()}.pdf`;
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
            Cada dimensão exige cinco sessões distintas com todos os itens válidos em uma campanha encerrada.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="min-w-0 basis-full sm:flex-1">
              <Select value={effectiveCampaignId ?? ''} onValueChange={(v) => { setCampaignId(v); setPreparedReading(null); }}>
                <SelectTrigger><SelectValue placeholder="Selecione uma campanha" /></SelectTrigger>
                <SelectContent>
                  {activeCampaigns.length === 0 ? (
                    <div className="px-3 py-2 text-xs text-muted-foreground">Nenhuma campanha ativa/encerrada.</div>
                  ) : activeCampaigns.map((c: any) => (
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
              disabled={!aggregate || isPreparingReading}
              onClick={handlePrepareReading}
            >
              {isPreparingReading ? <Loader2 className="h-4 w-4 mr-1 motion-safe:animate-spin" /> : <FileText aria-hidden="true" className="h-4 w-4 mr-1" />}
              Preparar leitura
            </Button>
            <Button size="sm" disabled={!aggregate} onClick={handleDownloadPdf}>
              <FileDown className="h-4 w-4 mr-1" /> Exportar PDF
            </Button>
          </div>

          <details className="rounded-lg border px-3 text-sm">
            <summary className="flex min-h-11 cursor-pointer items-center gap-2 font-medium focus-visible:outline focus-visible:outline-2">
              <Info aria-hidden="true" className="h-4 w-4 shrink-0" /> Como este resultado é calculado
            </summary>
            <p className="pb-3 leading-relaxed text-muted-foreground">
              Cada dimensão resume as sessões com todos os itens válidos, em uma escala de 0 a 100 orientada ao risco.
              O recorte por setor só aparece quando todos os grupos com respostas válidas para a dimensão atingem o mínimo de cinco sessões.
              A média geral reúne as dimensões publicadas desta campanha.
            </p>
          </details>

          {!campaignId && (
            <p className="text-xs text-muted-foreground">Escolha uma campanha para ver os resultados.</p>
          )}

          {effectiveCampaignId && isLoading && (
            <div className="space-y-2"><Skeleton className="h-6 w-1/2" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-full" /></div>
          )}

          {effectiveCampaignId && !isError && result?.status === 'insufficient_sample' && (
            <Alert>
              <Users className="h-4 w-4" />
              <AlertTitle>Amostra insuficiente</AlertTitle>
              <AlertDescription>
                A campanha encerrada não atingiu o mínimo de cinco sessões distintas elegíveis.
              </AlertDescription>
            </Alert>
          )}

          {effectiveCampaignId && !isError && result?.status === 'not_authorized' && (
            <Alert variant="destructive">
              <AlertTitle>Acesso restrito</AlertTitle>
              <AlertDescription>Você não tem permissão para visualizar os resultados desta campanha.</AlertDescription>
            </Alert>
          )}

          {isError && (
            <Alert variant="destructive">
              <AlertTitle>Resultados indisponíveis</AlertTitle>
              <AlertDescription>Não foi possível carregar os agregados desta campanha.</AlertDescription>
              <Button variant="outline" className="mt-2 min-h-11" onClick={() => void refetch()}>Tentar novamente</Button>
            </Alert>
          )}
          {effectiveCampaignId && !isError && result?.status === 'collection_open' && (
            <p role="status" className="text-sm text-muted-foreground">A leitura coletiva estará disponível após o encerramento da coleta.</p>
          )}
          {effectiveCampaignId && !isError && result?.status === 'unsupported_instrument' && (
            <p role="status" className="text-sm text-muted-foreground">A versão do instrumento desta campanha ainda não está disponível nesta leitura.</p>
          )}
          {effectiveCampaignId && !isError && result?.status === 'no_eligible_dimensions' && (
            <p role="status" className="text-sm text-muted-foreground">Nenhuma dimensão atingiu cinco sessões com todos os itens válidos.</p>
          )}

          {aggregate && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
              <Card><CardContent className="p-4">
                <div className="text-xs text-muted-foreground">Sessões consideradas</div>
                <div className="text-2xl font-semibold">{aggregate.totalResponses}</div>
              </CardContent></Card>
              <Card><CardContent className="p-4">
                <div className="text-xs text-muted-foreground">Média das dimensões publicadas</div>
                <div className="text-2xl font-semibold">{aggregate.overallRisk}/100</div>
                <Progress value={aggregate.overallRisk} className="mt-2 h-2" />
              </CardContent></Card>
              <Card><CardContent className="p-4">
                <div className="text-xs text-muted-foreground">Setores com dimensões publicáveis</div>
                <div className="text-2xl font-semibold">{aggregate.sectors.length}</div>
              </CardContent></Card>
            </div>
          )}
        </CardContent>
      </Card>

      {workload && result?.status === 'ready' && (
        <WorkloadLearningCard key={effectiveCampaignId} score={workload} version={result.version} />
      )}

      {aggregate && (
        <Tabs defaultValue="risks">
          <TabsList className="h-auto flex-wrap justify-start">
            <TabsTrigger value="risks">Principais riscos</TabsTrigger>
            <TabsTrigger value="all">Todas as subescalas</TabsTrigger>
            <TabsTrigger value="sectors">Por setor</TabsTrigger>
            {narrative && <TabsTrigger value="reading">Leitura técnica</TabsTrigger>}
          </TabsList>

          <TabsContent value="risks" className="mt-3">
            <Card><CardContent className="p-4 space-y-2">
              {aggregate.topRisks.length === 0 && (
                <p className="text-sm text-muted-foreground">Nenhuma dimensão publicada está na faixa moderada ou elevada.</p>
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
                Os recortes por setor estão protegidos para esta campanha.
              </CardContent></Card>
            )}
            {aggregate.sectors.map((sec) => (
              <Card key={sec.sector}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex flex-wrap items-center justify-between gap-2 break-words">
                    <span>{sec.sector}</span>
                    <Badge variant="outline">{sec.overallRisk}/100 · média das dimensões exibidas</Badge>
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

          {narrative && (
            <TabsContent value="reading" className="mt-3">
              <Card><CardContent className="p-4">
                <h4 className="font-medium mb-2 flex items-center gap-1.5"><FileText aria-hidden="true" className="h-4 w-4" /> Leitura técnica</h4>
                <div className="text-sm whitespace-pre-wrap leading-relaxed">{narrative}</div>
                <p className="text-xs text-muted-foreground mt-3">
                  Use esta leitura coletiva para preparar a revisão do responsável técnico em SST.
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
