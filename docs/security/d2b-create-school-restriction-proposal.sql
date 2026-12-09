-- =====================================================================
-- PROPOSTA — NÃO APLICADA. NÃO EXECUTAR. NÃO ESTÁ PRONTA PARA APLICAR.
-- D2-B (C0): fechar a criação de escola por autoatendimento e fazer a
-- concessão de gestor_escolar SUBSTITUIR o papel anterior.
-- Preparado em 23/11/2026. Análise, impactos e casos:
-- docs/security/D2B_PROPOSTA_CRIACAO_ESCOLA.md
--
-- Bloqueios antes de qualquer cópia para supabase/migrations/:
--   (1) H2 — prova em banco isolado (homologação BLOCKED);
--   (2) revisão de segurança da RPC, permissões e comportamento transacional;
--   (3) comparar por leitura o corpo e os GRANTs da função em produção
--       com 20260709180000 (há divergência de privilégios produção/repositório);
--   (4) definir o caminho operacional Q4-C: a UI atual não chama a RPC
--       como admin nem envia p_admin_user_id; o procedimento seguro para criar
--       contas pelo painel continua pendente.
-- Q1–Q6 estão decididas; esta proposta reflete as escolhas.
-- Q5-B também exige mudança Edge separada em mp-create-preference;
-- a suspensão do checkout NÃO está implementada nesta proposta SQL.
-- Escolas, contas e papéis preexistentes não relacionados não são alterados.
-- Contratos usados [CONFIRMADOS no repositório]:
--   create_school_with_admin(text,text,text,text,text,uuid) RETURNS jsonb
--     (última versão: 20260709180000 §3; GRANT a authenticated em 20260401182526).
--   public.is_admin(uuid) = existe user_roles(role='admin_rede') (SECURITY DEFINER).
--   public.school_nodes(school_id text UNIQUE, node_name, node_motto, city, state, inep_code)
--     + gatilho on_school_node_created → subscription free/trial (20260401182437).
--   public.profiles(user_id UNIQUE, school_id text).
--   public.user_roles(user_id, role app_role, granted_by, granted_at, UNIQUE(user_id, role)).
--   public.audit_log(user_id NOT NULL, action, resource, metadata jsonb).
--   Cliente lê o papel com .single() (src/hooks/useAuth.tsx:73): um papel por pessoa.
-- =====================================================================

BEGIN;

-- ---------------------------------------------------------------------
-- 1. Auxiliar interna: substituir o papel ao conceder gestor [PROPOSTA]
--   - Para gestor_escolar, permite um único papel prévio da Q3-B:
--     estudante, professor_mentor, funcionario ou gestor_escolar.
--   - Recusa familia, lider_estudantil, parceiro, admin_rede, ausência de papel
--     ou múltiplos papéis, evitando remover acesso ainda não decidido.
--   - Não rebaixa admin_rede e não pode ser chamada por clientes (REVOKE ALL).
--   - Esta auxiliar vale para esta concessão; reutilizá-la em convites ou C0
--     exige revisão e proposta próprias.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.replace_user_role(
  p_user_id uuid,
  p_role public.app_role,
  p_granted_by uuid
)
RETURNS text[]            -- papéis removidos (só nomes, para auditoria)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_removed text[];
  v_role_count integer;
  v_allowed_role_count integer;
BEGIN
  IF p_role <> 'admin_rede'
     AND EXISTS (SELECT 1 FROM public.user_roles
                  WHERE user_id = p_user_id AND role = 'admin_rede') THEN
    RAISE EXCEPTION 'replace_user_role: target_is_admin' USING ERRCODE = 'P0001';
  END IF;

  IF p_role = 'gestor_escolar' THEN
    SELECT count(*)::integer,
           count(*) FILTER (WHERE ur.role IN (
             'estudante', 'professor_mentor', 'funcionario', 'gestor_escolar'
           ))::integer
      INTO v_role_count, v_allowed_role_count
      FROM public.user_roles ur
     WHERE ur.user_id = p_user_id;

    IF v_role_count <> 1 OR v_allowed_role_count <> 1 THEN
      RAISE EXCEPTION 'replace_user_role: target_role_not_allowed'
        USING ERRCODE = 'P0001';
    END IF;
  END IF;

  WITH d AS (
    DELETE FROM public.user_roles
     WHERE user_id = p_user_id AND role <> p_role
    RETURNING role::text
  )
  SELECT COALESCE(array_agg(role ORDER BY role), '{}') INTO v_removed FROM d;

  INSERT INTO public.user_roles (user_id, role, granted_by)
  VALUES (p_user_id, p_role, p_granted_by)
  ON CONFLICT (user_id, role) DO UPDATE
    SET granted_by = EXCLUDED.granted_by,
        granted_at = now();                  -- Q3-B: renewed grant time

  RETURN v_removed;
