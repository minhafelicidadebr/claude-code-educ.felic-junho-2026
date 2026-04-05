import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Trophy, Zap } from 'lucide-react';

interface LeagueBadgeProps {
  className?: string;
  showLabel?: boolean;
}

export const LeagueBadge: React.FC<LeagueBadgeProps> = ({ className, showLabel = false }) => {
  const { user } = useSupabaseAuth();

  const { data: teamData } = useQuery({
    queryKey: ['team-league', user?.classId],
    queryFn: async () => {
      if (!user?.classId) return null;
      const { data } = await supabase
        .from('class_teams')
        .select('league,name')
        .eq('class_id', user.classId)
        .maybeSingle();
      return data;
    },
    enabled: !!user?.classId,
  });

  if (!teamData?.league) return null;

  const isLeagueA = teamData.league === 'A';

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge
          className={`${isLeagueA
            ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
            : 'bg-sky-500/20 text-sky-400 border-sky-500/30'
          } gap-1.5 cursor-default ${className || ''}`}
        >
          {isLeagueA ? <Trophy className="h-3.5 w-3.5" /> : <Zap className="h-3.5 w-3.5" />}
          {showLabel ? `Liga ${teamData.league}` : teamData.league}
        </Badge>
      </TooltipTrigger>
      <TooltipContent className="text-xs max-w-xs">
        {isLeagueA
          ? 'Sua turma compete na Liga A — as bottom 25% descem ao fim da temporada'
          : 'Sua turma compete na Liga B — as top 25% sobem para Liga A ao fim da temporada'}
      </TooltipContent>
    </Tooltip>
  );
};
