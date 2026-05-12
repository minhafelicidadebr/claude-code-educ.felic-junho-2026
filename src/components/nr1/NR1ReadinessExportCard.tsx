/**
 * NR1ReadinessExportCard — botão master para gerar dossiê PDF auditável.
 * Mostra hash, data e contagem de evidências antes/depois do export.
 */
import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileDown, ShieldCheck, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import {
  generateNR1ReadinessPdf,
  downloadBlob,
  type ReadinessExportInput,
} from '@/lib/nr1/readinessExport';

interface Props {
  input: Omit<ReadinessExportInput, 'generatedByRole'> & { role: string };
}

export function NR1ReadinessExportCard({ input }: Props) {
  const [busy, setBusy] = useState(false);
  const [last, setLast] = useState<{ hash: string; at: string } | null>(null);

  const ready = input.aggregatedScores.length > 0 || input.actions.length > 0;

  const onExport = async () => {
    setBusy(true);
    try {
      const r = await generateNR1ReadinessPdf({ ...input, generatedByRole: input.role });
      downloadBlob(r.blob, r.filename);
      setLast({ hash: r.hash, at: r.generatedAt });
      toast.success('Dossiê de Prontidão NR-1 gerado', {
        description: `Hash de integridade: ${r.hash.slice(0, 16)}…`,
      });
    } catch (e) {
      toast.error('Falha ao gerar dossiê', {
        description: e instanceof Error ? e.message : 'erro desconhecido',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="bg-gradient-to-br from-primary/[0.04] via-card to-accent/[0.04] border-primary/20">
      <CardContent className="p-5 space-y-4">
        <div className="flex items-start gap-3">
          <div className="p-3 rounded-xl bg-primary/10">
            <ShieldCheck className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-bold text-foreground">Dossiê de Prontidão NR-1</h3>
            <p className="text-xs text-muted-foreground leading-relaxed mt-1">
              PDF auditável com score global, subescalas COPSOQ II (N≥5), plano de ação e
              <strong> hash SHA-256 de integridade</strong>. Cada exportação fica registrada no log
              de auditoria.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg bg-secondary/50 p-2">
            <p className="text-lg font-bold text-foreground">{input.globalScore}%</p>
            <p className="text-[10px] text-muted-foreground">Score Global</p>
          </div>
          <div className="rounded-lg bg-secondary/50 p-2">
            <p className="text-lg font-bold text-foreground">{input.aggregatedScores.length}</p>
            <p className="text-[10px] text-muted-foreground">Subescalas N≥5</p>
          </div>
          <div className="rounded-lg bg-secondary/50 p-2">
            <p className="text-lg font-bold text-foreground">{input.actions.length}</p>
            <p className="text-[10px] text-muted-foreground">Ações no plano</p>
          </div>
        </div>

        {!ready && (
          <div className="flex items-start gap-2 text-[11px] text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-lg p-2">
            <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
            <span>
              Sem dados agregados ou ações registradas. O dossiê pode ser gerado, mas terá conteúdo
              mínimo. Recomendado: rodar campanha COPSOQ II antes.
            </span>
          </div>
        )}

        <Button onClick={onExport} disabled={busy} className="w-full">
          {busy ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Gerando dossiê auditável…
            </>
          ) : (
            <>
              <FileDown className="h-4 w-4 mr-2" />
              Exportar Dossiê de Prontidão (PDF)
            </>
          )}
        </Button>

        {last && (
          <div className="flex items-center gap-2 text-[11px] text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-2">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="font-semibold">Última exportação registrada em audit_log</p>
              <p className="text-[10px] font-mono truncate text-muted-foreground">
                hash: {last.hash}
              </p>
            </div>
            <Badge variant="outline" className="text-[9px]">
              {new Date(last.at).toLocaleTimeString('pt-BR')}
            </Badge>
          </div>
        )}

        <p className="text-[10px] text-muted-foreground leading-relaxed">
          <strong>Não substitui</strong> revisão de SESMT, médico do trabalho ou psicólogo
          organizacional. Documento de prontidão e rastreabilidade — não é certificação legal.
        </p>
      </CardContent>
    </Card>
  );
}
