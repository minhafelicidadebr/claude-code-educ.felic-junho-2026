import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { useGamification } from '@/contexts/GamificationContext';
import {
  Send, Loader2, X, ChevronDown, RefreshCw, User, Sparkles, ArrowLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface DiagnosticAvatar {
  id: string;
  name: string;
  image: string;
  surveyId: string;
  greeting: string;
  color: string;
  bgGradient: string;
}

export const DIAGNOSTIC_AVATARS: DiagnosticAvatar[] = [
  {
    id: 'alegria',
    name: 'AlegrIA',
    image: '/avatars/alegria-perma.png',
    surveyId: 'perma-pro',
    greeting: 'Oii! Eu sou a AlegrIA 🌻 Vou te guiar numa jornada de autoconhecimento pelos 6 pilares do seu florescimento. Preparado(a)?',
    color: 'text-perma-p',
    bgGradient: 'from-perma-p/20 via-perma-e/10 to-transparent',
  },
  {
    id: 'fibia',
    name: 'FIBia',
    image: '/avatars/fibia-fib.png',
    surveyId: 'fib-corp',
    greeting: 'Olá! Eu sou a FIBia 🌸 Vamos explorar juntos(as) a sua Felicidade Interna Bruta — uma visão holística do seu bem-estar.',
    color: 'text-perma-e',
    bgGradient: 'from-perma-e/20 via-perma-m/10 to-transparent',
  },
  {
    id: 'felicia',
    name: 'FelícIA',
    image: '/avatars/felicia-via.png',
    surveyId: 'via-strengths',
    greeting: 'Oi! Sou a FelícIA ✨ Vou te ajudar a descobrir suas superpotências — as Forças de Caráter que fazem de você alguém único(a)!',
    color: 'text-primary',
    bgGradient: 'from-primary/20 via-accent/10 to-transparent',
  },
  {
    id: 'elias',
    name: 'ElIAs',
    image: '/avatars/elias-copsoq.png',
    surveyId: 'copsoq-iii',
    greeting: 'Olá! Sou o ElIAs 🛡️ Estou aqui para avaliar seu bem-estar ocupacional e identificar fatores que podem ser melhorados no seu ambiente.',
    color: 'text-accent',
    bgGradient: 'from-accent/20 via-perma-a/10 to-transparent',
  },
];

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/diagnostic-chat`;

// Quick response buttons for scale answers
const SCALE_BUTTONS = [
  { value: '1', label: '1 - Nunca', emoji: '😔' },
  { value: '2', label: '2 - Raramente', emoji: '😕' },
  { value: '3', label: '3 - Às vezes', emoji: '😐' },
  { value: '4', label: '4 - Frequente', emoji: '😊' },
  { value: '5', label: '5 - Sempre', emoji: '🌟' },
];

interface DiagnosticChatbotProps {
  avatar: DiagnosticAvatar;
  onBack: () => void;
}

const DiagnosticChatbot: React.FC<DiagnosticChatbotProps> = ({ avatar, onBack }) => {
  const { user } = useSupabaseAuth();
  const { stats } = useGamification();

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [started, setStarted] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => { scrollToBottom(); }, [messages, scrollToBottom]);

  const getUserContext = () => ({
    userName: user?.name || 'Usuário',
    xp: stats.xp,
    streak: stats.streak,
    completedMissions: stats.completedMissions.length,
  });

  const streamChat = async (allMessages: Message[]) => {
    const response = await fetch(CHAT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
      },
      body: JSON.stringify({
        messages: allMessages.map(m => ({ role: m.role, content: m.content })),
        surveyId: avatar.surveyId,
        userContext: getUserContext(),
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Erro ao conectar');
    }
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

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInputValue('');
    setIsLoading(true);

    let assistantContent = '';
    const assistantId = crypto.randomUUID();

    setMessages(prev => [...prev, {
      id: assistantId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
    }]);

    try {
      const response = await streamChat(updatedMessages);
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
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) {
              assistantContent += delta;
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
          if (!raw || !raw.startsWith('data: ')) continue;
          const jsonStr = raw.slice(6).trim();
          if (jsonStr === '[DONE]') continue;
          try {
            const parsed = JSON.parse(jsonStr);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) {
              assistantContent += delta;
              setMessages(prev => prev.map(m =>
                m.id === assistantId ? { ...m, content: assistantContent } : m
              ));
            }
          } catch { /* skip */ }
        }
      }
    } catch (error) {
      console.error('Chat error:', error);
      toast.error(error instanceof Error ? error.message : 'Erro');
      setMessages(prev => prev.filter(m => m.id !== assistantId));
    } finally {
      setIsLoading(false);
    }
  };

  const startDiagnostic = () => {
    setStarted(true);
    sendMessage('Olá! Vamos começar o diagnóstico.');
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
    setStarted(false);
    toast.success('Conversa reiniciada');
  };

  // Welcome screen before starting
  if (!started) {
    return (
      <div className="flex flex-col h-[calc(100vh-8rem)] md:h-[calc(100vh-6rem)] animate-fade-in">
        {/* Back button */}
        <Button variant="ghost" onClick={onBack} className="self-start mb-4 gap-2">
          <ArrowLeft className="h-4 w-4" />
          Voltar
        </Button>

        <div className="flex-1 flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-lg mx-auto px-4"
          >
            {/* Avatar */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.2 }}
              className="relative mx-auto mb-8"
            >
              <div className={`w-36 h-36 md:w-44 md:h-44 rounded-full overflow-hidden border-4 border-primary/30 shadow-glow-lg mx-auto`}>
                <img
                  src={avatar.image}
                  alt={avatar.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.5 }}
                className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-card border border-border px-4 py-1.5 rounded-full shadow-lg"
              >
                <span className={`font-bold text-sm ${avatar.color}`}>{avatar.name}</span>
              </motion.div>
            </motion.div>

            {/* Greeting */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="space-y-4"
            >
              <p className="text-lg text-foreground leading-relaxed">
                "{avatar.greeting}"
              </p>

              <div className="flex items-center justify-center gap-3 text-sm text-muted-foreground">
                <Badge variant="outline" className="gap-1">
                  <Sparkles className="h-3 w-3 text-xp" />
                  Ganhe XP
                </Badge>
                <Badge variant="outline">
                  🧠 Baseado em Ciência
                </Badge>
                <Badge variant="outline">
                  💬 Conversa Guiada
                </Badge>
              </div>

              <Button
                size="lg"
                onClick={startDiagnostic}
                className="mt-6 px-10 bg-gradient-to-r from-primary to-accent hover:opacity-90 text-primary-foreground font-bold text-base gap-2"
              >
                <Sparkles className="h-5 w-5" />
                Iniciar Diagnóstico com {avatar.name}
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </div>
    );
  }

  // Chat interface
  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] md:h-[calc(100vh-6rem)] animate-fade-in">
      {/* Header */}
      <div className="flex-shrink-0 pb-3">
        <div className={`relative bg-gradient-to-r ${avatar.bgGradient} rounded-2xl p-4 border border-border overflow-hidden`}>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={onBack} className="shrink-0">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-primary/30 shrink-0">
              <img src={avatar.image} alt={avatar.name} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h2 className={`font-bold ${avatar.color} font-display`}>{avatar.name}</h2>
                <Badge variant="outline" className="text-[10px] gap-1 text-primary border-primary/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                  Online
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground truncate">Diagnóstico Conversacional</p>
            </div>
            {messages.length > 0 && (
              <Button variant="ghost" size="sm" onClick={clearChat} className="gap-1 text-xs shrink-0">
                <RefreshCw className="h-3 w-3" />
                Reiniciar
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 min-h-0 relative">
        <ScrollArea className="h-full pr-2">
          <div className="space-y-4 py-3">
            {messages.map((message) => (
              <ChatBubble
                key={message.id}
                message={message}
                avatarImage={avatar.image}
                avatarName={avatar.name}
                avatarColor={avatar.color}
                userName={user?.name || 'Você'}
              />
            ))}

            {isLoading && messages[messages.length - 1]?.content === '' && (
              <div className="flex items-center gap-3 px-4">
                <div className="w-8 h-8 rounded-full overflow-hidden border border-border shrink-0">
                  <img src={avatar.image} alt="" className="w-full h-full object-cover" />
                </div>
                <div className="flex items-center gap-2 text-muted-foreground bg-card px-4 py-3 rounded-2xl border border-border">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm">{avatar.name} está digitando...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>
      </div>

      {/* Quick Scale Buttons */}
      {!isLoading && messages.length > 0 && messages[messages.length - 1]?.role === 'assistant' && (
        <div className="flex-shrink-0 py-2">
          <div className="flex gap-2 overflow-x-auto pb-1 px-1">
            {SCALE_BUTTONS.map((btn) => (
              <Button
                key={btn.value}
                variant="outline"
                size="sm"
                onClick={() => sendMessage(btn.value)}
                className="shrink-0 gap-1.5 hover:bg-primary/10 hover:border-primary/30 transition-all"
              >
                <span>{btn.emoji}</span>
                <span className="text-xs">{btn.label}</span>
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="flex-shrink-0 pt-2">
        <form onSubmit={handleSubmit} className="relative">
          <div className="relative bg-card border border-border rounded-2xl overflow-hidden focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/20 transition-all">
            <Textarea
              ref={textareaRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Converse com ${avatar.name}...`}
              className="min-h-[52px] max-h-[120px] resize-none border-0 bg-transparent px-4 py-3 pr-14 focus-visible:ring-0 text-sm"
              disabled={isLoading}
            />
            <Button
              type="submit"
              size="icon"
              disabled={!inputValue.trim() || isLoading}
              className={cn(
                "absolute right-2 bottom-2 rounded-xl h-9 w-9 transition-all",
                inputValue.trim()
                  ? "bg-gradient-to-r from-primary to-accent hover:opacity-90"
                  : "bg-secondary"
              )}
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Chat Bubble with Markdown
const ChatBubble: React.FC<{
  message: Message;
  avatarImage: string;
  avatarName: string;
  avatarColor: string;
  userName: string;
}> = ({ message, avatarImage, avatarName, avatarColor, userName }) => {
  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("flex gap-3", isUser ? "flex-row-reverse" : "flex-row")}
    >
      <div className={cn(
        "flex-shrink-0 w-8 h-8 rounded-full overflow-hidden",
        isUser ? "bg-primary/20 flex items-center justify-center" : "border border-border"
      )}>
        {isUser ? (
          <User className="h-4 w-4 text-primary" />
        ) : (
          <img src={avatarImage} alt={avatarName} className="w-full h-full object-cover" />
        )}
      </div>

      <div className={cn(
        "max-w-[85%] rounded-2xl px-4 py-3",
        isUser
          ? "bg-primary text-primary-foreground rounded-tr-sm"
          : "bg-card border border-border rounded-tl-sm"
      )}>
        <p className="text-[10px] font-bold mb-1 opacity-60">
          {isUser ? userName : avatarName}
        </p>
        {isUser ? (
          <p className="text-sm leading-relaxed">{message.content}</p>
        ) : (
          <div className={cn("text-sm leading-relaxed prose prose-sm prose-invert max-w-none",
            "[&_p]:mb-2 [&_p:last-child]:mb-0 [&_strong]:text-foreground [&_em]:text-muted-foreground"
          )}>
            {message.content ? (
              <ReactMarkdown>{message.content}</ReactMarkdown>
            ) : (
              <span className="flex items-center gap-2 text-muted-foreground">
                <Loader2 className="h-3 w-3 animate-spin" />
                Digitando...
              </span>
            )}
          </div>
        )}
        <p className={cn("text-[10px] mt-2 opacity-40", isUser ? "text-right" : "text-left")}>
          {message.timestamp.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>
    </motion.div>
  );
};

export default DiagnosticChatbot;