END;
$function$;

REVOKE ALL ON FUNCTION public.replace_user_role(uuid, public.app_role, uuid)
  FROM PUBLIC, anon, authenticated;

-- ---------------------------------------------------------------------
-- 2. Restringir create_school_with_admin a admin_rede [PROPOSTA]
--   - Sem sessão -> auth_required; sem admin_rede -> not_allowed.
--   - Gestor indicado é obrigatório (Q1-B); NULL retorna manager_required.
--     Perfil e papéis do admin nunca são movidos nem alterados.
--   - O alvo existe, não tem escola nem turma, não é admin_rede e possui exatamente
--     um papel permitido pela Q3-B. É bloqueado, vinculado e fica com o único
--     papel gestor_escolar; granted_at é renovado.
--   - Nome é obrigatório (1–200 caracteres após trim); search_path vazio,
--     nomes qualificados e auditoria da operação.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_school_with_admin(
  p_school_name text,
  p_school_motto text DEFAULT NULL,
  p_city text DEFAULT 'Brasilia',
  p_state text DEFAULT 'DF',
  p_inep_code text DEFAULT NULL,
  p_admin_user_id uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_caller uuid := auth.uid();
  v_name text := btrim(COALESCE(p_school_name, ''));
  v_sid text;
  v_target_school text;
  v_target_class text;
  v_removed text[] := '{}';
  v_role_count integer;
  v_allowed_role_count integer;
BEGIN
  IF v_caller IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'auth_required');
  END IF;

  -- D2-B: sem autoatendimento. Só a administração da rede provisiona.
  IF NOT public.is_admin(v_caller) THEN
    RETURN jsonb_build_object('success', false, 'error', 'not_allowed');
  END IF;

  IF length(v_name) = 0 OR length(v_name) > 200 THEN
    RETURN jsonb_build_object('success', false, 'error', 'invalid_name');
  END IF;

  IF p_admin_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'manager_required');
  END IF;

  -- Trava o perfil: serializa dois admins e também redeem_invite_token
  -- (que faz UPDATE em profiles). NÃO serializa AdminUsers, que só altera
  -- user_roles — ver N19.
  SELECT p.school_id, p.class_id INTO v_target_school, v_target_class
    FROM public.profiles p
   WHERE p.user_id = p_admin_user_id
   FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'target_not_found');
  END IF;
  IF v_target_school IS NOT NULL THEN              -- Q2-A: mover de escola é outro fluxo
    RETURN jsonb_build_object('success', false, 'error', 'target_already_in_school');
  END IF;
  IF v_target_class IS NOT NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'target_has_class');
  END IF;
  IF public.is_admin(p_admin_user_id) THEN         -- nunca rebaixa admin_rede
    RETURN jsonb_build_object('success', false, 'error', 'target_is_admin');
  END IF;

  PERFORM 1
    FROM public.user_roles ur
   WHERE ur.user_id = p_admin_user_id
   FOR UPDATE;

  SELECT count(*)::integer,
         count(*) FILTER (WHERE ur.role IN (
           'estudante', 'professor_mentor', 'funcionario', 'gestor_escolar'
         ))::integer
    INTO v_role_count, v_allowed_role_count
    FROM public.user_roles ur
   WHERE ur.user_id = p_admin_user_id;
  IF v_role_count <> 1 OR v_allowed_role_count <> 1 THEN
    RETURN jsonb_build_object('success', false, 'error', 'target_role_not_allowed');
  END IF;

  v_sid := lower(regexp_replace(v_name, '[^a-zA-Z0-9]', '-', 'g'))
           || '-' || substr(gen_random_uuid()::text, 1, 6);

  -- Todas as escritas num único bloco com tratamento de exceção: se a
  -- auxiliar recusar (papel alterado por outro fluxo entre a checagem acima e
  -- a substituição), o bloco inteiro é desfeito — escola, assinatura trial do
  -- gatilho, vínculo, papel e auditoria — e o cliente recebe JSON, não erro SQL.
  -- Envolver só a chamada da auxiliar deixaria escola sem gestor.
  BEGIN
    INSERT INTO public.school_nodes (school_id, node_name, node_motto, city, state, inep_code)
    VALUES (v_sid, v_name, p_school_motto, p_city, p_state, p_inep_code);
    -- on_school_node_created cria a subscription free/trial (comportamento atual).

    UPDATE public.profiles SET school_id = v_sid WHERE user_id = p_admin_user_id;
    v_removed := public.replace_user_role(p_admin_user_id, 'gestor_escolar', v_caller);

    INSERT INTO public.audit_log (user_id, action, resource, metadata)
    VALUES (v_caller, 'school_created', v_sid,
            jsonb_build_object(
              'provisioned_by', 'admin_rede',
              'gestor_user', p_admin_user_id,
              'gestor_assigned', true,
              'roles_removed', to_jsonb(v_removed)));
  EXCEPTION WHEN raise_exception THEN               -- SQLSTATE P0001 da auxiliar
    IF SQLERRM LIKE '%target_role_not_allowed%' THEN
      RETURN jsonb_build_object('success', false, 'error', 'target_role_not_allowed');
    ELSIF SQLERRM LIKE '%target_is_admin%' THEN
      RETURN jsonb_build_object('success', false, 'error', 'target_is_admin');
    END IF;
    RAISE;                                          -- qualquer outra: propaga
  END;

  RETURN jsonb_build_object(
    'success', true,
    'school_id', v_sid,
    'gestor_assigned', true);
