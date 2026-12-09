/**
 * MissionsExtras — 9 funcionalidades pedagógicas avançadas para a página de Missões.
 * Tudo client-side (localStorage) para zero custo de migração e responsividade premium.
 *
 * 1. MoodDeltaCheckIn      — slider de humor pré/pós missão (Δ bem-estar)
 * 2. HabitStacker          — empilhar missão num gatilho existente (Atomic Habits)
 * 3. MysteryBox            — gacha de missão surpresa com bônus XP
 * 4. PermaComboTracker     — combos de 3 pilares distintos no dia (sinergia)
 * 5. YearHeatmap           — calendário anual estilo contribution graph
 * 6. SkillTreeFlower       — árvore de pilares PERMA+V em forma de flor
 * 7. AccountabilityBuddy   — convite a um parceiro de jornada
 * 8. ReflectionJournal     — timeline pesquisável de reflexões
 * 9. BossCollabBar         — barra coletiva de XP da turma (cooperação)
 */
import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Smile, Frown, Sparkles, Gift, Zap, Calendar, Layers, Trophy,
  UserPlus, BookHeart, Users, Search, Share2, Lock, Unlock,
  Shuffle, TrendingUp, Clock, X, Check, ArrowRight, Flame,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Mission } from '@/lib/types';
import { PERMA_CONFIG, MISSIONS_DB } from '@/lib/gamification-data';
import { toast } from 'sonner';

/* ───────────────────────── utils ───────────────────────── */
const LS = {
  get<T>(k: string, fallback: T): T {
    try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; }
    catch { return fallback; }
  },
  set<T>(k: string, v: T) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* armazenamento indisponível: seguir sem persistir */ } },
};
const todayKey = () => new Date().toISOString().slice(0, 10);

/* ════════════════════════════════════════════════════════════
 * 1. MoodDeltaCheckIn
 * ════════════════════════════════════════════════════════════ */
export const MoodDeltaCheckIn: React.FC = () => {
  const [before, setBefore] = useState<number | null>(
    () => LS.get<number | null>(`mood:before:${todayKey()}`, null)
  );
  const [after, setAfter] = useState<number | null>(
    () => LS.get<number | null>(`mood:after:${todayKey()}`, null)
  );
  const [tmp, setTmp] = useState(5);
  const stage: 'before' | 'after' | 'done' =
    before == null ? 'before' : after == null ? 'after' : 'done';

  const save = () => {
    if (stage === 'before') {
      LS.set(`mood:before:${todayKey()}`, tmp);
      setBefore(tmp); setTmp(5);
      toast.success('Humor inicial registrado');
    } else if (stage === 'after') {
      LS.set(`mood:after:${todayKey()}`, tmp);
      setAfter(tmp);
      toast.success(`Δ humor hoje: ${tmp - (before || 0) > 0 ? '+' : ''}${tmp - (before || 0)}`);
    }
  };

  const delta = stage === 'done' ? (after! - before!) : 0;
  const deltaColor = delta > 0 ? 'text-perma-m' : delta < 0 ? 'text-perma-r' : 'text-muted-foreground';

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Smile className="h-4 w-4 text-perma-p" />
          <h3 className="font-bold text-foreground font-display">Check-in Emocional</h3>
        </div>
        {stage === 'done' && (
          <div className={`text-sm font-bold ${deltaColor} tabular-nums`}>
            Δ {delta > 0 ? '+' : ''}{delta}
          </div>
        )}
      </div>

      {stage === 'done' ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Antes</span>
            <span className="font-bold text-foreground">{before}/10</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Depois</span>
            <span className="font-bold text-foreground">{after}/10</span>
          </div>
          <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
            {delta > 0 ? '🌱 Suas práticas hoje elevaram seu bem-estar.' :
             delta < 0 ? '🤍 Notou queda? Considere uma missão do pilar Vitalidade.' :
             '🧭 Estabilidade pode ser resiliência — observe os padrões.'}
          </p>
        </div>
      ) : (
        <>
          <p className="text-xs text-muted-foreground mb-3">
            {stage === 'before'
              ? 'Como você está agora? (escala 1–10)'
              : 'Após suas missões, como está agora?'}
          </p>
          <div className="flex items-center gap-3">
            <Frown className="h-4 w-4 text-muted-foreground" />
            <input
              type="range" min={1} max={10} step={1}
              value={tmp} onChange={(e) => setTmp(Number(e.target.value))}
              className="flex-1 accent-primary"
              aria-label="Humor atual"
            />
            <Smile className="h-4 w-4 text-perma-m" />
            <span className="w-8 text-center text-sm font-bold text-primary tabular-nums">{tmp}</span>
          </div>
          <Button size="sm" className="w-full mt-3 min-h-11" onClick={save}>
            Registrar humor {stage === 'before' ? 'inicial' : 'pós-missão'}
          </Button>
        </>
      )}
    </div>
  );
};

