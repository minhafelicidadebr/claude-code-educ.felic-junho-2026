import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';

type Lookup = 'loading' | 'ready' | 'invalid' | 'error';

const AcceptInvite = () => {
  const { token } = useParams<{ token: string }>();
  const { session, isLoading, signUp, signIn, refreshProfile, signOut } = useSupabaseAuth();
  const navigate = useNavigate();
  const [schoolName, setSchoolName] = useState('');
  const [lookup, setLookup] = useState<Lookup>('loading');
  const [lookupAttempt, setLookupAttempt] = useState(0);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'signup' | 'login'>('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const busy = useRef(false);
  const mounted = useRef(true);
  const context = `${session?.user.id ?? ''}:${token ?? ''}`;
  const latestContext = useRef(context);
  latestContext.current = context;
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);

  useEffect(() => {
    let active = true;
    setLookup('loading');
    setSchoolName('');
    if (!token) { setLookup('invalid'); return; }
    void (async () => {
      try {
        const { data, error: lookupError } = await supabase.rpc('get_invite_school_name', { p_token: token });
        if (!active) return;
        if (lookupError) setLookup('error');
        else if (!data) setLookup('invalid');
        else { setSchoolName(data); setLookup('ready'); }
      } catch { if (active) setLookup('error'); }
    })();
    return () => { active = false; };
  }, [token, lookupAttempt]);

  const redeem = async () => {
    if (!token || !session || busy.current) return;
    busy.current = true;
    setLoading(true);
    setError('');
    const attemptContext = context;
    const stillCurrent = () => mounted.current && latestContext.current === attemptContext;
    try {
      const { data, error: redeemError } = await supabase.rpc('redeem_invite_token', { p_token: token });
      if (!stillCurrent()) return;
      if (redeemError || !data || typeof data !== 'object' || Array.isArray(data) || data.success !== true) {
        setError('Não foi possível aceitar este convite. Confira com a gestão se ele continua válido e tente novamente.');
        return;
      }
      // The RPC assigns the school/role. No role or school is supplied by the browser.
      await refreshProfile();
      if (stillCurrent()) navigate('/dashboard', { replace: true });
    } catch {
      if (stillCurrent()) setError('Não foi possível confirmar o convite. Verifique sua conexão e tente novamente.');
    } finally {
      busy.current = false;
      if (mounted.current) setLoading(false);
    }
  };

  const handleAuth = async (event: FormEvent) => {
    event.preventDefault();
    if (busy.current) return;
    busy.current = true;
    setLoading(true);
    setError('');
    setNotice('');
    try {
      const result = mode === 'signup' ? await signUp(email, password, name || undefined) : await signIn(email, password);
      if (result.error) setError('Não foi possível entrar. Confira os dados ou tente novamente.');
      else if (mode === 'signup') setNotice('Cadastro solicitado. Se houver confirmação por email, confirme antes de entrar e aceitar o convite.');
    } catch { setError('Não foi possível entrar. Verifique sua conexão e tente novamente.'); }
    finally { busy.current = false; if (mounted.current) setLoading(false); }
  };

  return (
    <main className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardContent className="p-6 sm:p-8 space-y-6">
          <h1 className="text-2xl font-bold">Acesso por convite</h1>
          {(lookup === 'loading' || isLoading) ? <p role="status" className="flex items-center gap-2"><Loader2 aria-hidden="true" className="h-5 w-5 animate-spin motion-reduce:animate-none" />Conferindo acesso e convite...</p> :
            lookup === 'invalid' ? <>
              <p role="alert">Convite inválido ou expirado. Peça um novo link à gestão da escola.</p>
              <Button variant="outline" className="min-h-11" onClick={() => navigate('/')}>Voltar ao início</Button>
            </> : lookup === 'error' ? <>
              <p role="alert">Não foi possível consultar o convite. Verifique sua conexão e tente novamente.</p>
              <Button className="min-h-11" onClick={() => setLookupAttempt(value => value + 1)}>Tentar novamente</Button>
            </> : <>
              <p className="text-muted-foreground">Convite para <strong className="text-foreground">{schoolName}</strong></p>
              {error && <p role="alert">{error}</p>}
              {notice && <p role="status">{notice}</p>}
              {session ? <div className="space-y-4">
                <p>O convite será conferido para a conta autenticada. O perfil e o vínculo são definidos pela escola.</p>
                <Button className="w-full min-h-11" disabled={loading} onClick={() => void redeem()}>{loading ? 'Confirmando convite...' : 'Aceitar convite'}</Button>
                <Button variant="outline" className="w-full min-h-11" disabled={loading} onClick={() => void signOut().catch(() => setError('Não foi possível sair. Tente novamente.'))}>Sair desta conta</Button>
              </div> : <form className="space-y-4" onSubmit={event => void handleAuth(event)}>
                {mode === 'signup' && <div><Label htmlFor="invite-name">Nome</Label><Input id="invite-name" autoComplete="name" value={name} onChange={event => setName(event.target.value)} /></div>}
                <div><Label htmlFor="invite-email">Email</Label><Input id="invite-email" type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} /></div>
                <div><Label htmlFor="invite-password">Senha</Label><Input id="invite-password" type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} required value={password} onChange={event => setPassword(event.target.value)} /></div>
                <Button type="submit" disabled={loading} className="w-full min-h-11">{loading ? 'Aguarde...' : mode === 'signup' ? 'Criar conta' : 'Entrar'}</Button>
                <Button type="button" variant="outline" disabled={loading} className="w-full min-h-11" onClick={() => { setMode(mode === 'signup' ? 'login' : 'signup'); setError(''); setNotice(''); }}>{mode === 'signup' ? 'Já tenho conta' : 'Criar uma conta'}</Button>
              </form>}
            </>}
        </CardContent>
      </Card>
    </main>
  );
};

export default AcceptInvite;
