import React, { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { Loader2, ShieldCheck, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';

const STORAGE_KEY = 'demoOriginalRole';

export const setDemoOriginalRole = (role: string) => {
  try { sessionStorage.setItem(STORAGE_KEY, role); } catch {}
};
export const getDemoOriginalRole = (): string | null => {
  try { return sessionStorage.getItem(STORAGE_KEY); } catch { return null; }
};
export const clearDemoOriginalRole = () => {
  try { sessionStorage.removeItem(STORAGE_KEY); } catch {}
};

export const DemoRoleBanner: React.FC = () => {
  const { user, refreshProfile } = useSupabaseAuth();
  const [restoring, setRestoring] = useState(false);
  const [tick, setTick] = useState(0);
  const navigate = useNavigate();

  // Re-read on each render
  const original = getDemoOriginalRole();
  if (!user || !original) return null;

  const handleRestore = async () => {
    setRestoring(true);
    try {
      const { error } = await supabase
        .from('user_roles')
        .update({ role: original as any })
        .eq('user_id', user.id);
      if (error) throw error;
      clearDemoOriginalRole();
      await refreshProfile();
      toast({ title: 'Modo demo encerrado', description: 'Você voltou ao seu perfil original.' });
      navigate('/admin/usuarios');
      setTick(t => t + 1);
    } catch (e: any) {
      toast({ title: 'Erro ao restaurar', description: e.message, variant: 'destructive' });
    } finally {
      setRestoring(false);
    }
  };

  return (
    <div className="sticky top-0 z-40 bg-gradient-to-r from-amber-500/15 via-amber-400/10 to-amber-500/15 border-b border-amber-500/30 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between gap-3 text-xs md:text-sm">
        <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300 font-medium">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>
            <strong>Modo Demo:</strong> visualizando dashboard como <strong>{user.role}</strong>.
            Seu perfil real é <strong>{original}</strong>.
          </span>
        </div>
        <button
          onClick={handleRestore}
          disabled={restoring}
          className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-800 dark:text-amber-200 font-bold disabled:opacity-50"
        >
          {restoring ? <Loader2 className="h-3 w-3 animate-spin" /> : <X className="h-3 w-3" />}
          Voltar ao perfil original
        </button>
      </div>
    </div>
  );
};
