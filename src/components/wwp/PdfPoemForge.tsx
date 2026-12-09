/**
 * D6-PDF-POEM · Poesia Pedagógica Reflexiva
 * Ciência: Reflective Writing (Bolton, 2014) + Expressive Writing (Pennebaker, 1997)
 * 3 tons (lírico/narrativo/manifesto) × prompts ancorados no driver → PDF de ≥2 páginas.
 */
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Lucide from 'lucide-react';
import type { IconRegistry } from '@/lib/icon-registry';
import jsPDF from 'jspdf';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import type { WWPDriver } from '@/lib/wwp/drivers';

type Tone = 'lirico' | 'narrativo' | 'manifesto';

const TONE_META: Record<Tone, { label: string; icon: string; color: string; cue: string; bgRGB: [number, number, number] }> = {
  lirico:    { label: 'Lírico',    icon: 'Feather',  color: 'text-rose-600',    cue: 'Imagens sensoriais, metáfora, ritmo curto. Como uma carta para si mesmo ao amanhecer.', bgRGB: [254, 242, 242] },
  narrativo: { label: 'Narrativo', icon: 'BookOpen', color: 'text-amber-600',   cue: 'Conte uma cena específica do seu trabalho. Comece com "naquele dia, quando…".',          bgRGB: [255, 251, 235] },
  manifesto: { label: 'Manifesto', icon: 'Megaphone',color: 'text-teal-600',    cue: 'Linguagem direta, declarativa. Inicie versos com "Eu me recuso a…", "Eu escolho…".',    bgRGB: [240, 253, 250] },
};

function getPrompts(driver: WWPDriver, tone: Tone): { p1: string; p2: string; p3: string } {
  const base = driver.shortPt.toLowerCase();
  if (tone === 'lirico') return {
    p1: `Que imagem (cor, som, gesto) representa para você "${base}"?`,
    p2: `Descreva uma manhã em que esse ${driver.name.split(' · ')[0]} estava presente — sem nomeá-lo diretamente.`,
    p3: `Que parte de você se acende quando isto acontece?`,
  };
  if (tone === 'narrativo') return {
    p1: `Lembre-se de uma cena no trabalho onde ${base} foi central. Descreva-a em 3-5 linhas.`,
    p2: `O que você fez? O que você sentiu? Quem mais estava lá?`,
    p3: `Se você pudesse voltar àquela cena, o que diria a si mesmo?`,
  };
  return {
    p1: `Eu me recuso a... (algo que mina ${base} no seu cotidiano)`,
    p2: `Eu escolho... (a prática concreta que você defenderá esta semana)`,
    p3: `E convido quem está perto a... (sua proposta para a equipe)`,
  };
}

