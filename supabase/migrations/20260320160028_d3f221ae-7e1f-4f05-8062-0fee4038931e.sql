-- Garantir que novos usuários recebam bootstrap completo e reparar usuários já criados sem bootstrap

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
    v_role app_role;
    v_school_id text;
    v_class_id text;
    v_new_school_name text;
    v_generated_school_id text;
BEGIN
    v_role := COALESCE(
        (NEW.raw_user_meta_data->>'role')::app_role,
        'estudante'::app_role
    );

    v_school_id := NEW.raw_user_meta_data->>'school_id';
    v_class_id := NEW.raw_user_meta_data->>'class_id';
    v_new_school_name := NULLIF(trim(NEW.raw_user_meta_data->>'new_school_name'), '');

    IF v_new_school_name IS NOT NULL THEN
        SELECT sn.school_id
        INTO v_generated_school_id
        FROM public.school_nodes sn
        WHERE lower(sn.node_name) = lower(v_new_school_name)
        ORDER BY sn.created_at ASC
        LIMIT 1;

        IF v_generated_school_id IS NULL THEN
            v_generated_school_id := 'school-' || replace(gen_random_uuid()::text, '-', '');

            INSERT INTO public.school_nodes (school_id, node_name)
            VALUES (v_generated_school_id, v_new_school_name);
        END IF;

        v_school_id := v_generated_school_id;
    END IF;

    INSERT INTO public.profiles (user_id, name, email, school_id, class_id)
    VALUES (
        NEW.id,
        COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'name'), ''), split_part(NEW.email, '@', 1)),
        NEW.email,
        v_school_id,
        v_class_id
    )
    ON CONFLICT (user_id) DO NOTHING;

    INSERT INTO public.gamification_stats (user_id)
    VALUES (NEW.id)
    ON CONFLICT (user_id) DO NOTHING;

    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, v_role)
    ON CONFLICT (user_id, role) DO NOTHING;

    INSERT INTO public.notifications (user_id, type, title, message)
    VALUES (
        NEW.id,
        'SUCCESS',
        'Bem-vindo à Rede do Bem-Estar! 🎉',
        'Sua jornada de florescimento começa agora. Complete seu primeiro check-in para ganhar XP!'
    );

    RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();

DO $$
DECLARE
    rec RECORD;
BEGIN
    FOR rec IN
        SELECT au.id, au.email, au.raw_user_meta_data
        FROM auth.users au
        LEFT JOIN public.profiles p ON p.user_id = au.id
        LEFT JOIN public.gamification_stats gs ON gs.user_id = au.id
        LEFT JOIN public.user_roles ur ON ur.user_id = au.id
        WHERE p.user_id IS NULL OR gs.user_id IS NULL OR ur.user_id IS NULL
    LOOP
        INSERT INTO public.school_nodes (school_id, node_name)
        SELECT 'school-' || replace(gen_random_uuid()::text, '-', ''), NULLIF(trim(rec.raw_user_meta_data->>'new_school_name'), '')
        WHERE NULLIF(trim(rec.raw_user_meta_data->>'new_school_name'), '') IS NOT NULL
          AND NOT EXISTS (
              SELECT 1 FROM public.school_nodes sn
              WHERE lower(sn.node_name) = lower(NULLIF(trim(rec.raw_user_meta_data->>'new_school_name'), ''))
          );

        INSERT INTO public.profiles (user_id, name, email, school_id, class_id)
        SELECT
            rec.id,
            COALESCE(NULLIF(trim(rec.raw_user_meta_data->>'name'), ''), split_part(rec.email, '@', 1)),
            rec.email,
            COALESCE(
                NULLIF(rec.raw_user_meta_data->>'school_id', ''),
                (
                    SELECT sn.school_id
                    FROM public.school_nodes sn
                    WHERE lower(sn.node_name) = lower(NULLIF(trim(rec.raw_user_meta_data->>'new_school_name'), ''))
                    ORDER BY sn.created_at ASC
                    LIMIT 1
                )
            ),
            NULLIF(rec.raw_user_meta_data->>'class_id', '')
        WHERE NOT EXISTS (
            SELECT 1 FROM public.profiles p WHERE p.user_id = rec.id
        );

        INSERT INTO public.gamification_stats (user_id)
        SELECT rec.id
        WHERE NOT EXISTS (
            SELECT 1 FROM public.gamification_stats gs WHERE gs.user_id = rec.id
        );

        INSERT INTO public.user_roles (user_id, role)
        SELECT rec.id,
               COALESCE((rec.raw_user_meta_data->>'role')::public.app_role, 'estudante'::public.app_role)
        WHERE NOT EXISTS (
            SELECT 1 FROM public.user_roles ur WHERE ur.user_id = rec.id
        );
    END LOOP;
END $$;