import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { useGamification } from '@/contexts/GamificationContext';
import { 
  Bot, Send, Sparkles, Heart, Zap, Brain, Lightbulb,
  MessageCircle, RefreshCw, ChevronDown, User, Loader2,
  Sun, Users, Target, Trophy, Activity, Compass
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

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
}

const SUGGESTED_PROMPTS: SuggestedPrompt[] = [
  { 
    icon: <Heart className="h-4 w-4 text-perma-p" />, 
    text: "Estou me sentindo para baixo hoje. Pode me ajudar?",
    category: "Emoções"
  },
  { 
    icon: <Zap className="h-4 w-4 text-perma-e" />, 
    text: "Como posso encontrar mais flow no meu dia a dia?",
    category: "Engajamento"
  },
  { 
    icon: <Users className="h-4 w-4 text-perma-r" />, 
    text: "Quero melhorar meus relacionamentos. Por onde começo?",
    category: "Relacionamentos"
  },
  { 
    icon: <Compass className="h-4 w-4 text-perma-m" />, 
    text: "Me sinto perdido(a). Como encontrar propósito?",
    category: "Significado"
  },
  { 
    icon: <Target className="h-4 w-4 text-perma-a" />, 
    text: "Tenho dificuldade em alcançar meus objetivos.",
    category: "Realização"
  },
  { 
    icon: <Activity className="h-4 w-4 text-perma-v" />, 
    text: "Estou sem energia. O que posso fazer?",
    category: "Vitalidade"
  },
];

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-mentor`;

const IAMentora: React.FC = () => {
  const { user } = useSupabaseAuth();
  const { stats } = useGamification();
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);
  
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Prepare user context for AI
  const getUserContext = () => ({
    userName: user?.name || 'Usuário',
    xp: stats.xp,
    streak: stats.streak,
    completedMissions: stats.completedMissions.length,
    badges: stats.badges.length,
    strongestPillar: 'Emoções Positivas',
    weakestPillar: 'Vitalidade',
    lastCheckIn: 'Ontem',
  });

  // Stream chat response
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
      throw new Error(errorData.error || 'Erro ao conectar com a IA');
    }

    if (!response.body) {
      throw new Error('Resposta vazia');
    }

    return response;
  };

  // Send message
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

    // Create placeholder for assistant message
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

        // Process SSE lines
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
                m.id === assistantId 
                  ? { ...m, content: assistantContent }
                  : m
              ));
            }
          } catch {
            // Incomplete JSON, put back and wait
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
                m.id === assistantId 
                  ? { ...m, content: assistantContent }
                  : m
              ));
            }
          } catch { /* ignore */ }
        }
      }

    } catch (error) {
      console.error('Chat error:', error);
      toast.error(error instanceof Error ? error.message : 'Erro ao enviar mensagem');
      
      // Remove failed assistant message
      setMessages(prev => prev.filter(m => m.id !== assistantId));
    } finally {
      setIsLoading(false);
    }
  };

  // Handle form submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(inputValue);
  };

  // Handle Enter key (Shift+Enter for newline)
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  // Clear chat
  const clearChat = () => {
    setMessages([]);
    toast.success('Conversa reiniciada');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] md:h-[calc(100vh-6rem)] animate-fade-in">
      {/* Header */}
      <div className="flex-shrink-0 pb-4">
        <div className="relative bg-gradient-to-br from-primary/20 via-accent/10 to-card rounded-2xl p-6 border border-border overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />
          
          <div className="relative z-10 flex items-start gap-4">
            <div className="p-3 bg-gradient-to-br from-primary to-accent rounded-2xl shadow-lg">
              <Bot className="h-8 w-8 text-white" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-2xl font-bold text-foreground font-display">IA Mentora</h1>
                <Badge variant="outline" className="text-primary border-primary/30 gap-1">
                  <Sparkles className="h-3 w-3" />
                  Online
                </Badge>
              </div>
              <p className="text-muted-foreground text-sm">
                Sua companheira de jornada no florescimento. Converse sobre bem-estar, receba apoio e recomendações personalizadas.
              </p>
            </div>
            
            {messages.length > 0 && (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={clearChat}
                className="gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                Nova Conversa
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 min-h-0 relative">
        <ScrollArea className="h-full pr-4" ref={scrollAreaRef}>
          {messages.length === 0 ? (
            // Welcome State
            <div className="h-full flex flex-col items-center justify-center py-8">
              <div className="relative mb-6">
                <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary to-accent flex items-center justify-center animate-pulse">
                  <Brain className="h-10 w-10 text-white" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-perma-m rounded-full flex items-center justify-center border-4 border-background">
                  <Heart className="h-4 w-4 text-white fill-current" />
                </div>
              </div>
              
              <h2 className="text-xl font-bold text-foreground mb-2">Olá, {user?.name?.split(' ')[0]}! 👋</h2>
              <p className="text-muted-foreground text-center max-w-md mb-8">
                Sou sua IA Mentora especializada em bem-estar e Ciência da Felicidade. 
                Como posso te ajudar hoje?
              </p>
              
              {/* Suggested Prompts */}
              <div className="w-full max-w-2xl">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 text-center">
                  Sugestões para começar
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {SUGGESTED_PROMPTS.map((prompt, idx) => (
                    <Card 
                      key={idx}
                      className="cursor-pointer hover:border-primary/50 hover:bg-secondary/50 transition-all group"
                      onClick={() => sendMessage(prompt.text)}
                    >
                      <CardContent className="p-4 flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-secondary group-hover:bg-primary/10 transition-colors">
                          {prompt.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <Badge variant="outline" className="text-[10px] mb-1">
                            {prompt.category}
                          </Badge>
                          <p className="text-sm text-muted-foreground group-hover:text-foreground transition-colors line-clamp-2">
                            {prompt.text}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            // Messages
            <div className="space-y-4 py-4">
              {messages.map((message) => (
                <MessageBubble key={message.id} message={message} userName={user?.name || 'Você'} />
              ))}
              
              {isLoading && messages[messages.length - 1]?.content === '' && (
                <div className="flex items-center gap-2 text-muted-foreground px-4">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm">Pensando...</span>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
          )}
        </ScrollArea>

        {/* Scroll to bottom button */}
        {showScrollButton && (
          <Button
            size="icon"
            variant="secondary"
            className="absolute bottom-4 right-4 rounded-full shadow-lg"
            onClick={scrollToBottom}
          >
            <ChevronDown className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Input Area */}
      <div className="flex-shrink-0 pt-4">
        <form onSubmit={handleSubmit} className="relative">
          <div className="relative bg-card border border-border rounded-2xl overflow-hidden focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/20 transition-all">
            <Textarea
              ref={textareaRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Digite sua mensagem..."
              className="min-h-[60px] max-h-[200px] resize-none border-0 bg-transparent px-4 py-4 pr-14 focus-visible:ring-0"
              disabled={isLoading}
            />
            <Button
              type="submit"
              size="icon"
              disabled={!inputValue.trim() || isLoading}
              className={cn(
                "absolute right-3 bottom-3 rounded-xl transition-all",
                inputValue.trim() 
                  ? "bg-gradient-to-r from-primary to-accent hover:opacity-90" 
                  : "bg-secondary"
              )}
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </div>
          
          <p className="text-[10px] text-muted-foreground text-center mt-2">
            A IA Mentora oferece suporte geral de bem-estar. Para questões de saúde mental, consulte um profissional.
          </p>
        </form>
      </div>
    </div>
  );
};

// Message Bubble Component
const MessageBubble: React.FC<{ message: Message; userName: string }> = ({ message, userName }) => {
  const isUser = message.role === 'user';
  
  return (
    <div className={cn(
      "flex gap-3",
      isUser ? "flex-row-reverse" : "flex-row"
    )}>
      {/* Avatar */}
      <div className={cn(
        "flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center",
        isUser 
          ? "bg-primary/20 text-primary" 
          : "bg-gradient-to-br from-primary to-accent text-white"
      )}>
        {isUser ? (
          <User className="h-4 w-4" />
        ) : (
          <Bot className="h-4 w-4" />
        )}
      </div>
      
      {/* Message Content */}
      <div className={cn(
        "max-w-[80%] rounded-2xl px-4 py-3",
        isUser 
          ? "bg-primary text-primary-foreground rounded-tr-sm" 
          : "bg-card border border-border rounded-tl-sm"
      )}>
        <p className="text-xs font-bold mb-1 opacity-70">
          {isUser ? userName : 'IA Mentora'}
        </p>
        <div className={cn(
          "text-sm leading-relaxed whitespace-pre-wrap",
          isUser ? "text-primary-foreground" : "text-foreground"
        )}>
          {message.content || (
            <span className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="h-3 w-3 animate-spin" />
              Digitando...
            </span>
          )}
        </div>
        <p className={cn(
          "text-[10px] mt-2 opacity-50",
          isUser ? "text-right" : "text-left"
        )}>
          {message.timestamp.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>
    </div>
  );
};

export default IAMentora;
