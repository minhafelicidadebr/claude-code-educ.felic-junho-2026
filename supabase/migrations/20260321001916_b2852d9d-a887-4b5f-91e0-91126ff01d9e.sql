update public.profiles p
set school_id = sn.school_id
from public.school_nodes sn
where p.school_id is not null
  and p.school_id <> sn.school_id
  and lower(regexp_replace(trim(p.school_id), '\s+', ' ', 'g')) = lower(regexp_replace(trim(sn.node_name), '\s+', ' ', 'g'));

update public.class_teams ct
set school_id = sn.school_id
from public.school_nodes sn
where ct.school_id is not null
  and ct.school_id <> sn.school_id
  and lower(regexp_replace(trim(ct.school_id), '\s+', ' ', 'g')) = lower(regexp_replace(trim(sn.node_name), '\s+', ' ', 'g'));

do $$
declare
  v_team record;
begin
  for v_team in select id from public.class_teams loop
    perform public.sync_team_members_for_team(v_team.id);
  end loop;
end $$;