import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Brain, Sparkles, TrendingUp, Heart, Activity, Target, BookOpen, ChevronRight, Calendar, Users, Zap, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface Devolutiva {
  id: string;
  teamName: string;
  phase: string;
  date: string;
  recognitions: string[];
  patterns: string[];
  recommendations: { practice: string; reason: string; permaFactor: string }[];
  tone: string;
}

// Onda 9 (defensabilidade): estes são EXEMPLOS ILUSTRATIVOS do formato das
// devolutivas — não há pipeline de geração real ainda, então nunca podem ser
// exibidos como resultado real de uma turma. A UI rotula cada card como
// "Exemplo" e o banner do topo explica que a devolutiva real aparece após a
// turma completar uma fase. (Antes: apresentados como dados reais.)
const EXEMPLO_DEVOLUTIVAS: Devolutiva[] = [
  {
    id: '1',
    teamName: 'Turma 3A — Nó da Esperança',
    phase: 'Educar (Semana 4)',
    date: '2026-03-08',
    recognitions: [
      'Vocês completaram 92% das práticas de gratidão — isso é excepcional!',
      'A participação no Diário de 3 Coisas Boas foi a mais alta da escola.',
      'O mural coletivo de forças VIA ficou incrível e inspirou 2 outras turmas.',
    ],
    patterns: [
      'Engajamento forte em práticas de Emoções Positivas (P) e Relacionamentos (R).',
      'Participação menor em práticas de Vitalidade (V) e Autocuidado — pode ser foco da próxima fase.',
      'Check-ins mostram melhora consistente no humor coletivo ao longo das últimas 3 semanas.',
    ],
    recommendations: [
      { practice: 'Pausa do Corpo de 5 Minutos', reason: 'Para fortalecer a dimensão Vitalidade, que teve menor engajamento', permaFactor: 'V' },
      { practice: '10 Minutos de Movimento por Dia', reason: 'Combina bem com o alto engajamento social — podem fazer em grupo!', permaFactor: 'V' },
      { practice: 'WOOP para 1 Hábito', reason: 'Aproveitar a energia positiva para criar hábitos duradouros', permaFactor: 'A' },
    ],
    tone: 'Vocês estão mostrando que quando uma turma se une com propósito, a transformação acontece! 🌟',
  },
  {
    id: '2',
    teamName: 'Turma 2B — Nó do Cerrado',
    phase: 'Educar (Semana 4)',
    date: '2026-03-08',
    recognitions: [
      'O projeto de Reconhecimento de Invisíveis tocou toda a equipe da escola.',
      'Vocês foram a primeira turma a completar a Corrente de Gratidão — alcançaram 47 pessoas!',
    ],
    patterns: [
      'Forte em Prosocialidade (R) e Significado (M).',
      'Engajamento menor em práticas individuais — preferência clara por atividades coletivas.',
      'Alguns estudantes relataram dificuldade com práticas de tempo sozinho.',
    ],
    recommendations: [
      { practice: 'Conversa de 10 Minutos com Desconhecido', reason: 'Aproveita a força relacional, mas expande para novas conexões', permaFactor: 'R' },
      { practice: 'Carta para Meu Eu do Futuro', reason: 'Prática individual que conecta com propósito — pode ser feita opcionalmente em dupla', permaFactor: 'M' },
      { practice: 'Auditoria de Feed', reason: 'Proteção contra comparação tóxica — relevante para turmas muito conectadas', permaFactor: 'E' },
    ],
    tone: 'Vocês são a turma que mais conecta pessoas nesta escola. Isso é uma superpotência! 💛',
  },
];

const PERMA_COLORS: Record<string, string> = {
  P: 'bg-[hsl(var(--perma-p))]/10 text-[hsl(var(--perma-p))] border-[hsl(var(--perma-p))]/30',
  E: 'bg-[hsl(var(--perma-e))]/10 text-[hsl(var(--perma-e))] border-[hsl(var(--perma-e))]/30',
  R: 'bg-[hsl(var(--perma-r))]/10 text-[hsl(var(--perma-r))] border-[hsl(var(--perma-r))]/30',
  M: 'bg-[hsl(var(--perma-m))]/10 text-[hsl(var(--perma-m))] border-[hsl(var(--perma-m))]/30',
  A: 'bg-[hsl(var(--perma-a))]/10 text-[hsl(var(--perma-a))] border-[hsl(var(--perma-a))]/30',
  V: 'bg-[hsl(var(--perma-v))]/10 text-[hsl(var(--perma-v))] border-[hsl(var(--perma-v))]/30',
};

