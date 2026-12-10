import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { useNavigate } from 'react-router-dom';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { useGamification } from '@/contexts/GamificationContext';
import { useProductAnalytics } from '@/hooks/useProductAnalytics';
import {
  Send, Sparkles, Heart, Zap, Brain, Lightbulb,
  MessageCircle, RefreshCw, User, Loader2,
  Users, Target, Trophy, Activity, Compass,
  Copy, Check, BookOpen, FlaskConical, Gamepad2,
  Video, FileText, Feather, LayoutGrid, Swords,
  HelpCircle, ChevronLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { getFunctionsBaseUrl } from '@/integrations/supabase/client';

// Specialized dynamic components
import { VideoLab } from '@/components/ia-mentora/VideoLab';
import { QuizAdaptativo } from '@/components/ia-mentora/QuizAdaptativo';
import { FlashcardDeck } from '@/components/ia-mentora/FlashcardDeck';
import { SimuladorDecisoes } from '@/components/ia-mentora/SimuladorDecisoes';
import { ArenaDebate } from '@/components/ia-mentora/ArenaDebate';
import { EstudioCodesign } from '@/components/ia-mentora/EstudioCodesign';
import { TrilhaImplementacao } from '@/components/ia-mentora/TrilhaImplementacao';
import { PoesiaPedagogica } from '@/components/ia-mentora/PoesiaPedagogica';
import { EvidenceExplorer } from '@/components/ia-mentora/EvidenceExplorer';

// ============================================
// CONSTANTS
// ============================================
const ALEGRIA_AVATAR = 'https://static.wixstatic.com/media/575677_a70d7ed8054e4759a5620b12f422e1cb~mv2.png/v1/fill/w_540,h_540,al_c,q_85,enc_avif,quality_auto/avatares%20AI%20(7).png';
const CHAT_URL = `${getFunctionsBaseUrl()}/ai-mentor`;

// ============================================
// TYPES
// ============================================
interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

type DynamicType = 'chatbot' | 'quiz' | 'flashcard' | 'videolab' | 'evidence' | 'trilha' | 'poesia' | 'simulador' | 'codesign' | 'debate';

interface Dynamic {
  id: DynamicType;
  name: string;
  icon: React.ReactNode;
  emoji: string;
  description: string;
  xp: number;
  category: 'aprendizagem' | 'conteudo' | 'acao' | 'criatividade' | 'simulacao';
}

const DYNAMICS: Dynamic[] = [
  { id: 'chatbot', name: 'Chatbot IA', icon: <MessageCircle className="h-4 w-4" />, emoji: '🤖', description: 'Diálogo socrático personalizado', xp: 5, category: 'aprendizagem' },
  { id: 'quiz', name: 'Quiz Adaptativo', icon: <Target className="h-4 w-4" />, emoji: '🎯', description: '3 níveis de desafio progressivo', xp: 8, category: 'aprendizagem' },
  { id: 'flashcard', name: 'Flashcards', icon: <BookOpen className="h-4 w-4" />, emoji: '🃏', description: 'Repetição espaçada algorítmica', xp: 3, category: 'aprendizagem' },
  { id: 'videolab', name: 'VideoLab', icon: <Video className="h-4 w-4" />, emoji: '🎬', description: 'TED + quiz + prática + ação', xp: 15, category: 'conteudo' },
  { id: 'evidence', name: 'Evidence Explorer', icon: <FlaskConical className="h-4 w-4" />, emoji: '📊', description: 'Biblioteca científica por driver', xp: 10, category: 'conteudo' },
  { id: 'trilha', name: 'Trilha de Implementação', icon: <FileText className="h-4 w-4" />, emoji: '📋', description: 'PDF técnico personalizado 90 dias', xp: 10, category: 'acao' },
  { id: 'poesia', name: 'Poesia Pedagógica', icon: <Feather className="h-4 w-4" />, emoji: '🎭', description: 'Poema + prática reflexiva', xp: 10, category: 'criatividade' },
  { id: 'simulador', name: 'Simulador de Decisões', icon: <Gamepad2 className="h-4 w-4" />, emoji: '🎮', description: 'Escolhas e consequências reais', xp: 12, category: 'simulacao' },
  { id: 'codesign', name: 'Estúdio de Co-design', icon: <LayoutGrid className="h-4 w-4" />, emoji: '🏗️', description: 'Plano de intervenção completo', xp: 15, category: 'acao' },
  { id: 'debate', name: 'Arena de Debate', icon: <Swords className="h-4 w-4" />, emoji: '⚔️', description: 'Debate socrático mapeado', xp: 12, category: 'simulacao' },
];

const CATEGORY_COLORS: Record<string, string> = {
  aprendizagem: 'text-primary border-primary/30 bg-primary/10',
  conteudo: 'text-perma-a border-perma-a/30 bg-perma-a/10',
  acao: 'text-perma-v border-perma-v/30 bg-perma-v/10',
  criatividade: 'text-xp border-xp/30 bg-xp/10',
  simulacao: 'text-badge border-badge/30 bg-badge/10',
};

const SUGGESTED_PROMPTS = [
  { icon: <Heart className="h-4 w-4" />, text: "Estou me sentindo para baixo hoje. Pode me ajudar?", category: "Emoções", color: "text-perma-p" },
  { icon: <Zap className="h-4 w-4" />, text: "Como posso encontrar mais flow no meu dia a dia?", category: "Engajamento", color: "text-perma-e" },
  { icon: <Users className="h-4 w-4" />, text: "Quero melhorar meus relacionamentos. Por onde começo?", category: "Relacionamentos", color: "text-perma-r" },
  { icon: <Compass className="h-4 w-4" />, text: "Me sinto perdido(a). Como encontrar propósito?", category: "Significado", color: "text-perma-m" },
  { icon: <Target className="h-4 w-4" />, text: "Tenho dificuldade em alcançar meus objetivos.", category: "Realização", color: "text-perma-a" },
  { icon: <Activity className="h-4 w-4" />, text: "Estou sem energia. O que posso fazer?", category: "Vitalidade", color: "text-perma-v" },
];

// Dynamics that have their own specialized UI (not chat-based)
const SPECIALIZED_DYNAMICS: DynamicType[] = ['quiz', 'flashcard', 'videolab', 'evidence', 'trilha', 'poesia', 'simulador', 'codesign', 'debate'];

// ============================================
// TYPING INDICATOR
// ============================================
const TypingIndicator = () => (
  <div className="flex items-center gap-3 px-4 py-3">
    <img src={ALEGRIA_AVATAR} alt="AlegrIA" className="w-8 h-8 rounded-xl object-cover shadow-md" />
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
// PERMA CONTEXT BAR
// ============================================
const PermaContextBar: React.FC<{ stats: ReturnType<typeof useGamification>['stats'] }> = ({ stats }) => {
  const items = [
    { label: 'XP', value: stats.xp.toLocaleString(), icon: Zap, color: 'text-xp' },
    { label: 'Streak', value: `${stats.streak}d`, icon: Activity, color: 'text-streak' },
    { label: 'Missões', value: stats.completedMissions.length, icon: Target, color: 'text-perma-a' },
    { label: 'Badges', value: stats.badges.length, icon: Trophy, color: 'text-perma-m' },
  ];

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
      {items.map(item => (
        <div key={item.label} className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary/80 rounded-full border border-border shrink-0">
          <item.icon className={cn("h-3 w-3", item.color)} />
          <span className="text-[10px] font-bold text-foreground">{item.value}</span>
          <span className="text-[10px] text-muted-foreground">{item.label}</span>
        </div>
      ))}
    </div>
  );
};

// ============================================
// MESSAGE BUBBLE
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
      {isUser ? (
        <div className="flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center mt-1 bg-primary/20 text-primary">
          <User className="h-4 w-4" />
        </div>
      ) : (
        <img src={ALEGRIA_AVATAR} alt="AlegrIA" className="flex-shrink-0 w-8 h-8 rounded-xl object-cover mt-1 shadow-md" />
      )}

      <div className={cn("max-w-[85%] md:max-w-[75%]")}>
        <p className={cn(
          "text-[10px] font-bold mb-1 px-1",
          isUser ? "text-right text-primary/70" : "text-muted-foreground"
        )}>
          {isUser ? userName : '✨ AlegrIA'}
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

          {isStreaming && !isUser && (
            <motion.span
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.5, repeat: Infinity }}
              className="inline-block w-0.5 h-4 bg-primary ml-0.5 align-text-bottom"
            />
          )}
        </div>

        {!isUser && message.content && !isStreaming && (
          <div className="flex items-center gap-1 mt-1 px-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button variant="ghost" size="icon" aria-label={copied ? "Copiado" : "Copiar resposta"} className="h-6 w-6 rounded-md" onClick={handleCopy}>
              {copied ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3 text-muted-foreground" />}
            </Button>
            <span className="text-[10px] text-muted-foreground">
              {message.timestamp.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        )}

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
// DYNAMICS SIDEBAR
// ============================================
const DynamicsSidebar: React.FC<{
  activeDynamic: DynamicType;
  onSelect: (d: DynamicType) => void;
  isOpen: boolean;
  onClose: () => void;
}> = ({ activeDynamic, onSelect, isOpen, onClose }) => {
  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 md:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      <motion.aside
        className={cn(
          "md:w-72 md:relative md:block md:shrink-0",
          "fixed inset-y-0 left-0 z-50 w-72 md:z-auto",
          !isOpen && "hidden md:block"
        )}
        initial={false}
      >
        <div className="h-full bg-card border-r border-border md:border md:rounded-2xl overflow-hidden flex flex-col">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Dinâmicas de Aprendizagem</h3>
            <button onClick={onClose} className="md:hidden p-1 rounded-lg hover:bg-secondary">
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
          <ScrollArea className="flex-1">
            <div className="p-2 space-y-1">
              {DYNAMICS.map(d => {
                const isActive = activeDynamic === d.id;
                const catColor = CATEGORY_COLORS[d.category];
                return (
                  <button
                    key={d.id}
                    onClick={() => { onSelect(d.id); onClose(); }}
                    className={cn(
                      "w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all duration-200",
                      isActive
                        ? "bg-primary/15 border border-primary/30 text-foreground"
                        : "hover:bg-secondary/60 text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <span className="text-lg">{d.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <p className={cn("text-xs font-bold truncate", isActive && "text-foreground")}>{d.name}</p>
                      <p className="text-[10px] text-muted-foreground truncate">{d.description}</p>
                    </div>
                    <Badge variant="outline" className={cn("text-[8px] shrink-0 px-1.5", catColor)}>
                      +{d.xp}
                    </Badge>
                  </button>
                );
              })}
            </div>
          </ScrollArea>
        </div>
      </motion.aside>
    </>
  );
};

// ============================================
// MAIN COMPONENT
// ============================================
const IAMentora: React.FC = () => {
  const { user } = useSupabaseAuth();
  const { stats, addXp } = useGamification();
  const { trackEvent } = useProductAnalytics();
  const navigate = useNavigate();

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [activeDynamic, setActiveDynamic] = useState<DynamicType>('chatbot');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // AI bridge state for onAskAI/aiResponse pattern
  const [aiResponse, setAiResponse] = useState<string | undefined>(undefined);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => { scrollToBottom(); }, [messages, scrollToBottom]);

  const currentDynamic = DYNAMICS.find(d => d.id === activeDynamic)!;

  const PILLAR_MAP: Record<string, 'P' | 'E' | 'R' | 'M' | 'A' | 'V'> = {
    'Emoções Positivas': 'P', 'Engajamento': 'E', 'Relacionamentos': 'R',
    'Significado': 'M', 'Realização': 'A', 'Vitalidade': 'V',
  };
  const pillarLetter = (name: string): 'P' | 'E' | 'R' | 'M' | 'A' | 'V' => PILLAR_MAP[name] ?? 'E';
  const activePillarLetter = pillarLetter('Vitalidade');

  const getUserContext = () => ({
    userName: user?.name || 'Usuário',
    userRole: user?.role || 'estudante',
    xp: stats.xp,
    streak: stats.streak,
    completedMissions: stats.completedMissions.length,
    badges: stats.badges.length,
    strongestPillar: 'Emoções Positivas',
    weakestPillar: 'Vitalidade',
    lastCheckIn: 'Recente',
    dynamicType: activeDynamic,
    activePillar: pillarLetter('Vitalidade'),
    activePillarName: 'Vitalidade',
  });

  // AI bridge: used by specialized components (onAskAI pattern)
  const handleAskAI = useCallback(async (prompt: string) => {
    try {
      const response = await fetch(CHAT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          messages: [{ role: 'user', content: prompt }],
          userContext: getUserContext(),
        }),
      });

      if (!response.ok) return;
      if (!response.body) return;

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let result = '';
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const json = line.slice(6).trim();
          if (json === '[DONE]') break;
          try {
            result += JSON.parse(json).choices?.[0]?.delta?.content || '';
          } catch { /* skip */ }
        }
      }

      setAiResponse(result);
    } catch (error) {
      console.error('AI bridge error:', error);
    }
  }, [activeDynamic, stats]);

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
      if (response.status === 429) throw new Error('Muitas requisições. Aguarde um momento.');
      if (response.status === 402) throw new Error('Limite de uso atingido.');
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
    if (messages.length === 0) trackEvent('first_ia_interaction', { dynamic: activeDynamic });
    setInputValue('');
    setIsLoading(true);

    let assistantContent = '';
    const assistantId = crypto.randomUUID();
    setStreamingId(assistantId);

    setMessages(prev => [...prev, { id: assistantId, role: 'assistant', content: '', timestamp: new Date() }]);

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
              setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, content: assistantContent } : m));
            }
          } catch { buffer = line + '\n' + buffer; break; }
        }
      }

      if (buffer.trim()) {
        for (const raw of buffer.split('\n')) {
          if (!raw || raw.startsWith(':') || raw.trim() === '' || !raw.startsWith('data: ')) continue;
          const jsonStr = raw.slice(6).trim();
          if (jsonStr === '[DONE]') continue;
          try {
            const parsed = JSON.parse(jsonStr);
            const deltaContent = parsed.choices?.[0]?.delta?.content;
            if (deltaContent) {
              assistantContent += deltaContent;
              setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, content: assistantContent } : m));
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

  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); sendMessage(inputValue); };
  const handleKeyDown = (e: React.KeyboardEvent) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(e); } };

  const clearChat = () => { setMessages([]); toast.success('Conversa reiniciada'); };

  const handleDynamicChange = (d: DynamicType) => {
    setActiveDynamic(d);
    setMessages([]);
    setAiResponse(undefined);
    // Specialized dynamics have their own UI — no need to send a chat message
  };

  const isSpecialized = SPECIALIZED_DYNAMICS.includes(activeDynamic);

  return (
    <div className="flex gap-4 h-[calc(100vh-8rem)] md:h-[calc(100vh-6rem)] animate-fade-in">
      {/* Sidebar */}
      <DynamicsSidebar
        activeDynamic={activeDynamic}
        onSelect={handleDynamicChange}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="flex-shrink-0 pb-3 space-y-3">
          <div className="relative bg-gradient-to-br from-primary/15 via-accent/8 to-card rounded-2xl p-4 border border-border overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />

            <div className="relative z-10 flex items-start gap-4">
              {/* Mobile sidebar toggle */}
              <button onClick={() => setSidebarOpen(true)} className="md:hidden p-2 -ml-1 rounded-xl hover:bg-secondary/80">
                <BookOpen className="h-5 w-5 text-muted-foreground" />
              </button>

              <motion.img
                src={ALEGRIA_AVATAR}
                alt="AlegrIA"
                className="w-12 h-12 rounded-2xl shadow-lg shadow-primary/20 object-cover"
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h1 className="text-xl font-bold text-foreground font-display">AlegrIA</h1>
                  <Badge variant="outline" className="text-primary border-primary/30 gap-1 text-[10px]">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                    Online
                  </Badge>
                </div>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  Sua mentora em Ciência da Felicidade PERMA+V · <span className="font-medium text-foreground/70">{currentDynamic.emoji} {currentDynamic.name}</span>
                </p>
              </div>

              {messages.length > 0 && activeDynamic === 'chatbot' && (
                <Button variant="outline" size="sm" onClick={clearChat} className="gap-1.5 text-xs shrink-0">
                  <RefreshCw className="h-3 w-3" /> Nova
                </Button>
              )}
            </div>
          </div>

          <PermaContextBar stats={stats} />
        </div>

        {/* Content Area — specialized UIs or chat */}
        <div className="flex-1 min-h-0 relative overflow-auto">

          {activeDynamic === 'videolab' && (
            <VideoLab
              currentModule={activePillarLetter}
              userName={user?.name || 'Você'}
              onComplete={(xp) => {
                addXp(xp, 'VideoLab completo');
                toast.success(`VideoLab concluído! +${xp} IFT 🎬`);
              }}
            />
          )}

          {activeDynamic === 'quiz' && (
            <QuizAdaptativo
              currentModule={activePillarLetter}
              userName={user?.name || 'Você'}
              onComplete={(score, xp) => {
                addXp(xp, 'Quiz PERMA+V');
                toast.success(`Quiz concluído! ${score}% · +${xp} IFT 🎯`);
              }}
              onAskAI={handleAskAI}
              aiResponse={aiResponse}
            />
          )}

          {activeDynamic === 'flashcard' && (
            <FlashcardDeck
              currentModule={activePillarLetter}
              userName={user?.name || 'Você'}
              onAskAI={handleAskAI}
              aiResponse={aiResponse}
              onXpGain={(xp) => {
                addXp(xp, 'Flashcards PERMA+V');
                toast.success(`Flashcards revisados! +${xp} IFT 🃏`);
              }}
            />
          )}

          {activeDynamic === 'simulador' && (
            <SimuladorDecisoes
              currentModule={activePillarLetter}
              userName={user?.name || 'Você'}
              userRole={user?.role || 'estudante'}
              onComplete={(xp) => {
                addXp(xp, 'Simulador de Decisões');
                toast.success(`Simulação concluída! +${xp} IFT 🎮`);
              }}
              onAskAI={handleAskAI}
              aiResponse={aiResponse}
            />
          )}

          {activeDynamic === 'poesia' && (
            <PoesiaPedagogica
              currentModule={activePillarLetter}
              userName={user?.name || 'Você'}
              onComplete={(xp) => {
                addXp(xp, 'Poesia Pedagógica');
                toast.success(`Poesia criada! +${xp} IFT 🎭`);
              }}
              onAskAI={handleAskAI}
              aiResponse={aiResponse}
            />
          )}

          {activeDynamic === 'debate' && (
            <ArenaDebate
              currentModule={activePillarLetter}
              userName={user?.name || 'Você'}
              onComplete={(xp) => {
                addXp(xp, 'Arena de Debate');
                toast.success(`Debate concluído! +${xp} IFT ⚔️`);
              }}
              onAskAI={handleAskAI}
              aiResponse={aiResponse}
            />
          )}

          {activeDynamic === 'codesign' && (
            <EstudioCodesign
              currentModule={activePillarLetter}
              userName={user?.name || 'Você'}
              onComplete={(xp) => {
                addXp(xp, 'Estúdio de Co-design');
                toast.success(`Co-design concluído! +${xp} IFT 🏗️`);
              }}
              onAskAI={handleAskAI}
              aiResponse={aiResponse}
            />
          )}

          {activeDynamic === 'trilha' && (
            <TrilhaImplementacao
              currentModule={activePillarLetter}
              userName={user?.name || 'Você'}
              onComplete={(xp) => {
                addXp(xp, 'Trilha de Implementação');
                toast.success(`Trilha gerada! +${xp} IFT 📋`);
              }}
              onAskAI={handleAskAI}
              aiResponse={aiResponse}
            />
          )}

          {activeDynamic === 'evidence' && (
            <EvidenceExplorer
              currentPillar={activePillarLetter}
              onNavigateBemEstarTV={() => navigate('/bemestartv')}
            />
          )}

          {/* Chatbot — keeps the original chat UI */}
          {activeDynamic === 'chatbot' && (
            <ScrollArea className="h-full pr-2">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center py-6">
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="relative mb-5"
                  >
                    <img src={ALEGRIA_AVATAR} alt="AlegrIA" className="w-20 h-20 rounded-2xl shadow-xl shadow-primary/20 object-cover" />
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
                  <p className="text-muted-foreground text-center text-sm max-w-md mb-1">
                    Sou a <strong>AlegrIA</strong>, sua mentora em Ciência da Felicidade e PERMA+V.
                  </p>
                  <p className="text-muted-foreground/60 text-center text-xs max-w-md mb-6">
                    Dinâmica ativa: <strong>{currentDynamic.emoji} {currentDynamic.name}</strong> — {currentDynamic.description}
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
          )}
        </div>

        {/* Input Area — only for chatbot */}
        {activeDynamic === 'chatbot' && (
          <div className="flex-shrink-0 pt-3">
            <form onSubmit={handleSubmit} className="relative">
              <div className="relative bg-card border border-border rounded-2xl overflow-hidden focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/20 transition-all">
                <Textarea
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={`Converse com AlegrIA sobre ${currentDynamic.name.toLowerCase()}...`}
                  className="min-h-[56px] max-h-[160px] resize-none border-0 bg-transparent px-4 py-3.5 pr-14 focus-visible:ring-0 text-sm"
                  disabled={isLoading}
                />
                <Button
                  type="submit"
                  size="icon" aria-label="Enviar mensagem"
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
                AlegrIA · Suporte geral de bem-estar • Para saúde mental, consulte um profissional
              </p>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default IAMentora;
