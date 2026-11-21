-- Only the season-guide Edge Function uses these records. No client grants.
create schema if not exists season_guide_private;
revoke all on schema season_guide_private from public, anon, authenticated;

create table season_guide_private.attempt_window (
  singleton boolean primary key default true check (singleton),
  started_at timestamptz not null,
  attempts integer not null
);

create table season_guide_private.visitor_session (
  digest text primary key check (digest ~ '^[0-9a-f]{64}$'),
  expires_at timestamptz not null
);

alter table season_guide_private.attempt_window enable row level security;
alter table season_guide_private.visitor_session enable row level security;
revoke all on all tables in schema season_guide_private from public, anon, authenticated;

create function public.season_guide_reserve_attempt()
returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  v_time timestamptz := clock_timestamp();
  v_start timestamptz;
begin
  insert into season_guide_private.attempt_window as bucket (singleton, started_at, attempts)
  values (true, v_time, 1)
  on conflict (singleton) do update
  set started_at = case when bucket.started_at <= v_time - interval '1 minute' then v_time else bucket.started_at end,
      attempts = case when bucket.started_at <= v_time - interval '1 minute' then 1 else least(bucket.attempts + 1, 41) end
  returning case when attempts > 40 then started_at end into v_start;
  if v_start is null then return 0; end if;
  return greatest(1, ceil(extract(epoch from v_start + interval '1 minute' - clock_timestamp()))::integer);
end;
$$;

create function public.season_guide_visit(p_action text, p_digest text)
returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
  if p_digest is null or p_digest !~ '^[0-9a-f]{64}$' then return false; end if;
  case p_action
    when 'issue' then
      delete from season_guide_private.visitor_session where expires_at <= now();
      insert into season_guide_private.visitor_session (digest, expires_at)
      values (p_digest, now() + interval '30 minutes');
      return true;
    when 'read' then
      return exists (select 1 from season_guide_private.visitor_session where digest = p_digest and expires_at > now());
    when 'exit' then
      delete from season_guide_private.visitor_session where digest = p_digest;
      return true;
    else
      return false;
  end case;
end;
$$;

revoke all on function public.season_guide_reserve_attempt() from public, anon, authenticated;
revoke all on function public.season_guide_visit(text, text) from public, anon, authenticated;
grant execute on function public.season_guide_reserve_attempt() to service_role;
grant execute on function public.season_guide_visit(text, text) to service_role;
