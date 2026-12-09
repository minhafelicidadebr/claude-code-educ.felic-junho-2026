// ============================================
// FIBia Psychosocial Chatbot — embed no Dashboard "Gestão Psicossocial"
// Streaming SSE via edge function `psychosocial-chat`.
// RAG (COPSOQ Manual PT + NR-1 Guia MTE) + papel detectado server-side.
// ============================================
import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Send, Sparkles, ShieldCheck, Loader2, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { supabase, getFunctionsBaseUrl } from '@/integrations/supabase/client';

type Msg = { role: 'user' | 'assistant'; content: string };

const SUGGESTIONS = [
  'Como interpretar meu resultado COPSOQ?',
  'Quais ações entram no PGR (NR-1)?',
  'Como reduzir burnout na minha equipe?',
  'Mapear COPSOQ → Inventário de Risco',
];

const CHAT_URL = `${getFunctionsBaseUrl()}/psychosocial-chat`;

export function PsychosocialChatbot() {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: 'assistant',
      content:
        'Olá! Sou a **FIBia · Conselheira de Gestão Psicossocial** 💛\n\nUso o **Manual COPSOQ II (Portugal)** e o **Guia NR-1 do MTE 2026** como base. Posso te ajudar a **interpretar resultados**, **planejar intervenções** e **estruturar seu PGR**.\n\nO que vamos olhar primeiro?',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  async function send(text?: string) {
    const userText = (text ?? input).trim();
    if (!userText || isLoading) return;

    const userMsg: Msg = { role: 'user', content: userText };
    setMessages((p) => [...p, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) throw new Error('Sessão expirada. Faça login novamente.');

      const resp = await fetch(CHAT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ messages: [...messages, userMsg] }),
      });

      if (!resp.ok || !resp.body) {
        if (resp.status === 429) toast.error('Muitas mensagens. Aguarde alguns instantes.');
        else if (resp.status === 402) toast.error('Créditos de IA esgotados. Contate o admin.');
        else toast.error('Não consegui responder agora. Tente novamente.');
        setIsLoading(false);
        return;
      }

      // Streaming SSE
      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let assistantSoFar = '';
      let streamDone = false;

      const upsert = (chunk: string) => {
        assistantSoFar += chunk;
        setMessages((prev) => {
          const last = prev[prev.length - 1];
          if (last?.role === 'assistant' && last.content !== messages[messages.length - 1]?.content) {
            return prev.map((m, i) => (i === prev.length - 1 ? { ...m, content: assistantSoFar } : m));
          }
          return [...prev, { role: 'assistant', content: assistantSoFar }];
        });
      };

      while (!streamDone) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let nl: number;
        while ((nl = buffer.indexOf('\n')) !== -1) {
          let line = buffer.slice(0, nl);
          buffer = buffer.slice(nl + 1);
          if (line.endsWith('\r')) line = line.slice(0, -1);
          if (line.startsWith(':') || line.trim() === '') continue;
          if (!line.startsWith('data: ')) continue;
          const json = line.slice(6).trim();
          if (json === '[DONE]') { streamDone = true; break; }
          try {
            const parsed = JSON.parse(json);
            const c = parsed.choices?.[0]?.delta?.content;
            if (c) upsert(c);
          } catch {
            buffer = line + '\n' + buffer;
            break;
          }
        }
      }
    } catch (e) {
      console.error(e);
      toast.error(e instanceof Error ? e.message : 'Erro inesperado.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="flex flex-col h-[640px] border-primary/20 shadow-[0_8px_30px_-8px_hsl(var(--primary)/0.25)]">
      <CardHeader className="border-b bg-gradient-to-r from-primary/5 via-accent/5 to-primary/5">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-accent grid place-items-center text-accent-foreground shadow-md">
                <Sparkles className="h-5 w-5" />
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-background" />
            </div>
            <div>
              <CardTitle className="text-base">FIBia · Conselheira Psicossocial</CardTitle>
              <p className="text-xs text-muted-foreground">COPSOQ II (PT) + NR-1 GRO · Master Prompt v1.0</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className="gap-1 text-emerald-600 border-emerald-500/40">
              <ShieldCheck className="h-3 w-3" /> Anti-alucinação
            </Badge>
            <Badge variant="outline" className="gap-1">RAG ancorado</Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col gap-3 p-0 overflow-hidden">
        <ScrollArea className="flex-1 px-4 py-4" ref={scrollRef as any}>
          <div className="space-y-4">
            {messages.map((m, i) => (
              <div key={i} className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {m.role === 'assistant' && (
                  <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary to-accent grid place-items-center text-accent-foreground text-xs flex-shrink-0">
                    F
                  </div>
                )}
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm shadow-sm ${m.role === 'user'
                    ? 'bg-primary text-primary-foreground rounded-tr-sm'
                    : 'bg-muted/60 rounded-tl-sm'
                    }`}
                >
                  {m.role === 'assistant' ? (
                    <div className="prose prose-sm dark:prose-invert max-w-none prose-p:my-2 prose-ul:my-2 prose-table:text-xs">
                      <ReactMarkdown>{m.content}</ReactMarkdown>
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap">{m.content}</p>
                  )}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-3">
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary to-accent grid place-items-center text-accent-foreground text-xs">F</div>
                <div className="bg-muted/60 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  <span className="text-xs text-muted-foreground">FIBia está pensando…</span>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {messages.length <= 1 && (
          <div className="px-4 pb-1">
            <p className="text-xs text-muted-foreground mb-2">💡 Sugestões:</p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="text-xs px-3 py-1.5 rounded-full border border-primary/20 bg-primary/5 hover:bg-primary/10 transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="border-t p-3 bg-background/60 backdrop-blur">
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), send())}
              placeholder="Pergunte sobre COPSOQ, NR-1, PGR, intervenções…"
              disabled={isLoading}
              className="flex-1"
              aria-label="Mensagem para a FIBia"
            />
            <Button onClick={() => send()} disabled={isLoading || !input.trim()} size="icon" aria-label="Enviar">
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
          <p className="text-[11px] text-muted-foreground mt-2 flex items-center gap-1">
            <AlertTriangle className="h-3 w-3" />
            FIBia educa sobre gestão psicossocial. Não substitui SESMT, médico do trabalho ou parecer jurídico.
            Em crise: <strong>CVV 188</strong>.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export default PsychosocialChatbot;
