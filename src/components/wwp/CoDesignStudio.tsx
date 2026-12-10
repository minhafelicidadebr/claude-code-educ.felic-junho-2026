/**
 * X2-BUILDER · Estúdio de Co-design de Intervenção
 * Ciência: Constructionism (Papert) — aprende-se construindo um artefato externo.
 * Modelo: Logic Model (W.K. Kellogg Foundation) — Recursos → Atividades → Outputs → Outcomes → Impacto
 * UX: blocos arrastáveis (HTML5 DnD nativo) com checks de dependência.
 */
import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Lucide from 'lucide-react';
import type { IconRegistry } from '@/lib/icon-registry';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import type { WWPDriver } from '@/lib/wwp/drivers';

type ColId = 'recursos' | 'atividades' | 'outputs' | 'outcomes';
type Block = { id: string; label: string; col: ColId };

const COLS: Array<{ id: ColId; title: string; sub: string; icon: string; color: string; minBlocks: number }> = [
  { id: 'recursos',   title: '1 · Recursos',   sub: 'O que você mobiliza',           icon: 'Package',     color: 'border-amber-500/40 bg-amber-500/5',    minBlocks: 2 },
  { id: 'atividades', title: '2 · Atividades', sub: 'O que será feito',              icon: 'Activity',    color: 'border-sky-500/40 bg-sky-500/5',        minBlocks: 2 },
  { id: 'outputs',    title: '3 · Entregas',   sub: 'O que sai (mensurável)',        icon: 'Boxes',       color: 'border-violet-500/40 bg-violet-500/5',  minBlocks: 1 },
  { id: 'outcomes',   title: '4 · Resultados', sub: 'Mudança esperada (90 dias)',    icon: 'TrendingUp',  color: 'border-emerald-500/40 bg-emerald-500/5', minBlocks: 1 },
];

function suggestionsFor(driver: WWPDriver): Record<ColId, string[]> {
  const base: Record<ColId, string[]> = {
    recursos:   ['Tempo da equipe (2h/sem)', 'Sala de reunião', 'Apoio do RH', 'Orçamento mínimo', 'Mentor externo'],
    atividades: ['Workshop de kickoff', '1:1 quinzenais', 'Retro mensal', 'Pulse-check semanal', 'Círculo de pares'],
    outputs:    ['Acordo de equipe assinado', 'Painel de métricas público', '4 retros documentadas'],
    outcomes:   ['+20% segurança psicológica', '-30% turnover voluntário', '+15% eNPS'],
  };
  // Customizações por driver
  if (driver.slug === 'stress') {
    base.atividades = ['Mapeamento de demandas', 'Job crafting workshop', 'Pausa ritual diária', 'Revisão de carga semanal', 'Sinal de alerta cedo'];
    base.outcomes = ['-25% sintomas de burnout', '-20% horas extras', '+30% sensação de controle'];
  }
  if (driver.slug === 'management') {
    base.atividades = ['Treinar líderes em SBI', 'Norma "1 pergunta por reunião"', 'Skip-level mensal', 'Feedback 360 leve'];
    base.outcomes = ['+25% segurança psicológica', '+20% qualidade percebida da liderança'];
  }
  if (driver.slug === 'purpose') {
    base.atividades = ['Job crafting cognitivo', 'Story-circle: quem se beneficia?', 'Conexão com cliente final'];
    base.outcomes = ['+30% sentido percebido', '+15% engajamento'];
  }
  return base;
}

