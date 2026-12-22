/**
 * Analytics WWP · dashboard agregado
 * - Radar SVG: 12 drivers × mastery (%)
 * - Heatmap: 12 drivers × 9 dinâmicas (verde = concluído)
 * - Stat cards de cobertura, profundidade média e dinâmica favorita
 * - Export CSV para gestores
 */
import { useMemo } from 'react';
import { motion } from 'framer-motion';
import * as Lucide from 'lucide-react';
import type { IconRegistry } from '@/lib/icon-registry';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useWWPProgress } from '@/hooks/useWWPProgress';
import { csvCell } from '@/lib/security/csv-cell';
import { WWP_DRIVERS } from '@/lib/wwp/drivers';
import { WWP_DYNAMICS } from '@/lib/wwp/learning-dynamics';

function downloadCsv(filename: string, rows: Array<Record<string, string | number>>) {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.map(csvCell).join(','),
    ...rows.map((r) => headers.map((h) => csvCell(r[h])).join(',')),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

function RadarChart({ data }: { data: Array<{ label: string; short: string; value: number }> }) {
  const size = 360;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 130;
  const n = data.length;
  const angle = (i: number) => (Math.PI * 2 * i) / n - Math.PI / 2;
  const point = (i: number, v: number) => {
    const r = (radius * Math.max(0, Math.min(100, v))) / 100;
    return [cx + r * Math.cos(angle(i)), cy + r * Math.sin(angle(i))];
  };
  const polyPoints = data.map((d, i) => point(i, d.value).join(',')).join(' ');

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-auto max-w-[420px]">
      {/* Anéis */}
      {[20, 40, 60, 80, 100].map((p) => (
        <circle key={p} cx={cx} cy={cy} r={(radius * p) / 100} fill="none" stroke="hsl(var(--border))" strokeWidth="0.5" />
      ))}
      {/* Eixos */}
      {data.map((_, i) => {
        const [x, y] = point(i, 100);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="hsl(var(--border))" strokeWidth="0.5" />;
      })}
      {/* Polígono */}
      <motion.polygon
        points={polyPoints}
        fill="hsl(var(--primary) / 0.25)"
        stroke="hsl(var(--primary))"
        strokeWidth="2"
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        style={{ transformOrigin: `${cx}px ${cy}px` }}
      />
      {/* Pontos */}
      {data.map((d, i) => {
        const [x, y] = point(i, d.value);
        return <circle key={i} cx={x} cy={y} r="3.5" fill="hsl(var(--primary))" />;
      })}
      {/* Labels */}
      {data.map((d, i) => {
        const [x, y] = point(i, 118);
        return (
          <text
            key={i}
            x={x}
            y={y}
            fontSize="9"
            fill="hsl(var(--foreground))"
            textAnchor="middle"
            dominantBaseline="middle"
            fontWeight="600"
          >
            {d.short}
          </text>
        );
      })}
    </svg>
  );
}

