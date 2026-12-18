-- Season management: create a season (by copying teams) and change the current season.
-- These are ‘caller-based’ functions: the access rules for each table apply, and furthermore you must be an admin to get a clear error message.

create function public.create_season(
  p_name text,
  p_start_date date,
  p_victory_points smallint,
  p_draw_points smallint,
  p_defeat_points smallint,
  p_end_date date default null,
  p_copy_from uuid default null
)
returns uuid
language plpgsql set search_path = ''
as $$
declare
  v_id uuid;
begin
  if (select private.my_role()) is distinct from 'admin' then
    raise exception 'Solo el administrador puede crear temporadas' using errcode = '42501';
  end if;

  insert into public.seasons
    (name, start_date, end_date, victory_points, draw_points, defeat_points)
  values
    (p_name, p_start_date, p_end_date, p_victory_points, p_draw_points, p_defeat_points)
  returning id into v_id;

  if p_copy_from is not null then
    insert into public.season_teams (season_id, team_id)
    select v_id, te.team_id
    from public.season_teams te
    where te.season_id = p_copy_from;
  end if;

  return v_id;
end
$$;

create function public.set_current_season(p_season uuid)
returns void
language plpgsql set search_path = ''
as $$
begin
  if (select private.my_role()) is distinct from 'admin' then
    raise exception 'Solo el administrador puede cambiar la temporada current' using errcode = '42501';
  end if;
  if not exists (select 1 from public.seasons where id = p_season) then
    raise exception 'La temporada no existe' using errcode = 'P0002';
  end if;

  -- Both operations are part of the same transaction: there are never two current ones, nor any at all
  update public.seasons set current = false where current and id <> p_season;
  update public.seasons set current = true where id = p_season;
end
$$;

revoke execute on function
  public.create_season(text, date, smallint, smallint, smallint, date, uuid),
  public.set_current_season(uuid)
  from public, anon;
grant execute on function
  public.create_season(text, date, smallint, smallint, smallint, date, uuid),
  public.set_current_season(uuid)
  to authenticated, service_role;