
-- ============================================
-- SPRINT 5: TRIGGERS + OBSERVABILITY
-- Conecta todas as funções existentes aos eventos
-- ============================================

-- 1. Trigger: Novo usuário (auth.users → profile + stats + role)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 2. Trigger: Check-in (atualiza streak, XP, badges)
DROP TRIGGER IF EXISTS on_check_in_created ON public.check_ins;
CREATE TRIGGER on_check_in_created
  AFTER INSERT ON public.check_ins
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_check_in();

-- 3. Trigger: Verificar badges após check-in
DROP TRIGGER IF EXISTS on_check_in_badge_check ON public.check_ins;
CREATE TRIGGER on_check_in_badge_check
  AFTER INSERT ON public.check_ins
  FOR EACH ROW
  EXECUTE FUNCTION public.check_checkin_badges();

-- 4. Trigger: XP History → Weekly XP tracking
DROP TRIGGER IF EXISTS on_xp_track_weekly ON public.xp_history;
CREATE TRIGGER on_xp_track_weekly
  AFTER INSERT ON public.xp_history
  FOR EACH ROW
  EXECUTE FUNCTION public.track_weekly_xp();

-- 5. Trigger: XP History → Propagar para turma/escola
DROP TRIGGER IF EXISTS on_xp_propagate_to_team ON public.xp_history;
CREATE TRIGGER on_xp_propagate_to_team
  AFTER INSERT ON public.xp_history
  FOR EACH ROW
  EXECUTE FUNCTION public.propagate_xp_to_team();

-- 6. Trigger: Gamification stats change → Update coins
DROP TRIGGER IF EXISTS on_xp_update_coins ON public.gamification_stats;
CREATE TRIGGER on_xp_update_coins
  AFTER UPDATE OF xp ON public.gamification_stats
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_xp_change();

-- 7. Trigger: Mission completed → Check badges
DROP TRIGGER IF EXISTS on_mission_badge_check ON public.missions_completed;
CREATE TRIGGER on_mission_badge_check
  AFTER INSERT ON public.missions_completed
  FOR EACH ROW
  EXECUTE FUNCTION public.check_mission_badges();

-- 8. Trigger: Diagnostic completed → Check badges
DROP TRIGGER IF EXISTS on_diagnostic_badge_check ON public.diagnostic_results;
CREATE TRIGGER on_diagnostic_badge_check
  AFTER INSERT ON public.diagnostic_results
  FOR EACH ROW
  EXECUTE FUNCTION public.check_diagnostic_badges();

-- 9. Trigger: Academy progress → Check badges
DROP TRIGGER IF EXISTS on_academy_badge_check ON public.academy_progress;
CREATE TRIGGER on_academy_badge_check
  AFTER INSERT OR UPDATE ON public.academy_progress
  FOR EACH ROW
  EXECUTE FUNCTION public.check_academy_badges();

-- 10. Updated_at triggers para todas as tabelas com timestamp
DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_gamification_stats_updated_at ON public.gamification_stats;
CREATE TRIGGER update_gamification_stats_updated_at
  BEFORE UPDATE ON public.gamification_stats
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_class_teams_updated_at ON public.class_teams;
CREATE TRIGGER update_class_teams_updated_at
  BEFORE UPDATE ON public.class_teams
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_school_nodes_updated_at ON public.school_nodes;
CREATE TRIGGER update_school_nodes_updated_at
  BEFORE UPDATE ON public.school_nodes
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_seasons_updated_at ON public.seasons;
CREATE TRIGGER update_seasons_updated_at
  BEFORE UPDATE ON public.seasons
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
