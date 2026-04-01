import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UserPlus, CheckCircle2, School, Loader2 } from 'lucide-react';

const AcceptInvite = () => {
  const { token } = useParams<{ token: string }>();
  const { user, signUp, signIn } = useSupabaseAuth();
  const navigate = useNavigate();
  const [schoolName, setSchoolName] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'signup' | 'login'>('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [redeemed, setRedeemed] = useState(false);

  // Fetch school name
  useEffect(() => {
    if (!token) return;
    (supabase as any).rpc('get_invite_school_name', { p_token: token })
      .then(({ data }: any) => setSchoolName(data));
  }, [token]);

  // Auto-redeem if logged in
  useEffect(() => {
    if (user && token && !redeemed) {
      redeemToken();
    }
  }, [user, token]);

  const redeemToken = async () => {
    setLoading(true);
    try {
      const { data, error } = await (supabase as any).rpc('redeem_invite_token', { p_token: token });
      if (error) throw error;
      if (data?.success) {
        setRedeemed(true);
        toast.success('Convite aceito! Bem-vindo à escola!');
        navigate('/dashboard');
      } else {
        toast.error(data?.error || 'Erro ao aceitar convite');
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAuth = async () => {
    if (!email || !password) { toast.error('Preencha todos os campos'); return; }
    setLoading(true);
    try {
      if (mode === 'signup') {
        const { error } = await signUp(email, password, name || undefined);
        if (error) throw error;
        toast.success('Conta criada! Verifique seu email para confirmar.');
      } else {
        const { error } = await signIn(email, password);
        if (error) throw error;
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading && user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-muted-foreground">Aceitando convite...</p>
        </div>
      </div>
    );
  }

  if (!schoolName && !user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center space-y-4">
            <School className="h-10 w-10 text-muted-foreground mx-auto" />
            <h2 className="text-lg font-bold text-foreground">Convite inválido ou expirado</h2>
            <p className="text-sm text-muted-foreground">Este link de convite não é mais válido.</p>
            <Button variant="outline" onClick={() => navigate('/')}>Voltar ao início</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (user) return null; // Will auto-redeem via useEffect

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-md w-full">
        <Card>
          <CardContent className="p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
                <UserPlus className="h-7 w-7 text-primary" />
              </div>
              <h1 className="text-xl font-bold text-foreground">Convite para</h1>
              <p className="text-lg font-bold text-primary">{schoolName}</p>
            </div>

            <div className="space-y-3">
              {mode === 'signup' && (
                <div><Label>Nome</Label><Input value={name} onChange={e => setName(e.target.value)} placeholder="Seu nome" /></div>
              )}
              <div><Label>Email</Label><Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="seu@email.com" /></div>
              <div><Label>Senha</Label><Input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" /></div>
            </div>

            <Button onClick={handleAuth} disabled={loading} className="w-full gap-2">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
              {mode === 'signup' ? 'Criar conta e aceitar' : 'Entrar e aceitar'}
            </Button>

            <p className="text-center text-xs text-muted-foreground">
              {mode === 'signup' ? (
                <>Já tem conta? <button onClick={() => setMode('login')} className="text-primary hover:underline">Entrar</button></>
              ) : (
                <>Não tem conta? <button onClick={() => setMode('signup')} className="text-primary hover:underline">Criar conta</button></>
              )}
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default AcceptInvite;
