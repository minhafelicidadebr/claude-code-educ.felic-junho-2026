/**
 * VIALearningLab
 * ──────────────
 * 9 funcionalidades premium de aprendizagem aplicada ao VIA Character Strengths.
 *
 * Comitê interdisciplinar (ToT):
 *  • Ciência do Aprendizado (Ebbinghaus, Karpicke, Bjork, Roediger, Dunlosky)
 *  • Psicologia Positiva (Peterson & Seligman, Niemiec, Lyubomirsky)
 *  • Neurociência da Felicidade (Davidson, Fredrickson, Lieberman)
 *  • Economia Comportamental (Kahneman, Thaler, Duckworth)
 *  • Educação Positiva (Seligman 2009, IPEN)
 *  • Filosofia da Felicidade (Aristóteles · eudaimonia)
 *  • UX/IX/Gamificação (Hamari, Csikszentmihalyi flow)
 *
 * Cada card abre um Dialog com:
 *  – Narrativa científica (porquê funciona)
 *  – Dinâmica passo-a-passo (como aplicar)
 *  – CTA "Conversar com AlegrIA" que envia prompt contextual
 */
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Repeat, Brain, Layers, Lightbulb, BookMarked, Network,
  Compass, Target, Telescope, Sparkles, ArrowRight, MessageCircle, X,
  Send, Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { useReducedMotion } from '@/hooks/useReducedMotion';

// ─── Tipo de uma funcionalidade ───
type LearningFeature = {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  badge: string;          // "Tier" ou método
  title: string;
  pitch: string;          // 1 frase de impacto
  science: string;        // base científica
  steps: string[];        // dinâmica passo-a-passo
  duration: string;       // tempo estimado
  xp: number;
  iaPrompt: string;       // prompt enviado à AlegrIA ao clicar CTA
  accent: string;         // classe tailwind p/ accent visual
};

