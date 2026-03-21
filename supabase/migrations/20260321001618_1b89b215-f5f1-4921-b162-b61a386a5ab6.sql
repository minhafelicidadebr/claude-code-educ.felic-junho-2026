create unique index if not exists class_teams_school_class_unique_idx on public.class_teams (school_id, class_id);

create or replace function public.map_app_role_to_team_member_role(_role public.app_role)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select case _role
    when 'lider_estudantil' then 'leader'
    when 'professor_mentor' then 'mentor'
    when 'gestor_escolar' then 'manager'
    when 'admin_rede' then 'admin'
    else 'member'
  end
$$;

create or replace function public.sync_user_team_membership(_user_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile public.profiles%rowtype;
  v_role public.app_role;
  v_team_id uuid;
begin
  select *
  into v_profile
  from public.profiles
  where user_id = _user_id
  limit 1;

  if not found then
    return null;
  end if;

  if v_profile.school_id is null or v_profile.class_id is null then
    delete from public.class_team_members
    where user_id = _user_id;
    return null;
  end if;

  select public.get_user_role(_user_id)
  into v_role;

  select ct.id
  into v_team_id
  from public.class_teams ct
  where ct.school_id = v_profile.school_id
    and ct.class_id = v_profile.class_id
  order by ct.created_at asc
  limit 1;

  delete from public.class_team_members
  where user_id = _user_id
    and (v_team_id is null or team_id <> v_team_id);

  if v_team_id is null then
    return null;
  end if;

  insert into public.class_team_members (team_id, user_id, role)
  values (
    v_team_id,
    _user_id,
    public.map_app_role_to_team_member_role(coalesce(v_role, 'estudante'::public.app_role))
  )
  on conflict do nothing;

  return v_team_id;
end;
$$;

grant execute on function public.sync_user_team_membership(uuid) to authenticated;

grant execute on function public.sync_user_team_membership(uuid) to anon;

create or replace function public.sync_team_members_for_team(_team_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_team public.class_teams%rowtype;
  v_count integer := 0;
  v_user record;
begin
  select *
  into v_team
  from public.class_teams
  where id = _team_id;

  if not found then
    return 0;
  end if;

  for v_user in
    select distinct p.user_id
    from public.profiles p
    join public.user_roles ur on ur.user_id = p.user_id
    where p.school_id = v_team.school_id
      and p.class_id = v_team.class_id
      and ur.role in ('estudante', 'lider_estudantil', 'professor_mentor', 'gestor_escolar', 'admin_rede', 'funcionario')
  loop
    perform public.sync_user_team_membership(v_user.user_id);
    v_count := v_count + 1;
  end loop;

  return v_count;
end;
$$;

create or replace function public.handle_profile_team_sync()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.sync_user_team_membership(new.user_id);
  return new;
end;
$$;

drop trigger if exists sync_profile_team_membership on public.profiles;
create trigger sync_profile_team_membership
after insert or update of school_id, class_id on public.profiles
for each row
execute function public.handle_profile_team_sync();

create or replace function public.handle_class_team_sync()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.sync_team_members_for_team(new.id);
  return new;
end;
$$;

drop trigger if exists sync_class_team_members on public.class_teams;
create trigger sync_class_team_members
after insert or update of school_id, class_id on public.class_teams
for each row
execute function public.handle_class_team_sync();

do $$
declare
  v_team record;
begin
  for v_team in select id from public.class_teams loop
    perform public.sync_team_members_for_team(v_team.id);
  end loop;
end $$;