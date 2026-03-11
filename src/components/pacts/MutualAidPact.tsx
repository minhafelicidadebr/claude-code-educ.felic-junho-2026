import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Handshake, Users, Zap, CheckCircle, Plus, ArrowLeftRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

interface Pact {
  id: string;
  fromTeam: string;
  toTeam: string;
  offer: string;
  request: string;
  status: 'proposed' | 'accepted' | 'completed';
  xpBonus: number;
}

const MOCK_PACTS: Pact[] = [
  { id: '1', fromTeam: 'Turma 3A', toTeam: 'Turma 2B', offer: 'Oficina de Sono Saudável', request: 'Ajuda na divulgação do projeto ODS', status: 'accepted', xpBonus: 100 },
  { id: '2', fromTeam: 'Turma 1C', toTeam: 'Turma 3A', offer: 'Mentoria em práticas de gratidão', request: 'Apoio na feira de embaixadorias', status: 'completed', xpBonus: 150 },
];

export const MutualAidPactsPanel: React.FC = () => {
  const [showCreate, setShowCreate] = useState(false);
  const [pacts] = useState<Pact[]>(MOCK_PACTS);

  const statusConfig: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
    proposed: { label: 'Proposto', color: 'text-amber-400 bg-amber-400/10 border-amber-400/30', icon: <Handshake className="h-3 w-3" /> },
    accepted: { label: 'Aceito', color: 'text-primary bg-primary/10 border-primary/30', icon: <CheckCircle className="h-3 w-3" /> },
    completed: { label: 'Concluído', color: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30', icon: <CheckCircle className="h-3 w-3" /> },
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-foreground flex items-center gap-2">
          <Handshake className="h-5 w-5 text-primary" />
          Pactos de Apoio Mútuo
        </h3>
        <Button size="sm" variant="outline" onClick={() => setShowCreate(!showCreate)} className="gap-1">
          <Plus className="h-4 w-4" /> Propor Pacto
        </Button>
      </div>

      <p className="text-xs text-muted-foreground">
        Turmas firmam pactos de cooperação: "Se você nos ajudar com X, nós ajudamos com Y". Pactos geram XP bônus para ambas.
      </p>

      {showCreate && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="bg-card rounded-2xl border border-border p-5 space-y-3">
          <h4 className="font-bold text-sm text-foreground">Novo Pacto</h4>
          <Input placeholder="Turma parceira (ex: Turma 2B)" className="bg-background" />
          <Textarea placeholder="O que oferecemos..." className="bg-background min-h-[60px]" />
          <Textarea placeholder="O que precisamos..." className="bg-background min-h-[60px]" />
          <div className="flex gap-2">
            <Button size="sm" className="flex-1">Enviar Proposta</Button>
            <Button size="sm" variant="ghost" onClick={() => setShowCreate(false)}>Cancelar</Button>
          </div>
        </motion.div>
      )}

      <div className="space-y-3">
        {pacts.map((pact) => {
          const status = statusConfig[pact.status];
          return (
            <motion.div
              key={pact.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card rounded-xl border border-border p-4"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-sm">
                  <Users className="h-4 w-4 text-primary" />
                  <span className="font-bold text-foreground">{pact.fromTeam}</span>
                  <ArrowLeftRight className="h-3 w-3 text-muted-foreground" />
                  <span className="font-bold text-foreground">{pact.toTeam}</span>
                </div>
                <span className={cn("flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-full border", status.color)}>
                  {status.icon} {status.label}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-primary/5 rounded-lg p-2.5 border border-primary/10">
                  <p className="text-[10px] font-bold text-primary uppercase mb-1">Oferecemos</p>
                  <p className="text-xs text-foreground">{pact.offer}</p>
                </div>
                <div className="bg-accent/5 rounded-lg p-2.5 border border-accent/10">
                  <p className="text-[10px] font-bold text-accent uppercase mb-1">Precisamos</p>
                  <p className="text-xs text-foreground">{pact.request}</p>
                </div>
              </div>
              <div className="flex items-center justify-end mt-2">
                <span className="text-[10px] font-bold text-primary flex items-center gap-1">
                  <Zap className="h-3 w-3" /> +{pact.xpBonus} XP bônus (cada turma)
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