export function PdfPoemForge({
  driver,
  onComplete,
  onCancel,
}: {
  driver: WWPDriver;
  onComplete: (depth: number) => void;
  onCancel: () => void;
}) {
  const [tone, setTone] = useState<Tone>('lirico');
  const [title, setTitle] = useState('');
  const [v1, setV1] = useState('');
  const [v2, setV2] = useState('');
  const [v3, setV3] = useState('');
  const [reflection, setReflection] = useState('');
  const [generated, setGenerated] = useState(false);

  const prompts = getPrompts(driver, tone);
  const meta = TONE_META[tone];
  const ToneIcon = (Lucide as unknown as IconRegistry)[meta.icon] ?? Lucide.PenTool;

  const wordCount = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
  const totalWords = wordCount(v1) + wordCount(v2) + wordCount(v3) + wordCount(reflection);
  const isValid = title.trim().length >= 3 && totalWords >= 60;

  function generatePdf() {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const W = doc.internal.pageSize.getWidth();
    const H = doc.internal.pageSize.getHeight();
    const M = 56;

    // ───── Página 1: capa do poema
    doc.setFillColor(...meta.bgRGB);
    doc.rect(0, 0, W, H, 'F');

    // Borda decorativa
    doc.setDrawColor(20, 184, 166);
    doc.setLineWidth(1.5);
    doc.line(M, M, W - M, M);
    doc.line(M, H - M, W - M, H - M);

    // Cabeçalho
    doc.setFont('times', 'italic').setFontSize(10).setTextColor(100, 116, 139);
    doc.text(`tom ${meta.label.toLowerCase()} · sobre ${driver.name}`, W / 2, M + 30, { align: 'center' });

    // Título
    doc.setFont('times', 'bold').setFontSize(28).setTextColor(15, 23, 42);
    const titleLines = doc.splitTextToSize(title, W - M * 2 - 40);
    let y = M + 90;
    titleLines.forEach((ln: string) => { doc.text(ln, W / 2, y, { align: 'center' }); y += 36; });

    // Versos
    y += 30;
    doc.setFont('times', 'normal').setFontSize(13).setTextColor(30, 41, 59);
    const stanzas = [v1, v2, v3].filter((s) => s.trim());
    stanzas.forEach((stanza, idx) => {
      const lines = doc.splitTextToSize(stanza.trim(), W - M * 2 - 40);
      lines.forEach((ln: string) => {
        if (y > H - M - 60) return;
        doc.text(ln, W / 2, y, { align: 'center' });
        y += 22;
      });
      if (idx < stanzas.length - 1) y += 18; // espaço entre estrofes
    });

    // Assinatura
    doc.setFont('times', 'italic').setFontSize(10).setTextColor(100, 116, 139);
    doc.text('— escrito por mim, hoje', W / 2, H - M - 30, { align: 'center' });
    doc.text(new Date().toLocaleDateString('pt-BR'), W / 2, H - M - 14, { align: 'center' });

    // ───── Página 2: reflexão metacognitiva
    doc.addPage();
    doc.setFillColor(248, 250, 252);
    doc.rect(0, 0, W, H, 'F');

    doc.setFont('helvetica', 'bold').setFontSize(18).setTextColor(15, 23, 42);
    doc.text('Reflexão · o que ficou em mim', M, M + 20);

    doc.setDrawColor(20, 184, 166);
    doc.setLineWidth(2);
    doc.line(M, M + 32, M + 50, M + 32);

    doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(100, 116, 139);
    doc.text('Reflective Writing (Bolton, 2014) · Expressive Writing (Pennebaker, 1997)', M, M + 50);

    // Os 3 prompts originais
    let py = M + 90;
    const promptList = [
      { q: prompts.p1, a: v1 },
      { q: prompts.p2, a: v2 },
      { q: prompts.p3, a: v3 },
    ];
    doc.setFont('helvetica', 'bold').setFontSize(11).setTextColor(13, 148, 136);
    doc.text('🌱 Os convites que originaram seu poema', M, py); py += 20;
    promptList.forEach((p, i) => {
      doc.setFont('helvetica', 'italic').setFontSize(9.5).setTextColor(71, 85, 105);
      doc.text(doc.splitTextToSize(`${i + 1}. ${p.q}`, W - M * 2), M, py);
      py += 28;
    });
    py += 20;

    // Reflexão livre
    doc.setFont('helvetica', 'bold').setFontSize(12).setTextColor(15, 23, 42);
    doc.text('💭 O que escrever isto me revelou', M, py); py += 22;
    doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(51, 65, 85);
    if (reflection.trim()) {
      doc.text(doc.splitTextToSize(reflection, W - M * 2), M, py);
    } else {
      doc.setFont('helvetica', 'italic').setTextColor(148, 163, 184);
      doc.text('(Volte e adicione sua reflexão para enriquecer este registro.)', M, py);
    }

    // Mecanismo do driver (microcopy científico)
    py = H - M - 130;
    doc.setFillColor(240, 253, 250);
    doc.rect(M, py, W - M * 2, 80, 'F');
    doc.setFont('helvetica', 'bold').setFontSize(10).setTextColor(13, 148, 136);
    doc.text(`Por que ${driver.name.split(' · ')[0]} importa`, M + 14, py + 18);
    doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(51, 65, 85);
    doc.text(doc.splitTextToSize(driver.whyItMatters, W - M * 2 - 28), M + 14, py + 34);

    doc.setFont('helvetica', 'italic').setFontSize(8).setTextColor(100, 116, 139);
    doc.text('Game da Felicidade · WWP Gamified Learning OS · Poesia Pedagógica', M, H - M - 6);

    const filename = `wwp-poesia-${tone}-${driver.slug}-${Date.now()}.pdf`;
    doc.save(filename);
    setGenerated(true);

    // depth: combinação de quantidade e profundidade
    const depthScore = Math.min(100, Math.round((totalWords / 120) * 60 + (reflection.trim().length >= 30 ? 40 : 0)));
    setTimeout(() => onComplete(depthScore), 600);
  }

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-card to-rose-500/5">
      <CardContent className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <Badge variant="outline" className="text-[10px]">
            <Lucide.Feather className="h-3 w-3 mr-1" /> Poesia Pedagógica · Bolton + Pennebaker
          </Badge>
          <Button variant="ghost" size="sm" onClick={onCancel} className="text-xs h-7">
            <Lucide.X className="h-3 w-3 mr-1" /> Sair
          </Button>
        </div>

        <div>
          <h3 className="text-base font-semibold text-foreground">Escreva sua poesia sobre {driver.name}</h3>
          <p className="text-xs text-muted-foreground italic">
            Escrita expressiva (15–20 min sobre evento significativo) gera ganhos mensuráveis em saúde mental e
            sentido — Pennebaker mostrou efeitos por 6+ meses.
          </p>
        </div>

        {/* Seletor de tom */}
        <div>
          <p className="text-xs font-bold text-foreground mb-1.5">Escolha o tom</p>
          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(TONE_META) as Tone[]).map((t) => {
              const m = TONE_META[t];
              const TIcon = (Lucide as unknown as IconRegistry)[m.icon] ?? Lucide.PenTool;
              const active = tone === t;
              return (
                <button
                  key={t}
                  onClick={() => setTone(t)}
                  className={`p-2.5 rounded-lg border text-xs transition-all ${
                    active ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/40'
                  }`}
                >
                  <TIcon className={`h-4 w-4 mx-auto mb-1 ${m.color}`} />
                  <div className="font-bold text-foreground">{m.label}</div>
                </button>
              );
            })}
          </div>
          <motion.p
            key={tone}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="text-[11px] text-muted-foreground italic mt-2 px-1"
          >
            <ToneIcon className={`h-3 w-3 inline mr-1 ${meta.color}`} />
            {meta.cue}
          </motion.p>
        </div>

        {/* Título */}
        <div>
          <label className="text-[11px] font-bold text-foreground">📜 Título do poema</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="ex.: O peso e o respiro…"
            className="w-full mt-1 px-3 py-2 text-sm bg-card border border-border rounded-md focus:border-primary outline-none italic"
          />
        </div>

        {/* 3 estrofes */}
        <AnimatePresence mode="wait">
          <motion.div
            key={tone}
            initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            {[
              { idx: 1, q: prompts.p1, val: v1, set: setV1 },
              { idx: 2, q: prompts.p2, val: v2, set: setV2 },
              { idx: 3, q: prompts.p3, val: v3, set: setV3 },
            ].map(({ idx, q, val, set }) => (
              <div key={idx}>
                <label className="text-[11px] font-bold text-foreground italic">
                  Estrofe {idx} · {q}
                </label>
                <Textarea
                  value={val}
                  onChange={(e) => set(e.target.value)}
                  placeholder="escreva livremente…"
                  className="min-h-[70px] text-sm mt-1 font-serif"
                />
                <p className="text-[10px] text-muted-foreground/60 text-right mt-0.5">
                  {wordCount(val)} palavras
                </p>
              </div>
            ))}

            <div>
              <label className="text-[11px] font-bold text-foreground">
                💭 Reflexão metacognitiva (o que escrever isto me revelou?)
              </label>
              <Textarea
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder="Após escrever, pause e nomeie o que emergiu…"
                className="min-h-[60px] text-sm mt-1"
              />
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center justify-between pt-2 border-t border-border">
          <span className="text-[11px] text-muted-foreground">
            Total: <strong className={totalWords >= 60 ? 'text-emerald-600' : 'text-muted-foreground'}>{totalWords}</strong> / 60 palavras (mínimo)
          </span>
          <Button onClick={generatePdf} disabled={!isValid || generated} size="sm">
            <Lucide.Download className="h-3.5 w-3.5 mr-1.5" /> Gerar PDF
          </Button>
        </div>

        {generated && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2"
          >
            <Lucide.CheckCircle2 className="h-5 w-5 text-emerald-600" />
            <p className="text-sm text-foreground font-medium">Poesia salva. Releia em 7 dias para ver o que mudou.</p>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}
