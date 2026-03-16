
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
BEGIN
    -- Extract role from metadata, default to estudante
    v_role := COALESCE(
        (NEW.raw_user_meta_data->>'role')::app_role,
        'estudante'::app_role
    );
    
    -- Extract school_id and class_id from metadata
    v_school_id := NEW.raw_user_meta_data->>'school_id';
    v_class_id := NEW.raw_user_meta_data->>'class_id';
    
    -- Create profile
    INSERT INTO public.profiles (user_id, name, email, school_id, class_id)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
        NEW.email,
        v_school_id,
        v_class_id
    );
    
    -- Create gamification stats
    INSERT INTO public.gamification_stats (user_id)
    VALUES (NEW.id);
    
    -- Assign role from metadata
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, v_role);
    
    -- Welcome notification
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