END;
$function$;

-- Só authenticated chama; a autorização real é is_admin() dentro da função.
REVOKE ALL ON FUNCTION public.create_school_with_admin(text, text, text, text, text, uuid)
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_school_with_admin(text, text, text, text, text, uuid)
  TO authenticated;

-- ---------------------------------------------------------------------
-- 3. Trabalho separado, não implementado nesta proposta
--   - Q4-C usa conta existente criada pelo painel; UI admin e
--     procedimento seguro de criação de conta ainda não existem.
--   - Convite dedicado Q4-B e ajustes no resgate de convites
--     exigem propostas próprias.
--   - Mudanças de interface Q6 são trabalho de código separado.
--   - A suspensão Q5-B é separada: mp-create-preference deve bloquear
--     no servidor; não é implementada por esta proposta SQL.
--   - Concorrência com fluxos que esta proposta NÃO altera:
--     · redeem_invite_token (N20): se rodar DEPOIS do provisionamento, move
--       o novo gestor para a escola do convite e apaga gestor_escolar →
--       escola nova fica sem gestor (contraria Q1-B). Correção na proposta
--       de redeem (Q4-B): recusar resgate por quem já é gestor de uma escola.
--     · AdminUsers (N19): o UPDATE de user_roles que esperava a trava acha a
--       linha apagada pela auxiliar, altera 0 linhas e a tela mostra sucesso.
--       Correção em AdminUsers (conferir linhas afetadas), trabalho separado.
-- ---------------------------------------------------------------------
COMMIT;

-- =====================================================================
-- REVERSÃO (forward-only: como NOVA migration, não editando esta)
--   CREATE OR REPLACE do corpo de create_school_with_admin de
--   20260709180000 §3 (reabre o autoatendimento — usar só com decisão
--   explícita); DROP FUNCTION public.replace_user_role(uuid, app_role, uuid)
--   depois de nenhuma outra função depender dela.
--   Escolas e papéis criados no intervalo permanecem; nada a desfazer.
-- =====================================================================
