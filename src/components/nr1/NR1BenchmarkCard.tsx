/**
 * NR1BenchmarkCard — Comparativo anônimo da escola vs rede (P25/P50/P75).
 * Conformidade LGPD: só revela quartis quando N≥5 escolas na amostra.
 */
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, ShieldCheck, AlertCircle } from 'lucide-react';
import { useNr1Benchmark } from '@/hooks/useNr1Benchmark';

interface Props { schoolId: string | null }

export function NR1BenchmarkCard({ schoolId }: Props) {
  const { data, loading } = useNr1Benchmark(schoolId);

  if (!schoolId) return null;

  if (loading) {
    return (
      <Card><CardContent className="py-8 text-center text-sm text-muted-foreground">
        Carregando benchmark anônimo…
      </CardContent></Card>
    );
  }

  if (!data) {
    return (
      <Card><CardContent className="py-8 text-center text-sm text-muted-foreground">
        Sem dados de benchmark disponíveis no momento.
      </CardContent></Card>
    );
  }

  if (!data.anonymized) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ShieldCheck className="w-4 h-4 text-primary" />
            Benchmark Anônimo da Rede
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-start gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 text-sm">
            <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">Amostra insuficiente para anonimização (N&lt;5).</p>
              <p className="text-muted-foreground mt-1">
                Atualmente {data.n_schools} escola(s) na rede com Health Score computado. Conforme política LGPD, o benchmark será exibido quando atingirmos no mínimo 5 escolas.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Position marker (0-100) of own score across min..max
  const range = Math.max(1, data.network_max - data.network_min);
  const ownPos = Math.min(100, Math.max(0, ((data.own_score - data.network_min) / range) * 100));
  const p25Pos = ((data.network_p25 - data.network_min) / range) * 100;
  const p50Pos = ((data.network_p50 - data.network_min) / range) * 100;
  const p75Pos = ((data.network_p75 - data.network_min) / range) * 100;

  const quartile = data.own_score >= data.network_p75 ? 'Top 25%'
    : data.own_score >= data.network_p50 ? 'Acima da mediana'
    : data.own_score >= data.network_p25 ? 'Abaixo da mediana'
    : 'Bottom 25%';

  const tone = data.own_score >= data.network_p75 ? 'bg-emerald-500/15 text-emerald-600 border-emerald-500/30'
    : data.own_score >= data.network_p50 ? 'bg-primary/10 text-primary border-primary/30'
    : 'bg-amber-500/15 text-amber-600 border-amber-500/30';

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <TrendingUp className="w-4 h-4 text-primary" />
            Benchmark Anônimo da Rede
          </CardTitle>
          <Badge variant="outline" className={tone}>{quartile}</Badge>
        </div>
        <p className="text-xs text-muted-foreground">
          Comparativo da sua escola vs {data.n_schools} escolas (anonimizadas) · atualizado em {new Date(data.computed_at).toLocaleDateString('pt-BR')}
        </p>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Quartis */}
        <div className="grid grid-cols-4 gap-2 text-center text-xs">
          {[
            { label: 'P25', val: data.network_p25 },
            { label: 'Mediana', val: data.network_p50 },
            { label: 'P75', val: data.network_p75 },
            { label: 'Sua escola', val: data.own_score, own: true },
          ].map((q) => (
            <div key={q.label} className={`rounded-lg border p-2 ${q.own ? 'border-primary bg-primary/5' : 'border-border'}`}>
              <div className="text-muted-foreground">{q.label}</div>
              <div className={`text-lg font-semibold ${q.own ? 'text-primary' : ''}`}>{q.val.toFixed(1)}</div>
            </div>
          ))}
        </div>

        {/* Régua visual */}
        <div className="space-y-2">
          <div className="relative h-3 rounded-full bg-muted overflow-hidden">
            <div className="absolute inset-y-0 bg-gradient-to-r from-amber-400/40 via-primary/30 to-emerald-500/40" style={{ left: `${p25Pos}%`, width: `${p75Pos - p25Pos}%` }} />
            <div className="absolute inset-y-0 w-px bg-foreground/40" style={{ left: `${p50Pos}%` }} />
            <div className="absolute -top-1 -bottom-1 w-1.5 rounded-full bg-primary shadow-md" style={{ left: `calc(${ownPos}% - 3px)` }} title={`Sua escola: ${data.own_score.toFixed(1)}`} />
          </div>
          <div className="flex justify-between text-[10px] text-muted-foreground">
            <span>{data.network_min.toFixed(0)}</span>
            <span>P25</span>
            <span>Mediana</span>
            <span>P75</span>
            <span>{data.network_max.toFixed(0)}</span>
          </div>
        </div>

        <div className="rounded-md bg-muted/40 p-3 text-xs leading-relaxed">
          <span className="font-medium">Posição percentual: </span>
          Sua escola está no <span className="font-semibold text-primary">percentil {data.percentile_rank.toFixed(0)}</span> da rede.
          Média da rede: {data.network_avg.toFixed(1)}.
        </div>

        <div className="flex items-start gap-2 text-[11px] text-muted-foreground border-t pt-3">
          <ShieldCheck className="w-3.5 h-3.5 mt-0.5 shrink-0" />
          <span>Dados agregados anonimamente conforme LGPD (Art. 12). Nenhuma escola individual da rede é identificável neste benchmark.</span>
        </div>
      </CardContent>
    </Card>
  );
}