export function WWPAnalyticsDashboard() {
  const { items, masteryFor, loading } = useWWPProgress();

  const radarData = useMemo(
    () => WWP_DRIVERS.map((d) => ({
      label: d.name,
      short: d.name.split('·')[0].trim().slice(0, 8),
      value: masteryFor(d.slug, WWP_DYNAMICS.length),
    })),
    [items, masteryFor],
  );

  const completedItems = items.filter((i) => i.status === 'completed' || i.status === 'mastered');
  const totalPossible = WWP_DRIVERS.length * WWP_DYNAMICS.length;
  const coveragePct = Math.round((completedItems.length / totalPossible) * 100);
  const avgScore = completedItems.length
    ? Math.round(completedItems.reduce((a, i) => a + (i.score ?? 70), 0) / completedItems.length)
    : 0;

  const dynamicCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    completedItems.forEach((i) => { counts[i.dynamic_id] = (counts[i.dynamic_id] ?? 0) + 1; });
    return counts;
  }, [completedItems]);
  const favDynamic = Object.entries(dynamicCounts).sort((a, b) => b[1] - a[1])[0];
  const favDynamicMeta = favDynamic ? WWP_DYNAMICS.find((d) => d.id === favDynamic[0]) : null;

  const heatmap = useMemo(() => {
    const map: Record<string, Set<string>> = {};
    completedItems.forEach((i) => {
      if (!map[i.driver_slug]) map[i.driver_slug] = new Set();
      map[i.driver_slug].add(i.dynamic_id);
    });
    return map;
  }, [completedItems]);

  function exportCsv() {
    const rows = WWP_DRIVERS.flatMap((d) =>
      WWP_DYNAMICS.map((dy) => {
        const item = items.find((i) => i.driver_slug === d.slug && i.dynamic_id === dy.id);
        return {
          driver: d.name,
          driver_slug: d.slug,
          dynamic: dy.namePt,
          dynamic_id: dy.id,
          status: item?.status ?? 'not_started',
          score: item?.score ?? '',
          attempts: item?.attempts ?? 0,
          completed_at: item?.completed_at ?? '',
        };
      }),
    );
    downloadCsv(`wwp-progress-${new Date().toISOString().slice(0, 10)}.csv`, rows);
  }

  if (loading) {
    return (
      <Card><CardContent className="p-6 text-sm text-muted-foreground flex items-center gap-2">
        <Lucide.Loader2 className="h-4 w-4 animate-spin" /> Carregando seu mapa de domínio…
      </CardContent></Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <Lucide.LineChart className="h-5 w-5 text-primary" /> Mapa de Domínio · WWP
          </h2>
          <p className="text-xs text-muted-foreground">
            12 drivers × 9 dinâmicas pedagógicas — visão agregada do seu progresso de aprendizagem.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={exportCsv} disabled={completedItems.length === 0}>
          <Lucide.Download className="h-3.5 w-3.5 mr-1.5" /> Exportar CSV (gestores)
        </Button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard icon="Compass" label="Drivers explorados" value={`${Object.keys(heatmap).length}/12`} tone="primary" />
        <StatCard icon="Layers" label="Dinâmicas concluídas" value={`${completedItems.length}/${totalPossible}`} tone="sky" />
        <StatCard icon="Gauge" label="Profundidade média" value={`${avgScore}/100`} tone="emerald" />
        <StatCard icon="Sparkles" label="Cobertura geral" value={`${coveragePct}%`} tone="amber" />
      </div>

      {/* Radar + favorita */}
      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                <Lucide.Hexagon className="h-4 w-4 text-primary" /> Radar de Domínio · 12 Drivers
              </h3>
              <Badge variant="outline" className="text-[10px]">eixo: 0 → 100%</Badge>
            </div>
            <p className="text-[11px] text-muted-foreground mb-3">
              Mastery = 70% qualidade × 30% cobertura. Premia profundidade + amplitude.
            </p>
            <div className="flex justify-center">
              <RadarChart data={radarData} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 space-y-3">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
              <Lucide.Heart className="h-4 w-4 text-rose-500" /> Sua dinâmica favorita
            </h3>
            {favDynamicMeta ? (
              <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                <Badge variant="outline" className="text-[10px] mb-1">{favDynamicMeta.id}</Badge>
                <p className="text-base font-semibold text-foreground">{favDynamicMeta.namePt}</p>
                <p className="text-[11px] text-muted-foreground italic mt-1">{favDynamicMeta.pedagogyPt}</p>
                <p className="text-[10px] text-emerald-600 mt-2">
                  ✓ Praticada {favDynamic[1]}x — você está fluente neste modelo.
                </p>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground italic">Conclua dinâmicas para descobrir seu padrão de aprendizagem.</p>
            )}

            <h3 className="text-sm font-bold text-foreground flex items-center gap-2 pt-2">
              <Lucide.Trophy className="h-4 w-4 text-amber-500" /> Top 3 drivers
            </h3>
            <ol className="space-y-1.5">
              {[...radarData].sort((a, b) => b.value - a.value).slice(0, 3).map((d, i) => (
                <li key={d.label} className="flex items-center gap-2 text-xs">
                  <span className="text-base">{['🥇', '🥈', '🥉'][i]}</span>
                  <span className="flex-1 text-foreground font-medium truncate">{d.label.split('·')[0].trim()}</span>
                  <Badge variant={d.value >= 60 ? 'default' : 'outline'} className="text-[10px]">{d.value}%</Badge>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>

      {/* Heatmap */}
      <Card>
        <CardContent className="p-5">
          <h3 className="text-sm font-bold text-foreground flex items-center gap-2 mb-3">
            <Lucide.Grid3x3 className="h-4 w-4 text-primary" /> Mapa de Cobertura · 12 × 9
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-[10px]">
              <thead>
                <tr>
                  <th className="text-left p-1 font-semibold text-muted-foreground sticky left-0 bg-card">Driver</th>
                  {WWP_DYNAMICS.map((d) => (
                    <th key={d.id} className="p-1 font-semibold text-muted-foreground" title={d.namePt}>
                      {d.id}
                    </th>
                  ))}
                  <th className="p-1 font-semibold text-muted-foreground">%</th>
                </tr>
              </thead>
              <tbody>
                {WWP_DRIVERS.map((d) => {
                  const set = heatmap[d.slug] ?? new Set();
                  const pct = masteryFor(d.slug, WWP_DYNAMICS.length);
                  return (
                    <tr key={d.slug} className="border-t border-border/60">
                      <td className="p-1.5 text-foreground font-medium sticky left-0 bg-card whitespace-nowrap">
                        {d.name.split('·')[0].trim()}
                      </td>
                      {WWP_DYNAMICS.map((dy) => {
                        const done = set.has(dy.id);
                        return (
                          <td key={dy.id} className="p-1 text-center">
                            <div
                              className={`mx-auto h-5 w-5 rounded ${
                                done ? 'bg-emerald-500/80 ring-1 ring-emerald-600' : 'bg-muted'
                              }`}
                              title={`${dy.namePt} · ${done ? 'concluído' : 'não iniciado'}`}
                            />
                          </td>
                        );
                      })}
                      <td className="p-1 text-center">
                        <Badge variant={pct >= 60 ? 'default' : 'outline'} className="text-[9px] h-4">{pct}</Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="flex items-center gap-3 mt-3 text-[10px] text-muted-foreground">
            <div className="flex items-center gap-1"><div className="h-3 w-3 rounded bg-emerald-500/80" /> concluído</div>
            <div className="flex items-center gap-1"><div className="h-3 w-3 rounded bg-muted" /> pendente</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ icon, label, value, tone }: { icon: string; label: string; value: string; tone: 'primary' | 'sky' | 'emerald' | 'amber' }) {
  const toneCls = {
    primary: 'bg-primary/10 text-primary border-primary/20',
    sky: 'bg-sky-500/10 text-sky-600 border-sky-500/20',
    emerald: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
    amber: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
  }[tone];
  const Icon = (Lucide as unknown as IconRegistry)[icon] ?? Lucide.Circle;
  return (
    <Card className={`border ${toneCls}`}>
      <CardContent className="p-3">
        <Icon className="h-4 w-4 mb-1" />
        <p className="text-[10px] uppercase tracking-wider opacity-80">{label}</p>
        <p className="text-xl font-bold mt-0.5 text-foreground">{value}</p>
      </CardContent>
    </Card>
  );
}
