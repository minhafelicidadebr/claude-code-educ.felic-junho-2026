import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { useNr1Campaigns, useCreateNr1Campaign, useUpdateNr1CampaignStatus } from '@/hooks/useNr1Campaigns';
import { COPSOQ_INSTRUMENTS } from '@/lib/instruments/copsoq-registry';
import { Copy, Plus, Link2, CheckCircle2, XCircle, PlayCircle } from 'lucide-react';
import { toast } from 'sonner';

interface Props {
  orgId: string | null;
}

export function CampaignManagerPanel({ orgId }: Props) {
  const { data: campaigns = [], isLoading } = useNr1Campaigns(orgId);
  const createMut = useCreateNr1Campaign();
  const statusMut = useUpdateNr1CampaignStatus();
  const [open, setOpen] = useState(false);

  // form
  const [title, setTitle] = useState('Pesquisa de Fatores Psicossociais');
  const [version, setVersion] = useState<'short' | 'medium' | 'long'>('short');
  const [sectorsText, setSectorsText] = useState('Pedagógico\nAdministrativo\nServiços');
  const [headcount, setHeadcount] = useState<number | ''>('');
  const [endsAt, setEndsAt] = useState<string>('');

  if (!orgId) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">
          Vincule-se a uma organização para criar campanhas COPSOQ.
        </CardContent>
      </Card>
    );
  }

  const handleCreate = async () => {
    const sectors = sectorsText.split('\n').map((s) => s.trim()).filter(Boolean);
    await createMut.mutateAsync({
      org_id: orgId,
      title,
      version,
      sectors,
      total_headcount: headcount === '' ? undefined : Number(headcount),
      ends_at: endsAt || null,
      status: 'draft',
    });
    setOpen(false);
  };

  const surveyUrl = (token: string) => `${window.location.origin}/survey/${token}`;

  const copyLink = (token: string) => {
    navigator.clipboard.writeText(surveyUrl(token));
    toast.success('Link copiado.');
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between space-y-0">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Link2 className="h-5 w-5" /> Campanhas COPSOQ · Jornada do Colaborador
          </CardTitle>
          <CardDescription>
            Crie campanhas com link público anônimo. Apoio ao GRO/PGR — NR-1.
          </CardDescription>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm"><Plus className="h-4 w-4 mr-1" /> Nova campanha</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Nova campanha COPSOQ</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1">
                <Label>Título</Label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Versão do instrumento</Label>
                <Select value={version} onValueChange={(v) => setVersion(v as typeof version)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.values(COPSOQ_INSTRUMENTS).map((i) => (
                      <SelectItem key={i.version} value={i.version} disabled={!i.available}>
                        {i.label} · {i.available ? `~${i.estimatedMinutes} min` : 'em curadoria'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Setores (um por linha)</Label>
                <textarea
                  className="w-full min-h-[100px] rounded-md border bg-background px-3 py-2 text-sm"
                  value={sectorsText}
                  onChange={(e) => setSectorsText(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Total de trabalhadores</Label>
                  <Input
                    type="number" min={1}
                    value={headcount}
                    onChange={(e) => setHeadcount(e.target.value === '' ? '' : Number(e.target.value))}
                  />
                </div>
                <div className="space-y-1">
                  <Label>Encerra em</Label>
                  <Input type="date" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
              <Button onClick={handleCreate} disabled={createMut.isPending}>
                {createMut.isPending ? 'Criando...' : 'Criar como rascunho'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>

      <CardContent className="space-y-3">
        {isLoading && <p className="text-sm text-muted-foreground">Carregando...</p>}
        {!isLoading && campaigns.length === 0 && (
          <p className="text-sm text-muted-foreground">Nenhuma campanha criada ainda.</p>
        )}
        {campaigns.map((c) => {
          const adherence = c.total_headcount
            ? Math.min(100, Math.round(((c as { response_count?: number }).response_count ?? 0) / c.total_headcount * 100))
            : null;
          return (
            <div key={c.id} className="rounded-lg border p-4 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-medium">{c.title}</h3>
                    <Badge variant={c.status === 'active' ? 'default' : c.status === 'closed' ? 'secondary' : 'outline'}>
                      {c.status === 'active' ? 'Ativa' : c.status === 'closed' ? 'Encerrada' : 'Rascunho'}
                    </Badge>
                    <Badge variant="outline">{COPSOQ_INSTRUMENTS[c.version].label}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {c.sectors.length} setor(es)
                    {c.ends_at && ` · encerra em ${new Date(c.ends_at).toLocaleDateString('pt-BR')}`}
                    {adherence !== null && ` · adesão ${adherence}%`}
                  </p>
                </div>
                <div className="flex gap-2">
                  {c.status === 'active' && (
                    <Button size="sm" variant="outline" onClick={() => copyLink(c.token)}>
                      <Copy className="h-4 w-4 mr-1" /> Copiar link
                    </Button>
                  )}
                  {c.status === 'draft' && (
                    <Button size="sm" onClick={() => statusMut.mutate({ id: c.id, status: 'active' })}>
                      <PlayCircle className="h-4 w-4 mr-1" /> Ativar
                    </Button>
                  )}
                  {c.status === 'active' && (
                    <Button size="sm" variant="outline" onClick={() => statusMut.mutate({ id: c.id, status: 'closed' })}>
                      <XCircle className="h-4 w-4 mr-1" /> Encerrar
                    </Button>
                  )}
                  {c.status === 'closed' && (
                    <Badge variant="secondary"><CheckCircle2 className="h-3 w-3 mr-1" /> Finalizada</Badge>
                  )}
                </div>
              </div>
              {c.status === 'active' && (
                <div className="text-xs font-mono bg-muted/40 rounded px-2 py-1 break-all">
                  {surveyUrl(c.token)}
                </div>
              )}
            </div>
          );
        })}
        <p className="text-xs text-muted-foreground pt-2 border-t">
          Resultados agregados serão exibidos apenas após atingir amostra mínima de 5 respostas por
          setor (proteção LGPD).
        </p>
      </CardContent>
    </Card>
  );
}
