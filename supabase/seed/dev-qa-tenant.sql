-- ============================================================
-- SEED · Conta de desenvolvedor / QA — tenant demo isolado
--
-- OBJETIVO: dar a você UMA conta admin_rede numa escola demo, a partir
-- da qual o "Modo Demo" (/admin/usuarios) já existente permite visualizar
-- o app como QUALQUER papel (estudante, professor, família, etc.).
--
-- POR QUE É SEGURO (resposta a "sem causar erro no que foi criado?"):
--   • NÃO toca auth.users (nada de hash de senha em SQL).
--   • Cria apenas 1 escola NOVA e isolada — RLS já separa tudo por school_id,
--     então este tenant não enxerga nem altera dados de escolas reais.
--   • A única escrita sobre conta é um UPDATE de papel numa conta que VOCÊ
--     criou para teste (identificada por e-mail). Idempotente e reversível.
--   • Não enfraquece o gate B2B: o cadastro continua exigindo escola; nós
--     só provisionamos a escola demo e promovemos a conta — exatamente como
--     uma escola contratante real é provisionada.
--
-- COMO USAR (rode no SQL Editor do seu Supabase — STAGING de preferência):
--   PASSO 1 · Rode o BLOCO A (cria a escola demo).
--   PASSO 2 · No app publicado, faça signup normal escolhendo a
--             "ESCOLA DEMONSTRAÇÃO (QA)" no seletor de escola. Use um e-mail
--             dedicado, ex.: qa-dev@SEU-DOMINIO.com.
--   PASSO 3 · Troque o e-mail no BLOCO B abaixo e rode-o (promove a admin_rede).
--   PASSO 4 · Logue, abra /admin/usuarios → "Modo Demo" → escolha o papel.
--
-- REVERSÃO: rode o BLOCO C ao final dos testes.
-- ============================================================

-- ─────────────────────────────────────────────────────────
-- BLOCO A · Escola demo isolada (idempotente)
-- ─────────────────────────────────────────────────────────
INSERT INTO public.school_nodes (school_id, node_name, node_motto, total_xp)
SELECT 'DEMO-QA-001', 'ESCOLA DEMONSTRAÇÃO (QA)', 'Ambiente de testes — não é uma escola real', 0
WHERE NOT EXISTS (
  SELECT 1 FROM public.school_nodes WHERE school_id = 'DEMO-QA-001'
);

-- ─────────────────────────────────────────────────────────
-- BLOCO B · Promove SUA conta de teste a admin_rede + vincula à escola demo
--           >>> TROQUE o e-mail abaixo pelo que você usou no signup <<<
-- ─────────────────────────────────────────────────────────
DO $$
DECLARE
  v_email text := 'qa-dev@SEU-DOMINIO.com';   -- <<< EDITE AQUI
  v_uid   uuid;
BEGIN
  SELECT id INTO v_uid FROM auth.users WHERE email = v_email;
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Conta % não encontrada. Faça o signup pela UI primeiro (PASSO 2).', v_email;
  END IF;

  -- papel: garante exatamente um registro admin_rede para a conta
  IF EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = v_uid) THEN
    UPDATE public.user_roles SET role = 'admin_rede' WHERE user_id = v_uid;
  ELSE
    INSERT INTO public.user_roles (user_id, role) VALUES (v_uid, 'admin_rede');
  END IF;

  -- perfil: vincula à escola demo e pula onboarding
  UPDATE public.profiles
     SET school_id = 'DEMO-QA-001',
         has_completed_onboarding = true
   WHERE user_id = v_uid;

  RAISE NOTICE 'OK: % agora é admin_rede na ESCOLA DEMONSTRAÇÃO (QA).', v_email;
END $$;

-- ─────────────────────────────────────────────────────────
-- BLOCO C · Reversão (rode ao terminar os testes)
--           Remove a conta de QA dos vínculos e apaga a escola demo.
--           A conta auth permanece (apague-a pelo painel Auth se quiser).
-- ─────────────────────────────────────────────────────────
-- DO $$
-- DECLARE v_uid uuid;
-- BEGIN
--   SELECT id INTO v_uid FROM auth.users WHERE email = 'qa-dev@SEU-DOMINIO.com';
--   IF v_uid IS NOT NULL THEN
--     DELETE FROM public.user_roles WHERE user_id = v_uid;
--     UPDATE public.profiles SET school_id = NULL WHERE user_id = v_uid;
--   END IF;
--   DELETE FROM public.school_nodes WHERE school_id = 'DEMO-QA-001';
-- END $$;
