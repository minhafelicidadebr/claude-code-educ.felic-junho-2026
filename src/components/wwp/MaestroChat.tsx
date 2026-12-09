/**
 * MaestroChat · variante visual premium do AlegrIAChat
 * - Header gradiente dourado/teal
 * - MaestroAvatar lg
 * - Pílulas de tópicos sugeridos
 * - Parser inline [Ir para: /rota] → <Link>
 */
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { Send, Loader2, Sparkles } from 'lucide-react';
import { MaestroAvatar } from './MaestroAvatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { supabase, getFunctionsBaseUrl } from '@/integrations/supabase/client';

type Msg = { role: 'user' | 'assistant'; content: string };

const CHAT_URL = `${getFunctionsBaseUrl()}/maestro-bem-estar-chat`;

type ChatMode = 'default' | 'psicossocial' | 'governanca' | 'evidencias';

const SUGGESTIONS_BY_MODE: Record<ChatMode, Array<{ label: string; prompt: string }>> = {
  default: [
    { label: 'Como começo?', prompt: 'Não sei por onde começar minha jornada de bem-estar. Pode me orientar?' },
    { label: 'Diferença dos 12 caminhos', prompt: 'Quais são os 12 caminhos do bem-estar e quando usar cada um?' },
    { label: 'O que é NR-1?', prompt: 'Explique a NR-1 e como minha empresa pode aumentar a prontidão.' },
    { label: 'Prática para hoje', prompt: 'Recomende uma prática concreta de bem-estar que eu possa fazer hoje.' },
  ],
  psicossocial: [
    { label: 'Como ler scores', prompt: 'Como interpretar uma subescala COPSOQ II em risco alto sem expor pessoas?' },
    { label: 'Top 3 ações preventivas', prompt: 'Liste 3 ações de prevenção primária para um grupo com burnout elevado.' },
    { label: 'Quando escalar', prompt: 'Em que ponto devo envolver SESMT ou psicólogo organizacional?' },
  ],
  governanca: [
    { label: 'Próxima ação prioritária', prompt: 'Qual deve ser minha próxima ação no plano NR-1 e por quê?' },
    { label: 'Definir owners', prompt: 'Como distribuir owners por papel funcional no plano de ação?' },
    { label: 'Defender no TST', prompt: 'O que torna um plano NR-1 defensável em fiscalização?' },
  ],
  evidencias: [
    { label: 'Tipos de evidência', prompt: 'Quais evidências comprovam uma roda de escuta com docentes?' },
    { label: 'Quem deve assinar', prompt: 'Que papéis devem validar evidências de prevenção primária?' },
    { label: 'Sem PII', prompt: 'Como registrar evidências sem expor dados individuais?' },
  ],
};

/** Converte [Ir para: /rota] em React Router <Link> */
function MaestroMarkdown({ content }: { content: string }) {
  const parts = content.split(/(\[Ir para: \/[^\]]+\])/g);
  return (
    <div className="prose prose-sm dark:prose-invert max-w-none prose-p:my-1.5 prose-strong:text-foreground prose-li:my-0">
      {parts.map((p, i) => {
        const m = p.match(/^\[Ir para: (\/[^\]]+)\]$/);
        if (m) {
          return (
            <Link
              key={i}
              to={m[1]}
              className="inline-flex items-center gap-1 my-1 mr-1 px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-500/25 transition no-underline"
            >
              ✦ Ir agora · {m[1]}
            </Link>
          );
        }
        return <ReactMarkdown key={i}>{p}</ReactMarkdown>;
      })}
    </div>
  );
}

