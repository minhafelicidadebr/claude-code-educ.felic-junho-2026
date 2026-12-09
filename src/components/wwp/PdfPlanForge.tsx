/**
 * D5-PDF-PLAN · Trilha 90 dias (Implementation Intentions × Habit Formation)
 * Ciência: Gollwitzer (intentions), Lally et al. 2010 (66 dias média), Fogg Tiny Habits.
 * 6 etapas guiadas → PDF de ≥3 páginas com cronograma 30/60/90 + reflexão.
 */
import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Lucide from 'lucide-react';
import type { IconRegistry } from '@/lib/icon-registry';
import jsPDF from 'jspdf';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { getEvidenceByDriver } from '@/lib/wwp/evidence-catalog';
import type { WWPDriver } from '@/lib/wwp/drivers';

type PlanData = {
  goal: string;            // outcome de 90 dias
  whyMatters: string;      // motivo pessoal
  habit30: { trigger: string; action: string; cue: string };
  habit60: { trigger: string; action: string; cue: string };
  habit90: { trigger: string; action: string; cue: string };
  obstacles: string;       // possíveis bloqueios
  coping: string;          // plano de enfrentamento
  support: string;         // pessoa/sistema de apoio
};

const STEPS = [
  { id: 'goal',    label: 'Norte',     icon: 'Target',    desc: 'Defina seu resultado de 90 dias' },
  { id: 'why',     label: 'Motivo',    icon: 'Heart',     desc: 'Por que isto importa para você?' },
  { id: 'h30',     label: 'Hábito 30d', icon: 'Sprout',   desc: 'Primeira micro-prática' },
  { id: 'h60',     label: 'Hábito 60d', icon: 'TreeDeciduous', desc: 'Aprofundamento' },
  { id: 'h90',     label: 'Hábito 90d', icon: 'TreePine', desc: 'Consolidação' },
  { id: 'review',  label: 'Coping',    icon: 'Shield',    desc: 'Obstáculos e apoio' },
] as const;

