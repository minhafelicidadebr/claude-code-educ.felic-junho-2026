/**
 * AlegrIAChat · chat pedagógico streaming (SSE) por driver
 * - Token-by-token render
 * - Cita evidências verificadas
 * - Botão "Por que isto?" abre ExplainWhyModal
 */
import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { Send, Sparkles, Loader2, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ExplainWhyModal } from './ExplainWhyModal';
import type { WWPDriver } from '@/lib/wwp/drivers';
import { getEvidenceForDriver } from '@/lib/wwp/evidence-catalog';

type Msg = { role: 'user' | 'assistant'; content: string };

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/wwp-alegria-chat`;

export function AlegrIAChat({ driver }: { driver: WWPDriver }) {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: 'assistant',
      content: `Oi! Eu sou a **AlegrIA**. Vamos explorar **${driver.name}** com ciência e leveza.\n\nO que você quer entender ou praticar primeiro?`,
    },
  ]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [showWhy, setShowWhy] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const evidencesForDriver = (() => {
    try { return getEvidenceForDriver?.(driver.slug) ?? []; } catch { return []; }
  })();

  async function send() {
    const text = input.trim();
    if (!text || streaming) return;
    setInput('');
    const userMsg: Msg = { role: 'user', content: text };
    setMessages((m) => [...m, userMsg, { role: 'assistant', content: '' }]);
    setStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    let assistantText = '';
    const upsert = (chunk: string) => {
      assistantText += chunk;
      setMessages((prev) => {
        const copy = [...prev];
        const last = copy[copy.length - 1];
        if (last && last.role === 'assistant') copy[copy.length - 1] = { ...last, content: assistantText };
        return copy;
      });
    };

    try {
      const evidencesPayload = evidencesForDriver.slice(0, 3).map((e: any) => ({
        title: e.title, author: e.author, year: e.year, url: e.url,
      }));
      const resp = await fetch(CHAT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        signal: controller.signal,
        body: JSON.stringify({
          messages: [...messages, userMsg].map((m) => ({ role: m.role, content: m.content })),
          driverSlug: driver.slug,
          driverNamePt: driver.name,
          whyItMatters: driver.whyItMatters,
          evidences: evidencesPayload,
        }),
      });
      if (!resp.ok || !resp.body) {
        const err = await resp.json().catch(() => ({ error: 'Falha de rede' }));
        upsert(`\n\n_⚠️ ${err.error ?? 'Não consegui responder agora.'}_`);
        setStreaming(false);
        return;
      }

      const reader = resp.body.getReader();
      const dec = new TextDecoder();
      let buf = '';
      let done = false;
      while (!done) {
        const { done: d, value } = await reader.read();
        if (d) break;
        buf += dec.decode(value, { stream: true });
        let nl: number;
        while ((nl = buf.indexOf('\n')) !== -1) {
          let line = buf.slice(0, nl);
          buf = buf.slice(nl + 1);
          if (line.endsWith('\r')) line = line.slice(0, -1);
          if (!line || line.startsWith(':')) continue;
          if (!line.startsWith('data: ')) continue;
          const json = line.slice(6).trim();
          if (json === '[DONE]') { done = true; break; }
          try {
            const p = JSON.parse(json);
            const delta = p.choices?.[0]?.delta?.content as string | undefined;
            if (delta) upsert(delta);
          } catch {
            buf = line + '\n' + buf;
            break;
          }
        }
      }
    } catch (e: any) {
      if (e?.name !== 'AbortError') upsert('\n\n_⚠️ Conexão interrompida._');
    } finally {
      setStreaming(false);
      abortRef.current = null;
    }
  }

  return (
    <div className="flex flex-col h-[480px] rounded-2xl border border-border bg-gradient-to-br from-card to-card/60 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-border/60 bg-gradient-to-r from-primary/10 to-transparent">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-primary/40 flex items-center justify-center">
              <Sparkles className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-card" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground leading-tight">AlegrIA</p>
            <p className="text-[10px] text-muted-foreground">mentora · {driver.name.split('·')[0].trim()}</p>
          </div>
        </div>
        <Button
          size="sm"
          variant="outline"
          className="h-7 px-2 text-[10px]"
          onClick={() => setShowWhy(true)}
        >
          <BookOpen className="h-3 w-3 mr-1" />
          Por que isto?
        </Button>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 px-4 py-3">
        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {messages.map((m, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary/70 text-foreground'
                  }`}
                >
                  {m.role === 'assistant' ? (
                    <div className="prose prose-sm dark:prose-invert max-w-none prose-p:my-1.5 prose-strong:text-foreground">
                      <ReactMarkdown>{m.content || '…'}</ReactMarkdown>
                      {streaming && i === messages.length - 1 && (
                        <span className="inline-block w-1.5 h-3.5 ml-0.5 align-middle bg-primary animate-pulse" />
                      )}
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap">{m.content}</p>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="border-t border-border/60 p-3 bg-card/80">
        <div className="flex gap-2 items-end">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Pergunte, peça uma micro-ação, ou um exemplo prático…"
            className="min-h-[44px] max-h-32 resize-none text-sm"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            disabled={streaming}
          />
          <Button onClick={send} disabled={streaming || !input.trim()} size="icon" className="h-11 w-11 shrink-0">
            {streaming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
        <div className="flex items-center gap-2 mt-2">
          <Badge variant="outline" className="text-[9px] border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
            ciência aplicada
          </Badge>
          <Badge variant="outline" className="text-[9px]">
            CVV 188 · suporte 24h
          </Badge>
        </div>
      </div>

      <ExplainWhyModal
        open={showWhy}
        onOpenChange={setShowWhy}
        conceptTitle={driver.name}
        mechanism={driver.whyItMatters}
        evidenceIds={evidencesForDriver.slice(0, 3).map((e: any) => e.id).filter(Boolean)}
        driverSlug={driver.slug}
      />
    </div>
  );
}
