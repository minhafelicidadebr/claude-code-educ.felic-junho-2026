import React from 'react';
import { CollectiveMissionsPanel } from '@/components/missions/CollectiveMissionsPanel';
import { useClassTeam } from '@/hooks/useClassTeam';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { Network, Target, Loader2 } from 'lucide-react';

const MissoesColetivas: React.FC = () => {
  const { team, isLoading } = useClassTeam();
  const { user } = useSupabaseAuth();
  const navigate = useNavigate();

  // Check if user is a mentor/gestor based on role
  const isMentor = user?.role === 'professor_mentor' || user?.role === 'gestor_escolar' || user?.role === 'admin_rede';

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!team) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 border border-primary/20">
          <Network className="h-8 w-8 text-primary" />
        </div>
        <h2 className="text-xl font-bold text-foreground mb-2">Sem turma vinculada</h2>
        <p className="text-sm text-muted-foreground text-center max-w-sm mb-6">
          Missões coletivas requerem que você participe de uma turma.
        </p>
        <Button variant="outline" onClick={() => navigate('/turma')}>
          Ver Minha Turma
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in pb-20 md:pb-0">
      <div>
        <h1 className="text-2xl font-bold text-foreground font-display flex items-center gap-2">
          <Target className="h-6 w-6 text-primary" />
          Missões Coletivas
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {team.name} — Trabalhem juntos para conquistar XP coletivo!
        </p>
      </div>

      <CollectiveMissionsPanel isMentor={isMentor} />
    </div>
  );
};

export default MissoesColetivas;