export function PdfPlanForge({
  driver,
  onComplete,
  onCancel,
}: {
  driver: WWPDriver;
  onComplete: (quality: number) => void;
  onCancel: () => void;
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const [data, setData] = useState<PlanData>({
    goal: '', whyMatters: '',
    habit30: { trigger: '', action: '', cue: '' },
    habit60: { trigger: '', action: '', cue: '' },
    habit90: { trigger: '', action: '', cue: '' },
    obstacles: '', coping: '', support: '',
  });
  const [generated, setGenerated] = useState(false);
  const evidence = useMemo(() => getEvidenceByDriver(driver.slug).slice(0, 3), [driver.slug]);
  const step = STEPS[stepIdx];
  const Icon = (Lucide as unknown as IconRegistry)[step.icon] ?? Lucide.Circle;

  function isStepValid(): boolean {
    switch (step.id) {
      case 'goal': return data.goal.trim().length >= 10;
      case 'why':  return data.whyMatters.trim().length >= 10;
      case 'h30':  return data.habit30.trigger.length >= 4 && data.habit30.action.length >= 6;
      case 'h60':  return data.habit60.trigger.length >= 4 && data.habit60.action.length >= 6;
      case 'h90':  return data.habit90.trigger.length >= 4 && data.habit90.action.length >= 6;
      case 'review': return data.obstacles.length >= 6 && data.coping.length >= 6;
    }
    return false;
  }

  function next() {
    if (stepIdx < STEPS.length - 1) setStepIdx(stepIdx + 1);
    else generatePdf();
  }

  function generatePdf() {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const W = doc.internal.pageSize.getWidth();
    const M = 48;
    let y = M;

    // ───── Página 1: Capa + Norte
    doc.setFillColor(20, 184, 166); // teal-500
    doc.rect(0, 0, W, 90, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold').setFontSize(22);
    doc.text('Trilha 90 dias · WWP', M, 50);
    doc.setFont('helvetica', 'normal').setFontSize(11);
    doc.text(`Driver: ${driver.name}`, M, 72);

    y = 130;
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold').setFontSize(14);
    doc.text('🎯 Seu Norte (90 dias)', M, y);
    y += 22;
    doc.setFont('helvetica', 'normal').setFontSize(11);
    doc.setTextColor(51, 65, 85);
    doc.text(doc.splitTextToSize(data.goal, W - M * 2), M, y);
    y += 60;

    doc.setFont('helvetica', 'bold').setFontSize(14).setTextColor(15, 23, 42);
    doc.text('💛 Por que importa para você', M, y);
    y += 22;
    doc.setFont('helvetica', 'italic').setFontSize(11).setTextColor(71, 85, 105);
    doc.text(doc.splitTextToSize(`"${data.whyMatters}"`, W - M * 2), M, y);
    y += 70;

    // Mecanismo psicossocial
    doc.setFillColor(240, 253, 250);
    doc.rect(M, y, W - M * 2, 70, 'F');
    doc.setFont('helvetica', 'bold').setFontSize(11).setTextColor(13, 148, 136);
    doc.text('🧠 Mecanismo psicossocial', M + 12, y + 18);
    doc.setFont('helvetica', 'normal').setFontSize(9.5).setTextColor(51, 65, 85);
    doc.text(doc.splitTextToSize(driver.whyItMatters, W - M * 2 - 24), M + 12, y + 34);

    // ───── Página 2: Cronograma 30/60/90
    doc.addPage();
    y = M;
    doc.setFont('helvetica', 'bold').setFontSize(18).setTextColor(15, 23, 42);
    doc.text('Cronograma Progressivo', M, y);
    y += 12;
    doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(100, 116, 139);
    doc.text('Implementation Intentions (Gollwitzer & Sheeran, 2006) · 66 dias = média p/ formação de hábito (Lally, 2010)', M, y + 10);
    y += 36;

    const habits = [
      { label: 'DIAS 1-30 · Plantar', color: [16, 185, 129], h: data.habit30 },
      { label: 'DIAS 31-60 · Cultivar', color: [13, 148, 136], h: data.habit60 },
      { label: 'DIAS 61-90 · Colher', color: [8, 145, 178], h: data.habit90 },
    ];

    for (const block of habits) {
      doc.setFillColor(block.color[0], block.color[1], block.color[2]);
      doc.rect(M, y, 6, 90, 'F');
      doc.setFont('helvetica', 'bold').setFontSize(12).setTextColor(block.color[0], block.color[1], block.color[2]);
      doc.text(block.label, M + 16, y + 14);
      doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(30, 41, 59);
      const lines = [
        `SE: ${block.h.trigger}`,
        `ENTÃO: ${block.h.action}`,
        block.h.cue ? `Lembrete/cue: ${block.h.cue}` : '',
      ].filter(Boolean);
      lines.forEach((ln, i) => {
        doc.text(doc.splitTextToSize(ln, W - M * 2 - 24), M + 16, y + 32 + i * 16);
      });
      y += 110;
    }

    // ───── Página 3: Coping + Evidências + assinatura
    doc.addPage();
    y = M;
    doc.setFont('helvetica', 'bold').setFontSize(16).setTextColor(15, 23, 42);
    doc.text('🛡️ Plano de Coping', M, y);
    y += 26;

    doc.setFont('helvetica', 'bold').setFontSize(11).setTextColor(220, 38, 38);
    doc.text('Maiores obstáculos previstos', M, y); y += 16;
    doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(51, 65, 85);
    doc.text(doc.splitTextToSize(data.obstacles, W - M * 2), M, y);
    y += 50;

    doc.setFont('helvetica', 'bold').setFontSize(11).setTextColor(13, 148, 136);
    doc.text('Plano de enfrentamento (se obstáculo, então...)', M, y); y += 16;
    doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(51, 65, 85);
    doc.text(doc.splitTextToSize(data.coping, W - M * 2), M, y);
    y += 50;

    if (data.support.trim()) {
      doc.setFont('helvetica', 'bold').setFontSize(11).setTextColor(13, 148, 136);
      doc.text('🤝 Sistema de apoio', M, y); y += 16;
      doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(51, 65, 85);
      doc.text(doc.splitTextToSize(data.support, W - M * 2), M, y);
      y += 40;
    }

    // Evidências
    doc.setFont('helvetica', 'bold').setFontSize(12).setTextColor(15, 23, 42);
    doc.text('📚 Evidências que sustentam esta trilha', M, y); y += 18;
    doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(71, 85, 105);
    evidence.forEach((e) => {
      const txt = `• ${e.titlePt} — ${e.authors} (${e.year})`;
      doc.text(doc.splitTextToSize(txt, W - M * 2), M, y);
      y += 22;
    });

    // Rodapé
    doc.setDrawColor(226, 232, 240);
    doc.line(M, 780, W - M, 780);
    doc.setFont('helvetica', 'italic').setFontSize(8).setTextColor(100, 116, 139);
    doc.text('Game da Felicidade · WWP Gamified Learning OS · Trilha personalizada', M, 795);
    doc.text(new Date().toLocaleDateString('pt-BR'), W - M, 795, { align: 'right' });

    const filename = `wwp-trilha-90d-${driver.slug}-${Date.now()}.pdf`;
    doc.save(filename);
    setGenerated(true);

    // Quality: profundidade dos campos
    const filled = [
      data.goal, data.whyMatters,
      data.habit30.action, data.habit60.action, data.habit90.action,
      data.obstacles, data.coping, data.support,
    ].filter((t) => t.trim().length >= 10).length;
    const quality = Math.round((filled / 8) * 100);
    setTimeout(() => onComplete(quality), 600);
  }

  function updateHabit(key: 'habit30' | 'habit60' | 'habit90', field: 'trigger' | 'action' | 'cue', val: string) {
    setData({ ...data, [key]: { ...data[key], [field]: val } });
  }

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-card to-primary/5">
      <CardContent className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <Badge variant="outline" className="text-[10px]">
            <Lucide.FileText className="h-3 w-3 mr-1" /> Trilha 90d · Gollwitzer + Lally
          </Badge>
          <Button variant="ghost" size="sm" onClick={onCancel} className="text-xs h-7">
            <Lucide.X className="h-3 w-3 mr-1" /> Sair
          </Button>
        </div>

        {/* Stepper */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
              <Icon className="h-4 w-4 text-primary" />
              Passo {stepIdx + 1}/{STEPS.length} · {step.label}
            </h3>
            <span className="text-[11px] text-muted-foreground">{step.desc}</span>
          </div>
          <Progress value={((stepIdx + 1) / STEPS.length) * 100} className="h-1.5" />
          <div className="flex justify-between mt-1.5">
            {STEPS.map((s, i) => (
              <div
                key={s.id}
                className={`text-[9px] uppercase tracking-wider ${i <= stepIdx ? 'text-primary font-bold' : 'text-muted-foreground/50'}`}
              >
                {s.label}
              </div>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step.id}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.25 }}
          >
            {step.id === 'goal' && (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">
                  Em 90 dias, qual mudança concreta você quer ver no seu trabalho relacionada a <strong>{driver.name}</strong>?
                </p>
                <Textarea
                  value={data.goal}
                  onChange={(e) => setData({ ...data, goal: e.target.value })}
                  placeholder='ex.: "Conduzir 1:1 semanais com escuta ativa em 100% das reuniões com minha equipe."'
                  className="min-h-[100px] text-sm"
                />
              </div>
            )}

            {step.id === 'why' && (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground italic">
                  💡 Pesquisas mostram que motivos autoconcordantes (Sheldon, 2014) aumentam persistência em 2x.
                </p>
                <Textarea
                  value={data.whyMatters}
                  onChange={(e) => setData({ ...data, whyMatters: e.target.value })}
                  placeholder='ex.: "Quero ser o líder que eu não tive — que escuta antes de julgar."'
                  className="min-h-[100px] text-sm"
                />
              </div>
            )}

            {(['h30', 'h60', 'h90'] as const).map((sid) =>
              step.id === sid ? (
                <div key={sid} className="space-y-3">
                  <p className="text-xs text-muted-foreground">
                    {sid === 'h30' && '🌱 Comece pequeno. Tiny Habits (Fogg): se for fácil demais para falhar, você vence.'}
                    {sid === 'h60' && '🌳 Aprofunde. Adicione complexidade ou frequência ao hábito anterior.'}
                    {sid === 'h90' && '🌲 Consolide. Hábito que sobrevive sem motivação inicial — automaticidade.'}
                  </p>
                  <div>
                    <label className="text-[11px] font-bold text-foreground">SE (gatilho)</label>
                    <Input
                      value={data[sid === 'h30' ? 'habit30' : sid === 'h60' ? 'habit60' : 'habit90'].trigger}
                      onChange={(e) => updateHabit(sid === 'h30' ? 'habit30' : sid === 'h60' ? 'habit60' : 'habit90', 'trigger', e.target.value)}
                      placeholder="ex.: toda segunda-feira às 9h…"
                      className="text-sm mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-foreground">ENTÃO (ação observável)</label>
                    <Textarea
                      value={data[sid === 'h30' ? 'habit30' : sid === 'h60' ? 'habit60' : 'habit90'].action}
                      onChange={(e) => updateHabit(sid === 'h30' ? 'habit30' : sid === 'h60' ? 'habit60' : 'habit90', 'action', e.target.value)}
                      placeholder="ex.: vou abrir 1:1 perguntando 'o que está te bloqueando?'…"
                      className="min-h-[60px] text-sm mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-foreground">Lembrete físico (opcional)</label>
                    <Input
                      value={data[sid === 'h30' ? 'habit30' : sid === 'h60' ? 'habit60' : 'habit90'].cue}
                      onChange={(e) => updateHabit(sid === 'h30' ? 'habit30' : sid === 'h60' ? 'habit60' : 'habit90', 'cue', e.target.value)}
                      placeholder="ex.: post-it na tela, alarme no calendário…"
                      className="text-sm mt-1"
                    />
                  </div>
                </div>
              ) : null,
            )}

            {step.id === 'review' && (
              <div className="space-y-3">
                <div>
                  <label className="text-[11px] font-bold text-foreground">⚠️ Maiores obstáculos previstos</label>
                  <Textarea
                    value={data.obstacles}
                    onChange={(e) => setData({ ...data, obstacles: e.target.value })}
                    placeholder="ex.: agenda lotada, esquecimento, resistência da equipe…"
                    className="min-h-[60px] text-sm mt-1"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-foreground">🛡️ Plano de coping</label>
                  <Textarea
                    value={data.coping}
                    onChange={(e) => setData({ ...data, coping: e.target.value })}
                    placeholder="ex.: bloquear 30 min na agenda toda sexta para revisão…"
                    className="min-h-[60px] text-sm mt-1"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-foreground">🤝 Sistema de apoio (opcional)</label>
                  <Input
                    value={data.support}
                    onChange={(e) => setData({ ...data, support: e.target.value })}
                    placeholder="ex.: parceiro de accountability, mentor, equipe…"
                    className="text-sm mt-1"
                  />
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navegação */}
        <div className="flex items-center justify-between pt-2 border-t border-border">
          <Button
            variant="outline" size="sm"
            onClick={() => setStepIdx(Math.max(0, stepIdx - 1))}
            disabled={stepIdx === 0}
          >
            <Lucide.ChevronLeft className="h-3.5 w-3.5 mr-1" /> Voltar
          </Button>
          <Button onClick={next} disabled={!isStepValid() || generated} size="sm">
            {stepIdx === STEPS.length - 1 ? (
              <>
                <Lucide.Download className="h-3.5 w-3.5 mr-1.5" /> Gerar PDF da Trilha
              </>
            ) : (
              <>Próximo <Lucide.ChevronRight className="h-3.5 w-3.5 ml-1" /></>
            )}
          </Button>
        </div>

        {generated && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2"
          >
            <Lucide.CheckCircle2 className="h-5 w-5 text-emerald-600" />
            <p className="text-sm text-foreground font-medium">
              PDF gerado! Sua trilha de 90 dias foi baixada.
            </p>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}
