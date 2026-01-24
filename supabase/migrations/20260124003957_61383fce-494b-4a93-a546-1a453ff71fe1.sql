-- Enable realtime for gamification tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.gamification_stats;
ALTER PUBLICATION supabase_realtime ADD TABLE public.badges_earned;
ALTER PUBLICATION supabase_realtime ADD TABLE public.xp_history;
ALTER PUBLICATION supabase_realtime ADD TABLE public.check_ins;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;