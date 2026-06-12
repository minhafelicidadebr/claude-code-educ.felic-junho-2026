-- 1) Reattach trigger on auth.users so every signup creates profile+role+stats
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 2) Make consume_invite_token actually apply school + role
CREATE OR REPLACE FUNCTION public.consume_invite_token(p_token text, p_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_inv public.invite_tokens%ROWTYPE;
  v_role app_role;
BEGIN
  SELECT * INTO v_inv FROM public.invite_tokens
    WHERE token = p_token AND used_at IS NULL AND revoked_at IS NULL AND expires_at > now()
    FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'invalid_or_expired');
  END IF;

  v_role := v_inv.role::app_role;

  -- Ensure profile exists and points to invited school
  INSERT INTO public.profiles (user_id, name, email, school_id)
  VALUES (
    p_user_id,
    COALESCE((SELECT split_part(email, '@', 1) FROM auth.users WHERE id = p_user_id), 'Novo usuário'),
    (SELECT email FROM auth.users WHERE id = p_user_id),
    v_inv.school_id
  )
  ON CONFLICT (user_id) DO UPDATE SET school_id = EXCLUDED.school_id;

  -- Ensure role row matches the invite (replace any default role)
  DELETE FROM public.user_roles WHERE user_id = p_user_id;
  INSERT INTO public.user_roles (user_id, role) VALUES (p_user_id, v_role)
  ON CONFLICT (user_id, role) DO NOTHING;

  -- Ensure gamification stats
  INSERT INTO public.gamification_stats (user_id) VALUES (p_user_id)
  ON CONFLICT (user_id) DO NOTHING;

  UPDATE public.invite_tokens SET used_at = now(), used_by = p_user_id
    WHERE id = v_inv.id;

  RETURN jsonb_build_object('ok', true,
    'school_id', v_inv.school_id, 'role', v_inv.role, 'email', v_inv.email);
END $function$;

-- 3) Backfill the dev admin user that signed up but has no profile/role
INSERT INTO public.profiles (user_id, name, email, school_id, has_completed_onboarding)
VALUES (
  'a4892dbc-430c-4f8a-b25c-a4bb1eecf8b6',
  'Dev Admin',
  'fluxo9d@gmail.com',
  'dev-sandbox',
  true
)
ON CONFLICT (user_id) DO UPDATE
  SET school_id = 'dev-sandbox', has_completed_onboarding = true;

INSERT INTO public.user_roles (user_id, role)
VALUES ('a4892dbc-430c-4f8a-b25c-a4bb1eecf8b6', 'admin_rede')
ON CONFLICT (user_id, role) DO NOTHING;

INSERT INTO public.gamification_stats (user_id)
VALUES ('a4892dbc-430c-4f8a-b25c-a4bb1eecf8b6')
ON CONFLICT (user_id) DO NOTHING;

-- Mark the dev invite as consumed by this user
UPDATE public.invite_tokens
SET used_at = COALESCE(used_at, now()),
    used_by = COALESCE(used_by, 'a4892dbc-430c-4f8a-b25c-a4bb1eecf8b6')
WHERE token = 'DEV-ADMIN-2026';