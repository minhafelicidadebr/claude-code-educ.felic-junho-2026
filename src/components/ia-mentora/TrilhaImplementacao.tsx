// ============================================
// TrilhaImplementacao — Wizard 4 perguntas + PDF
// ============================================

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { FileText, ArrowRight, ArrowLeft, Loader2, Download, Sparkles, CheckCircle2 } from 'lucide-react';
import jsPDF from 'jspdf';

interface TrilhaPlano {
  sprint1: { titulo: string; acoes: string[]; meta: string };
  sprint2: { titulo: string; acoes: string[]; meta: string };
  sprint3: { titulo: string; acoes: string[]; meta: string };
  praticas: { nome: string; duracao: string; frequencia: string }[];
  frase_compromisso: string;
}

interface TrilhaImplementacaoProps {
  currentModule: string;
  userName: string;
  onComplete: (xp: number) => void;
  onAskAI: (prompt: string) => void;
  aiResponse?: string;
}

type Step = 0 | 1 | 2 | 3 | 'generating' | 'preview' | 'complete';

const QUESTIONS = [
  { label: 'Objetivo', question: 'Qual é o principal objetivo que você quer alcançar?', placeholder: 'Ex: Melhorar o clima emocional da minha turma...' },
  { label: 'Obstáculos', question: 'Quais são os maiores obstáculos que você enfrenta?', placeholder: 'Ex: Falta de tempo, resistência dos alunos...' },
  { label: 'Recursos', question: 'Que recursos você já tem disponíveis?', placeholder: 'Ex: Apoio da direção, espaço para reuniões...' },
  { label: 'Indicador', question: 'Como você saberá que conseguiu?', placeholder: 'Ex: Aumento de 20% na participação dos alunos...' },
];