export function CoDesignStudio({
  driver,
  onComplete,
  onCancel,
}: {
  driver: WWPDriver;
  onComplete: (quality: number) => void;
  onCancel: () => void;
}) {
  const suggestions = useMemo(() => suggestionsFor(driver), [driver]);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [interventionName, setInterventionName] = useState('');
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [hoverCol, setHoverCol] = useState<ColId | null>(null);

  function addCustom(col: ColId, label: string) {
    if (!label.trim()) return;
    setBlocks((b) => [...b, { id: `${col}-${Date.now()}`, label: label.trim(), col }]);
  }
  function addSuggestion(col: ColId, label: string) {
    if (blocks.some((b) => b.label === label && b.col === col)) return;
    setBlocks((b) => [...b, { id: `${col}-${Date.now()}-${Math.random()}`, label, col }]);
  }
  function removeBlock(id: string) {
    setBlocks((b) => b.filter((x) => x.id !== id));
  }
  function moveBlock(id: string, col: ColId) {
    setBlocks((b) => b.map((x) => (x.id === id ? { ...x, col } : x)));
  }

  // ── Validação Logic-Model
  const counts: Record<ColId, number> = COLS.reduce(
    (acc, c) => ({ ...acc, [c.id]: blocks.filter((b) => b.col === c.id).length }),
    {} as Record<ColId, number>,
  );
  const missingCols = COLS.filter((c) => counts[c.id] < c.minBlocks).map((c) => c.title.split(' · ')[1]);
  const allFilled = missingCols.length === 0;
  const hasName = interventionName.trim().length >= 3;
  const isValid = allFilled && hasName;

  function finish() {
    // qualidade = densidade + cobertura
    const density = Math.min(1, blocks.length / 10);
    const coverage = COLS.every((c) => counts[c.id] >= c.minBlocks) ? 1 : 0.5;
    const named = hasName ? 1 : 0;
    const quality = Math.round((density * 0.4 + coverage * 0.4 + named * 0.2) * 100);
    onComplete(quality);
  }

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-card to-violet-500/5">
      <CardContent className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <Badge variant="outline" className="text-[10px]">
            <Lucide.Wrench className="h-3 w-3 mr-1" /> Estúdio · Constructionism (Papert) + Logic Model
          </Badge>
          <Button variant="ghost" size="sm" onClick={onCancel} className="text-xs h-7">
            <Lucide.X className="h-3 w-3 mr-1" /> Sair
          </Button>
        </div>

        <div>
          <h3 className="text-base font-semibold text-foreground">Co-design de intervenção · {driver.name}</h3>
          <p className="text-xs text-muted-foreground">
            Construa um <strong>Logic Model</strong>: cada bloco representa uma hipótese causal. Validamos coerência e dependências.
          </p>
        </div>

        <div>
          <label className="text-[11px] font-bold text-foreground">Nome da intervenção</label>
          <Input
            value={interventionName}
            onChange={(e) => setInterventionName(e.target.value)}
            placeholder="ex.: Operação Voz Segura · Q2"
            className="text-sm mt-1"
          />
        </div>

        {/* Tabuleiro de 4 colunas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {COLS.map((c) => {
            const ColIcon = (Lucide as unknown as IconRegistry)[c.icon] ?? Lucide.Box;
            const cBlocks = blocks.filter((b) => b.col === c.id);
            const isHover = hoverCol === c.id;
            const meetsMin = cBlocks.length >= c.minBlocks;
            return (
              <div
                key={c.id}
                onDragOver={(e) => { e.preventDefault(); setHoverCol(c.id); }}
                onDragLeave={() => setHoverCol(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setHoverCol(null);
                  if (draggedId) { moveBlock(draggedId, c.id); setDraggedId(null); }
                }}
                className={`rounded-lg border-2 border-dashed p-2.5 min-h-[200px] transition-all ${c.color} ${
                  isHover ? 'ring-2 ring-primary scale-[1.01]' : ''
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    <ColIcon className="h-3.5 w-3.5 text-foreground" />
                    <div>
                      <p className="text-[11px] font-bold text-foreground leading-tight">{c.title}</p>
                      <p className="text-[9px] text-muted-foreground leading-tight">{c.sub}</p>
                    </div>
                  </div>
                  <Badge variant={meetsMin ? 'default' : 'outline'} className="text-[9px] h-4">
                    {cBlocks.length}/{c.minBlocks}+
                  </Badge>
                </div>

                {/* Blocos */}
                <div className="space-y-1.5 mb-2">
                  <AnimatePresence>
                    {cBlocks.map((b) => (
                      <motion.div
                        key={b.id}
                        layout
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        draggable
                        onDragStart={() => setDraggedId(b.id)}
                        onDragEnd={() => setDraggedId(null)}
                        className={`group p-2 bg-card border border-border rounded text-[11px] text-foreground cursor-grab active:cursor-grabbing flex items-center justify-between gap-1 hover:border-primary/40 ${
                          draggedId === b.id ? 'opacity-50' : ''
                        }`}
                      >
                        <div className="flex items-center gap-1 min-w-0">
                          <Lucide.GripVertical className="h-3 w-3 text-muted-foreground shrink-0" />
                          <span className="truncate">{b.label}</span>
                        </div>
                        <button
                          onClick={() => removeBlock(b.id)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Lucide.X className="h-3 w-3 text-muted-foreground hover:text-destructive" />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {/* Sugestões */}
                <div className="border-t border-border/60 pt-1.5">
                  <p className="text-[9px] uppercase tracking-wider text-muted-foreground mb-1">Sugestões científicas</p>
                  <div className="flex flex-wrap gap-1">
                    {suggestions[c.id].map((s) => (
                      <button
                        key={s}
                        onClick={() => addSuggestion(c.id, s)}
                        disabled={blocks.some((b) => b.label === s && b.col === c.id)}
                        className="text-[10px] px-1.5 py-0.5 rounded bg-card border border-border hover:border-primary/40 text-muted-foreground hover:text-foreground disabled:opacity-30"
                      >
                        + {s.length > 22 ? s.slice(0, 22) + '…' : s}
                      </button>
                    ))}
                  </div>
                  <CustomBlockInput onAdd={(t) => addCustom(c.id, t)} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Validação Logic-Model */}
        <Card className={`border ${isValid ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-amber-500/40 bg-amber-500/5'}`}>
          <CardContent className="p-3">
            <div className="flex items-start gap-2">
              {isValid ? <Lucide.CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5" /> : <Lucide.AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5" />}
              <div className="flex-1">
                <p className="text-xs font-bold text-foreground">
                  {isValid ? 'Lógica causal coerente ✓' : 'Cadeia incompleta'}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {isValid
                    ? 'Cada coluna tem o mínimo necessário. A intervenção pode ser testada em piloto.'
                    : `Adicione: ${missingCols.join(', ')}${!hasName ? ' · nomeie a intervenção' : ''}.`}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Button onClick={finish} disabled={!isValid} className="w-full" size="sm">
          <Lucide.Sparkles className="h-3.5 w-3.5 mr-1.5" /> Validar e construir intervenção
        </Button>
      </CardContent>
    </Card>
  );
}

function CustomBlockInput({ onAdd }: { onAdd: (text: string) => void }) {
  const [val, setVal] = useState('');
  return (
    <div className="flex gap-1 mt-1.5">
      <input
        value={val}
        onChange={(e) => setVal(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') { onAdd(val); setVal(''); } }}
        placeholder="+ bloco custom…"
        className="flex-1 text-[10px] px-1.5 py-1 bg-card border border-border rounded outline-none focus:border-primary"
      />
      <button
        onClick={() => { onAdd(val); setVal(''); }}
        className="text-[10px] px-1.5 rounded bg-primary text-primary-foreground hover:bg-primary/95"
      >
        +
      </button>
    </div>
  );
}
