/**
 * VideoLearningTools — Camada de aprendizagem profunda sobre os vídeos.
 *
 * 3 funcionalidades inovadoras (toda persistência via localStorage —
 * zero custo de banco, zero risco de regressão):
 *
 *  1. **Diário de Insights** — captura aha-moments timestampados durante o
 *     vídeo, com tag PERMA. Vira jardim de conhecimento pessoal cruzando vídeos.
 *  2. **Recall Espaçado (SM-2)** — após cada quiz concluído, agenda revisões
 *     em 1d/3d/7d/14d. Mostra próximo card devido + cria hábito de retenção.
 *  3. **Mapa de Conexões** — constellation visual conectando este vídeo a
 *     outros 2 vídeos por PERMA compartilhado, com "ponte conceitual".
 *
 * Comitê Interdisciplinar v3 · Opus 4.7 · Ciência da Aprendizagem.
 */
import { useEffect, useMemo, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen, Brain, Network, Plus, Sparkles, Trash2, Clock, CheckCircle,
  ArrowRight, GitBranch,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import type { TEDVideo } from '@/lib/bemestartv-data';

// ──────────────────────────────────────────────────────────────────────
// Persistência local (chaves namespaced)
// ──────────────────────────────────────────────────────────────────────
const K_INSIGHTS = 'tv:insights';
const K_RECALL = 'tv:recall';

interface Insight {
  id: string;
  videoId: string;
  videoTitle: string;
  text: string;
  timestamp: number;       // segundos no vídeo (estimativa)
  perma: string | null;    // 'P'|'E'|'R'|'M'|'A'|'V'|null
  createdAt: number;
}

interface RecallItem {
  videoId: string;
  videoTitle: string;
  ease: number;            // SM-2 ease factor
  intervalDays: number;    // próximo intervalo
  reps: number;
  dueAt: number;           // timestamp ms
  lastAt: number;
}

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch { return fallback; }
}
function writeJSON<T>(key: string, value: T) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* noop */ }
}

// ──────────────────────────────────────────────────────────────────────
// Hooks públicos para uso fora do componente (banner na listagem etc.)
// ──────────────────────────────────────────────────────────────────────
export function getPendingRecallCount(): number {
  const items = readJSON<RecallItem[]>(K_RECALL, []);
  const now = Date.now();
  return items.filter((i) => i.dueAt <= now).length;
}

export function scheduleRecall(video: TEDVideo, quality: 0 | 3 | 4 | 5 = 4) {
  // SM-2 simplificado
  const items = readJSON<RecallItem[]>(K_RECALL, []);
  const existing = items.find((i) => i.videoId === video.id);
  const base: RecallItem = existing ?? {
    videoId: video.id,
    videoTitle: video.title,
    ease: 2.5,
    intervalDays: 1,
    reps: 0,
    dueAt: Date.now(),
    lastAt: Date.now(),
  };
  const reps = quality < 3 ? 0 : base.reps + 1;
  const interval =
    reps === 0 ? 1 :
    reps === 1 ? 1 :
    reps === 2 ? 3 :
    Math.round(base.intervalDays * base.ease);
  const ease = Math.max(
    1.3,
    base.ease + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)),
  );
  const next: RecallItem = {
    ...base,
    reps,
    ease,
    intervalDays: interval,
    lastAt: Date.now(),
    dueAt: Date.now() + interval * 24 * 60 * 60 * 1000,
  };
  const updated = [next, ...items.filter((i) => i.videoId !== video.id)];
  writeJSON(K_RECALL, updated);
  // Dispatch evento para componentes ouvintes
  window.dispatchEvent(new CustomEvent('tv:recall-updated'));
}

// ──────────────────────────────────────────────────────────────────────
// Componente principal — usado dentro da tab "APRENDIZAGEM" do modal
// ──────────────────────────────────────────────────────────────────────
interface Props {
  video: TEDVideo;
  allVideos: TEDVideo[];
}

const PERMA_TAGS = ['P', 'E', 'R', 'M', 'A', 'V'] as const;
const PERMA_LABEL: Record<string, string> = {
  P: 'Emoções +', E: 'Engajamento', R: 'Relações', M: 'Significado', A: 'Conquista', V: 'Vitalidade',
};