export const TrilhaImplementacao: React.FC<TrilhaImplementacaoProps> = ({
  currentModule, userName, onComplete, onAskAI, aiResponse
}) => {
  const [step, setStep] = useState<Step>(0);
  const [answers, setAnswers] = useState<string[]>(['', '', '', '']);
  const [plano, setPlano] = useState<TrilhaPlano | null>(null);

  // Parse AI response for plan
  useEffect(() => {
    if (!aiResponse || step !== 'generating') return;
    try {
      const match = aiResponse.match(/\{[\s\S]*\}/);
      if (match) {
        const parsed = JSON.parse(match[0]) as TrilhaPlano;
        setPlano(parsed);
        setStep('preview');
      }
    } catch (e) {
      console.error('Failed to parse trilha JSON:', e);
    }
  }, [aiResponse]);

  const handleGenerate = () => {
    setStep('generating');
    const prompt = `Crie um plano de implementação de 90 dias para ${userName} sobre "${currentModule}".
Contexto:
- Objetivo: ${answers[0]}
- Obstáculos: ${answers[1]}
- Recursos: ${answers[2]}
- Indicador de sucesso: ${answers[3]}

Responda SOMENTE em JSON puro:
{"sprint1":{"titulo":"Sprint 1 (Dias 1-30)","acoes":["ação 1","ação 2","ação 3"],"meta":"Meta do sprint 1"},
"sprint2":{"titulo":"Sprint 2 (Dias 31-60)","acoes":["..."],"meta":"..."},
"sprint3":{"titulo":"Sprint 3 (Dias 61-90)","acoes":["..."],"meta":"..."},
"praticas":[{"nome":"Prática diária","duracao":"10min","frequencia":"Diária"}],
"frase_compromisso":"Eu, ${userName}, me comprometo a..."}`;
    onAskAI(prompt);
  };

  const generatePDF = () => {
    if (!plano) return;
    const doc = new jsPDF();
    let y = 20;

    doc.setFontSize(18);
    doc.text('Trilha de Implementação - 90 Dias', 20, y);
    y += 10;
    doc.setFontSize(10);
    doc.text(`${userName} · ${currentModule} · ${new Date().toLocaleDateString('pt-BR')}`, 20, y);
    y += 15;

    [plano.sprint1, plano.sprint2, plano.sprint3].forEach(sprint => {
      doc.setFontSize(13);
      doc.text(sprint.titulo, 20, y);
      y += 8;
      doc.setFontSize(10);
      sprint.acoes.forEach(acao => {
        doc.text(`• ${acao}`, 25, y);
        y += 6;
      });
      doc.text(`Meta: ${sprint.meta}`, 25, y);
      y += 12;
    });

    if (plano.praticas?.length) {
      doc.setFontSize(13);
      doc.text('Práticas Recomendadas', 20, y);
      y += 8;
      doc.setFontSize(10);
      plano.praticas.forEach(p => {
        doc.text(`• ${p.nome} (${p.duracao}, ${p.frequencia})`, 25, y);
        y += 6;
      });
      y += 6;
    }

    doc.setFontSize(11);
    doc.text(plano.frase_compromisso, 20, y, { maxWidth: 170 });

    doc.save(`trilha-implementacao-${userName.replace(/\s/g, '-')}.pdf`);
    onComplete(10);
  };

  const currentStep = typeof step === 'number' ? step : -1;

  if (step === 'generating') {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}>
          <FileText className="h-10 w-10 text-primary" />
        </motion.div>
        <p className="text-muted-foreground text-sm">Gerando seu plano personalizado...</p>
      </div>
    );
  }

  if (step === 'preview' && plano) {
    return (
      <div className="max-w-2xl mx-auto space-y-4 py-4">
        <Badge variant="outline" className="gap-1.5">
          <FileText className="h-3 w-3" /> Trilha de 90 Dias
        </Badge>

        {[plano.sprint1, plano.sprint2, plano.sprint3].map((sprint, idx) => (
          <motion.div key={idx} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.2 }}
            className="bg-card border border-border rounded-xl p-4">
            <h4 className="font-bold text-foreground text-sm mb-2">{sprint.titulo}</h4>
            <ul className="space-y-1 mb-2">
              {sprint.acoes.map((acao, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                  {acao}
                </li>
              ))}
            </ul>
            <p className="text-xs text-primary font-medium">🎯 {sprint.meta}</p>
          </motion.div>
        ))}

        <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 italic text-sm text-primary text-center">
          "{plano.frase_compromisso}"
        </div>

        <div className="flex gap-2">
          <Button onClick={generatePDF} className="gap-1.5 flex-1">
            <Download className="h-3.5 w-3.5" /> Baixar PDF (+10 XP)
          </Button>
        </div>
      </div>
    );
  }

  // Wizard steps
  if (typeof step === 'number') {
    const q = QUESTIONS[step];
    return (
      <div className="max-w-xl mx-auto space-y-5 py-4">
        <div className="flex items-center justify-between">
          <Badge variant="outline" className="gap-1.5">
            <FileText className="h-3 w-3" /> Trilha de Implementação
          </Badge>
          <span className="text-xs text-muted-foreground">{step + 1}/4</span>
        </div>

        <Progress value={((step + 1) / 4) * 100} className="h-1.5" />

        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <p className="text-base font-semibold text-foreground mb-3">{q.question}</p>
            <Textarea
              value={answers[step]}
              onChange={e => { const a = [...answers]; a[step] = e.target.value; setAnswers(a); }}
              placeholder={q.placeholder}
              className="min-h-[100px] text-sm"
            />
          </motion.div>
        </AnimatePresence>

        <div className="flex justify-between">
          <Button variant="outline" size="sm" onClick={() => setStep(Math.max(0, step - 1) as Step)} disabled={step === 0} className="gap-1">
            <ArrowLeft className="h-3.5 w-3.5" /> Voltar
          </Button>
          {step < 3 ? (
            <Button size="sm" onClick={() => setStep((step + 1) as Step)} disabled={!answers[step].trim()} className="gap-1">
              Próximo <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          ) : (
            <Button size="sm" onClick={handleGenerate} disabled={!answers[step].trim()} className="gap-1">
              <Sparkles className="h-3.5 w-3.5" /> Gerar Plano
            </Button>
          )}
        </div>
      </div>
    );
  }

  return null;
};
