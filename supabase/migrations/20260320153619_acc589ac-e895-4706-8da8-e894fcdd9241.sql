
-- Update handle_new_user to also create school_node if new_school_name is provided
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
    v_new_school_name := NEW.raw_user_meta_data->>'new_school_name';
    
    -- If a new school name is provided (gestor/admin creating school during signup)
    IF v_new_school_name IS NOT NULL AND v_new_school_name != '' THEN
        v_generated_school_id := 'school-' || replace(gen_random_uuid()::text, '-', '');
        
        INSERT INTO public.school_nodes (school_id, node_name)
        VALUES (v_generated_school_id, v_new_school_name);
        
        v_school_id := v_generated_school_id;
    END IF;
    
    INSERT INTO public.profiles (user_id, name, email, school_id, class_id)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
        NEW.email,
        v_school_id,
        v_class_id
    );
    
    INSERT INTO public.gamification_stats (user_id)
    VALUES (NEW.id);
    
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, v_role);
    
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
