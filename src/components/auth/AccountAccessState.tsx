import { useEffect, useRef, useState } from 'react';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';

/** No school content is mounted until identity and its school role are confirmed. */
export function AccountAccessState() {
  const { accessIssue, refreshProfile, signOut } = useSupabaseAuth();
  const [pending, setPending] = useState(false);
  const [actionError, setActionError] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, [accessIssue]);
  const retry = async (action: () => Promise<void>) => {
    setPending(true);
    setActionError(false);
    try { await action(); } catch { setActionError(true); }
    finally { setPending(false); }
  };
  return (
    <main className="min-h-screen flex items-center justify-center bg-background px-4 py-8">
      <section aria-labelledby="account-access-title" className="w-full max-w-lg rounded-xl border bg-card p-6 space-y-5">
        <p className="text-sm text-muted-foreground">Game da Felicidade · Acesso à escola</p>
        <h1 id="account-access-title" tabIndex={-1} ref={heading} className="text-2xl font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
          {accessIssue === 'unlinked' ? 'Seu vínculo precisa ser confirmado' : 'Não foi possível confirmar seu acesso'}
        </h1>
        <p className="text-muted-foreground">
          {accessIssue === 'unlinked'
            ? 'Peça à gestão da escola que confira seu convite, perfil e vínculo. Depois, tente novamente. Seu acesso não será definido automaticamente como estudante.'
            : 'Verifique sua conexão e tente novamente. Os conteúdos da escola serão exibidos após a confirmação do seu acesso.'}
        </p>
        {actionError && <p role="alert">Não foi possível concluir a ação. Tente novamente.</p>}
        <div className="flex flex-col gap-3 sm:flex-row" aria-busy={pending}>
          <Button className="min-h-11" disabled={pending} onClick={() => void retry(refreshProfile)}>Tentar novamente</Button>
          <Button className="min-h-11" variant="outline" disabled={pending} onClick={() => void retry(signOut)}>Sair desta conta</Button>
        </div>
      </section>
    </main>
  );
}
