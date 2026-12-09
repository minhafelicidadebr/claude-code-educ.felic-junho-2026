/**
 * 9 mini-experiências interativas — uma por módulo do VIALearningLab.
 * Cada experiência é leve, controlada localmente e dispara onComplete()
 * que atualiza progresso + XP.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check, ChevronRight, Sparkles, Heart, Flame, RotateCcw,
  Lightbulb, BookMarked, Network, Repeat as RepeatIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

// ─── Catálogo mínimo das 24 forças VIA (em PT-BR) ─────────────────
export const VIA_24 = [
  'Criatividade', 'Curiosidade', 'Mente Aberta', 'Amor ao Saber', 'Sabedoria',
  'Bravura', 'Persistência', 'Honestidade', 'Vitalidade',
  'Amor', 'Bondade', 'Inteligência Social',
  'Cidadania', 'Imparcialidade', 'Liderança',
  'Perdão', 'Humildade', 'Prudência', 'Autorregulação',
  'Apreciação da Beleza', 'Gratidão', 'Esperança', 'Humor', 'Espiritualidade',
];

type ExpProps = { onComplete: () => void; onPractice: () => void };

// ═══════════════════════════════════════════════════════════════════
// 1) BÚSSOLA DAS FORÇAS ASSINATURA — selecione 5
// ═══════════════════════════════════════════════════════════════════
export const SignatureExp: React.FC<ExpProps> = ({ onComplete, onPractice }) => {
  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (s: string) => {
    setPicked((p) => {
      if (p.includes(s)) return p.filter((x) => x !== s);
      if (p.length >= 5) return p;
      const next = [...p, s];
      onPractice();
      if (next.length === 5) setTimeout(() => onComplete(), 250);
      return next;
    });
  };
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          Toque <strong>5 forças</strong> que mais te representam.
        </p>
        <span className="text-[11px] font-mono text-primary font-bold">{picked.length}/5</span>
      </div>
      <Progress value={(picked.length / 5) * 100} className="h-1.5" />
      <div className="flex flex-wrap gap-1.5 max-h-64 overflow-y-auto pr-1">
        {VIA_24.map((s) => {
          const on = picked.includes(s);
          return (
            <motion.button
              key={s}
              whileTap={{ scale: 0.95 }}
              onClick={() => toggle(s)}
              className={cn(
                'text-xs px-3 py-1.5 rounded-full border transition',
                on
                  ? 'bg-primary text-primary-foreground border-primary shadow-md shadow-primary/30'
                  : 'bg-secondary/60 border-border/50 hover:border-primary/50 text-foreground',
              )}
            >
              {on && <Check className="h-3 w-3 inline mr-1" />}
              {s}
            </motion.button>
          );
        })}
      </div>
      {picked.length === 5 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl bg-primary/10 border border-primary/30 p-3 text-sm"
        >
          🌟 <strong>Suas 5 assinaturas:</strong>{' '}
          <span className="text-primary font-semibold">{picked.join(' · ')}</span>
          <p className="text-xs text-muted-foreground mt-1">
            Esta semana, escolha 1 por dia e use-a de um jeito INÉDITO.
          </p>
        </motion.div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════
// 2) REPETIÇÃO ESPAÇADA — flashcard com flip + rating SM-2
// ═══════════════════════════════════════════════════════════════════
const FLASHCARDS = [
  { force: 'Gratidão', def: 'Reconhecer e agradecer as coisas boas que acontecem.', ex: 'Mandar mensagem a alguém que te ajudou hoje.' },
  { force: 'Bravura', def: 'Agir diante do medo, ameaça ou dificuldade.', ex: 'Defender um colega que está sendo excluído.' },
  { force: 'Curiosidade', def: 'Interesse por experiências novas.', ex: 'Ler sobre um tema que nunca explorou.' },
  { force: 'Bondade', def: 'Generosidade, compaixão e cuidado pelo outro.', ex: 'Oferecer ajuda sem ser pedido.' },
  { force: 'Perseverança', def: 'Terminar o que começou apesar dos obstáculos.', ex: 'Concluir um exercício difícil até o fim.' },
];

export const SpacedRepExp: React.FC<ExpProps> = ({ onComplete, onPractice }) => {
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const card = FLASHCARDS[i];

  const rate = (q: number) => {
    onPractice();
    if (i + 1 >= FLASHCARDS.length) {
      onComplete();
      setI(0);
    } else {
      setI(i + 1);
    }
    setFlipped(false);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">
          Card <strong className="text-foreground">{i + 1}/{FLASHCARDS.length}</strong>
        </span>
        <span className="text-emerald-600 font-mono">SM-2 · próxima em 1d → 3d → 7d</span>
      </div>

      <div className="perspective-[1200px] h-56">
        <motion.div
          onClick={() => setFlipped((f) => !f)}
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.5 }}
          className="relative w-full h-full cursor-pointer [transform-style:preserve-3d]"
        >
          {/* Frente */}
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-emerald-500/15 to-teal-500/10 border border-emerald-500/30 p-5 flex flex-col items-center justify-center text-center [backface-visibility:hidden]">
            <RepeatIcon className="h-6 w-6 text-emerald-600 mb-2" />
            <h4 className="text-xl font-display font-bold text-foreground">{card.force}</h4>
            <p className="text-xs text-muted-foreground mt-3">Toque para revelar</p>
          </div>
          {/* Verso */}
          <div className="absolute inset-0 rounded-2xl bg-card border border-border p-5 flex flex-col justify-center [transform:rotateY(180deg)] [backface-visibility:hidden]">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 mb-2">Definição</p>
            <p className="text-sm text-foreground mb-3 leading-snug">{card.def}</p>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 mb-1">Exemplo</p>
            <p className="text-sm text-muted-foreground leading-snug">{card.ex}</p>
          </div>
        </motion.div>
      </div>

      {flipped && (
        <div>
          <p className="text-xs text-muted-foreground mb-1.5">Quanto lembrou?</p>
          <div className="grid grid-cols-5 gap-1">
            {[1, 2, 3, 4, 5].map((q) => (
              <button
                key={q}
                onClick={() => rate(q)}
                className="py-2 rounded-lg bg-secondary hover:bg-emerald-700 hover:text-white border border-border text-sm font-bold transition"
                aria-label={`Nota ${q}`}
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════
// 3) QUIZ ADAPTATIVO RECUPERATÓRIO
// ═══════════════════════════════════════════════════════════════════
const QUIZ = [
  { q: 'Qual força melhor descreve "agir diante do medo"?', opts: ['Bravura', 'Humor', 'Humildade'], a: 0 },
  { q: 'A virtude da Sabedoria inclui a força:', opts: ['Bondade', 'Curiosidade', 'Liderança'], a: 1 },
  { q: '"Reconhecer o bom do dia" está ligado a:', opts: ['Gratidão', 'Cidadania', 'Prudência'], a: 0 },
];

export const QuizExp: React.FC<ExpProps> = ({ onComplete, onPractice }) => {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const done = i >= QUIZ.length;
  const cur = !done ? QUIZ[i] : null;

  const pick = (n: number) => {
    if (picked !== null) return;
    setPicked(n);
    onPractice();
    if (n === cur!.a) setScore((s) => s + 1);
    setTimeout(() => {
      if (i + 1 >= QUIZ.length) {
        onComplete();
        setI(QUIZ.length);
      } else {
        setI(i + 1);
        setPicked(null);
      }
    }, 900);
  };

  if (done) {
    return (
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center py-6">
        <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-amber-500/20 border border-amber-500/40 mb-3">
          <Sparkles className="h-8 w-8 text-amber-600" />
        </div>
        <h4 className="text-2xl font-display font-bold">{score}/{QUIZ.length}</h4>
        <p className="text-sm text-muted-foreground mt-1">
          {score === QUIZ.length ? 'Maestria perfeita! 🌟' : score >= 2 ? 'Ótimo desempenho!' : 'Bom começo — pratique mais.'}
        </p>
        <Button size="sm" variant="outline" className="mt-3" onClick={() => { setI(0); setScore(0); setPicked(null); }}>
          <RotateCcw className="h-3 w-3 mr-1.5" /> Jogar de novo
        </Button>
      </motion.div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-between text-xs">
        <span className="text-muted-foreground">Pergunta {i + 1}/{QUIZ.length}</span>
        <span className="text-amber-600 font-bold">Pontos: {score}</span>
      </div>
      <Progress value={((i) / QUIZ.length) * 100} className="h-1.5" />
      <p className="text-base font-display font-semibold text-foreground py-2">{cur!.q}</p>
      <div className="space-y-2">
        {cur!.opts.map((o, k) => {
          const correct = picked !== null && k === cur!.a;
          const wrong = picked === k && k !== cur!.a;
          return (
            <button
              key={k}
              onClick={() => pick(k)}
              disabled={picked !== null}
              className={cn(
                'w-full text-left px-4 py-3 rounded-xl border text-sm transition',
                correct && 'bg-emerald-500/20 border-emerald-500 text-emerald-700 font-bold',
                wrong && 'bg-red-500/20 border-red-500 text-red-700',
                picked === null && 'bg-secondary border-border hover:border-amber-500/50 hover:bg-amber-500/10',
              )}
            >
              {o}
            </button>
          );
        })}
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════
// 4) CENÁRIOS INTERCALADOS
// ═══════════════════════════════════════════════════════════════════
const SCENARIOS = [
  { ctx: 'Um colega está sendo zoado no recreio. Você...', opts: ['Bravura', 'Inteligência Social', 'Imparcialidade'], a: 0, why: 'Bravura é agir diante do desconforto social para defender alguém.' },
  { ctx: 'Você não entendeu o conteúdo de matemática. Você...', opts: ['Curiosidade', 'Humildade', 'Persistência'], a: 1, why: 'Humildade é reconhecer o que não sabe e pedir ajuda.' },
  { ctx: 'Sua turma precisa de um líder pra trabalho em grupo. Você...', opts: ['Liderança', 'Bondade', 'Cidadania'], a: 0, why: 'Liderança é organizar e inspirar o coletivo.' },
];

export const ScenariosExp: React.FC<ExpProps> = ({ onComplete, onPractice }) => {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const cur = SCENARIOS[i];
  const done = i >= SCENARIOS.length;

  const pick = (n: number) => {
    if (picked !== null) return;
    setPicked(n);
    onPractice();
  };
  const next = () => {
    if (i + 1 >= SCENARIOS.length) {
      onComplete();
      setI(SCENARIOS.length);
    } else {
      setI(i + 1);
      setPicked(null);
    }
  };

  if (done)
    return (
      <div className="text-center py-6">
        <Sparkles className="h-10 w-10 text-rose-500 mx-auto mb-2" />
        <p className="font-display font-bold text-lg">Cenários concluídos!</p>
        <p className="text-sm text-muted-foreground mt-1">
          Você praticou transferência entre situações distintas — núcleo do interleaving.
        </p>
      </div>
    );

  return (
    <div className="space-y-3">
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>Cenário {i + 1}/{SCENARIOS.length}</span>
        <span className="text-rose-600 font-bold">Interleaving</span>
      </div>
      <div className="rounded-2xl bg-rose-500/10 border border-rose-500/30 p-4">
        <p className="text-sm text-foreground italic">"{cur.ctx}"</p>
      </div>
      <div className="grid gap-2">
        {cur.opts.map((o, k) => (
          <button
            key={k}
            onClick={() => pick(k)}
            disabled={picked !== null}
            className={cn(
              'text-left px-4 py-2.5 rounded-xl border text-sm transition',
              picked !== null && k === cur.a && 'bg-emerald-500/20 border-emerald-500 font-bold',
              picked === k && k !== cur.a && 'bg-red-500/15 border-red-500',
              picked === null && 'bg-secondary border-border hover:border-rose-500/50',
            )}
          >
            {o}
          </button>
        ))}
      </div>
      {picked !== null && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-xl bg-secondary/60 border border-border p-3 text-xs">
          <strong>Por quê:</strong> {cur.why}
          <Button size="sm" className="w-full mt-2" onClick={next}>
            {i + 1 >= SCENARIOS.length ? 'Concluir' : 'Próximo cenário'} <ChevronRight className="h-3 w-3 ml-1" />
          </Button>
        </motion.div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════
// 5) EXEMPLOS GUIADOS → FADING
// ═══════════════════════════════════════════════════════════════════
const FADING_STEPS = [
  { label: '100% Guiado', cue: 'AlegrIA: "Hoje vou agradecer 3 pessoas. Primeira: minha mãe — pelo café da manhã."', input: false },
  { label: '70% Pistas', cue: 'Agora você. Diga 1 pessoa e o motivo (a AlegrIA completa).', input: true, placeholder: 'Quem você quer agradecer? Ex: meu professor por...' },
  { label: '30% Pistas', cue: 'Sozinho. Pense em 1 pessoa hoje e escreva 1 frase de agradecimento.', input: true, placeholder: 'Escreva sua frase de gratidão...' },
  { label: '0% — Autonomia', cue: '✅ Você dominou o protocolo. Aplique amanhã na vida real.', input: false },
];

export const WorkedExp: React.FC<ExpProps> = ({ onComplete, onPractice }) => {
  const [step, setStep] = useState(0);
  const [txt, setTxt] = useState('');
  const cur = FADING_STEPS[step];

  const advance = () => {
    onPractice();
    setTxt('');
    if (step + 1 >= FADING_STEPS.length) onComplete();
    else setStep(step + 1);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-yellow-600">{cur.label}</span>
        <span className="text-muted-foreground">Etapa {step + 1}/{FADING_STEPS.length}</span>
      </div>
      <Progress value={((step + 1) / FADING_STEPS.length) * 100} className="h-1.5" />
      <div className="rounded-2xl bg-yellow-500/10 border border-yellow-500/30 p-4">
        <Lightbulb className="h-5 w-5 text-yellow-600 mb-2" />
        <p className="text-sm text-foreground leading-relaxed">{cur.cue}</p>
      </div>
      {cur.input && (
        <textarea
          value={txt}
          onChange={(e) => setTxt(e.target.value)}
          placeholder={cur.placeholder}
          rows={3}
          className="w-full rounded-xl bg-secondary/60 border border-border/50 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500/40"
        />
      )}
      <Button onClick={advance} disabled={cur.input && txt.trim().length < 3} className="w-full bg-gradient-to-r from-yellow-500 to-amber-500 text-slate-950">
        {step + 1 >= FADING_STEPS.length ? 'Concluir treino' : 'Avançar'} <ChevronRight className="h-3 w-3 ml-1" />
      </Button>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════
// 6) STORYTELLING ELABORATIVO — 3 atos
// ═══════════════════════════════════════════════════════════════════
export const StoryExp: React.FC<ExpProps> = ({ onComplete, onPractice }) => {
  const [force, setForce] = useState('Bravura');
  const [acts, setActs] = useState({ cenario: '', acao: '', impacto: '' });
  const valid = acts.cenario.length > 5 && acts.acao.length > 5 && acts.impacto.length > 5;

  return (
    <div className="space-y-3">
      <div>
        <label className="text-xs font-bold text-violet-600 uppercase">Sua força</label>
        <select
          value={force}
          onChange={(e) => setForce(e.target.value)}
          className="w-full mt-1 rounded-xl bg-secondary/60 border border-border/50 p-2 text-sm"
        >
          {VIA_24.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      {(['cenario', 'acao', 'impacto'] as const).map((k, idx) => (
        <div key={k}>
          <label className="text-xs font-bold uppercase text-muted-foreground">
            Ato {idx + 1} · {k === 'cenario' ? 'Cenário' : k === 'acao' ? 'Ação' : 'Impacto'}
          </label>
          <textarea
            value={acts[k]}
            onChange={(e) => { setActs({ ...acts, [k]: e.target.value }); onPractice(); }}
            rows={2}
            placeholder={
              k === 'cenario' ? 'Onde estava e o que acontecia?' :
              k === 'acao' ? `Como você ativou a força "${force}"?` :
              'O que mudou em você ou nos outros?'
            }
            className="w-full mt-1 rounded-xl bg-secondary/60 border border-border/50 p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/40"
          />
        </div>
      ))}
      <Button
        disabled={!valid}
        onClick={onComplete}
        className="w-full bg-gradient-to-r from-violet-700 to-fuchsia-700 text-white"
      >
        <BookMarked className="h-4 w-4 mr-2" /> Selar minha história
      </Button>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════
// 7) MAPA MENTAL DUAL-CODING — SVG interativo
// ═══════════════════════════════════════════════════════════════════
const ICON_FOR: Record<string, string> = {
  Gratidão: '🙏', Bravura: '🦁', Curiosidade: '🔭', Bondade: '💗', Liderança: '🚩',
  Criatividade: '🎨', Humor: '😄', Esperança: '🌅', Sabedoria: '🦉',
  Persistência: '🧗', Honestidade: '🪞', Amor: '❤️', Cidadania: '🤝',
};

export const MindMapExp: React.FC<ExpProps> = ({ onComplete, onPractice }) => {
  const [nodes, setNodes] = useState<string[]>([]);
  const toggle = (s: string) => {
    setNodes((n) => {
      if (n.includes(s)) return n.filter((x) => x !== s);
      if (n.length >= 5) return n;
      const next = [...n, s];
      onPractice();
      if (next.length === 5) setTimeout(onComplete, 200);
      return next;
    });
  };

  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">
        Toque até 5 forças. Elas se conectarão ao seu núcleo <strong>"Eu"</strong>.
      </p>
      <div className="relative h-64 rounded-2xl bg-gradient-to-br from-cyan-500/10 to-sky-500/5 border border-cyan-500/30 overflow-hidden">
        <svg viewBox="0 0 320 240" className="w-full h-full">
          {/* Linhas conectando */}
          {nodes.map((s, i) => {
            const angle = (i / nodes.length) * Math.PI * 2 - Math.PI / 2;
            const x = 160 + Math.cos(angle) * 80;
            const y = 120 + Math.sin(angle) * 80;
            return (
              <line key={s}
                x1="160" y1="120" x2={x} y2={y}
                stroke="hsl(var(--primary))" strokeWidth="1.5" strokeOpacity="0.5"
                strokeDasharray="3 3"
              >
                <animate attributeName="stroke-dashoffset" from="6" to="0" dur="1s" repeatCount="indefinite" />
              </line>
            );
          })}
          {/* Núcleo */}
          <circle cx="160" cy="120" r="28" fill="hsl(var(--primary))" />
          <text x="160" y="125" textAnchor="middle" fill="white" fontWeight="bold" fontSize="14">EU</text>
          {/* Nós satélites */}
          {nodes.map((s, i) => {
            const angle = (i / nodes.length) * Math.PI * 2 - Math.PI / 2;
            const x = 160 + Math.cos(angle) * 80;
            const y = 120 + Math.sin(angle) * 80;
            return (
              <g key={s}>
                <circle cx={x} cy={y} r="20" fill="white" stroke="hsl(var(--primary))" strokeWidth="2" />
                <text x={x} y={y + 5} textAnchor="middle" fontSize="16">{ICON_FOR[s] || '✨'}</text>
              </g>
            );
          })}
        </svg>
        {nodes.length === 0 && (
          <p className="absolute inset-0 flex items-center justify-center text-xs text-muted-foreground pointer-events-none">
            Selecione forças abaixo →
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {Object.keys(ICON_FOR).map((s) => {
          const on = nodes.includes(s);
          return (
            <button
              key={s}
              onClick={() => toggle(s)}
              className={cn(
                'text-xs px-2.5 py-1 rounded-full border transition',
                on ? 'bg-cyan-500 text-slate-950 border-cyan-500' : 'bg-secondary border-border hover:border-cyan-500/40',
              )}
            >
              {ICON_FOR[s]} {s}
            </button>
          );
        })}
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════
// 8) DIÁRIO DE METAFORÇAS — timer 60s + WWW
// ═══════════════════════════════════════════════════════════════════
export const JournalExp: React.FC<ExpProps> = ({ onComplete, onPractice }) => {
  const [running, setRunning] = useState(false);
  const [left, setLeft] = useState(60);
  const [txt, setTxt] = useState('');
  const ref = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!running) return;
    ref.current = setInterval(() => {
      setLeft((l) => {
        if (l <= 1) {
          clearInterval(ref.current!);
          setRunning(false);
          return 0;
        }
        return l - 1;
      });
    }, 1000);
    return () => { if (ref.current) clearInterval(ref.current); };
  }, [running]);

  const finish = () => { onPractice(); onComplete(); };

  return (
    <div className="space-y-3">
      <div className="rounded-2xl bg-blue-500/10 border border-blue-500/30 p-4 text-center">
        <div className="relative inline-flex items-center justify-center h-20 w-20 rounded-full bg-background border-2 border-blue-500/40">
          <span className="text-2xl font-display font-bold text-blue-600">{left}</span>
          {running && <span className="absolute inset-0 rounded-full border-2 border-blue-500 animate-[pulseRing_1.2s_ease-out_infinite]" />}
        </div>
        <p className="text-xs text-muted-foreground mt-2">segundos para refletir</p>
        {!running && left === 60 && (
          <Button size="sm" className="mt-2 bg-blue-500 text-slate-950" onClick={() => setRunning(true)}>
            Iniciar 60s
          </Button>
        )}
      </div>
      <div className="space-y-2">
        <p className="text-xs font-bold text-blue-600 uppercase">Qual força brilhou hoje?</p>
        <textarea
          rows={3}
          value={txt}
          onChange={(e) => setTxt(e.target.value)}
          placeholder="Ex: Usei Bondade no recreio quando..."
          className="w-full rounded-xl bg-secondary/60 border border-border/50 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40"
        />
      </div>
      <Button onClick={finish} disabled={txt.trim().length < 8} className="w-full bg-blue-500 text-slate-950">
        <Heart className="h-4 w-4 mr-2" /> Selar reflexão (+40 XP)
      </Button>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════
// 9) DESAFIO 21 DIAS — calendário + microdesafio
// ═══════════════════════════════════════════════════════════════════
const MICRO = [
  'Anote 3 coisas pelas quais é grato.', 'Faça 1 elogio sincero a alguém.',
  'Pergunte algo curioso a um colega.', 'Ouça alguém sem interromper por 2 min.',
  'Faça uma pequena gentileza anônima.', 'Resolva 1 tarefa que vinha adiando.',
  'Conte uma piada e provoque um sorriso.', 'Aprecie um detalhe da natureza por 1 min.',
  'Escreva 1 frase de esperança no espelho.', 'Peça desculpas por algo pequeno.',
  'Lidere uma decisão em grupo hoje.', 'Defenda quem está sendo excluído.',
  'Reflita sobre o que aprendeu hoje.', 'Faça algo fora da zona de conforto.',
  'Compartilhe um livro/vídeo que gostou.', 'Medite por 3 minutos em silêncio.',
  'Ofereça ajuda sem ser pedido.', 'Crie algo com as mãos.',
  'Agradeça a um professor.', 'Escreva uma carta para você mesmo daqui 1 ano.',
  '🏆 Revise os 21 dias e celebre.',
];

export const ChallengeExp: React.FC<ExpProps> = ({ onComplete, onPractice }) => {
  const [done, setDone] = useState<boolean[]>(() => Array(21).fill(false));
  const total = done.filter(Boolean).length;
  const today = done.findIndex((d) => !d);

  const toggle = (i: number) => {
    setDone((d) => {
      const copy = [...d];
      copy[i] = !copy[i];
      onPractice();
      if (copy.every(Boolean)) setTimeout(onComplete, 400);
      return copy;
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">Progresso</span>
        <span className="text-sm font-bold text-red-600">{total}/21 dias</span>
      </div>
      <Progress value={(total / 21) * 100} className="h-2" />

      {today >= 0 && today < 21 && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-gradient-to-br from-red-500/15 to-orange-500/10 border border-red-500/30 p-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <Flame className="h-5 w-5 text-red-500" />
            <span className="text-xs font-bold uppercase tracking-wider text-red-600">
              Dia {today + 1} · Microdesafio
            </span>
          </div>
          <p className="text-sm text-foreground leading-relaxed">{MICRO[today]}</p>
          <Button size="sm" className="mt-3 bg-red-500 text-slate-950" onClick={() => toggle(today)}>
            <Check className="h-3 w-3 mr-1.5" /> Feito hoje
          </Button>
        </motion.div>
      )}

      <div className="grid grid-cols-7 gap-1.5">
        {done.map((d, i) => (
          <button
            key={i}
            onClick={() => toggle(i)}
            aria-label={`Dia ${i + 1}`}
            className={cn(
              'aspect-square rounded-lg text-[10px] font-bold border transition flex items-center justify-center',
              d
                ? 'bg-red-500 text-slate-950 border-red-500 shadow-sm shadow-red-500/40'
                : i === today
                  ? 'bg-red-500/10 border-red-500/50 text-red-600 animate-pulse'
                  : 'bg-secondary border-border text-muted-foreground hover:border-red-500/30',
            )}
          >
            {d ? <Check className="h-3 w-3" /> : i + 1}
          </button>
        ))}
      </div>
    </div>
  );
};

// ─── Registry ──────────────────────────────────────────────────────
export const EXPERIENCE_MAP = {
  signature: SignatureExp,
  spacedrep: SpacedRepExp,
  quiz: QuizExp,
  scenarios: ScenariosExp,
  worked: WorkedExp,
  story: StoryExp,
  mindmap: MindMapExp,
  journal: JournalExp,
  challenge: ChallengeExp,
} as const;
