-- ============================================================
-- ACESSO DE DESENVOLVEDOR — promover uma conta a admin_rede
--
-- Uso: cole no Supabase → SQL Editor, troque o e-mail abaixo e rode.
-- Idempotente: pode rodar mais de uma vez sem duplicar.
--
-- SEGURO porque:
--  • NÃO altera o gate B2B de signup (usuários reais seguem bloqueados).
--  • NÃO cria auth.users (você cria sua conta pelo painel — passo 1 do guia).
--  • Só concede um papel à SUA conta no SEU projeto.
--  • RLS continua valendo: impersonar outro papel não dá acesso a dado real
--    que sua conta não tenha (a troca de papel é client-side, UI apenas).
--
-- Reverter: DELETE FROM public.user_roles WHERE user_id = (...) ;
-- ============================================================

-- >>> TROQUE pelo e-mail da conta que você criou no painel (passo 1) <<<
\set dev_email 'voce@exemplo.com'

DO $$
DECLARE
  v_uid uuid;
BEGIN
  SELECT id INTO v_uid FROM auth.users WHERE email = :'dev_email';

  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Conta % nao encontrada em auth.users. Crie-a antes pelo painel (Authentication -> Add user).', :'dev_email';
  END IF;

  -- 1) Concede admin_rede (papel de maior alcance — depois você impersona os demais).
  --    user_roles tem UNIQUE (user_id, role) — um usuário pode ter vários papéis.
  --    Para garantir UM papel único e estado limpo, removemos e inserimos.
  DELETE FROM public.user_roles WHERE user_id = v_uid;
  INSERT INTO public.user_roles (user_id, role) VALUES (v_uid, 'admin_rede');

  -- 2) Pula o onboarding para cair direto no dashboard
  UPDATE public.profiles
     SET has_completed_onboarding = true
   WHERE user_id = v_uid;

  RAISE NOTICE 'OK: % agora e admin_rede. Faca login e use /admin/usuarios para impersonar cada papel.', :'dev_email';
END $$;

-- ============================================================
-- OPCIONAL (avançado) — criar uma organização demo e vinculá-la.
-- Necessário só se você quiser ver telas que dependem de organização
-- com dados. Para apenas percorrer a UI de cada papel, NÃO é preciso.
-- Verifique os nomes de coluna no seu projeto antes de rodar.
-- ============================================================
-- INSERT INTO public.organizations (name, slug, type, contract_type)
-- VALUES ('Escola Demo (DEV)', 'escola-demo-dev', 'school', 'demo')
-- ON CONFLICT (slug) DO NOTHING;
