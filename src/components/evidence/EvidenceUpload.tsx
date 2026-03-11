import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, FileText, Mic, Upload, X, CheckCircle, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

type EvidenceType = 'photo' | 'text' | 'audio' | 'document';

interface EvidenceUploadProps {
  onSubmit: (evidence: { type: EvidenceType; notes: string; fileName?: string }) => void;
  context?: string;
  xpReward?: number;
}

export const EvidenceUpload: React.FC<EvidenceUploadProps> = ({ onSubmit, context, xpReward }) => {
  const [selectedType, setSelectedType] = useState<EvidenceType | null>(null);
  const [notes, setNotes] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const evidenceTypes: { type: EvidenceType; label: string; icon: React.ReactNode; desc: string }[] = [
    { type: 'photo', label: 'Foto', icon: <Camera className="h-5 w-5" />, desc: 'Foto de artefato, mural ou atividade' },
    { type: 'text', label: 'Relato', icon: <FileText className="h-5 w-5" />, desc: 'Descrição escrita da experiência' },
    { type: 'audio', label: 'Áudio', icon: <Mic className="h-5 w-5" />, desc: 'Gravação de voz ou testemunho' },
    { type: 'document', label: 'Documento', icon: <Upload className="h-5 w-5" />, desc: 'PDF, checklist ou ficha preenchida' },
  ];

  const handleSubmit = () => {
    if (!selectedType || !notes.trim()) return;
    onSubmit({ type: selectedType, notes, fileName: fileName || undefined });
    setSubmitted(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setFileName(file.name);
  };

  if (submitted) {
    return (
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-primary/10 border border-primary/30 rounded-2xl p-6 text-center"
      >
        <CheckCircle className="h-12 w-12 text-primary mx-auto mb-3" />
        <h3 className="font-bold text-foreground text-lg">Evidência Registrada!</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Aguardando validação do Professor-Mentor
          {xpReward && <span className="text-primary font-bold"> • +{xpReward} XP</span>}
        </p>
      </motion.div>
    );
  }

  return (
    <div className="bg-card rounded-2xl border border-border p-5 space-y-4">
      <div>
        <h3 className="font-bold text-foreground flex items-center gap-2">
          <Upload className="h-4 w-4 text-primary" />
          Enviar Evidência
        </h3>
        {context && <p className="text-xs text-muted-foreground mt-1">{context}</p>}
      </div>

      {/* Evidence type selector */}
      <div className="grid grid-cols-2 gap-2">
        {evidenceTypes.map(et => (
          <button
            key={et.type}
            onClick={() => setSelectedType(et.type)}
            className={cn(
              "flex items-center gap-3 p-3 rounded-xl border transition-all text-left",
              selectedType === et.type
                ? "bg-primary/10 border-primary/30 text-primary"
                : "bg-secondary/30 border-border hover:border-muted-foreground/30"
            )}
          >
            <div className={cn("p-2 rounded-lg", selectedType === et.type ? "bg-primary/20" : "bg-muted")}>
              {et.icon}
            </div>
            <div>
              <p className="text-sm font-bold">{et.label}</p>
              <p className="text-[10px] text-muted-foreground">{et.desc}</p>
            </div>
          </button>
        ))}
      </div>

      {/* File upload for photo/audio/document */}
      {selectedType && selectedType !== 'text' && (
        <div>
          <input ref={fileRef} type="file" className="hidden" onChange={handleFileChange}
            accept={selectedType === 'photo' ? 'image/*' : selectedType === 'audio' ? 'audio/*' : '.pdf,.doc,.docx,.txt'} />
          <button
            onClick={() => fileRef.current?.click()}
            className="w-full p-4 border-2 border-dashed border-border rounded-xl text-center hover:border-primary/50 transition-colors"
          >
            {fileName ? (
              <div className="flex items-center justify-center gap-2 text-primary">
                <ImageIcon className="h-4 w-4" />
                <span className="text-sm font-medium">{fileName}</span>
                <button onClick={(e) => { e.stopPropagation(); setFileName(null); }}>
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="text-muted-foreground">
                <Upload className="h-6 w-6 mx-auto mb-1" />
                <p className="text-sm">Clique para selecionar arquivo</p>
              </div>
            )}
          </button>
        </div>
      )}

      {/* Notes */}
      <div>
        <Textarea
          placeholder="Descreva brevemente a evidência... (ex: 'Realizei a prática de gratidão com minha turma')"
          value={notes}
          onChange={e => setNotes(e.target.value)}
          className="bg-background min-h-[80px]"
        />
        <p className="text-[10px] text-muted-foreground mt-1">
          ⚠️ Não inclua dados pessoais identificáveis. Foque em artefatos e processos.
        </p>
      </div>

      <Button onClick={handleSubmit} disabled={!selectedType || !notes.trim()} className="w-full">
        Enviar Evidência
        {xpReward && <span className="ml-2 text-xs opacity-80">+{xpReward} XP</span>}
      </Button>
    </div>
  );
};