const DevolutivasIA = () => {
  const [expanded, setExpanded] = useState<string | null>(EXEMPLO_DEVOLUTIVAS[0].id);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-foreground font-display flex items-center gap-2">
          <Brain className="h-6 w-6 text-primary" />
          Devolutivas da IA Mentora
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Como serão os relatórios por turma gerados após cada fase — reconhecimento, padrões e recomendações
        </p>
      </div>

      {/* Onda 9: banner de prévia — os cards abaixo são exemplos do formato,
          nunca dados reais de uma turma (não há pipeline de geração ainda). */}
      <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4">
        <div className="flex items-start gap-3">
          <Sparkles className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
          <p className="text-xs text-foreground/90">
            <strong className="text-amber-600 dark:text-amber-400">Prévia ilustrativa.</strong> Os exemplos abaixo mostram o
            <strong> formato</strong> das devolutivas. A devolutiva real da sua turma aparece aqui automaticamente
            após ela concluir a primeira fase — com base nos dados agregados reais (nunca individuais).
          </p>
        </div>
      </div>

      <div className="bg-card rounded-2xl border border-border p-4">
        <div className="flex items-center gap-3">
          <Shield className="h-5 w-5 text-accent" />
          <p className="text-xs text-muted-foreground">
            <strong className="text-foreground">Guardrails ativos:</strong> A IA nunca diz "vocês estão tristes/deprimidos". Sempre foca em práticas e potencial.
            Dados são sempre agregados por turma, nunca individuais.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {EXEMPLO_DEVOLUTIVAS.map((dev) => {
          const isExpanded = expanded === dev.id;
          return (
            <motion.div key={dev.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="bg-card rounded-2xl border border-border overflow-hidden"
            >
              <button onClick={() => setExpanded(isExpanded ? null : dev.id)}
                className="w-full flex items-center gap-4 p-5 text-left hover:bg-secondary/30 transition-colors"
              >
                <div className="p-2.5 rounded-xl bg-primary/10 text-primary shrink-0">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-bold text-foreground">{dev.teamName}</p>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                      Exemplo
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground flex items-center gap-2">
                    <Calendar className="h-3 w-3" /> {dev.date} • {dev.phase}
                  </p>
                </div>
                <ChevronRight className={cn("h-5 w-5 text-muted-foreground transition-transform", isExpanded && "rotate-90")} />
              </button>

              {isExpanded && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-5 pb-6 space-y-5">
                  {/* Recognitions */}
                  <div>
                    <h4 className="text-sm font-bold text-foreground flex items-center gap-2 mb-3">
                      <TrendingUp className="h-4 w-4 text-emerald-400" />
                      Reconhecimento de Conquistas
                    </h4>
                    <div className="space-y-2">
                      {dev.recognitions.map((r, i) => (
                        <div key={i} className="flex items-start gap-2 text-sm">
                          <span className="text-emerald-400 shrink-0 mt-0.5">✓</span>
                          <p className="text-foreground/90">{r}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Patterns */}
                  <div>
                    <h4 className="text-sm font-bold text-foreground flex items-center gap-2 mb-3">
                      <Activity className="h-4 w-4 text-primary" />
                      Padrões Identificados
                    </h4>
                    <div className="space-y-2">
                      {dev.patterns.map((p, i) => (
                        <div key={i} className="flex items-start gap-2 text-sm">
                          <span className="text-primary shrink-0 mt-0.5">→</span>
                          <p className="text-muted-foreground">{p}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recommendations */}
                  <div>
                    <h4 className="text-sm font-bold text-foreground flex items-center gap-2 mb-3">
                      <BookOpen className="h-4 w-4 text-accent" />
                      Práticas Recomendadas
                    </h4>
                    <div className="space-y-2">
                      {dev.recommendations.map((rec, i) => (
                        <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-secondary/30 border border-border">
                          <span className={cn("text-[10px] font-bold px-2 py-1 rounded-full border shrink-0", PERMA_COLORS[rec.permaFactor])}>
                            {rec.permaFactor}
                          </span>
                          <div>
                            <p className="text-sm font-bold text-foreground">{rec.practice}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">{rec.reason}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Closing tone */}
                  <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 text-center">
                    <p className="text-sm text-foreground italic">{dev.tone}</p>
                    <p className="text-[10px] text-muted-foreground mt-2">— IA Mentora da Game da Felicidade</p>
                  </div>
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default DevolutivasIA;