// ─── As 9 funcionalidades ───
const FEATURES: LearningFeature[] = [
  {
    id: 'signature-strengths',
    icon: Compass,
    badge: 'Diagnóstico vivo',
    title: 'Bússola das Forças Assinatura',
    pitch: 'Identifique suas 5 forças principais e veja onde elas brilham na sua semana.',
    science:
      'Niemiec (2018) mostra que usar 1 força assinatura de modo novo a cada dia por 1 semana aumenta felicidade em até 6 meses (Seligman et al., 2005). É o protocolo mais validado da Psicologia Positiva.',
    steps: [
      'Selecione suas 5 forças mais "essenciais" no inventário VIA.',
      'Escolha 1 força por dia desta semana.',
      'Use-a de um jeito INÉDITO em sala, casa ou comunidade.',
      'Registre no Loop Semanal o que mudou no seu humor.',
    ],
    duration: '5 min/dia · 7 dias',
    xp: 70,
    iaPrompt:
      'AlegrIA, me ajude a ativar minhas 5 forças assinatura. Quais usos novos e criativos posso experimentar esta semana na escola e em casa?',
    accent: 'from-indigo-500/15 to-purple-500/10 border-indigo-500/30',
  },
  {
    id: 'spaced-repetition',
    icon: Repeat,
    badge: 'Memória durável',
    title: 'Repetição Espaçada das 24 Forças',
    pitch: 'Flashcards SM-2 que fixam definições e exemplos sem decorar.',
    science:
      'Ebbinghaus (1885) e Cepeda et al. (2008): revisar em intervalos crescentes (1d → 3d → 7d → 14d) gera retenção 200% maior que estudo massivo. Combinamos com o algoritmo SM-2 (SuperMemo).',
    steps: [
      'Receba 5 flashcards/dia (força + definição + exemplo).',
      'Avalie o quanto lembrou (1 a 5).',
      'O sistema reagenda os cards conforme sua memória.',
      'Em 21 dias, você domina as 24 forças.',
    ],
    duration: '3-5 min/dia',
    xp: 45,
    iaPrompt:
      'AlegrIA, me explique o que é a "Repetição Espaçada" e como ela vai me ajudar a memorizar as 24 forças VIA sem decorar. Me mostre um exemplo de flashcard.',
    accent: 'from-emerald-500/15 to-teal-500/10 border-emerald-500/30',
  },
  {
    id: 'retrieval-quiz',
    icon: Brain,
    badge: 'Testing effect',
    title: 'Quiz Adaptativo Recuperatório',
    pitch: 'Recuperar o conhecimento é mais poderoso do que reler.',
    science:
      'Karpicke & Roediger (2008): testes ativos produzem retenção 50% superior à releitura. O quiz adapta dificuldade ao seu desempenho (Vygotsky · ZDP).',
    steps: [
      'Responda 10 perguntas sobre as 6 virtudes.',
      'Cada erro vira oportunidade de "explicação AlegrIA".',
      'A próxima rodada foca nos pontos fracos.',
      'Receba um mapa de domínio ao final.',
    ],
    duration: '8 min',
    xp: 60,
    iaPrompt:
      'AlegrIA, me explique o "efeito do teste" (testing effect) e gere 3 perguntas-exemplo sobre as virtudes Coragem e Sabedoria para eu praticar.',
    accent: 'from-amber-500/15 to-orange-500/10 border-amber-500/30',
  },
  {
    id: 'interleaving',
    icon: Layers,
    badge: 'Aprendizado entrelaçado',
    title: 'Cenários Intercalados',
    pitch: 'Decida qual força usar em situações reais misturadas.',
    science:
      'Rohrer & Taylor (2007): intercalar conceitos durante a prática melhora transferência em 43%. Você desenvolve "desejável dificuldade" (Bjork).',
    steps: [
      'Receba 6 cenários escolares variados.',
      'Escolha qual força VIA melhor responde a cada um.',
      'Justifique sua escolha em 1 frase.',
      'Compare com a sugestão da AlegrIA + literatura.',
    ],
    duration: '10 min',
    xp: 80,
    iaPrompt:
      'AlegrIA, gere 1 cenário de conflito em sala de aula e me ajude a decidir entre usar Bravura, Inteligência Social ou Imparcialidade — explicando o porquê.',
    accent: 'from-rose-500/15 to-pink-500/10 border-rose-500/30',
  },
  {
    id: 'worked-examples',
    icon: Lightbulb,
    badge: 'Andaime cognitivo',
    title: 'Exemplos Guiados → Autonomia',
    pitch: 'Aprenda assistindo, depois execute sozinho (efeito fading).',
    science:
      'Sweller (1988 · Cognitive Load Theory) e Renkl (2002): observar exemplos completos antes de praticar reduz sobrecarga e acelera maestria. O suporte vai sumindo aos poucos.',
    steps: [
      'Veja a AlegrIA aplicar a força "Gratidão" passo a passo.',
      'Refaça o exercício com 70% de pistas.',
      'Repita com 30% de pistas.',
      'Faça sozinho e receba feedback.',
    ],
    duration: '12 min',
    xp: 75,
    iaPrompt:
      'AlegrIA, me mostre um exemplo completo de como praticar a força "Gratidão" durante 1 dia escolar, com narração passo a passo. Depois me proponha uma versão para eu fazer.',
    accent: 'from-yellow-500/15 to-amber-500/10 border-yellow-500/30',
  },
  {
    id: 'elaborative-story',
    icon: BookMarked,
    badge: 'Codificação elaborativa',
    title: 'Conte sua História de Força',
    pitch: 'Transforme 1 força VIA em narrativa pessoal memorável.',
    science:
      'Craik & Lockhart (1972): quanto mais profundo o processamento (significado, conexões), maior a retenção. Storytelling ativa córtex pré-frontal + amígdala (Zak, 2014).',
    steps: [
      'Escolha 1 força que mais ressoou com você.',
      'Lembre de 1 momento real em que ela apareceu.',
      'Escreva em 3 atos: cenário, ação, impacto.',
      'A AlegrIA refina e gera 1 imagem-símbolo da sua história.',
    ],
    duration: '15 min',
    xp: 90,
    iaPrompt:
      'AlegrIA, quero contar a história de uma vez em que usei a força "Bravura". Me ajude a estruturar em 3 atos (cenário, ação, impacto) e a refletir sobre o que aprendi.',
    accent: 'from-violet-500/15 to-fuchsia-500/10 border-violet-500/30',
  },
  {
    id: 'dual-coding',
    icon: Network,
    badge: 'Codificação dupla',
    title: 'Mapa Mental Visual',
    pitch: 'Conecte as 24 forças à sua vida com um mind map interativo.',
    science:
      'Paivio (1971): combinar texto + imagem ativa dois sistemas de memória, dobrando a retenção. Mind mapping (Buzan) acelera transferência criativa.',
    steps: [
      'Desenhe um nó central: "Eu".',
      'Conecte 5 forças assinatura como ramos principais.',
      'Adicione 2 contextos onde cada força aparece.',
      'Exporte como PDF/PNG e compartilhe com sua turma.',
    ],
    duration: '10 min',
    xp: 65,
    iaPrompt:
      'AlegrIA, me explique "Codificação Dupla" (Paivio) e me guie a criar um mapa mental conectando minhas forças VIA aos meus papéis (estudante, amigo, família).',
    accent: 'from-cyan-500/15 to-sky-500/10 border-cyan-500/30',
  },
  {
    id: 'metacognition',
    icon: Telescope,
    badge: 'Metacognição',
    title: 'Diário de Metaforças',
    pitch: 'Refletir sobre como você pensa amplifica o aprendizado em 30%.',
    science:
      'Flavell (1979) e Zimmerman (2002): a metacognição (pensar sobre o próprio pensar) é o preditor #1 de desempenho de longo prazo. Combinamos com "What-Worked-Well" (Seligman).',
    steps: [
      'Ao fim do dia, abra o diário (60 segundos).',
      'Responda: Qual força usei hoje? Onde brilhou?',
      'Avalie de 1 a 5 o quanto foi natural.',
      'Defina 1 micro-experimento para amanhã.',
    ],
    duration: '2 min/dia',
    xp: 40,
    iaPrompt:
      'AlegrIA, me explique o que é metacognição e por que vale a pena escrever um diário curto sobre minhas forças. Me dê 3 perguntas-guia para começar hoje.',
    accent: 'from-blue-500/15 to-indigo-500/10 border-blue-500/30',
  },
  {
    id: 'deliberate-practice',
    icon: Target,
    badge: 'Prática deliberada',
    title: 'Desafio 21 Dias · Forja de Força',
    pitch: 'Plano deliberado para transformar 1 força latente em assinatura.',
    science:
      'Ericsson (1993) e Duckworth (2016): maestria exige prática deliberada — focada, fora da zona de conforto, com feedback. 21 dias é o limiar de plasticidade comportamental (Lally et al., 2010).',
    steps: [
      'Escolha 1 força em que quer crescer (não a mais forte).',
      'Receba 1 microdesafio personalizado por dia.',
      'Faça check-in noturno (1 toque + 1 emoji).',
      'No dia 21, AlegrIA gera seu relatório de evolução.',
    ],
    duration: '5 min/dia · 21 dias',
    xp: 210,
    iaPrompt:
      'AlegrIA, quero forjar a força "Perseverança" em 21 dias. Monte um plano de prática deliberada com 1 microdesafio por dia, progressivo, com check-ins curtos.',
    accent: 'from-red-500/15 to-orange-500/10 border-red-500/30',
  },
];

