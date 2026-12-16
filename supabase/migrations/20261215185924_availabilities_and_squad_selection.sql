-- Each player’s availability for matches and the closing of the squad list

create type public.availability_response as enum ('si', 'no', 'duda');

-- Squad selection closed: players can no longer change their answer
alter table public.matches add column squad_selection_closed_at timestamptz;

create table public.availabilities (
  match_id uuid not null references public.matches (id) on delete cascade,
  player_id uuid not null references public.players (id) on delete cascade,
  response public.availability_response not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (match_id, player_id)
);

create index availabilities_player_idx on public.availabilities (player_id);

-- Availability is only indicated for scheduled La Fiore matches
create function private.validate_availability()
returns trigger language plpgsql set search_path = ''
as $$
begin
  if not exists (
    select 1
    from public.matches m
    join public.teams t on t.id in (m.home_id, m.away_id) and t.our_own
    where m.id = new.match_id and m.status = 'programado'
  ) then
    raise exception 'Solo se marca la disponibilidad en partidos programados de La Fiore';
  end if;
  return new;
end
$$;

create trigger availabilities_10_validate before insert on public.availabilities
  for each row execute function private.validate_availability();
create trigger availabilities_20_updated_at before update on public.availabilities
  for each row execute function private.set_updated_at();

-- Who can indicate a player’s availability for a match:
--  * admin and captain, for any player (even when the squad is closed)
--  * a player, only for their own profile, whilst the squad remains open
--    and the match hasn’t started yet
create function private.can_mark_availability(p_match uuid, p_player uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select case
    when (select private.my_role()) is null then false
    when not exists (
      select 1
      from public.matches m
      join public.teams t on t.id in (m.home_id, m.away_id) and t.our_own
      where m.id = p_match and m.status = 'programado'
    ) then false
    when (select private.my_role()) in ('admin', 'capitan') then true
    else exists (
      select 1
      from public.players p
      join public.matches m on m.id = p_match
      where p.id = p_player
        and p.active
        and p.member_id = (select private.my_member_id())
        and m.squad_selection_closed_at is null
        and m.date > now()
    )
  end
$$;

revoke execute on function private.validate_availability() from public;
revoke execute on function private.can_mark_availability(uuid, uuid) from public;
grant execute on function private.can_mark_availability(uuid, uuid) to authenticated;

-- When recording the result of a match, those who have confirmed their attendance are marked as ‘played’.
-- The captain or the admin can correct this later in the match details.
create function private.fill_appearances()
returns trigger language plpgsql set search_path = ''
as $$
begin
  insert into public.appearances (match_id, player_id)
  select d.match_id, d.player_id
  from public.availabilities d
  where d.match_id = new.id and d.response = 'si'
  on conflict do nothing;
  return null;
end
$$;

create trigger matches_20_fill after update of status on public.matches
  for each row
  when (new.status = 'jugado' and old.status is distinct from 'jugado')
  execute function private.fill_appearances();

revoke execute on function private.fill_appearances() from public;

-- Table permissions
revoke all on public.availabilities from anon, authenticated;
grant select, insert, delete on public.availabilities to authenticated;
-- Only the answer can be changed: the match and the player are fixed
grant update (response) on public.availabilities to authenticated;
grant all on public.availabilities to service_role;

alter table public.availabilities enable row level security;

create policy "disponibilidades: ver si es miembro" on public.availabilities
  for select to authenticated using ((select private.my_role()) is not null);

create policy "disponibilidades: crear" on public.availabilities
  for insert to authenticated
  with check ((select private.can_mark_availability(match_id, player_id)));

create policy "disponibilidades: editar" on public.availabilities
  for update to authenticated
  using ((select private.can_mark_availability(match_id, player_id)))
  with check ((select private.can_mark_availability(match_id, player_id)));

create policy "disponibilidades: borrar" on public.availabilities
  for delete to authenticated
  using ((select private.can_mark_availability(match_id, player_id)));