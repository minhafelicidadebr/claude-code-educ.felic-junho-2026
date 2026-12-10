/**
 * VIACharacterStrengthsSection
 * ----------------------------
 * Seção "Aprendizagem" no Dashboard — VIA Caráter e Virtudes.
 *
 * Funcionalidades:
 *  1. Apresentação estratégica (Peterson & Seligman, 2004).
 *  2. Mapa interativo das 6 virtudes + 24 forças.
 *  3. Mini-jogo "Descubra sua Virtude Dominante" (3 perguntas) com
 *     animação celebratória (confetes) ao concluir.
 *  4. Trilha de Práticas — micro-ações para fortalecer cada virtude.
 *  5. Chat AlegrIA contextualizado (chama wwp-alegria-chat com
 *     driverSlug="via-character-strengths").
 *
 * Design tokens semânticos · WCAG AAA · animações com framer-motion.
 */
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen, Shield, Heart, Scale, Anchor, Star, Sparkles, ArrowRight,
  Play, Trophy, Lightbulb, MessageCircle, X, Send, Loader2, RefreshCw,
  CheckCircle2, Compass, Award,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { VIA_VIRTUES, VIA_QUESTIONS } from '@/lib/via-data';
import { getFunctionsBaseUrl } from '@/integrations/supabase/client';
import { CelebrationParticles } from '@/components/checkin/CelebrationParticles';
import { useReducedMotion } from '@/hooks/useReducedMotion';

// ─── Ícones por virtude ───
const VIRTUE_ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  sabedoria: BookOpen,
  coragem: Shield,
  humanidade: Heart,
  justica: Scale,
  temperanca: Anchor,
  transcendencia: Star,
};

// ─── Mini-quiz: 6 perguntas selecionadas (uma por virtude) ───
const MINI_QUIZ = [
  { id: 'q1', text: 'Quando vejo um problema novo, sinto vontade de explorá-lo a fundo.', virtueId: 'sabedoria' },
  { id: 'q2', text: 'Defendo o que acredito mesmo diante de pressão social.', virtueId: 'coragem' },
  { id: 'q3', text: 'Percebo facilmente quando alguém precisa de ajuda emocional.', virtueId: 'humanidade' },
  { id: 'q4', text: 'Gosto de organizar pessoas em torno de objetivos comuns e justos.', virtueId: 'justica' },
  { id: 'q5', text: 'Penso nas consequências antes de agir por impulso.', virtueId: 'temperanca' },
  { id: 'q6', text: 'Costumo me emocionar com a beleza da natureza, arte ou um gesto humano.', virtueId: 'transcendencia' },
];

// ─── Práticas-trilha por virtude (baseadas em literatura VIA) ───
const PRACTICE_TRAIL: Record<string, { title: string; description: string; xp: number }[]> = {
  sabedoria: [
    { title: 'Pergunta do dia', description: 'Faça 1 pergunta nova hoje a alguém que admira.', xp: 15 },
    { title: 'Leitura curiosa', description: '10 minutos sobre um tema que você desconhece.', xp: 20 },
    { title: 'Diário de aprendizado', description: 'Anote 3 coisas novas que descobriu hoje.', xp: 25 },
  ],
  coragem: [
    { title: 'Verdade gentil', description: 'Diga uma verdade difícil com respeito a um colega.', xp: 30 },
    { title: 'Pequeno desconforto', description: 'Faça 1 coisa que você vinha adiando por medo.', xp: 35 },
    { title: 'Compromisso público', description: 'Anuncie uma meta para 3 pessoas e pratique-a.', xp: 40 },
  ],
  humanidade: [
    { title: 'Escuta ativa', description: 'Ouça alguém por 5 min sem interromper nem sugerir.', xp: 20 },
    { title: 'Gesto inesperado', description: 'Faça um favor anônimo a um colega de turma.', xp: 25 },
    { title: 'Carta de cuidado', description: 'Escreva um bilhete de apoio a quem está difícil.', xp: 30 },
  ],
  justica: [
    { title: 'Voz para quem não tem', description: 'Defenda uma ideia de alguém invisibilizado.', xp: 25 },
    { title: 'Acordo coletivo', description: 'Lidere um pequeno combinado de turma com 3 regras.', xp: 35 },
    { title: 'Projeto ODS', description: 'Inicie 1 projeto local conectado aos ODS da ONU.', xp: 50 },
  ],
  temperanca: [
    { title: 'Pausa de 90 segundos', description: 'Respiração 4-4-6 antes de uma decisão difícil.', xp: 15 },
    { title: 'Perdão escrito', description: 'Escreva (sem enviar) uma carta a quem te magoou.', xp: 30 },
    { title: 'Desconexão consciente', description: '1h sem tela com foco em uma só atividade.', xp: 20 },
  ],
  transcendencia: [
    { title: 'Diário de gratidão', description: 'Liste 3 coisas pelas quais é grato — específicas.', xp: 15 },
    { title: 'Caça à beleza', description: 'Fotografe 3 belezas pequenas do seu dia.', xp: 20 },
    { title: 'Propósito em 1 frase', description: 'Escreva sua intenção para o trimestre.', xp: 30 },
  ],
};