// ─── Mini chatbot inline (reutiliza wwp-alegria-chat) ───
type ChatMsg = { role: 'user' | 'assistant'; content: string };

const LabAIPanel: React.FC<{
  open: boolean;
  onClose: () => void;
  feature: LearningFeature | null;
}> = ({ open, onClose, feature }) => {
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (open && feature) {
      setMessages([
        {
          role: 'assistant',
          content: `Pronta para o módulo **${feature.title}** 🌱 Posso te guiar pela dinâmica, explicar a ciência por trás ou começar um exercício prático agora. Quer começar?`,
        },
      ]);
    }
  }, [open, feature]);

  React.useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, streaming]);

  const send = async (text: string) => {
    const t = text.trim();
    if (!t || streaming || !feature) return;
    const userMsg: ChatMsg = { role: 'user', content: t };
    setMessages((p) => [...p, userMsg]);
    setInput('');
    setStreaming(true);
    let buf = '';
    const upsert = (chunk: string) => {
      buf += chunk;
      setMessages((p) => {
        const last = p[p.length - 1];
        if (last?.role === 'assistant' && p.length > 1 && p[p.length - 2]?.role === 'user') {
          return p.map((m, i) => (i === p.length - 1 ? { ...m, content: buf } : m));
        }
        return [...p, { role: 'assistant', content: buf }];
      });
    };
    try {
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/wwp-alegria-chat`;
      const resp = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          messages: [...messages, userMsg].map((m) => ({ role: m.role, content: m.content })),
          driverSlug: 'via-character-strengths',
          driverNamePt: `VIA · ${feature.title}`,
          whyItMatters: `Módulo "${feature.title}" baseado em ciência do aprendizado: ${feature.science} Use linguagem acolhedora PT-BR, foco escolar, jovens 12-18.`,
          evidences: [
            { title: 'Character Strengths and Virtues', author: 'Peterson & Seligman', year: 2004 },
            { title: 'The Testing Effect', author: 'Karpicke & Roediger', year: 2008 },
            { title: 'Make It Stick', author: 'Brown, Roediger & McDaniel', year: 2014 },
          ],
        }),
      });
      if (!resp.ok || !resp.body) {
        upsert('\n\nDesculpe, falha temporária 🌱 Tente novamente em alguns segundos.');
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

  if (!open || !feature) return null;
  const Icon = feature.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      className="fixed bottom-5 right-5 z-[60] w-[min(400px,92vw)] h-[min(580px,82vh)] flex flex-col rounded-3xl bg-card/95 backdrop-blur-2xl border border-border/60 shadow-2xl shadow-primary/20 overflow-hidden"
      role="dialog"
      aria-label={`AlegrIA · ${feature.title}`}
    >
      <div className="p-3 border-b border-border/50 bg-gradient-to-br from-primary/15 to-accent/10 flex items-center gap-2">
        <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground">
          <Icon className="h-4 w-4" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-sm truncate">AlegrIA · {feature.title}</p>
          <p className="text-[10px] text-muted-foreground truncate">{feature.badge}</p>
        </div>
        <button onClick={onClose} aria-label="Fechar" className="h-8 w-8 rounded-full hover:bg-secondary flex items-center justify-center">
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

      {messages.length <= 1 && (
        <div className="px-3 pb-2 flex flex-wrap gap-1.5">
          <button
            onClick={() => send(feature.iaPrompt)}
            disabled={streaming}
            className="text-[10px] px-2 py-1 rounded-full bg-primary/15 hover:bg-primary/25 border border-primary/30 text-foreground transition disabled:opacity-50 font-semibold"
          >
            ▶ Começar agora
          </button>
          <button
            onClick={() => send('Me explique a ciência por trás deste módulo em 3 frases.')}
            disabled={streaming}
            className="text-[10px] px-2 py-1 rounded-full bg-secondary hover:bg-primary/10 border border-border/50 text-muted-foreground hover:text-foreground transition disabled:opacity-50"
          >
            Por que isso funciona?
          </button>
          <button
            onClick={() => send('Me dê um exemplo prático em 1 minuto para começar hoje.')}
            disabled={streaming}
            className="text-[10px] px-2 py-1 rounded-full bg-secondary hover:bg-primary/10 border border-border/50 text-muted-foreground hover:text-foreground transition disabled:opacity-50"
          >
            Exemplo em 1 minuto
          </button>
        </div>
      )}

      <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="p-3 border-t border-border/50 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={streaming}
          placeholder="Pergunte à AlegrIA..."
          className="flex-1 rounded-xl bg-secondary/60 border border-border/50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
          aria-label="Mensagem para AlegrIA"
        />
        <Button type="submit" size="icon" disabled={!input.trim() || streaming} className="bg-gradient-to-br from-primary to-accent">
          {streaming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </Button>
      </form>
    </motion.div>
  );
};

// ─── Componente principal ───
export const VIALearningLab: React.FC = () => {
  const reduced = useReducedMotion();
  const [selected, setSelected] = useState<LearningFeature | null>(null);
  const [chatFeature, setChatFeature] = useState<LearningFeature | null>(null);

  return (
    <section aria-labelledby="via-lab-heading" className="relative mt-8">
      {/* Header */}
      <div className="flex items-end justify-between mb-4 px-1 flex-wrap gap-3">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-[10px] font-bold uppercase tracking-[0.18em] text-primary mb-2">
            <Sparkles className="h-3 w-3" />
            Laboratório · Ciência do Aprendizado
          </div>
          <h2 id="via-lab-heading" className="text-xl md:text-2xl font-bold text-foreground font-display">
            9 Módulos para <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent italic">potencializar</span> seu VIA
          </h2>
          <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
            Cada módulo combina Psicologia Positiva (Peterson & Seligman) com técnicas validadas de aprendizagem
            (Ebbinghaus, Karpicke, Bjork, Ericsson). Toque, explore e converse com a <strong>AlegrIA</strong>.
          </p>
        </div>
      </div>

      {/* Grid 9 cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {FEATURES.map((f, idx) => {
          const Icon = f.icon;
          return (
            <motion.button
              key={f.id}
              onClick={() => setSelected(f)}
              initial={reduced ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.04, duration: 0.4 }}
              whileHover={reduced ? undefined : { y: -3 }}
              className={cn(
                'group relative text-left rounded-3xl border bg-gradient-to-br p-5 backdrop-blur transition-all',
                'hover:shadow-lg hover:shadow-primary/10 focus:outline-none focus:ring-2 focus:ring-primary/40',
                f.accent,
              )}
              aria-label={`Abrir módulo: ${f.title}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="h-11 w-11 rounded-2xl bg-background/70 border border-border/40 flex items-center justify-center text-foreground shadow-sm">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-muted-foreground bg-background/60 border border-border/40 px-2 py-1 rounded-full">
                  {f.badge}
                </span>
              </div>

              <div className="text-[10px] font-mono text-muted-foreground mb-1">
                Módulo {String(idx + 1).padStart(2, '0')} · {f.duration}
              </div>
              <h3 className="font-display font-bold text-base text-foreground leading-tight">
                {f.title}
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed mt-2">
                {f.pitch}
              </p>

              <div className="mt-4 flex items-center justify-between">
                <span className="text-[10px] font-bold text-xp bg-xp/10 px-2 py-0.5 rounded-full">
                  +{f.xp} XP
                </span>
                <span className="text-[11px] font-bold text-primary inline-flex items-center gap-1 group-hover:gap-2 transition-all">
                  Explorar <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Dialog: detalhe + AlegrIA CTA */}
      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          {selected && (
            <>
              <DialogHeader>
                <div className={cn('h-14 w-14 rounded-2xl bg-gradient-to-br flex items-center justify-center mb-3', selected.accent)}>
                  {React.createElement(selected.icon, { className: 'h-6 w-6 text-foreground' })}
                </div>
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-primary">
                  {selected.badge} · {selected.duration}
                </span>
                <DialogTitle className="font-display text-2xl">{selected.title}</DialogTitle>
                <DialogDescription className="text-sm leading-relaxed text-foreground/80">
                  {selected.pitch}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 mt-2">
                {/* Ciência */}
                <div className="rounded-2xl bg-secondary/40 border border-border/40 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center gap-1.5">
                    <Brain className="h-3 w-3 text-primary" /> Por que funciona
                  </p>
                  <p className="text-sm text-foreground/90 leading-relaxed">{selected.science}</p>
                </div>

                {/* Dinâmica */}
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
                    <Target className="h-3 w-3 text-primary" /> Dinâmica passo a passo
                  </p>
                  <ol className="space-y-2">
                    {selected.steps.map((s, i) => (
                      <li key={i} className="flex gap-3 text-sm text-foreground/90">
                        <span className="flex-shrink-0 h-6 w-6 rounded-full bg-primary/15 text-primary text-xs font-bold flex items-center justify-center">
                          {i + 1}
                        </span>
                        <span className="leading-relaxed pt-0.5">{s}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* CTAs */}
                <div className="flex flex-col sm:flex-row gap-2 pt-2">
                  <Button
                    onClick={() => { setChatFeature(selected); setSelected(null); }}
                    className="flex-1 bg-gradient-to-r from-primary to-accent hover:opacity-90"
                  >
                    <MessageCircle className="mr-2 h-4 w-4" />
                    Conversar com AlegrIA
                  </Button>
                  <Button variant="outline" onClick={() => setSelected(null)}>
                    Fechar
                  </Button>
                </div>

                <p className="text-[10px] text-muted-foreground text-center pt-2 border-t border-border/30">
                  Referências: Peterson & Seligman (2004) · Karpicke & Roediger (2008) ·
                  Ericsson (1993) · Brown, Roediger & McDaniel (2014).
                </p>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* AlegrIA flutuante */}
      <LabAIPanel open={!!chatFeature} onClose={() => setChatFeature(null)} feature={chatFeature} />
    </section>
  );
};

export default VIALearningLab;
