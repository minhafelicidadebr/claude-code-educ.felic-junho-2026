-- Trigger: Notify on XP milestones (every 500 XP)
CREATE OR REPLACE FUNCTION public.notify_xp_milestone()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE old_milestone INTEGER; new_milestone INTEGER;
BEGIN
    old_milestone := (OLD.xp / 500) * 500;
    new_milestone := (NEW.xp / 500) * 500;
    IF new_milestone > old_milestone AND new_milestone > 0 THEN
        INSERT INTO public.notifications (user_id, type, title, message, link_to)
        VALUES (NEW.user_id, 'SUCCESS', '⚡ Marco de XP: ' || new_milestone || ' XP!', 'Incrível! Você alcançou ' || new_milestone || ' XP. Continue assim!', '/dashboard');
    END IF;
    RETURN NEW;
END; $$;

-- Trigger: Notify on level-up
CREATE OR REPLACE FUNCTION public.notify_level_up()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE old_level INTEGER; new_level INTEGER;
    level_titles TEXT[] := ARRAY['Explorador Iniciante','Aprendiz do Bem-Estar','Guardião da Mente','Embaixador da Felicidade','Mestre Jedi do Flow','Guardião do Florescimento','Lenda da Rede'];
    level_thresholds INTEGER[] := ARRAY[0, 300, 800, 1500, 2500, 4000, 6000];
BEGIN
    old_level := 1;
    FOR i IN REVERSE array_length(level_thresholds, 1)..1 LOOP
        IF OLD.xp >= level_thresholds[i] THEN old_level := i; EXIT; END IF;
    END LOOP;
    new_level := 1;
    FOR i IN REVERSE array_length(level_thresholds, 1)..1 LOOP
        IF NEW.xp >= level_thresholds[i] THEN new_level := i; EXIT; END IF;
    END LOOP;
    IF new_level > old_level THEN
        INSERT INTO public.notifications (user_id, type, title, message, link_to)
        VALUES (NEW.user_id, 'SUCCESS', '🎉 Level Up! Nível ' || new_level || '!', 'Parabéns! Você evoluiu para "' || level_titles[new_level] || '"!', '/perfil');
    END IF;
    RETURN NEW;
END; $$;

-- Trigger: Notify on streak milestones
CREATE OR REPLACE FUNCTION public.notify_streak_milestone()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
    IF NEW.streak IN (3, 7, 14, 30) AND (OLD.streak IS NULL OR NEW.streak > OLD.streak) THEN
        INSERT INTO public.notifications (user_id, type, title, message, link_to)
        VALUES (NEW.user_id, 'SUCCESS', '🔥 Streak de ' || NEW.streak || ' dias!', 'Sequência de ' || NEW.streak || ' dias consecutivos! Disciplina pura.', '/checkin');
    END IF;
    RETURN NEW;
END; $$;

-- Trigger: Notify on practice completion
CREATE OR REPLACE FUNCTION public.notify_practice_complete()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
    IF NEW.status = 'completed' AND (OLD IS NULL OR OLD.status != 'completed') THEN
        INSERT INTO public.notifications (user_id, type, title, message, link_to)
        VALUES (NEW.user_id, 'INFO', '✅ Prática Concluída!', 'Você completou uma prática e ganhou ' || NEW.xp_earned || ' XP!', '/praticas');
    END IF;
    RETURN NEW;
END; $$;

-- Trigger: Notify on diagnostic completion
CREATE OR REPLACE FUNCTION public.notify_diagnostic_complete()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
    INSERT INTO public.notifications (user_id, type, title, message, link_to)
    VALUES (NEW.user_id, 'INFO', '📊 Diagnóstico Finalizado!', 'Seu diagnóstico foi salvo. Confira seus resultados!', '/diagnosticos');
    RETURN NEW;
END; $$;