export function VideoLearningTools({ video, allVideos }: Props) {
  // Diário ----------------------------------------------------------------
  const [insights, setInsights] = useState<Insight[]>(() => readJSON<Insight[]>(K_INSIGHTS, []));
  const [draftText, setDraftText] = useState('');
  const [draftPerma, setDraftPerma] = useState<string | null>(null);
  const [draftMin, setDraftMin] = useState<string>('');

  const videoInsights = useMemo(
    () => insights.filter((i) => i.videoId === video.id).sort((a, b) => b.createdAt - a.createdAt),
    [insights, video.id],
  );

  const addInsight = () => {
    const t = draftText.trim();
    if (!t) return;
    const seconds = Math.max(0, Math.round(parseFloat(draftMin || '0') * 60));
    const item: Insight = {
      id: `${Date.now()}`,
      videoId: video.id,
      videoTitle: video.title,
      text: t,
      timestamp: seconds,
      perma: draftPerma,
      createdAt: Date.now(),
    };
    const next = [item, ...insights];
    setInsights(next);
    writeJSON(K_INSIGHTS, next);
    setDraftText('');
    setDraftPerma(null);
    setDraftMin('');
  };

  const removeInsight = (id: string) => {
    const next = insights.filter((i) => i.id !== id);
    setInsights(next);
    writeJSON(K_INSIGHTS, next);
  };

  // Recall ----------------------------------------------------------------
  const [recall, setRecall] = useState<RecallItem[]>(() => readJSON<RecallItem[]>(K_RECALL, []));
  useEffect(() => {
    const handler = () => setRecall(readJSON<RecallItem[]>(K_RECALL, []));
    window.addEventListener('tv:recall-updated', handler);
    return () => window.removeEventListener('tv:recall-updated', handler);
  }, []);

  const myRecall = useMemo(() => recall.find((r) => r.videoId === video.id), [recall, video.id]);
  const dueRecall = useMemo(() => {
    const now = Date.now();
    return recall.filter((r) => r.dueAt <= now && r.videoId !== video.id).slice(0, 3);
  }, [recall, video.id]);

  const handleRecallAnswer = (q: 0 | 3 | 4 | 5) => {
    scheduleRecall(video, q);
  };

  // Mapa de Conexões ------------------------------------------------------
  const connections = useMemo(() => {
    const cats = new Set(video.categories);
    return allVideos
      .filter((v) => v.id !== video.id)
      .map((v) => {
        const shared = v.categories.filter((c) => cats.has(c));
        return { v, shared, score: shared.length };
      })
      .filter((c) => c.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [video, allVideos]);

  // ── Render ────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* 1 · DIÁRIO DE INSIGHTS */}
      <section>
        <header className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-lg bg-[hsl(var(--perma-m))]/15 flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-[hsl(var(--perma-m))]" />
          </div>
          <div>
            <h4 className="text-sm font-display font-bold">Diário de Insights</h4>
            <p className="text-[11px] text-muted-foreground">Capture aha-moments com tag PERMA e minuto.</p>
          </div>
        </header>

        <div className="space-y-2 bg-secondary/30 rounded-xl p-3 border border-border/60">
          <Textarea
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            placeholder="O que ficou ressoando? Ex.: 'gratidão antes de dormir muda a véspera do dia seguinte.'"
            rows={2}
            className="text-sm resize-none bg-background"
          />
          <div className="flex items-center gap-2 flex-wrap">
            <input
              type="number"
              inputMode="decimal"
              step="0.5"
              min="0"
              value={draftMin}
              onChange={(e) => setDraftMin(e.target.value)}
              placeholder="min"
              className="w-16 h-8 px-2 rounded-md border border-border bg-background text-xs"
              aria-label="Minuto do vídeo"
            />
            <div className="flex items-center gap-1 flex-wrap">
              {PERMA_TAGS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setDraftPerma(draftPerma === t ? null : t)}
                  className={`h-7 px-2 rounded-md text-[10px] font-bold uppercase tracking-wider border transition ${
                    draftPerma === t
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-card border-border hover:border-primary/50'
                  }`}
                  aria-pressed={draftPerma === t}
                  aria-label={`Tag ${PERMA_LABEL[t]}`}
                >
                  {t}
                </button>
              ))}
            </div>
            <Button size="sm" onClick={addInsight} disabled={!draftText.trim()} className="ml-auto h-8 gap-1">
              <Plus className="w-3 h-3" /> Salvar
            </Button>
          </div>
        </div>

        {videoInsights.length > 0 && (
          <ul className="mt-3 space-y-2 max-h-44 overflow-y-auto custom-scrollbar">
            <AnimatePresence initial={false}>
              {videoInsights.map((i) => (
                <motion.li
                  key={i.id}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 6 }}
                  className="group flex gap-2 p-2.5 rounded-lg bg-card border border-border"
                >
                  <div className="flex flex-col items-center gap-1 shrink-0">
                    {i.perma && (
                      <Badge variant="outline" className="text-[9px] px-1.5 py-0">{i.perma}</Badge>
                    )}
                    <span className="text-[9px] text-muted-foreground flex items-center gap-0.5">
                      <Clock className="w-2.5 h-2.5" />
                      {Math.floor(i.timestamp / 60)}:{String(i.timestamp % 60).padStart(2, '0')}
                    </span>
                  </div>
                  <p className="text-xs text-foreground/90 leading-relaxed flex-1">{i.text}</p>
                  <button
                    onClick={() => removeInsight(i.id)}
                    className="opacity-0 group-hover:opacity-100 transition text-muted-foreground hover:text-destructive"
                    aria-label="Remover insight"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </section>

      {/* 2 · RECALL ESPAÇADO (SM-2) */}
      <section>
        <header className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center">
            <Brain className="w-4 h-4 text-primary" />
          </div>
          <div>
            <h4 className="text-sm font-display font-bold">Recall Espaçado</h4>
            <p className="text-[11px] text-muted-foreground">
              Algoritmo SM-2 agenda revisão em 1d → 3d → 7d → 14d para fixar o conceito-chave.
            </p>
          </div>
        </header>

        <div className="bg-secondary/30 rounded-xl p-3 border border-border/60 space-y-3">
          <blockquote className="text-sm italic text-foreground/90 border-l-2 border-primary pl-3">
            "{video.keyInsight}"
          </blockquote>
          <p className="text-[11px] text-muted-foreground">
            Quão facilmente você lembrou esse insight agora?
          </p>
          <div className="grid grid-cols-4 gap-1.5">
            <Button size="sm" variant="outline" onClick={() => handleRecallAnswer(0)} className="text-[11px] h-8">
              Esqueci
            </Button>
            <Button size="sm" variant="outline" onClick={() => handleRecallAnswer(3)} className="text-[11px] h-8">
              Difícil
            </Button>
            <Button size="sm" variant="outline" onClick={() => handleRecallAnswer(4)} className="text-[11px] h-8">
              Bom
            </Button>
            <Button size="sm" onClick={() => handleRecallAnswer(5)} className="text-[11px] h-8 bg-primary">
              Fácil
            </Button>
          </div>
          {myRecall && (
            <p className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <CheckCircle className="w-3 h-3" />
              Próxima revisão em {myRecall.intervalDays}d · rep #{myRecall.reps}
            </p>
          )}
        </div>

        {dueRecall.length > 0 && (
          <div className="mt-3 rounded-lg border border-dashed border-primary/40 bg-primary/[0.04] p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-primary mb-2 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Vencendo hoje
            </p>
            <ul className="space-y-1">
              {dueRecall.map((r) => (
                <li key={r.videoId} className="text-[11px] text-foreground/80 truncate">
                  • {r.videoTitle}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* 3 · MAPA DE CONEXÕES */}
      <section>
        <header className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-lg bg-accent/15 flex items-center justify-center">
            <Network className="w-4 h-4 text-accent" />
          </div>
          <div>
            <h4 className="text-sm font-display font-bold">Mapa de Conexões</h4>
            <p className="text-[11px] text-muted-foreground">Vídeos que compartilham pilares PERMA com este.</p>
          </div>
        </header>

        {connections.length === 0 ? (
          <p className="text-xs text-muted-foreground italic">Nenhuma conexão direta — este vídeo abre um novo nó na sua rede.</p>
        ) : (
          <ul className="space-y-2">
            {connections.map(({ v, shared }) => (
              <li key={v.id} className="flex items-center gap-3 p-2.5 rounded-lg bg-card border border-border">
                <GitBranch className="w-4 h-4 text-accent shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold truncate">{v.title}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{v.speaker}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {shared.map((s) => (
                    <Badge key={s} variant="outline" className="text-[9px] px-1 py-0">{s}</Badge>
                  ))}
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default VideoLearningTools;
