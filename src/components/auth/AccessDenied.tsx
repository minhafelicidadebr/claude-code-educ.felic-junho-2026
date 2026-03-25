import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldOff, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

interface AccessDeniedProps {
  attemptedPath?: string;
  requiredRoles?: string[];
  dashboardPath?: string;
}

export const AccessDenied: React.FC<AccessDeniedProps> = ({
  attemptedPath,
  dashboardPath = '/dashboard',
}) => {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4 gap-6"
    >
      <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center">
        <ShieldOff className="h-10 w-10 text-destructive" />
      </div>

      <h2 className="text-2xl font-bold text-foreground">Acesso restrito</h2>

      <p className="text-muted-foreground max-w-md">
        Você não tem permissão para acessar esta área.
      </p>

      {attemptedPath && (
        <p className="text-xs text-muted-foreground/60 font-mono">
          Rota: {attemptedPath}
        </p>
      )}

      <Button
        onClick={() => navigate(dashboardPath)}
        variant="outline"
        className="gap-2"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar ao Painel
      </Button>
    </motion.div>
  );
};
