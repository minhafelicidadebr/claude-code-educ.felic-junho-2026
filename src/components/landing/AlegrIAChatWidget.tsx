/**
 * AlegrIA Chat Widget — Landing Page
 * -----------------------------------
 * Floating chatbot oriented to high-conversion: FAQs (chips),
 * empathetic streaming responses, embedded CTAs that link to
 * /auth, /contratar, /bem-estar-trabalho.
 *
 * Backend: supabase/functions/alegria-landing-chat (SSE)
 */
import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { MessageCircle, X, Send, Sparkles, Loader2, ArrowRight, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import alegriaAvatar from '@/assets/alegria-avatar.jpg';
import { getFunctionsBaseUrl, supabase } from '@/integrations/supabase/client';

type Msg = { role: 'user' | 'assistant'; content: string };

const FAQ_CHIPS = [
  { label: 'O que é o GameDaFelicidade?', q: 'O que é o GameDaFelicidade e como ele funciona?' },
  { label: 'Como ele atende a NR-1?', q: 'Como o app apoia a conformidade com a NR-1 do MTE?' },
  { label: 'Como é a gamificação?', q: 'Como funciona a gamificação para alunos e professores?' },
  { label: 'Tem plano para escolas?', q: 'Quais planos vocês têm para redes de ensino?' },
  { label: 'Como começo?', q: 'Como faço para começar agora? É grátis?' },
];

const CTA_MAP: Record<string, { label: string; href: string }> = {
  '/auth': { label: 'Começar grátis', href: '/auth' },
  '/contratar': { label: 'Programa para escolas', href: '/contratar' },
  '/bem-estar-trabalho': { label: 'Conhecer os 12 drivers', href: '/bem-estar-trabalho' },
  '/diagnosticos': { label: 'Fazer diagnóstico', href: '/diagnosticos' },
};

const CHAT_URL = `${getFunctionsBaseUrl()}/alegria-landing-chat`;

// Renderiza markdown leve + transforma [CTA:/rota] em botões
const renderMessage = (text: string) => {
  const parts: Array<React.ReactNode> = [];
  const ctaRegex = /\[CTA:(\/[a-z0-9-/]+)\]\s*([^\n]*)/gi;
  let lastIdx = 0;
  let key = 0;
  let m: RegExpExecArray | null;

  while ((m = ctaRegex.exec(text)) !== null) {
    if (m.index > lastIdx) {
      parts.push(<span key={`t-${key++}`}>{renderInline(text.slice(lastIdx, m.index))}</span>);
    }
    const cta = CTA_MAP[m[1]] || { label: m[2]?.trim() || 'Saiba mais', href: m[1] };
    parts.push(
      <Link
        key={`cta-${key++}`}
        to={cta.href}
        className="my-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-primary to-accent text-primary-foreground text-xs font-bold shadow-md hover:shadow-lg hover:scale-105 transition-all"
      >
        {cta.label}
        <ArrowRight className="h-3 w-3" />
      </Link>
    );
    lastIdx = m.index + m[0].length;
  }
  if (lastIdx < text.length) {
    parts.push(<span key={`t-${key++}`}>{renderInline(text.slice(lastIdx))}</span>);
  }
  return <div className="whitespace-pre-wrap leading-relaxed">{parts}</div>;
};

const renderInline = (s: string) => {
  // bold **text**
  const segs = s.split(/(\*\*[^*]+\*\*)/g);
  return segs.map((seg, i) =>
    seg.startsWith('**') && seg.endsWith('**') ? (
      <strong key={i} className="font-bold text-foreground">{seg.slice(2, -2)}</strong>
    ) : (
      <React.Fragment key={i}>{seg}</React.Fragment>
    )
  );
};

export const AlegrIAChatWidget: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: 'assistant',
      content:
        'Oi, eu sou a **AlegrIA** 🌱 — sua mentora de bem-estar e prontidão NR-1. Posso te explicar como funciona o app, mostrar os pilares científicos ou te ajudar a escolher o caminho certo para você ou sua escola.\n\nO que você quer descobrir hoje?',
    },
  ]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, streaming]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || streaming) return;

    const userMsg: Msg = { role: 'user', content: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setStreaming(true);

    let assistantBuf = '';
    const upsert = (chunk: string) => {
      assistantBuf += chunk;
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last?.role === 'assistant' && last.content !== messages[messages.length - 1]?.content) {
          // already streaming this turn
          return prev.map((m, i) => (i === prev.length - 1 ? { ...m, content: assistantBuf } : m));
        }
        return [...prev, { role: 'assistant', content: assistantBuf }];
      });
    };

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        upsert('Para conversar comigo, entre ou crie sua conta gratuita 🌱\n\n👉 [CTA:/auth] Começar minha jornada gratuita');
        return;
      }
      const resp = await fetch(CHAT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          messages: [...messages, userMsg].map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (!resp.ok || !resp.body) {
        const j = await resp.json().catch(() => ({}));
        upsert(`\n\nDesculpe, tive um problema técnico. ${j?.error ?? ''} Tente novamente em instantes 🌱`);
        return;
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buf = '';
      let done = false;

      while (!done) {
        const { value, done: d } = await reader.read();
        if (d) break;
        buf += decoder.decode(value, { stream: true });
        let nl: number;
        while ((nl = buf.indexOf('\n')) !== -1) {
          let line = buf.slice(0, nl);
          buf = buf.slice(nl + 1);
          if (line.endsWith('\r')) line = line.slice(0, -1);
          if (!line.startsWith('data: ')) continue;
          const json = line.slice(6).trim();
          if (json === '[DONE]') { done = true; break; }
          try {
            const parsed = JSON.parse(json);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) upsert(delta);
          } catch {
            buf = line + '\n' + buf;
            break;
          }
        }
      }
    } catch (e) {
      console.error(e);
      upsert('\n\nNão consegui responder agora. Tente novamente em alguns segundos 🌱');
    } finally {
      setStreaming(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            onClick={() => setOpen(true)}
            aria-label="Abrir chat com AlegrIA"
            className="fixed bottom-5 right-5 z-50 group"
          >
            <span className="absolute inset-0 rounded-full bg-primary/40 blur-xl group-hover:bg-primary/60 transition-colors animate-pulse" />
            <span className="relative flex items-center gap-2 pl-2 pr-4 py-2 rounded-full bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-xl shadow-primary/30 border border-white/20">
              <span className="relative">
                <img
                  src={alegriaAvatar}
                  alt=""
                  className="h-10 w-10 rounded-full object-cover border-2 border-white/40"
                />
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-400 border-2 border-white" />
              </span>
              <span className="flex flex-col items-start leading-tight">
                <span className="text-[10px] font-mono uppercase tracking-wider opacity-90">Fale com</span>
                <span className="text-sm font-bold">AlegrIA</span>
              </span>
              <Sparkles className="h-4 w-4 ml-1 opacity-90" />
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 240, damping: 24 }}
            role="dialog"
            aria-label="Chat com AlegrIA"
            className={cn(
              'fixed z-50 flex flex-col overflow-hidden',
              'right-3 left-3 bottom-3 sm:left-auto sm:right-5 sm:bottom-5',
              'sm:w-[400px] h-[min(640px,85vh)]',
              'rounded-3xl bg-card/95 backdrop-blur-2xl border border-border/60',
              'shadow-2xl shadow-primary/20'
            )}
          >
            {/* Header */}
            <div className="relative p-4 bg-gradient-to-br from-primary/15 via-accent/10 to-transparent border-b border-border/50">
              <div className="absolute -top-10 -right-10 h-32 w-32 rounded-full bg-primary/20 blur-3xl" />
              <div className="relative flex items-center gap-3">
                <div className="relative shrink-0">
                  <img src={alegriaAvatar} alt="AlegrIA" className="h-12 w-12 rounded-full object-cover border-2 border-primary/30" />
                  <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full bg-emerald-400 border-2 border-card" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display font-bold text-foreground">AlegrIA</h3>
                    <span className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-1.5 py-0.5 rounded">
                      <Sparkles className="h-2.5 w-2.5" /> IA
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Mentora de bem-estar · responde em segundos
                  </p>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Fechar chat"
                  className="h-9 w-9 rounded-full hover:bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 text-sm">
              {messages.map((m, i) => (
                <div key={i} className={cn('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
                  <div
                    className={cn(
                      'max-w-[88%] rounded-2xl px-3.5 py-2.5',
                      m.role === 'user'
                        ? 'bg-primary text-primary-foreground rounded-br-sm'
                        : 'bg-secondary/70 text-foreground rounded-bl-sm border border-border/40'
                    )}
                  >
                    {m.role === 'assistant' ? renderMessage(m.content) : <span className="whitespace-pre-wrap">{m.content}</span>}
                  </div>
                </div>
              ))}
              {streaming && messages[messages.length - 1]?.role === 'user' && (
                <div className="flex justify-start">
                  <div className="bg-secondary/70 rounded-2xl rounded-bl-sm px-3.5 py-2.5 border border-border/40">
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  </div>
                </div>
              )}
            </div>

            {/* FAQ chips */}
            {messages.length <= 2 && (
              <div className="px-4 pb-2 flex flex-wrap gap-1.5">
                {FAQ_CHIPS.map((c) => (
                  <button
                    key={c.label}
                    onClick={() => sendMessage(c.q)}
                    disabled={streaming}
                    className="text-[11px] px-2.5 py-1 rounded-full bg-secondary hover:bg-primary/15 border border-border/50 hover:border-primary/40 text-muted-foreground hover:text-foreground transition-all disabled:opacity-50"
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <form
              onSubmit={(e) => { e.preventDefault(); sendMessage(input); }}
              className="p-3 border-t border-border/50 bg-card/50 backdrop-blur-sm"
            >
              <div className="flex items-end gap-2">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage(input);
                    }
                  }}
                  rows={1}
                  placeholder="Pergunte sobre o app, NR-1, planos..."
                  disabled={streaming}
                  className="flex-1 resize-none rounded-xl bg-secondary/60 border border-border/50 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 disabled:opacity-50 min-h-[40px] max-h-[100px]"
                />
                <Button
                  type="submit"
                  size="icon"
                  disabled={!input.trim() || streaming}
                  className="h-10 w-10 shrink-0 bg-gradient-to-br from-primary to-accent hover:opacity-90"
                  aria-label="Enviar"
                >
                  {streaming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </Button>
              </div>
              <div className="mt-2 flex items-center justify-between text-[10px] text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Shield className="h-3 w-3" />
                  Sem armazenamento de dados pessoais
                </span>
                <Link to="/auth" className="text-primary font-bold hover:underline">
                  Criar conta grátis →
                </Link>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AlegrIAChatWidget;
