import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { useGamification } from '@/contexts/GamificationContext';
import {
  Bot, Send, Sparkles, Heart, Zap, Brain, Lightbulb,
  MessageCircle, RefreshCw, ChevronDown, User, Loader2,
  Sun, Users, Target, Trophy, Activity, Compass, Clock,
  Mic, Bookmark, ThumbsUp, Copy, Check
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

// ============================================
// TYPES
// ============================================
interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface SuggestedPrompt {
  icon: React.ReactNode;
  text: string;
  category: string;
  color: string;
}

// ============================================
// SUGGESTED PROMPTS - PERMA+V aligned
// ============================================
const SUGGESTED_PROMPTS: SuggestedPrompt[] = [
  {
    icon: <Heart className="h-4 w-4" />,
    text: "Estou me sentindo para baixo hoje. Pode me ajudar?",
    category: "Emoções",
    color: "text-perma-p",
  },
  {
    icon: <Zap className="h-4 w-4" />,
    text: "Como posso encontrar mais flow no meu dia a dia?",
    category: "Engajamento",
    color: "text-perma-e",
  },
  {
    icon: <Users className="h-4 w-4" />,
    text: "Quero melhorar meus relacionamentos. Por onde começo?",
    category: "Relacionamentos",
    color: "text-perma-r",
  },
  {
    icon: <Compass className="h-4 w-4" />,
    text: "Me sinto perdido(a). Como encontrar propósito?",
    category: "Significado",
    color: "text-perma-m",
  },
  {
    icon: <Target className="h-4 w-4" />,
    text: "Tenho dificuldade em alcançar meus objetivos.",
    category: "Realização",
    color: "text-perma-a",
  },
  {
    icon: <Activity className="h-4 w-4" />,
    text: "Estou sem energia. O que posso fazer?",
    category: "Vitalidade",
    color: "text-perma-v",
  },
];

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-mentor`;

// ============================================
// TYPING INDICATOR
// ============================================
const TypingIndicator = () => (
  <div className="flex items-center gap-3 px-4 py-3">
    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shrink-0">
      <Bot className="h-4 w-4 text-white" />
    </div>
    <div className="bg-card border border-border rounded-2xl rounded-tl-sm px-4 py-3">
      <div className="flex items-center gap-1.5">
        {[0, 1, 2].map(i => (
          <motion.div
            key={i}
            className="w-2 h-2 rounded-full bg-primary/60"
            animate={{ y: [0, -6, 0], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
          />
        ))}
      </div>
    </div>
  </div>
);

// ============================================
// PERMA CONTEXT CARDS - Quick status
// ============================================
const PermaContextBar: React.FC<{ stats: any }> = ({ stats }) => {
  const items = [
    { label: 'XP', value: stats.xp.toLocaleString(), icon: Zap, color: 'text-xp' },
    { label: 'Streak', value: `${stats.streak}d`, icon: Activity, color: 'text-streak' },
    { label: 'Missões', value: stats.completedMissions.length, icon: Target, color: 'text-perma-a' },
    { label: 'Badges', value: stats.badges.length, icon: Trophy, color: 'text-perma-m' },
  ];

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
      {items.map(item => (
        <div
          key={item.label}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary/80 rounded-full border border-border shrink-0"
        >
          <item.icon className={cn("h-3 w-3", item.color)} />
          <span className="text-[10px] font-bold text-foreground">{item.value}</span>
          <span className="text-[10px] text-muted-foreground">{item.label}</span>
        </div>
      ))}
    </div>
  );
};

// ============================================
// MESSAGE BUBBLE with Markdown
// ============================================
const MessageBubble: React.FC<{
  message: Message;
  userName: string;
  isStreaming?: boolean;
}> = ({ message, userName, isStreaming }) => {
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("flex gap-3 group", isUser ? "flex-row-reverse" : "flex-row")}
    >
      {/* Avatar */}
      <div className={cn(
        "flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center mt-1",
        isUser
          ? "bg-primary/20 text-primary"
          : "bg-gradient-to-br from-primary to-accent text-white shadow-md shadow-primary/20"
      )}>
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>

      {/* Message Content */}
      <div className={cn("max-w-[85%] md:max-w-[75%]")}>
        <p className={cn(
          "text-[10px] font-bold mb-1 px-1",
          isUser ? "text-right text-primary/70" : "text-muted-foreground"
        )}>
          {isUser ? userName : '✨ IA Mentora'}
        </p>

        <div className={cn(
          "rounded-2xl px-4 py-3 relative",
          isUser
            ? "bg-primary text-primary-foreground rounded-tr-sm"
            : "bg-card border border-border rounded-tl-sm"
        )}>
          {isUser ? (
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
          ) : message.content ? (
            <div className={cn(
              "prose prose-sm max-w-none",
              "prose-headings:text-foreground prose-headings:font-bold prose-headings:mt-3 prose-headings:mb-1",
              "prose-p:text-foreground prose-p:leading-relaxed prose-p:my-1",
              "prose-strong:text-foreground prose-strong:font-bold",
              "prose-ul:my-1 prose-li:text-foreground prose-li:my-0.5",
              "prose-em:text-muted-foreground",
              "prose-a:text-primary prose-a:no-underline hover:prose-a:underline",
              "prose-blockquote:border-primary/30 prose-blockquote:text-muted-foreground prose-blockquote:not-italic",
              "prose-code:text-primary prose-code:bg-primary/10 prose-code:rounded prose-code:px-1",
            )}>
              <ReactMarkdown>{message.content}</ReactMarkdown>
            </div>
          ) : (
            <span className="flex items-center gap-2 text-muted-foreground text-sm">
              <Loader2 className="h-3 w-3 animate-spin" />
              Pensando...
            </span>
          )}

          {/* Streaming cursor */}
          {isStreaming && !isUser && (
            <motion.span
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.5, repeat: Infinity }}
              className="inline-block w-0.5 h-4 bg-primary ml-0.5 align-text-bottom"
            />
          )}
        </div>

        {/* Actions (assistant only) */}
        {!isUser && message.content && !isStreaming && (
          <div className="flex items-center gap-1 mt-1 px-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 rounded-md"
              onClick={handleCopy}
            >
              {copied ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3 text-muted-foreground" />}
            </Button>
            <span className="text-[10px] text-muted-foreground">
              {message.timestamp.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        )}

        {/* User timestamp */}
        {isUser && (
          <p className="text-[10px] text-muted-foreground/50 mt-1 text-right px-1">
            {message.timestamp.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
          </p>
        )}
      </div>
    </motion.div>
  );
};

// ============================================
// MAIN COMPONENT
// ============================================
const IAMentora: React.FC = () => {
  const { user } = useSupabaseAuth();
  const { stats } = useGamification();

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [streamingId, setStreamingId] = useState<string | null>(null);

  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const getUserContext = () => ({
    userName: user?.name || 'Usuário',
    xp: stats.xp,
    streak: stats.streak,
    completedMissions: stats.completedMissions.length,
    badges: stats.badges.length,
    strongestPillar: 'Emoções Positivas',
    weakestPillar: 'Vitalidade',
    lastCheckIn: 'Recente',
  });

  const streamChat = async (userMessages: Message[]) => {
    const response = await fetch(CHAT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
      },
      body: JSON.stringify({
        messages: userMessages.map(m => ({ role: m.role, content: m.content })),
        userContext: getUserContext(),
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      if (response.status === 429) {
        throw new Error('Muitas requisições. Aguarde um momento e tente novamente.');
      }
      if (response.status === 402) {
        throw new Error('Limite de uso atingido. Entre em contato com o suporte.');
      }
      throw new Error(errorData.error || 'Erro ao conectar com a IA');
    }

    if (!response.body) throw new Error('Resposta vazia');
    return response;
  };

  const sendMessage = async (content: string) => {
    if (!content.trim() || isLoading) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: content.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    let assistantContent = '';
    const assistantId = crypto.randomUUID();
    setStreamingId(assistantId);

    setMessages(prev => [...prev, {
      id: assistantId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
    }]);

    try {
      const response = await streamChat([...messages, userMessage]);
      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = buffer.indexOf('\n')) !== -1) {
          let line = buffer.slice(0, newlineIndex);
          buffer = buffer.slice(newlineIndex + 1);

          if (line.endsWith('\r')) line = line.slice(0, -1);
          if (line.startsWith(':') || line.trim() === '') continue;
          if (!line.startsWith('data: ')) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === '[DONE]') break;

          try {
            const parsed = JSON.parse(jsonStr);
            const deltaContent = parsed.choices?.[0]?.delta?.content;
            if (deltaContent) {
              assistantContent += deltaContent;
              setMessages(prev => prev.map(m =>
                m.id === assistantId ? { ...m, content: assistantContent } : m
              ));
            }
          } catch {
            buffer = line + '\n' + buffer;
            break;
          }
        }
      }

      // Final flush
      if (buffer.trim()) {
        for (let raw of buffer.split('\n')) {
          if (!raw || raw.startsWith(':') || raw.trim() === '' || !raw.startsWith('data: ')) continue;
          const jsonStr = raw.slice(6).trim();
          if (jsonStr === '[DONE]') continue;
          try {
            const parsed = JSON.parse(jsonStr);
            const deltaContent = parsed.choices?.[0]?.delta?.content;
            if (deltaContent) {
              assistantContent += deltaContent;
              setMessages(prev => prev.map(m =>
                m.id === assistantId ? { ...m, content: assistantContent } : m
              ));
            }
          } catch { /* ignore */ }
        }
      }
    } catch (error) {
      console.error('Chat error:', error);
      toast.error(error instanceof Error ? error.message : 'Erro ao enviar mensagem');
      setMessages(prev => prev.filter(m => m.id !== assistantId));
    } finally {
      setIsLoading(false);
      setStreamingId(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(inputValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const clearChat = () => {
    setMessages([]);
    toast.success('Conversa reiniciada');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] md:h-[calc(100vh-6rem)] animate-fade-in">
      {/* Header */}
      <div className="flex-shrink-0 pb-3 space-y-3">
        <div className="relative bg-gradient-to-br from-primary/15 via-accent/8 to-card rounded-2xl p-5 border border-border overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />

          <div className="relative z-10 flex items-start gap-4">
            <motion.div
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="p-3 bg-gradient-to-br from-primary to-accent rounded-2xl shadow-lg shadow-primary/20"
            >
              <Bot className="h-7 w-7 text-white" />
            </motion.div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-xl font-bold text-foreground font-display">IA Mentora</h1>
                <Badge variant="outline" className="text-primary border-primary/30 gap-1 text-[10px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                  Online
                </Badge>
              </div>
              <p className="text-muted-foreground text-xs leading-relaxed">
                Sua guia em Ciência da Felicidade e bem-estar PERMA+V
              </p>
            </div>

            {messages.length > 0 && (
              <Button variant="outline" size="sm" onClick={clearChat} className="gap-1.5 text-xs shrink-0">
                <RefreshCw className="h-3 w-3" /> Nova
              </Button>
            )}
          </div>
        </div>

        {/* PERMA Context Bar */}
        <PermaContextBar stats={stats} />
      </div>

      {/* Chat Area */}
      <div className="flex-1 min-h-0 relative">
        <ScrollArea className="h-full pr-2" ref={scrollAreaRef}>
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center py-6">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="relative mb-5"
              >
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-xl shadow-primary/20">
                  <Brain className="h-8 w-8 text-white" />
                </div>
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute -bottom-1 -right-1 w-7 h-7 bg-perma-m rounded-full flex items-center justify-center border-3 border-background shadow-md"
                >
                  <Heart className="h-3.5 w-3.5 text-white fill-current" />
                </motion.div>
              </motion.div>

              <h2 className="text-lg font-bold text-foreground mb-1">
                Olá, {user?.name?.split(' ')[0]}! 👋
              </h2>
              <p className="text-muted-foreground text-center text-sm max-w-md mb-6">
                Sou especialista em Psicologia Positiva e PERMA+V. Como posso te ajudar?
              </p>

              <div className="w-full max-w-xl">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2 text-center">
                  Pilares PERMA+V
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {SUGGESTED_PROMPTS.map((prompt, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                    >
                      <Card
                        className="cursor-pointer hover:border-primary/40 hover:bg-secondary/50 transition-all group"
                        onClick={() => sendMessage(prompt.text)}
                      >
                        <CardContent className="p-3 flex items-center gap-3">
                          <div className={cn("p-1.5 rounded-lg bg-secondary group-hover:bg-primary/10", prompt.color)}>
                            {prompt.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <Badge variant="outline" className={cn("text-[9px] mb-0.5", prompt.color, "border-current/30")}>
                              {prompt.category}
                            </Badge>
                            <p className="text-xs text-muted-foreground group-hover:text-foreground transition-colors line-clamp-1">
                              {prompt.text}
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4 py-3">
              {messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  userName={user?.name || 'Você'}
                  isStreaming={streamingId === message.id}
                />
              ))}

              {isLoading && streamingId && messages.find(m => m.id === streamingId)?.content === '' && (
                <TypingIndicator />
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Input Area */}
      <div className="flex-shrink-0 pt-3">
        <form onSubmit={handleSubmit} className="relative">
          <div className="relative bg-card border border-border rounded-2xl overflow-hidden focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/20 transition-all">
            <Textarea
              ref={textareaRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Converse sobre bem-estar, emoções, propósito..."
              className="min-h-[56px] max-h-[160px] resize-none border-0 bg-transparent px-4 py-3.5 pr-14 focus-visible:ring-0 text-sm"
              disabled={isLoading}
            />
            <Button
              type="submit"
              size="icon"
              disabled={!inputValue.trim() || isLoading}
              className={cn(
                "absolute right-2.5 bottom-2.5 rounded-xl h-9 w-9 transition-all",
                inputValue.trim()
                  ? "bg-gradient-to-r from-primary to-accent hover:opacity-90 shadow-lg shadow-primary/20"
                  : "bg-secondary"
              )}
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>

          <p className="text-[9px] text-muted-foreground text-center mt-1.5">
            Suporte geral de bem-estar • Para saúde mental, consulte um profissional
          </p>
        </form>
      </div>
    </div>
  );
};

export default IAMentora;
