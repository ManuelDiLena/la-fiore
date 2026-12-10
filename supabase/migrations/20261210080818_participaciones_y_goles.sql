-- Quién jugó cada partido y goals de La Fiore (con asistencias y propias puertas)

-- Participaciones: players de La Fiore que jugaron un partido
create table public.contributions (
  match_id uuid not null references public.matches (id) on delete cascade,
  player_id uuid not null references public.players (id),
  created_at timestamptz not null default now(),
  primary key (match_id, player_id)
);

create index contributions_player_idx on public.contributions (player_id);

-- Goles de La Fiore.
--  * Gol normal: player_id = quien marca, assistant_id opcional.
--  * Propia puerta de un jugador de La Fiore: own_goal = true y player_id = quien la marca.
--    Es un gol para el rival.
--  * Propia puerta de un rival: own_goal = true y player_id vacío.
--    Es un gol para La Fiore, sin goleador.
create table public.goals (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches (id) on delete cascade,
  player_id uuid,
  assistant_id uuid,
  own_goal boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Quien marca y quien asiste tienen que haber jugado ese partido
  constraint goals_player_fkey foreign key (match_id, player_id)
    references public.contributions (match_id, player_id),
  constraint goals_assistant_fkey foreign key (match_id, assistant_id)
    references public.contributions (match_id, player_id),
  constraint goals_player_required check (own_goal or player_id is not null),
  constraint goals_assistant_with_goalscorer check (assistant_id is null or player_id is not null),
  constraint goals_assistant_different check (assistant_id is null or assistant_id <> player_id),
  constraint own_goals_without_assistant check (not own_goal or assistant_id is null)
);

create index goals_match_idx on public.goals (match_id);
create index goals_player_idx on public.goals (player_id);
create index goals_assistant_idx on public.goals (assistant_id);

-- Solo se registran players y goals en matches jugados en los que juega La Fiore
create function private.validate_fiore_match()
returns trigger language plpgsql set search_path = ''
as $$
begin
  if not exists (
    select 1
    from public.matches m
    join public.teams t on t.id in (m.home_id, m.away_id) and t.is_own
    where m.id = new.match_id and m.status = 'jugado'
  ) then
    raise exception 'Solo se registran jugadores y goles en partidos jugados de La Fiore'
      using constraint = 'fiore_match';
  end if;
  return new;
end
$$;

create trigger contributions_10_validate before insert or update on public.contributions
  for each row execute function private.validate_fiore_match();
create trigger goals_10_validate before insert or update on public.goals
  for each row execute function private.validate_fiore_match();
create trigger goals_20_updated_at before update on public.goals
  for each row execute function private.set_updated_at();

revoke execute on function private.validate_fiore_match() from public;

-- Permisos de tablas
revoke all on public.contributions, public.goals from anon, authenticated;
grant select, insert, delete on public.contributions to authenticated;
grant select, insert, update, delete on public.goals to authenticated;
grant all on public.contributions, public.goals to service_role;

-- Row Level Security
alter table public.contributions enable row level security;
alter table public.goals enable row level security;

create policy "asistencias: ver si es miembro" on public.contributions
  for select to authenticated using ((select private.my_rol()) is not null);
create policy "asistencias: crear staff" on public.contributions
  for insert to authenticated
  with check ((select private.my_rol()) in ('admin', 'capitan'));
create policy "asistencias: borrar staff" on public.contributions
  for delete to authenticated
  using ((select private.my_rol()) in ('admin', 'capitan'));

create policy "goles: ver si es miembro" on public.goals
  for select to authenticated using ((select private.my_rol()) is not null);
create policy "goles: crear staff" on public.goals
  for insert to authenticated
  with check ((select private.my_rol()) in ('admin', 'capitan'));
create policy "goles: editar staff" on public.goals
  for update to authenticated
  using ((select private.my_rol()) in ('admin', 'capitan'))
  with check ((select private.my_rol()) in ('admin', 'capitan'));
create policy "goles: borrar staff" on public.goals
  for delete to authenticated
  using ((select private.my_rol()) in ('admin', 'capitan'));