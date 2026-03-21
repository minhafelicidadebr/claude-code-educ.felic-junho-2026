// ============================================
// EstudioCodesign — Canvas de Intervenção 5 etapas
// ============================================

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import {
  Palette, ArrowRight, ArrowLeft, Sparkles, CheckCircle2,
  Search, Target, Zap, BarChart3, AlertTriangle, Loader2, Download
} from 'lucide-react';
import jsPDF from 'jspdf';

type CodesignStep = 'diagnostico' | 'intencao' | 'acoes' | 'metricas' | 'riscos' | 'generating' | 'complete';

interface CanvasData {
  diagnostico: string;
  intencao: string;
  acoes: string;
  metricas: string;
  riscos: string;
}

interface AIEnhanced {
  diagnostico_insight: string;
  intencao_refinada: string;
  acoes_sugeridas: string[];
  metricas_smart: string[];
  mitigacao_riscos: string[];
  titulo_intervencao: string;
}

interface EstudioCodesignProps {
  currentModule: string;
  userName: string;
  onComplete: (xp: number) => void;
  onAskAI: (prompt: string) => void;
  aiResponse?: string;
}

const STEPS: { key: CodesignStep; label: string; icon: React.ReactNode; instruction: string; placeholder: string }[] = [
  {
    key: 'diagnostico',
    label: 'Diagnóstico',
    icon: <Search className="h-4 w-4" />,
    instruction: 'Qual é o problema ou oportunidade que você identificou?',
    placeholder: 'Ex: Os alunos demonstram baixo engajamento nas atividades coletivas...',
  },
  {
    key: 'intencao',
    label: 'Intenção',
    icon: <Target className="h-4 w-4" />,
    instruction: 'Qual é o resultado desejado da sua intervenção?',
    placeholder: 'Ex: Aumentar a participação ativa em 40% nas próximas 4 semanas...',
  },
  {
    key: 'acoes',
    label: 'Ações',
    icon: <Zap className="h-4 w-4" />,
    instruction: 'Quais ações concretas você planeja implementar?',
    placeholder: 'Ex: Criar rodas de conversa semanais, implementar missões coletivas...',
  },
  {
    key: 'metricas',
    label: 'Métricas',
    icon: <BarChart3 className="h-4 w-4" />,
    instruction: 'Como você vai medir o sucesso?',
    placeholder: 'Ex: Taxa de participação, score PERMA+V, feedback qualitativo...',
  },
  {
    key: 'riscos',
    label: 'Riscos',
    icon: <AlertTriangle className="h-4 w-4" />,
    instruction: 'Quais riscos ou obstáculos você antecipa?',
    placeholder: 'Ex: Resistência de alguns alunos, falta de tempo na grade...',
  },
];