// ============================================================
// MINI CHATBOT — anti-alucinação (chama wwp-alegria-chat)
// ============================================================
type ChatMsg = { role: 'user' | 'assistant'; content: string };

const VIA_FAQ = [
  'O que é o VIA Character Strengths?',
  'Como descobrir minhas forças principais?',
  'Como usar minhas forças no dia a dia da escola?',
  'Qual a diferença entre forças e talentos?',
];

const VIAChatPanel: React.FC<{ open: boolean; onClose: () => void; suggestedVirtue?: string }> = ({
  open, onClose, suggestedVirtue,
}) => {
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'assistant',
      content:
        'Oi! 🌱 Sou a **AlegrIA** e vou te ajudar a explorar suas **forças de caráter (VIA)**. Pergunte sobre as 6 virtudes, como aplicar suas forças na escola ou em projetos — sempre com base em ciência (Peterson & Seligman).',
    },
  ]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, streaming]);

  const send = async (text: string) => {
    const t = text.trim();
    if (!t || streaming) return;
    const userMsg: ChatMsg = { role: 'user', content: t };
    setMessages((p) => [...p, userMsg]);
    setInput('');
    setStreaming(true);

    let buf = '';
    const upsert = (chunk: string) => {
      buf += chunk;
      setMessages((p) => {
        const last = p[p.length - 1];
        if (last?.role === 'assistant' && p.length > messages.length + 1) {
          return p.map((m, i) => (i === p.length - 1 ? { ...m, content: buf } : m));
        }
        return [...p, { role: 'assistant', content: buf }];
      });
    };

    try {
      const url = `${getFunctionsBaseUrl()}/wwp-alegria-chat`;
      const resp = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          messages: [...messages, userMsg].map((m) => ({ role: m.role, content: m.content })),
          driverSlug: 'via-character-strengths',
          driverNamePt: 'Forças de Caráter e Virtudes (VIA)',
          whyItMatters:
            'O VIA é o inventário científico de 24 forças e 6 virtudes (Peterson & Seligman, 2004), com adaptação para adolescentes (Park & Peterson, 2006). Conhecer e usar as forças principais ("signature strengths") está associado a maior bem-estar, engajamento escolar e resiliência. Foco pedagógico, comunidade escolar, PT-BR.',
          evidences: [
            { title: 'Character Strengths and Virtues: A Handbook and Classification', author: 'Peterson & Seligman', year: 2004 },
            { title: 'Moral competence and character strengths among adolescents', author: 'Park & Peterson', year: 2006 },
            { title: 'Technical report: The VIA Assessment Suite for Adults', author: 'McGrath, R. E.', year: 2019 },
          ],
        }),
      });

      if (!resp.ok || !resp.body) {
        upsert('\n\nDesculpe, não consegui responder agora 🌱 Tente em alguns segundos.');
        return;
      }
      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let bufLine = '';
      let done = false;
      while (!done) {
        const { value, done: d } = await reader.read();
        if (d) break;
        bufLine += decoder.decode(value, { stream: true });
        let nl: number;
        while ((nl = bufLine.indexOf('\n')) !== -1) {
          let line = bufLine.slice(0, nl);
          bufLine = bufLine.slice(nl + 1);
          if (line.endsWith('\r')) line = line.slice(0, -1);
          if (!line.startsWith('data: ')) continue;
          const json = line.slice(6).trim();
          if (json === '[DONE]') { done = true; break; }
          try {
            const parsed = JSON.parse(json);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) upsert(delta);
          } catch {
            bufLine = line + '\n' + bufLine;
            break;
          }
        }
      }
    } catch (e) {
      console.error(e);
      upsert('\n\nFalha de rede. Tente novamente 🌱');
    } finally {
      setStreaming(false);
    }
  };

  // Pergunta inicial sugerida ao abrir após o quiz
  useEffect(() => {
    if (open && suggestedVirtue && messages.length === 1) {
      const virtue = VIA_VIRTUES.find((v) => v.id === suggestedVirtue);
      if (virtue) {
        setMessages((p) => [
          ...p,
          { role: 'assistant', content: `Notei que sua virtude dominante apontou para **${virtue.name}** ✨ Quer que eu sugira 3 práticas escolares para fortalecê-la?` },
        ]);
      }
    }
  }, [open, suggestedVirtue]);

  if (!open) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      className="fixed bottom-5 right-5 z-50 w-[min(380px,92vw)] h-[min(560px,80vh)] flex flex-col rounded-3xl bg-card/95 backdrop-blur-2xl border border-border/60 shadow-2xl shadow-primary/20 overflow-hidden"
      role="dialog"
      aria-label="Chat AlegrIA - VIA"
    >
      <div className="p-3 border-b border-border/50 bg-gradient-to-br from-primary/15 to-accent/10 flex items-center gap-2">
        <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground">
          <Sparkles className="h-4 w-4" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-sm">AlegrIA · Forças VIA</p>
          <p className="text-[10px] text-muted-foreground">Treinada em Peterson & Seligman</p>
        </div>
        <button onClick={onClose} className="h-8 w-8 rounded-full hover:bg-secondary flex items-center justify-center">
          <X className="h-4 w-4" />
        </button>
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-3 text-sm">
        {messages.map((m, i) => (
          <div key={i} className={cn('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
            <div
              className={cn(
                'max-w-[88%] rounded-2xl px-3 py-2 whitespace-pre-wrap leading-relaxed',
                m.role === 'user'
                  ? 'bg-primary text-primary-foreground rounded-br-sm'
                  : 'bg-secondary/70 text-foreground border border-border/40 rounded-bl-sm'
              )}
              dangerouslySetInnerHTML={{
                __html: m.content
                  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
                  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>'),
              }}
            />
          </div>
        ))}
        {streaming && (
          <div className="flex justify-start">
            <div className="bg-secondary/70 rounded-2xl rounded-bl-sm px-3 py-2 border border-border/40">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
            </div>
          </div>
        )}
      </div>
      {messages.length <= 2 && (
        <div className="px-3 pb-2 flex flex-wrap gap-1.5">
          {VIA_FAQ.map((q) => (
            <button
              key={q}
              onClick={() => send(q)}
              disabled={streaming}
              className="text-[10px] px-2 py-1 rounded-full bg-secondary hover:bg-primary/15 border border-border/50 text-muted-foreground hover:text-foreground transition disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>
      )}
      <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="p-3 border-t border-border/50 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={streaming}
          placeholder="Pergunte sobre suas forças..."
          className="flex-1 rounded-xl bg-secondary/60 border border-border/50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
        />
        <Button type="submit" size="icon" aria-label="Enviar mensagem" disabled={!input.trim() || streaming} className="bg-gradient-to-br from-primary to-accent">
          {streaming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </Button>
      </form>
    </motion.div>
  );
};

// ============================================================
// COMPONENTE PRINCIPAL
// ============================================================
export const VIACharacterStrengthsSection: React.FC = () => {
  const reduced = useReducedMotion();
  const [activeVirtue, setActiveVirtue] = useState<string>('sabedoria');
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizStep, setQuizStep] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizResult, setQuizResult] = useState<string | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  const handleAnswer = (val: number) => {
    const q = MINI_QUIZ[quizStep];
    const next = { ...quizAnswers, [q.id]: val };
    setQuizAnswers(next);
    if (quizStep < MINI_QUIZ.length - 1) {
      setQuizStep((s) => s + 1);
    } else {
      // calc top virtue
      const scores: Record<string, number> = {};
      MINI_QUIZ.forEach((mq) => {
        scores[mq.virtueId] = (scores[mq.virtueId] || 0) + (next[mq.id] || 0);
      });
      const top = Object.entries(scores).sort((a, b) => b[1] - a[1])[0]?.[0] || 'sabedoria';
      setQuizResult(top);
      setActiveVirtue(top);
      setCelebrate(true);
      setTimeout(() => setCelebrate(false), 2500);
    }
  };

  const resetQuiz = () => {
    setQuizStep(0);
    setQuizAnswers({});
    setQuizResult(null);
  };

  const currentVirtue = useMemo(
    () => VIA_VIRTUES.find((v) => v.id === activeVirtue) || VIA_VIRTUES[0],
    [activeVirtue]
  );
  const practices = PRACTICE_TRAIL[activeVirtue] || [];

  return (
    <section aria-labelledby="via-heading" className="relative">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 px-1">
        <div className="flex items-center gap-2">
          <h2 id="via-heading" className="text-lg font-bold text-foreground font-display">
            Aprendizagem · VIA Caráter e Virtudes
          </h2>
        </div>
        <span className="text-[10px] font-bold text-muted-foreground bg-secondary border border-border px-2 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
          <Sparkles className="h-3 w-3 text-primary" /> Novo
        </span>
      </div>

      {/* Hero Card — Apresentação Estratégica */}
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="relative overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-card via-card to-primary/[0.04] p-6 md:p-8 mb-5"
      >
        <div className="absolute -top-20 -right-20 h-60 w-60 rounded-full bg-primary/10 blur-[80px]" />
        <div className="absolute -bottom-20 -left-20 h-60 w-60 rounded-full bg-accent/10 blur-[80px]" />

        <div className="relative grid md:grid-cols-[1.4fr_1fr] gap-6 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-[10px] font-bold uppercase tracking-[0.18em] text-primary mb-3">
              <Compass className="h-3 w-3" />
              Psicologia Positiva · Peterson & Seligman
            </div>
            <h3 className="font-display text-2xl md:text-3xl font-bold leading-tight text-foreground">
              Descubra suas{' '}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent italic">
                forças assinatura
              </span>
              .
            </h3>
            <p className="mt-3 text-sm md:text-base text-muted-foreground leading-relaxed">
              O <strong className="text-foreground">VIA Character Strengths</strong> é o inventário científico
              mais validado do mundo — <strong className="text-foreground">24 forças</strong> organizadas em{' '}
              <strong className="text-foreground">6 virtudes universais</strong>, identificadas em mais de{' '}
              <strong className="text-foreground">50 culturas</strong>. Usar suas forças principais aumenta
              bem-estar, engajamento escolar e senso de propósito [Park & Peterson, 2006].
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button
                onClick={() => { resetQuiz(); setQuizOpen(true); }}
                className="bg-gradient-to-r from-primary to-accent hover:brightness-95 group"
              >
                <Play className="mr-2 h-4 w-4" />
                Jogar "Descubra sua Virtude"
                <Sparkles className="ml-2 h-4 w-4 group-hover:rotate-12 transition-transform" />
              </Button>
              <Button variant="outline" onClick={() => setChatOpen(true)}>
                <MessageCircle className="mr-2 h-4 w-4" />
                Conversar com AlegrIA
              </Button>
            </div>
          </div>

          {/* Mini-stats */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { v: '24', l: 'Forças' },
              { v: '6', l: 'Virtudes' },
              { v: '50+', l: 'Culturas' },
            ].map((s) => (
              <div key={s.l} className="rounded-xl border border-border/50 bg-background/60 p-3 text-center backdrop-blur">
                <div className="font-display text-2xl font-bold bg-gradient-to-br from-primary to-accent bg-clip-text text-transparent">
                  {s.v}
                </div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mt-1">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Mapa interativo das 6 virtudes */}
      <div className="grid md:grid-cols-2 gap-5 mb-5">
        {/* Virtude Selector */}
        <div className="rounded-3xl border border-border/60 bg-card/70 p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground mb-3 flex items-center gap-1.5">
            <Lightbulb className="h-3 w-3 text-primary" /> Mapa das 6 Virtudes
          </p>
          <div className="grid grid-cols-2 gap-2">
            {VIA_VIRTUES.map((v) => {
              const Icon = VIRTUE_ICON[v.id] || Star;
              const isActive = v.id === activeVirtue;
              return (
                <button
                  key={v.id}
                  onClick={() => setActiveVirtue(v.id)}
                  className={cn(
                    'group relative flex flex-col items-start gap-1.5 rounded-2xl p-3 text-left border transition-all',
                    isActive
                      ? 'bg-gradient-to-br from-primary/15 to-accent/10 border-primary/40 shadow-md'
                      : 'bg-background/40 border-border/50 hover:border-primary/30 hover:bg-background/70'
                  )}
                >
                  <div
                    className={cn(
                      'h-9 w-9 rounded-xl flex items-center justify-center transition-transform',
                      v.bgColor,
                      v.color,
                      isActive && 'scale-110'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="text-xs font-bold text-foreground leading-tight">{v.name}</div>
                  <div className="text-[10px] text-muted-foreground">{v.strengths.length} forças</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Detalhe da virtude selecionada */}
        <motion.div
          key={currentVirtue.id}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="rounded-3xl border border-border/60 bg-card/70 p-5"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className={cn('h-12 w-12 rounded-2xl flex items-center justify-center', currentVirtue.bgColor, currentVirtue.color)}>
              {React.createElement(VIRTUE_ICON[currentVirtue.id] || Star, { className: 'h-5 w-5' })}
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Virtude</p>
              <h4 className="font-display font-bold text-lg text-foreground">{currentVirtue.name}</h4>
            </div>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">{currentVirtue.description}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {currentVirtue.strengths.map((s) => (
              <span
                key={s.id}
                title={s.description}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-semibold border border-border/50 bg-background/50 hover:bg-primary/10 hover:border-primary/30 transition cursor-default"
              >
                <CheckCircle2 className="h-2.5 w-2.5 text-primary/70" />
                {s.name}
              </span>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Trilha de Práticas */}
      <div className="rounded-3xl border border-border/60 bg-gradient-to-br from-card to-secondary/30 p-5 md:p-6">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <div className={cn('h-9 w-9 rounded-xl flex items-center justify-center', currentVirtue.bgColor, currentVirtue.color)}>
              <Award className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Trilha de fortalecimento</p>
              <h4 className="font-display font-bold text-base text-foreground">
                Práticas para {currentVirtue.name}
              </h4>
            </div>
          </div>
          <span className="text-[10px] font-mono text-muted-foreground">
            +{practices.reduce((a, b) => a + b.xp, 0)} XP total
          </span>
        </div>

        <div className="grid md:grid-cols-3 gap-3">
          {practices.map((p, i) => (
            <motion.div
              key={p.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              className="group rounded-2xl border border-border/50 bg-background/50 hover:bg-background/80 hover:border-primary/30 hover:-translate-y-0.5 transition-all p-4"
            >
              <div className="flex items-start justify-between mb-2">
                <span className="inline-flex items-center justify-center h-7 w-7 rounded-lg bg-primary/10 text-primary text-xs font-bold">
                  {i + 1}
                </span>
                <span className="text-[10px] font-bold text-xp bg-xp/10 px-1.5 py-0.5 rounded">+{p.xp} XP</span>
              </div>
              <h5 className="font-bold text-sm text-foreground">{p.title}</h5>
              <p className="text-xs text-muted-foreground leading-relaxed mt-1">{p.description}</p>
              <button className="mt-3 text-[11px] font-bold text-primary inline-flex items-center gap-1 group-hover:gap-2 transition-all">
                Praticar hoje <ArrowRight className="h-3 w-3" />
              </button>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ============= QUIZ MODAL ============= */}
      <AnimatePresence>
        {quizOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setQuizOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.92, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 20 }}
              transition={{ type: 'spring', stiffness: 240, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-3xl bg-card border border-border/60 p-6 shadow-2xl"
            >
              {celebrate && <CelebrationParticles />}

              <button
                onClick={() => setQuizOpen(false)}
                aria-label="Fechar"
                className="absolute top-3 right-3 h-8 w-8 rounded-full hover:bg-secondary flex items-center justify-center"
              >
                <X className="h-4 w-4" />
              </button>

              {!quizResult ? (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                      Pergunta {quizStep + 1} de {MINI_QUIZ.length}
                    </span>
                    <span className="text-[10px] font-mono text-muted-foreground">
                      VIA Mini-Survey
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden mb-5">
                    <motion.div
                      className="h-full bg-gradient-to-r from-primary to-accent"
                      initial={{ width: 0 }}
                      animate={{ width: `${((quizStep + 1) / MINI_QUIZ.length) * 100}%` }}
                    />
                  </div>
                  <p className="font-display text-lg md:text-xl font-bold text-foreground leading-snug mb-5">
                    {MINI_QUIZ[quizStep].text}
                  </p>
                  <div className="space-y-2">
                    {[
                      { v: 5, l: 'É exatamente como eu sou' },
                      { v: 4, l: 'Combina muito comigo' },
                      { v: 3, l: 'Em parte sim' },
                      { v: 2, l: 'Pouco a ver comigo' },
                      { v: 1, l: 'Não tem nada a ver' },
                    ].map((opt) => (
                      <button
                        key={opt.v}
                        onClick={() => handleAnswer(opt.v)}
                        className="w-full text-left px-4 py-3 rounded-xl border border-border/50 bg-background/40 hover:border-primary/40 hover:bg-primary/5 transition-all flex items-center justify-between group"
                      >
                        <span className="text-sm text-foreground">{opt.l}</span>
                        <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center">
                  <motion.div
                    initial={{ scale: 0, rotate: -45 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 200 }}
                    className={cn(
                      'mx-auto h-20 w-20 rounded-3xl flex items-center justify-center mb-4',
                      VIA_VIRTUES.find((v) => v.id === quizResult)?.bgColor,
                      VIA_VIRTUES.find((v) => v.id === quizResult)?.color
                    )}
                  >
                    {React.createElement(VIRTUE_ICON[quizResult] || Star, { className: 'h-9 w-9' })}
                  </motion.div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Sua virtude dominante
                  </p>
                  <h3 className="font-display text-3xl font-bold text-foreground mt-1">
                    {VIA_VIRTUES.find((v) => v.id === quizResult)?.name}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-3 leading-relaxed">
                    {VIA_VIRTUES.find((v) => v.id === quizResult)?.description}
                  </p>
                  <div className="mt-5 inline-flex items-center gap-2 px-3 py-2 rounded-full bg-xp/10 border border-xp/30 text-xp">
                    <Trophy className="h-4 w-4" />
                    <span className="text-xs font-bold">+50 XP · Descoberta inicial!</span>
                  </div>
                  <div className="mt-5 flex flex-col sm:flex-row gap-2">
                    <Button
                      onClick={() => { setQuizOpen(false); setChatOpen(true); }}
                      className="flex-1 bg-gradient-to-r from-primary to-accent hover:brightness-95"
                    >
                      <Sparkles className="mr-2 h-4 w-4" />
                      Falar com AlegrIA
                    </Button>
                    <Button variant="outline" onClick={resetQuiz}>
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Refazer
                    </Button>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-4">
                    Este é um mini-quiz pedagógico. O inventário VIA completo (24 forças) está disponível na sessão de diagnósticos.
                  </p>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat */}
      <AnimatePresence>
        {chatOpen && (
          <VIAChatPanel open={chatOpen} onClose={() => setChatOpen(false)} suggestedVirtue={quizResult || undefined} />
        )}
      </AnimatePresence>
    </section>
  );
};

export default VIACharacterStrengthsSection;