export function MaestroChat({
  userContext,
  mode = 'default',
}: {
  userContext?: string;
  mode?: ChatMode;
}) {
  const greeting =
    mode === 'psicossocial'
      ? 'Olá. Estou em **modo Psicossocial** — leio subescalas COPSOQ II como grupo, sem expor pessoas, e proponho prevenção primária. Que score quer interpretar?'
      : mode === 'governanca'
        ? 'Olá. Estou em **modo Governança NR-1** — apoio decisões executivas, owners por papel e rastreabilidade auditável. Que ação quer planejar?'
        : mode === 'evidencias'
          ? 'Olá. Estou em **modo Evidências** — desenho provas auditáveis sem PII, com quem deve assinar. Sobre qual ação?'
          : 'Olá! Eu sou o **MaestrIA do Bem-Estar**. Conduzo você pelos 12 caminhos da felicidade no trabalho — com ciência, leveza e ação concreta.\n\nO que está te trazendo aqui hoje?';
  const [messages, setMessages] = useState<Msg[]>([{ role: 'assistant', content: greeting }]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  async function send(textOverride?: string) {
    const text = (textOverride ?? input).trim();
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
      // A function exige JWT de usuário (hardening Onda 0) — enviar o token
      // da sessão; anon key só como fallback (recebe 401 do servidor).
      const { data: { session } } = await supabase.auth.getSession();
      const resp = await fetch(CHAT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session?.access_token ?? import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        signal: controller.signal,
        body: JSON.stringify({
          messages: [...messages, userMsg].map((m) => ({ role: m.role, content: m.content })),
          userContext,
          mode,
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
    } catch (e) {
      if ((e as { name?: string } | null)?.name !== 'AbortError') upsert('\n\n_⚠️ Conexão interrompida._');
    } finally {
      setStreaming(false);
      abortRef.current = null;
    }
  }

  return (
    <div className="flex flex-col h-full min-h-[520px] rounded-3xl border border-amber-300/30 bg-gradient-to-br from-card via-card to-amber-500/5 overflow-hidden shadow-2xl">
      {/* Header dourado */}
      <div
        className="relative flex items-center gap-4 px-5 py-4 border-b border-amber-300/20"
        style={{
          background:
            'linear-gradient(135deg, hsl(180 60% 45% / 0.18) 0%, hsl(45 95% 55% / 0.22) 100%)',
        }}
      >
        <MaestroAvatar size="lg" pulse online />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-foreground">MaestrIA do Bem-Estar</h3>
            <Badge className="bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/40 text-[10px]">
              ✦ orquestrador
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">conduz você por todos os 12 caminhos</p>
          <p className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-0.5 font-medium">
            ● online · ciência aplicada · cita evidência
          </p>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 px-5 py-4">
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
                  className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary/70 text-foreground border border-border/40'
                    }`}
                >
                  {m.role === 'assistant' ? (
                    <>
                      <MaestroMarkdown content={m.content || '…'} />
                      {streaming && i === messages.length - 1 && (
                        <span className="inline-block w-1.5 h-3.5 ml-0.5 align-middle bg-amber-500 animate-pulse" />
                      )}
                    </>
                  ) : (
                    <p className="whitespace-pre-wrap">{m.content}</p>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Pílulas de sugestão (apenas no início) */}
        {messages.length === 1 && !streaming && (
          <div className="mt-4 flex flex-wrap gap-2">
            {SUGGESTIONS_BY_MODE[mode].map((s) => (
              <button
                key={s.label}
                onClick={() => send(s.prompt)}
                className="text-xs px-3 py-1.5 rounded-full bg-card border border-amber-300/40 text-foreground hover:bg-amber-500/10 hover:border-amber-400 transition"
              >
                <Sparkles className="inline h-3 w-3 mr-1 text-amber-500" />
                {s.label}
              </button>
            ))}
          </div>
        )}
      </ScrollArea>

      {/* Input */}
      <div className="border-t border-amber-300/20 p-4 bg-card/80">
        <div className="flex gap-2 items-end">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Pergunte à MaestrIA · ele conhece todo o ecossistema…"
            className="min-h-[48px] max-h-32 resize-none text-sm"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            disabled={streaming}
            aria-label="Mensagem para a MaestrIA"
          />
          <Button
            onClick={() => send()}
            disabled={streaming || !input.trim()}
            size="icon"
            className="h-12 w-12 shrink-0 bg-gradient-to-br from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700"
            aria-label="Enviar"
          >
            {streaming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
        <div className="flex items-center gap-2 mt-2">
          <Badge variant="outline" className="text-[9px] border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
            Playbook 2.0 · NR-1 · COPSOQ II
          </Badge>
          <Badge variant="outline" className="text-[9px]">CVV 188 · suporte 24h</Badge>
        </div>
      </div>
    </div>
  );
}