/* ════════════════════════════════════════════════════════════
 * 2. HabitStacker — Atomic Habits style (cue → routine → reward)
 * ════════════════════════════════════════════════════════════ */
const CUES = [
  'Após acordar', 'Depois do café', 'Antes da aula', 'Após o almoço',
  'Antes de dormir', 'Ao escovar os dentes', 'Quando chegar em casa',
];

export const HabitStacker: React.FC<{ missions: Mission[] }> = ({ missions }) => {
  const [stacks, setStacks] = useState<Array<{ cue: string; missionId: string }>>(
    () => LS.get('habit:stacks', [])
  );
  const [cue, setCue] = useState(CUES[0]);
  const [missionId, setMissionId] = useState(missions[0]?.id || '');

  const add = () => {
    if (!missionId) return;
    const next = [...stacks, { cue, missionId }].slice(-5);
    setStacks(next); LS.set('habit:stacks', next);
    toast.success('Empilhamento de hábito criado');
  };
  const remove = (i: number) => {
    const next = stacks.filter((_, idx) => idx !== i);
    setStacks(next); LS.set('habit:stacks', next);
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center gap-2 mb-3">
        <Layers className="h-4 w-4 text-perma-e" />
        <h3 className="font-bold text-foreground font-display">Empilhar Hábito</h3>
      </div>
      <p className="text-xs text-muted-foreground mb-3">
        Atomic Habits — ancore uma missão num gatilho que já existe na sua rotina.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-[1fr,1fr,auto] gap-2 mb-3">
        <select
          value={cue} onChange={(e) => setCue(e.target.value)}
          className="bg-secondary/40 border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary min-h-11"
          aria-label="Gatilho do hábito"
        >
          {CUES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select
          value={missionId} onChange={(e) => setMissionId(e.target.value)}
          className="bg-secondary/40 border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary min-h-11"
          aria-label="Missão a ancorar"
        >
          {missions.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
        </select>
        <Button size="sm" onClick={add} className="min-h-11">+ Empilhar</Button>
      </div>

      <ul className="space-y-2">
        {stacks.length === 0 ? (
          <li className="text-xs text-muted-foreground italic">Nenhum hábito ancorado ainda.</li>
        ) : stacks.map((s, i) => {
          const m = missions.find((x) => x.id === s.missionId);
          return (
            <li key={i} className="flex items-center gap-2 text-xs bg-secondary/30 rounded-lg px-3 py-2">
              <span className="font-bold text-primary">{s.cue}</span>
              <ArrowRight className="h-3 w-3 text-muted-foreground" />
              <span className="flex-1 truncate text-foreground">{m?.title || 'Missão'}</span>
              <button onClick={() => remove(i)} aria-label="Remover" className="text-muted-foreground hover:text-perma-r">
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

/* ════════════════════════════════════════════════════════════
 * 3. MysteryBox — Gacha de missão surpresa
 * ════════════════════════════════════════════════════════════ */
export const MysteryBox: React.FC<{ pool: Mission[]; onPick: (m: Mission) => void }> = ({ pool, onPick }) => {
  const [opened, setOpened] = useState(() => LS.get<string | null>(`mystery:${todayKey()}`, null));
  const [drawn, setDrawn] = useState<Mission | null>(null);
  const [spinning, setSpinning] = useState(false);

  const open = () => {
    if (opened || spinning) return;
    setSpinning(true);
    setTimeout(() => {
      const m = pool[Math.floor(Math.random() * pool.length)];
      setDrawn(m); setOpened(m.id);
      LS.set(`mystery:${todayKey()}`, m.id);
      setSpinning(false);
      toast.success('Caixa misteriosa aberta!', { description: `+25% XP em ${m.title}` });
    }, 1200);
  };

  return (
    <div className="rounded-2xl border border-perma-a/30 bg-gradient-to-br from-perma-a/10 via-card to-perma-p/10 p-5 relative overflow-hidden">
      <div className="absolute -top-8 -right-8 w-32 h-32 bg-perma-a/20 blur-3xl rounded-full" />
      <div className="relative">
        <div className="flex items-center gap-2 mb-3">
          <Gift className="h-4 w-4 text-perma-a" />
          <h3 className="font-bold text-foreground font-display">Caixa Misteriosa do Dia</h3>
        </div>

        {drawn ? (
          <div className="text-center py-2">
            <motion.div
              initial={{ scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', damping: 12 }}
              className="text-4xl mb-2"
            >
              🎁
            </motion.div>
            <div className="text-sm font-bold text-foreground">{drawn.title}</div>
            <div className="text-xs text-xp font-bold mt-1">
              +{Math.round(drawn.xp * 1.25)} XP (bônus 25%)
            </div>
            <Button size="sm" className="mt-3 min-h-11" onClick={() => onPick(drawn)}>
              Praticar agora
            </Button>
          </div>
        ) : (
          <div className="text-center py-2">
            <motion.div
              animate={spinning ? { rotate: [0, 360], scale: [1, 1.15, 1] } : {}}
              transition={spinning ? { duration: 1.2, repeat: Infinity, ease: 'linear' } : {}}
              className="text-5xl mb-3"
            >
              {spinning ? '🌀' : '📦'}
            </motion.div>
            <p className="text-xs text-muted-foreground mb-3">
              Abra 1x por dia para ganhar uma missão surpresa com <strong>+25% XP</strong>.
            </p>
            <Button size="sm" className="min-h-11" onClick={open} disabled={spinning}>
              <Shuffle className="h-3.5 w-3.5 mr-1" /> Abrir
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

/* ════════════════════════════════════════════════════════════
 * 4. PermaComboTracker — Sinergia: 3 pilares distintos = combo
 * ════════════════════════════════════════════════════════════ */
export const PermaComboTracker: React.FC<{ todayCompleted: Mission[] }> = ({ todayCompleted }) => {
  const uniquePillars = Array.from(new Set(todayCompleted.map((m) => m.permaFactor)));
  const progress = Math.min(3, uniquePillars.length);
  const achieved = progress >= 3;

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Sparkles className={`h-4 w-4 ${achieved ? 'text-perma-a' : 'text-muted-foreground'}`} />
          <h3 className="font-bold text-foreground font-display">Combo PERMA</h3>
        </div>
        <span className={`text-xs font-bold ${achieved ? 'text-perma-a' : 'text-muted-foreground'}`}>
          {progress}/3 pilares
        </span>
      </div>
      <p className="text-xs text-muted-foreground mb-3">
        Toque 3 pilares diferentes hoje e desbloqueie <strong>+50 XP bônus de sinergia</strong>.
      </p>
      <div className="flex gap-1.5">
        {Object.entries(PERMA_CONFIG).map(([k, cfg]) => {
          const on = (uniquePillars as readonly string[]).includes(k);
          return (
            <div
              key={k}
              className={`flex-1 h-9 rounded-lg flex items-center justify-center text-xs font-bold transition-all ${
                on ? `${cfg.bgColor} ${cfg.color}` : 'bg-muted/40 text-muted-foreground'
              }`}
              aria-label={`${cfg.label} ${on ? 'completo' : 'pendente'}`}
            >
              {k}
            </div>
          );
        })}
      </div>
      {achieved && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 text-center text-xs font-bold text-perma-a"
        >
          ✨ Combo ativado — sinergia PERMA atingida!
        </motion.div>
      )}
    </div>
  );
};

/* ════════════════════════════════════════════════════════════
 * 5. YearHeatmap — calendário anual estilo GitHub
 * ════════════════════════════════════════════════════════════ */
export const YearHeatmap: React.FC<{ activeDates: Set<string> }> = ({ activeDates }) => {
  // 12 semanas (84 dias) por densidade visual em telas médias
  const days = useMemo(() => {
    const arr: { date: string; on: boolean }[] = [];
    const today = new Date();
    for (let i = 83; i >= 0; i--) {
      const d = new Date(today); d.setDate(today.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      arr.push({ date: key, on: activeDates.has(key) });
    }
    return arr;
  }, [activeDates]);

  const total = days.filter((d) => d.on).length;

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-perma-e" />
          <h3 className="font-bold text-foreground font-display">Mapa de Consistência</h3>
        </div>
        <span className="text-xs font-bold text-perma-e">{total} dias ativos / 84</span>
      </div>
      <div className="grid grid-flow-col grid-rows-7 gap-1 overflow-x-auto pb-1">
        {days.map((d, i) => (
          <div
            key={d.date}
            title={`${d.date} — ${d.on ? 'ativo' : 'inativo'}`}
            className={`aspect-square rounded-[3px] ${
              d.on ? 'bg-gradient-to-br from-streak/60 to-perma-m/60' : 'bg-muted/40'
            }`}
            style={{ minWidth: 10 }}
          />
        ))}
      </div>
      <div className="flex items-center justify-end gap-1.5 mt-2 text-[10px] text-muted-foreground">
        <span>menos</span>
        <div className="w-2.5 h-2.5 rounded-[2px] bg-muted/40" />
        <div className="w-2.5 h-2.5 rounded-[2px] bg-streak/30" />
        <div className="w-2.5 h-2.5 rounded-[2px] bg-streak/60" />
        <div className="w-2.5 h-2.5 rounded-[2px] bg-gradient-to-br from-streak/60 to-perma-m/60" />
        <span>mais</span>
      </div>
    </div>
  );
};

/* ════════════════════════════════════════════════════════════
 * 6. SkillTreeFlower — Skill Tree em forma de flor PERMA+V
 * ════════════════════════════════════════════════════════════ */
export const SkillTreeFlower: React.FC<{ breakdown: Record<string, number> }> = ({ breakdown }) => {
  const KEYS = ['P', 'E', 'R', 'M', 'A', 'V'] as const;
  const tiers = (n: number) => (n >= 5 ? 3 : n >= 2 ? 2 : n >= 1 ? 1 : 0);

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center gap-2 mb-3">
        <Trophy className="h-4 w-4 text-perma-a" />
        <h3 className="font-bold text-foreground font-display">Flor de Florescimento</h3>
      </div>
      <div className="relative aspect-square max-w-[240px] mx-auto">
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {KEYS.map((k, i) => {
            const a = (Math.PI * 2 * i) / 6 - Math.PI / 2;
            const cx = 50 + Math.cos(a) * 30;
            const cy = 50 + Math.sin(a) * 30;
            const t = tiers(breakdown[k] || 0);
            const r = 8 + t * 3;
            const cfg = PERMA_CONFIG[k];
            return (
              <g key={k}>
                <line x1="50" y1="50" x2={cx} y2={cy} stroke="hsl(var(--border))" strokeWidth="0.4" />
                <motion.circle
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.05 * i, type: 'spring' }}
                  style={{ transformOrigin: `${cx}px ${cy}px` }}
                  cx={cx} cy={cy} r={r}
                  className={`fill-current ${cfg.color}`}
                  opacity={t === 0 ? 0.15 : 0.35 + t * 0.18}
                />
                <text
                  x={cx} y={cy} textAnchor="middle" dominantBaseline="central"
                  className={`fill-current ${cfg.color}`}
                  style={{ fontSize: 5, fontWeight: 800 }}
                >
                  {k}
                </text>
              </g>
            );
          })}
          <circle cx="50" cy="50" r="6" fill="hsl(var(--primary))" />
          <text x="50" y="50" textAnchor="middle" dominantBaseline="central"
                fill="hsl(var(--primary-foreground))" style={{ fontSize: 4, fontWeight: 800 }}>
            EU
          </text>
        </svg>
      </div>
      <p className="text-xs text-muted-foreground text-center mt-2">
        Cada pétala cresce conforme você fortalece o pilar. <strong>5 missões</strong> = pétala madura.
      </p>
    </div>
  );
};

/* ════════════════════════════════════════════════════════════
 * 7. AccountabilityBuddy — parceiro de jornada
 * ════════════════════════════════════════════════════════════ */
export const AccountabilityBuddy: React.FC = () => {
  const [buddy, setBuddy] = useState(() => LS.get<string>('buddy:name', ''));
  const [input, setInput] = useState('');

  const save = () => {
    if (input.trim().length < 2) return;
    LS.set('buddy:name', input.trim());
    setBuddy(input.trim()); setInput('');
    toast.success(`${input.trim()} agora é seu parceiro de jornada!`);
  };

  const share = () => {
    const text = `Quero praticar bem-estar com você todos os dias na Game da Felicidade 🌱`;
    if (navigator.share) navigator.share({ title: 'Convite', text }).catch(() => {});
    else {
      navigator.clipboard.writeText(text);
      toast.success('Convite copiado');
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center gap-2 mb-3">
        <Users className="h-4 w-4 text-perma-r" />
        <h3 className="font-bold text-foreground font-display">Parceiro de Jornada</h3>
      </div>
      <p className="text-xs text-muted-foreground mb-3">
        Compromisso público dobra a adesão (Cialdini). Defina alguém para praticar com você.
      </p>
      {buddy ? (
        <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-perma-r/10 border border-perma-r/30">
          <div className="flex items-center gap-2 min-w-0">
            <div className="h-9 w-9 rounded-full bg-perma-r/30 flex items-center justify-center font-bold text-perma-r">
              {buddy[0].toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-foreground truncate">{buddy}</div>
              <div className="text-[10px] text-muted-foreground">seu parceiro de jornada</div>
            </div>
          </div>
          <Button size="sm" variant="ghost" onClick={share} aria-label="Compartilhar convite">
            <Share2 className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text" value={input} onChange={(e) => setInput(e.target.value)}
            placeholder="Nome do parceiro…"
            className="flex-1 bg-secondary/40 border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary min-h-11"
          />
          <Button size="sm" onClick={save} className="min-h-11">
            <UserPlus className="h-3.5 w-3.5 mr-1" /> Definir
          </Button>
        </div>
      )}
    </div>
  );
};

/* ════════════════════════════════════════════════════════════
 * 8. ReflectionJournal — timeline pesquisável
 * ════════════════════════════════════════════════════════════ */
type JournalEntry = { date: string; text: string; pilar?: string };

export const ReflectionJournal: React.FC = () => {
  const [entries, setEntries] = useState<JournalEntry[]>(() => LS.get('journal:entries', []));
  const [text, setText] = useState('');
  const [q, setQ] = useState('');

  const add = () => {
    if (text.trim().length < 5) return;
    const next = [{ date: new Date().toISOString(), text: text.trim() }, ...entries].slice(0, 30);
    setEntries(next); LS.set('journal:entries', next); setText('');
    toast.success('Reflexão registrada');
  };

  const filtered = q.trim()
    ? entries.filter((e) => e.text.toLowerCase().includes(q.toLowerCase()))
    : entries;

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center gap-2 mb-3">
        <BookHeart className="h-4 w-4 text-perma-m" />
        <h3 className="font-bold text-foreground font-display">Diário de Reflexões</h3>
      </div>
      <div className="space-y-2 mb-3">
        <textarea
          value={text} onChange={(e) => setText(e.target.value)}
          rows={2} placeholder="O que você aprendeu sobre si hoje?"
          className="w-full bg-secondary/40 border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary resize-none"
        />
        <Button size="sm" onClick={add} className="w-full min-h-11">
          + Registrar reflexão
        </Button>
      </div>
      {entries.length > 0 && (
        <>
          <div className="relative mb-2">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              value={q} onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar nas reflexões…"
              className="w-full pl-8 pr-3 py-2 bg-secondary/30 border border-border rounded-lg text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
            />
          </div>
          <ul className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {filtered.length === 0 ? (
              <li className="text-xs text-muted-foreground italic text-center py-3">Sem resultados.</li>
            ) : filtered.map((e, i) => (
              <li key={i} className="rounded-lg bg-secondary/30 border border-border p-2.5">
                <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground mb-1">
                  <Clock className="h-3 w-3" />
                  {new Date(e.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                </div>
                <p className="text-xs text-foreground leading-relaxed">{e.text}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
};

/* ════════════════════════════════════════════════════════════
 * 9. BossCollabBar — barra coletiva de XP da turma
 * ════════════════════════════════════════════════════════════ */
export const BossCollabBar: React.FC<{ myXp: number }> = ({ myXp }) => {
  // Simulação visual de progresso coletivo — pronto para conectar a Realtime depois.
  const target = 5000;
  const collective = Math.min(target, 1820 + myXp); // baseline + contribuição do jogador
  const pct = (collective / target) * 100;

  return (
    <div className="rounded-2xl border border-streak/30 bg-gradient-to-br from-streak/5 via-card to-perma-a/5 p-5 relative overflow-hidden">
      <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-streak/15 blur-3xl rounded-full" />
      <div className="relative">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-streak" />
            <h3 className="font-bold text-foreground font-display">Boss Coletivo · Turma</h3>
          </div>
          <span className="text-xs font-bold text-streak tabular-nums">
            {collective} / {target} XP
          </span>
        </div>
        <div className="relative h-6 rounded-full bg-muted/40 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-streak via-perma-a to-perma-m"
          />
          <div className="absolute inset-0 flex items-center justify-center text-[11px] font-bold text-foreground/90">
            {pct.toFixed(0)}%
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
          Cada missão sua contribui para a meta da turma. Ao atingir <strong>{target} XP</strong>,
          todos ganham um <strong>badge épico coletivo</strong>.
        </p>
        <div className="mt-2 text-[10px] text-streak font-bold">
          Sua contribuição: +{myXp} XP
        </div>
      </div>
    </div>
  );
};
