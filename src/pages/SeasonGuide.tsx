import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Eye, EyeOff, Loader2, LockKeyhole, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { getFunctionsBaseUrl } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { SeasonGuideJourney } from '@/components/season-guide/SeasonGuideJourney';
import type { GuideContent } from '@/components/season-guide/guide-types';
import heroPhoto from '@/assets/landing-v2/adolescentes-escola.jpg';

type Granted = {
  content: GuideContent;
} & (
  { access: 'institution'; role: string } |
  { access: 'visitor'; token: string; expiresIn: number }
);
type AccessResult = Granted | { code: string; retryAfter?: number };

async function requestGuide(action: 'open' | 'unlock' | 'exit', options: {
  signal?: AbortSignal;
  password?: string;
  authToken?: string;
  visitToken?: string;
}): Promise<AccessResult> {
  const headers = new Headers({ 'Content-Type': 'application/json' });
  if (options.authToken) headers.set('Authorization', `Bearer ${options.authToken}`);
  if (options.visitToken) headers.set('x-guide-session', options.visitToken);
  const result = await fetch(`${getFunctionsBaseUrl()}/season-guide`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ action, password: options.password }),
    cache: 'no-store',
    credentials: 'omit',
    redirect: 'error',
    signal: options.signal,
  });
  if (result.status === 204) return { code: 'closed' };
  if (result.status === 401) return { code: 'access_required' };
  if (!result.ok && result.status !== 429) return { code: 'unavailable' };
  return result.json();
}

const errorText = (result: { code: string; retryAfter?: number }) => {
  if (result.code === 'access_required') return 'Confira a senha fornecida pela escola e tente novamente.';
  if (result.code === 'retry_later') return `Muitas tentativas. Tente novamente em ${result.retryAfter ?? 60} segundos.`;
  return 'O guia está indisponível agora. Tente novamente em instantes.';
};