export const EstudioCodesign: React.FC<EstudioCodesignProps> = ({
  currentModule, userName, onComplete, onAskAI, aiResponse
}) => {
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [canvas, setCanvas] = useState<CanvasData>({
    diagnostico: '', intencao: '', acoes: '', metricas: '', riscos: '',
  });
  const [enhanced, setEnhanced] = useState<AIEnhanced | null>(null);
  const [stage, setStage] = useState<'filling' | 'generating' | 'complete'>('filling');

  useEffect(() => {
    if (!aiResponse || stage !== 'generating') return;
    try {
      const match = aiResponse.match(/\{[\s\S]*\}/);
      if (match) {
        const parsed = JSON.parse(match[0]) as AIEnhanced;
        setEnhanced(parsed);
        setStage('complete');
      }
    } catch (e) {
      console.error('Failed to parse codesign JSON:', e);
    }
  }, [aiResponse, stage]);

  const handleGenerate = () => {
    setStage('generating');
    const prompt = `Com base no plano de intervenção de ${userName} sobre "${currentModule}", enriqueça com insights. Contexto:
- Diagnóstico: ${canvas.diagnostico}
- Intenção: ${canvas.intencao}
- Ações: ${canvas.acoes}
- Métricas: ${canvas.metricas}
- Riscos: ${canvas.riscos}

Responda SOMENTE em JSON puro:
{"titulo_intervencao":"Título criativo","diagnostico_insight":"Insight aprofundado","intencao_refinada":"Intenção refinada com SMART","acoes_sugeridas":["ação 1","ação 2","ação 3"],"metricas_smart":["métrica 1","métrica 2"],"mitigacao_riscos":["mitigação 1","mitigação 2"]}`;
    onAskAI(prompt);
  };

  const generatePDF = () => {
    if (!enhanced) return;
    const doc = new jsPDF();
    let y = 20;

    doc.setFontSize(18);
    doc.text('Canvas de Intervenção', 20, y);
    y += 8;
    doc.setFontSize(10);
    doc.text(`${userName} · ${currentModule} · ${new Date().toLocaleDateString('pt-BR')}`, 20, y);
    y += 12;

    doc.setFontSize(14);
    doc.text(enhanced.titulo_intervencao, 20, y);
    y += 12;

    const sections = [
      { title: '🔍 Diagnóstico', content: canvas.diagnostico, insight: enhanced.diagnostico_insight },
      { title: '🎯 Intenção', content: canvas.intencao, insight: enhanced.intencao_refinada },
      { title: '⚡ Ações', content: canvas.acoes, list: enhanced.acoes_sugeridas },
      { title: '📊 Métricas', content: canvas.metricas, list: enhanced.metricas_smart },
      { title: '⚠️ Riscos & Mitigação', content: canvas.riscos, list: enhanced.mitigacao_riscos },
    ];

    sections.forEach(s => {
      doc.setFontSize(12);
      doc.text(s.title, 20, y);
      y += 7;
      doc.setFontSize(10);
      const lines = doc.splitTextToSize(s.content, 170);
      doc.text(lines, 25, y);
      y += lines.length * 5 + 3;
      if (s.insight) {
        doc.setTextColor(100);
        const insightLines = doc.splitTextToSize(`IA: ${s.insight}`, 165);
        doc.text(insightLines, 27, y);
        y += insightLines.length * 5 + 3;
        doc.setTextColor(0);
      }
      if (s.list) {
        s.list.forEach(item => {
          doc.text(`• ${item}`, 27, y);
          y += 6;
        });
      }
      y += 5;
    });

    doc.save(`canvas-intervencao-${userName.replace(/\s/g, '-')}.pdf`);
    onComplete(12);
  };

  const currentStep = STEPS[currentStepIdx];
  const stepKey = currentStep?.key as keyof CanvasData;

  if (stage === 'generating') {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}>
          <Palette className="h-10 w-10 text-primary" />
        </motion.div>
        <p className="text-muted-foreground text-sm">IA enriquecendo seu canvas...</p>
      </div>
    );
  }

  if (stage === 'complete' && enhanced) {
    return (
      <div className="max-w-2xl mx-auto space-y-4 py-4">
        <Badge variant="outline" className="gap-1.5">
          <Palette className="h-3 w-3" /> Canvas de Intervenção
        </Badge>

        <h3 className="text-lg font-bold text-foreground text-center">{enhanced.titulo_intervencao}</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            { label: '🔍 Diagnóstico', text: enhanced.diagnostico_insight, color: 'border-blue-500/20 bg-blue-500/5' },
            { label: '🎯 Intenção SMART', text: enhanced.intencao_refinada, color: 'border-green-500/20 bg-green-500/5' },
          ].map((item, idx) => (
            <motion.div key={idx} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.15 }}
              className={`border rounded-xl p-4 ${item.color}`}>
              <h4 className="text-xs font-bold text-foreground mb-2">{item.label}</h4>
              <p className="text-sm text-muted-foreground">{item.text}</p>
            </motion.div>
          ))}
        </div>

        {[
          { label: '⚡ Ações Sugeridas', items: enhanced.acoes_sugeridas, color: 'text-amber-400' },
          { label: '📊 Métricas SMART', items: enhanced.metricas_smart, color: 'text-primary' },
          { label: '🛡️ Mitigação de Riscos', items: enhanced.mitigacao_riscos, color: 'text-red-400' },
        ].map((section, idx) => (
          <motion.div key={idx} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + idx * 0.1 }}
            className="bg-card border border-border rounded-xl p-4">
            <h4 className="text-xs font-bold text-foreground mb-2">{section.label}</h4>
            <ul className="space-y-1.5">
              {section.items?.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className={`h-3.5 w-3.5 shrink-0 mt-0.5 ${section.color}`} />
                  {item}
                </li>
              ))}
            </ul>
          </motion.div>
        ))}

        <Button onClick={generatePDF} className="gap-1.5 w-full">
          <Download className="h-3.5 w-3.5" /> Baixar Canvas PDF (+12 XP)
        </Button>
      </div>
    );
  }

  // Wizard filling stage
  return (
    <div className="max-w-2xl mx-auto space-y-5 py-4">
      <div className="flex items-center justify-between">
        <Badge variant="outline" className="gap-1.5">
          <Palette className="h-3 w-3" /> Estúdio Co-design
        </Badge>
        <span className="text-xs text-muted-foreground">{currentStepIdx + 1}/5</span>
      </div>

      {/* Step indicators */}
      <div className="flex gap-1.5">
        {STEPS.map((s, idx) => (
          <div key={s.key} className="flex-1 flex flex-col items-center gap-1">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs transition-colors ${
              idx === currentStepIdx ? 'bg-primary text-primary-foreground' :
              idx < currentStepIdx ? 'bg-primary/20 text-primary' :
              'bg-secondary text-muted-foreground'
            }`}>
              {s.icon}
            </div>
            <span className="text-[9px] text-muted-foreground hidden sm:block">{s.label}</span>
          </div>
        ))}
      </div>

      <Progress value={((currentStepIdx + 1) / 5) * 100} className="h-1.5" />

      <AnimatePresence mode="wait">
        <motion.div key={currentStepIdx} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
          <p className="text-base font-semibold text-foreground mb-3">{currentStep.instruction}</p>
          <Textarea
            value={canvas[stepKey]}
            onChange={e => setCanvas({ ...canvas, [stepKey]: e.target.value })}
            placeholder={currentStep.placeholder}
            className="min-h-[120px] text-sm"
          />
        </motion.div>
      </AnimatePresence>

      {/* Live canvas preview */}
      <div className="grid grid-cols-5 gap-1.5">
        {STEPS.map((s, idx) => {
          const key = s.key as keyof CanvasData;
          const filled = canvas[key].trim().length > 0;
          return (
            <div key={s.key} className={`h-2 rounded-full transition-colors ${
              filled ? 'bg-primary' : 'bg-secondary'
            }`} />
          );
        })}
      </div>

      <div className="flex justify-between">
        <Button variant="outline" size="sm" onClick={() => setCurrentStepIdx(Math.max(0, currentStepIdx - 1))} disabled={currentStepIdx === 0} className="gap-1">
          <ArrowLeft className="h-3.5 w-3.5" /> Voltar
        </Button>
        {currentStepIdx < 4 ? (
          <Button size="sm" onClick={() => setCurrentStepIdx(currentStepIdx + 1)} disabled={!canvas[stepKey].trim()} className="gap-1">
            Próximo <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        ) : (
          <Button size="sm" onClick={handleGenerate} disabled={!canvas[stepKey].trim()} className="gap-1">
            <Sparkles className="h-3.5 w-3.5" /> Gerar Canvas IA
          </Button>
        )}
      </div>
    </div>
  );
};