-- Trigger: Notify on collective mission validation
CREATE OR REPLACE FUNCTION public.notify_mission_validated()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE member RECORD;
BEGIN
    IF NEW.status = 'completed' AND (OLD IS NULL OR OLD.status != 'completed') THEN
        FOR member IN SELECT user_id FROM public.class_team_members WHERE team_id = NEW.team_id LOOP
            INSERT INTO public.notifications (user_id, type, title, message, link_to)
            VALUES (member.user_id, 'SUCCESS', '🏆 Missão Coletiva Validada!', 'A missão "' || COALESCE(NEW.title, 'Missão') || '" foi validada! +' || NEW.xp_earned || ' XP.', '/missoes-coletivas');
        END LOOP;
    END IF;
    RETURN NEW;
END; $$;

-- Trigger: Notify on embaixadoria content published
CREATE OR REPLACE FUNCTION public.notify_content_published()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
    IF NEW.status = 'published' AND (OLD IS NULL OR OLD.status != 'published') THEN
        INSERT INTO public.notifications (user_id, type, title, message, link_to)
        VALUES (NEW.created_by, 'SUCCESS', '📝 Conteúdo Publicado!', '"' || NEW.title || '" foi publicado! +' || COALESCE(NEW.xp_awarded, 0) || ' XP.', '/embaixadoria');
    END IF;
    RETURN NEW;
END; $$;

-- Create triggers
CREATE TRIGGER on_xp_milestone AFTER UPDATE OF xp ON public.gamification_stats FOR EACH ROW EXECUTE FUNCTION public.notify_xp_milestone();
CREATE TRIGGER on_level_up AFTER UPDATE OF xp ON public.gamification_stats FOR EACH ROW EXECUTE FUNCTION public.notify_level_up();
CREATE TRIGGER on_streak_milestone AFTER UPDATE OF streak ON public.gamification_stats FOR EACH ROW EXECUTE FUNCTION public.notify_streak_milestone();
CREATE TRIGGER on_practice_complete AFTER UPDATE ON public.practice_progress FOR EACH ROW EXECUTE FUNCTION public.notify_practice_complete();
CREATE TRIGGER on_diagnostic_complete AFTER INSERT ON public.diagnostic_results FOR EACH ROW EXECUTE FUNCTION public.notify_diagnostic_complete();
CREATE TRIGGER on_mission_validated AFTER UPDATE ON public.collective_missions FOR EACH ROW EXECUTE FUNCTION public.notify_mission_validated();
CREATE TRIGGER on_content_published AFTER UPDATE ON public.embaixadoria_content FOR EACH ROW EXECUTE FUNCTION public.notify_content_published();

-- Re-create existing function triggers
CREATE TRIGGER on_check_in_insert AFTER INSERT ON public.check_ins FOR EACH ROW EXECUTE FUNCTION public.handle_check_in();
CREATE TRIGGER on_check_in_badges AFTER INSERT ON public.check_ins FOR EACH ROW EXECUTE FUNCTION public.check_checkin_badges();
CREATE TRIGGER on_mission_complete_badges AFTER INSERT ON public.missions_completed FOR EACH ROW EXECUTE FUNCTION public.check_mission_badges();
CREATE TRIGGER on_diagnostic_badges AFTER INSERT ON public.diagnostic_results FOR EACH ROW EXECUTE FUNCTION public.check_diagnostic_badges();
CREATE TRIGGER on_academy_badges AFTER INSERT OR UPDATE ON public.academy_progress FOR EACH ROW EXECUTE FUNCTION public.check_academy_badges();
CREATE TRIGGER on_xp_history_insert AFTER INSERT ON public.xp_history FOR EACH ROW EXECUTE FUNCTION public.track_weekly_xp();
CREATE TRIGGER on_xp_history_propagate AFTER INSERT ON public.xp_history FOR EACH ROW EXECUTE FUNCTION public.propagate_xp_to_team();
CREATE TRIGGER on_xp_change_coins AFTER UPDATE OF xp ON public.gamification_stats FOR EACH ROW EXECUTE FUNCTION public.handle_xp_change();
CREATE TRIGGER on_gamification_stats_updated BEFORE UPDATE ON public.gamification_stats FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();