export default function SeasonGuide() {
  const location = useLocation();
  const [params] = useSearchParams();
  const { session, isLoading } = useSupabaseAuth();
  const visitFromLanding = params.get('entrada') === 'inicial';
  const authToken = visitFromLanding ? undefined : session?.access_token;
  const [loaded, setLoaded] = useState<{ grant: Granted; authToken?: string } | null>(null);
  const grant = loaded?.authToken === authToken ? loaded?.grant : undefined;
  const [checking, setChecking] = useState(Boolean(authToken));
  const [sending, setSending] = useState(false);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [institutionRetry, setInstitutionRetry] = useState(0);
  const passwordRequest = useRef<AbortController>();
  const title = useRef<HTMLHeadingElement>(null);
  const formInput = useRef<HTMLInputElement>(null);
  const from = location.state?.from;
  const returnTo = ['/dashboard', '/admin/usuarios'].includes(from) ? from : grant?.access === 'institution' ? '/dashboard' : '/';
  const returnLabel = returnTo === '/' ? 'Página inicial' : returnTo === '/admin/usuarios' ? 'Gestão da rede' : 'Dashboard';

  useEffect(() => {
    const controller = new AbortController();
    setLoaded(current => current?.authToken === authToken ? current : null);
    if (authToken) {
      setChecking(true);
      setMessage('');
      requestGuide('open', { authToken, signal: controller.signal }).then(result => {
        if (controller.signal.aborted) return;
        if ('content' in result) setLoaded({ grant: result, authToken });
        else if (result.code !== 'access_required') setMessage(errorText(result));
      }).catch(() => {
        if (!controller.signal.aborted) setMessage(errorText({ code: 'unavailable' }));
      }).finally(() => {
        if (!controller.signal.aborted) setChecking(false);
      });
    } else {
      setChecking(false);
    }
    return () => controller.abort();
  }, [authToken, institutionRetry]);

  useEffect(() => () => passwordRequest.current?.abort(), []);

  useEffect(() => {
    if (grant?.access !== 'visitor') return;
    const timeout = window.setTimeout(() => {
      setLoaded(null);
      setMessage('Sua sessão de visita terminou. Insira a senha para continuar.');
    }, grant.expiresIn * 1000);
    return () => window.clearTimeout(timeout);
  }, [grant]);

  function clearPassword() {
    setPassword('');
    setShowPassword(false);
  }

  async function unlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!password || passwordRequest.current) return;
    const controller = new AbortController();
    passwordRequest.current = controller;
    setSending(true);
    setMessage('');
    try {
      const result = await requestGuide('unlock', { password, signal: controller.signal });
      if (controller.signal.aborted) return;
      if ('content' in result && result.access === 'visitor') {
        setLoaded({ grant: result, authToken });
        clearPassword();
        title.current?.focus();
      } else if ('code' in result) {
        clearPassword();
        setMessage(errorText(result));
        formInput.current?.focus();
      }
    } catch {
      if (!controller.signal.aborted) {
        clearPassword();
        setMessage(errorText({ code: 'unavailable' }));
        formInput.current?.focus();
      }
    } finally {
      passwordRequest.current = undefined;
      if (!controller.signal.aborted) setSending(false);
    }
  }

  function exitVisit() {
    if (grant?.access !== 'visitor') return;
    setLoaded(null);
    setMessage('Sessão de visita encerrada.');
    title.current?.focus();
    void requestGuide('exit', { visitToken: grant.token, signal: AbortSignal.timeout(5000) }).catch(() => {});
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-7">
          <Button asChild variant="ghost" className="min-h-11 gap-2 px-2">
            <Link to={returnTo}><ArrowLeft className="h-4 w-4" aria-hidden="true" /> {returnLabel}</Link>
          </Button>
          <div className="flex flex-wrap items-center gap-1 sm:gap-2">
            {grant?.access === 'visitor' && <Button variant="ghost" onClick={exitVisit} className="min-h-11 gap-2 px-2">
              <LogOut className="h-4 w-4" aria-hidden="true" /> Sair do guia
            </Button>}
            <ThemeToggle className="grid h-11 w-11 place-items-center" />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-6 px-4 pb-12 pt-5 sm:px-7 sm:pt-8">
        <section className="grid overflow-hidden rounded-3xl border border-border bg-card lg:grid-cols-[1.1fr_1fr]" aria-labelledby="guide-title">
          <div className="flex min-w-0 flex-col justify-center p-5 sm:p-9">
            <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary"><BookOpen aria-hidden="true" /></div>
            <h1 id="guide-title" ref={title} tabIndex={-1} className="font-display text-3xl font-bold leading-tight sm:text-5xl">Guia da Temporada</h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">Escolha seu perfil e acompanhe o que fazer, quem apoia sua participação e como reconhecer uma boa entrega.</p>
          </div>
          <img src={heroPhoto} alt="" width="960" height="540" fetchPriority="high" decoding="async"
            className="h-36 w-full object-cover object-[center_45%] sm:h-48 lg:h-full lg:max-h-[17rem]" />
        </section>
        {grant ? (
          <SeasonGuideJourney content={grant.content} initialRole={grant.access === 'institution' ? grant.role : undefined} />
        ) : checking || (isLoading && !visitFromLanding) ? (
          <p role="status" className="flex items-center gap-2 py-3 text-sm"><Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" /> Conferindo acesso ao guia…</p>
        ) : (
          <section aria-labelledby="guide-access-title" className="max-w-xl space-y-3 rounded-3xl border border-border bg-card p-5 sm:p-7">
            <h2 id="guide-access-title" className="flex items-center gap-2 text-lg font-semibold"><LockKeyhole className="h-5 w-5 text-primary" aria-hidden="true" /> Acessar o guia</h2>
            <p className="text-sm text-muted-foreground">Use a senha informada pela sua escola.</p>
            <form onSubmit={unlock} className="space-y-3">
              <label htmlFor="guide-password" className="block text-sm font-semibold">Senha do guia</label>
              <div className="flex gap-2">
                <Input ref={formInput} id="guide-password" type={showPassword ? 'text' : 'password'}
                  className="h-11 min-w-0" autoComplete="current-password" required maxLength={256}
                  value={password} onChange={event => setPassword(event.target.value)} aria-describedby="guide-access-status" />
                <Button type="button" size="icon" variant="outline" className="h-11 w-11 shrink-0"
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'} onClick={() => setShowPassword(value => !value)}>
                  {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                </Button>
              </div>
              <div id="guide-access-status" role="status" className="text-sm text-muted-foreground">{message}</div>
              <div className="flex flex-wrap items-center gap-2">
                <Button className="min-h-11" type="submit" disabled={sending}>{sending ? 'Verificando…' : 'Entrar no guia'}</Button>
                {authToken && <Button variant="ghost" type="button" className="min-h-11"
                  onClick={() => setInstitutionRetry(value => value + 1)}>Tentar acesso da escola</Button>}
              </div>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}
