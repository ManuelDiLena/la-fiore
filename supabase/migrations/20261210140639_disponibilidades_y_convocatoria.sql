-- Disponibilidad de cada jugador para los matches y cierre de la convocatoria

create type public.availability_response as enum ('si', 'no', 'duda');

-- Convocatoria cerrada: ningún jugador puede ya cambiar su response
alter table public.matches add column applications_closed_at timestamptz;

create table public.availability (
  match_id uuid not null references public.matches (id) on delete cascade,
  player_id uuid not null references public.players (id) on delete cascade,
  response public.availability_response not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (match_id, player_id)
);

create index availability_player_idx on public.availability (player_id);

-- Solo se marca disponibilidad en matches programados de La Fiore
create function private.validate_availability()
returns trigger language plpgsql set search_path = ''
as $$
begin
  if not exists (
    select 1
    from public.matches m
    join public.teams t on t.id in (m.home_id, m.away_id) and t.is_own
    where m.id = new.match_id and m.status = 'programado'
  ) then
    raise exception 'Solo se marca la disponibilidad en partidos programados de La Fiore';
  end if;
  return new;
end
$$;

create trigger availability_10_validate before insert on public.availability
  for each row execute function private.validate_availability();
create trigger availability_20_updated_at before update on public.availability
  for each row execute function private.set_updated_at();

-- Quién puede marcar la disponibilidad de un jugador en un partido:
--  * admin y capitán, para cualquier jugador (también con la convocatoria cerrada)
--  * un jugador, solo para su propia ficha, mientras la convocatoria siga abierta
--    y el partido no haya empezado
create function private.can_indicate_availability(p_match uuid, p_player uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select case
    when (select private.my_rol()) is null then false
    when not exists (
      select 1
      from public.matches m
      join public.teams t on t.id in (m.home_id, m.away_id) and t.is_own
      where m.id = p_match and m.status = 'programado'
    ) then false
    when (select private.my_rol()) in ('admin', 'capitan') then true
    else exists (
      select 1
      from public.players j
      join public.matches m on m.id = p_match
      where j.id = p_player
        and j.active
        and j.member_id = (select private.my_member_id())
        and m.applications_closed_at is null
        and m.date > now()
    )
  end
$$;

revoke execute on function private.validate_availability() from public;
revoke execute on function private.can_indicate_availability(uuid, uuid) from public;
grant execute on function private.can_indicate_availability(uuid, uuid) to authenticated;

-- Al registrar el resultado de un partido, quienes confirmaron pasan a "jugaron".
-- El capitán o el admin pueden corregirlo después en el detalle del partido.
create function private.fill_out_contributions()
returns trigger language plpgsql set search_path = ''
as $$
begin
  insert into public.contributions (match_id, player_id)
  select d.match_id, d.player_id
  from public.availability d
  where d.match_id = new.id and d.response = 'si'
  on conflict do nothing;
  return null;
end
$$;

create trigger matches_20_fill_out after update of status on public.matches
  for each row
  when (new.status = 'jugado' and old.status is distinct from 'jugado')
  execute function private.fill_out_contributions();

revoke execute on function private.fill_out_contributions() from public;

-- Permisos de tabla
revoke all on public.availability from anon, authenticated;
grant select, insert, delete on public.availability to authenticated;
-- Solo la response se puede cambiar: el partido y el jugador son fijos
grant update (response) on public.availability to authenticated;
grant all on public.availability to service_role;

alter table public.availability enable row level security;

create policy "disponibilidad: ver si es miembro" on public.availability
  for select to authenticated using ((select private.my_rol()) is not null);

create policy "disponibilidad: crear" on public.availability
  for insert to authenticated
  with check ((select private.can_indicate_availability(match_id, player_id)));

create policy "disponibilidad: editar" on public.availability
  for update to authenticated
  using ((select private.can_indicate_availability(match_id, player_id)))
  with check ((select private.can_indicate_availability(match_id, player_id)));

create policy "disponibilidad: borrar" on public.availability
  for delete to authenticated
  using ((select private.can_indicate_availability(match_id, player_id)));