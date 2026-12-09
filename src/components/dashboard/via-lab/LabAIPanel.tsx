/**
 * AlegrIA floating panel — extraído do VIALearningLab original.
 */
import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { X, Send, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { LearningFeature } from './features';
import { getFunctionsBaseUrl } from '@/integrations/supabase/client';

type ChatMsg = { role: 'user' | 'assistant'; content: string };

export const LabAIPanel: React.FC<{
  open: boolean;
  onClose: () => void;
  feature: LearningFeature | null;
}> = ({ open, onClose, feature }) => {
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && feature) {
      setMessages([
        {
          role: 'assistant',
          content: `Pronta para o módulo **${feature.title}** 🌱 Posso te guiar pela dinâmica, explicar a ciência ou começar um exercício prático agora. Quer começar?`,
        },
      ]);
    }
  }, [open, feature]);

  useEffect(() => {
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
                  : 'bg-secondary/70 text-foreground border border-border/40 rounded-bl-sm',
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
        <Button type="submit" size="icon" aria-label="Enviar mensagem" disabled={!input.trim() || streaming} className="bg-gradient-to-br from-primary to-accent">
          {streaming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </Button>
      </form>
    </motion.div>
  );
};
