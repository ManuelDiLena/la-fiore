-- Temporadas, teams y matches, con su clasificación

create type public.match_status as enum ('programado', 'jugado', 'aplazado');

create table public.seasons (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 100),
  date_start date not null,
  date_end date,
  points_win smallint not null default 3 check (points_win between 0 and 10),
  points_draw smallint not null default 1 check (points_draw between 0 and 10),
  points_lose smallint not null default 0 check (points_lose between 0 and 10),
  current boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint seasons_dates_check check (date_end is null or date_end >= date_start),
  constraint seasons_points_check check (
    points_win >= points_draw and points_draw >= points_lose
  )
);

-- Solo una temporada current
create unique index seasons_one_current_idx on public.seasons (current) where current;

create table public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  is_own boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index teams_name_idx on public.teams (lower(name));
-- Solo un equipo propio (La Fiore)
create unique index teams_is_own_idx on public.teams (is_own) where is_own;

-- Qué teams juegan cada temporada (así aparecen en la tabla aunque no hayan jugado)
create table public.seasons_teams (
  season_id uuid not null references public.seasons (id) on delete cascade,
  team_id uuid not null references public.teams (id) on delete restrict,
  primary key (season_id, team_id)
);

create table public.matches (
  id uuid primary key default gen_random_uuid(),
  season_id uuid not null,
  match_day smallint not null check (match_day > 0),
  date timestamptz,
  place text check (char_length(place) <= 100),
  home_id uuid not null,
  away_id uuid not null,
  status public.match_status not null default 'programado',
  goals_home smallint check (goals_home between 0 and 99),
  goals_away smallint check (goals_away between 0 and 99),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Los dos teams deben participar en esa temporada
  constraint matches_home_fkey foreign key (season_id, home_id)
    references public.seasons_teams (season_id, team_id) on delete restrict,
  constraint matches_away_fkey foreign key (season_id, away_id)
    references public.seasons_teams (season_id, team_id) on delete restrict,
  constraint matches_teams_different check (home_id <> away_id),
  constraint matches_goals_together check ((goals_home is null) = (goals_away is null)),
  -- Hay marcador si y solo si el partido está jugado
  constraint matches_played_with_score check ((status = 'jugado') = (goals_home is not null)),
  constraint matches_date_required check (date is not null or status = 'aplazado')
);

create index matches_season_date_idx on public.matches (season_id, date);

-- Quitar espacios sobrantes en los nombres
create function private.shorten_name()
returns trigger language plpgsql set search_path = ''
as $$
begin
  new.name := btrim(new.name);
  return new;
end
$$;

create trigger teams_10_shorten before insert or update on public.teams
  for each row execute function private.shorten_name();
create trigger teams_20_updated_at before update on public.teams
  for each row execute function private.set_updated_at();
create trigger seasons_10_updated_at before update on public.seasons
  for each row execute function private.set_updated_at();
create trigger matches_10_updated_at before update on public.matches
  for each row execute function private.set_updated_at();

revoke execute on function private.shorten_name() from public;

-- Clasificación calculada a partir de los matches jugados
create view public.clasification with (security_invoker = true) as
with results as (
  select season_id, home_id as team_id, goals_home as gf, goals_away as gc
  from public.matches where status = 'jugado'
  union all
  select season_id, away_id, goals_away, goals_home
  from public.matches where status = 'jugado'
)
select
  st.season_id,
  st.team_id,
  count(r.gf)::int as pj,
  (count(*) filter (where r.gf > r.gc))::int as g,
  (count(*) filter (where r.gf = r.gc))::int as e,
  (count(*) filter (where r.gf < r.gc))::int as d,
  coalesce(sum(r.gf), 0)::int as gf,
  coalesce(sum(r.gc), 0)::int as gc,
  (coalesce(sum(r.gf), 0) - coalesce(sum(r.gc), 0))::int as dg,
  ((count(*) filter (where r.gf > r.gc)) * s.points_win
   + (count(*) filter (where r.gf = r.gc)) * s.points_draw
   + (count(*) filter (where r.gf < r.gc)) * s.points_lose)::int as pts
from public.seasons_teams st
join public.seasons s on s.id = st.season_id
left join results r
  on r.season_id = st.season_id and r.team_id = st.team_id
group by st.season_id, st.team_id,
  s.points_win, s.points_draw, s.points_lose;

-- Permisos de tablas
revoke all on public.seasons, public.teams, public.seasons_teams,
  public.matches, public.clasification from anon, authenticated;

grant select, insert, update, delete on public.seasons to authenticated;
grant select, insert, update, delete on public.teams to authenticated;
grant select, insert, delete on public.seasons_teams to authenticated;
grant select, insert, update, delete on public.matches to authenticated;
grant select on public.clasification to authenticated;
grant all on public.seasons, public.teams, public.seasons_teams,
  public.matches, public.clasification to service_role;

-- Row Level Security
alter table public.seasons enable row level security;
alter table public.teams enable row level security;
alter table public.seasons_teams enable row level security;
alter table public.matches enable row level security;

-- Lectura: cualquier miembro activo
create policy "seasons: see if is a member" on public.seasons
  for select to authenticated using ((select private.my_rol()) is not null);
create policy "teams: see if is a member" on public.teams
  for select to authenticated using ((select private.my_rol()) is not null);
create policy "seasons_teams: see if is a member" on public.seasons_teams
  for select to authenticated using ((select private.my_rol()) is not null);
create policy "matches: see if is a member" on public.matches
  for select to authenticated using ((select private.my_rol()) is not null);

-- Temporadas, teams y su participación: solo admin
create policy "seasons: create admin" on public.seasons
  for insert to authenticated with check ((select private.my_rol()) = 'admin');
create policy "seasons: edit admin" on public.seasons
  for update to authenticated using ((select private.my_rol()) = 'admin')
  with check ((select private.my_rol()) = 'admin');
create policy "seasons: delete admin" on public.seasons
  for delete to authenticated using ((select private.my_rol()) = 'admin');

create policy "teams: create admin" on public.teams
  for insert to authenticated with check ((select private.my_rol()) = 'admin');
create policy "teams: edit admin" on public.teams
  for update to authenticated using ((select private.my_rol()) = 'admin')
  with check ((select private.my_rol()) = 'admin');
create policy "teams: delete admin" on public.teams
  for delete to authenticated using ((select private.my_rol()) = 'admin');

create policy "seasons_teams: create admin" on public.seasons_teams
  for insert to authenticated with check ((select private.my_rol()) = 'admin');
create policy "seasons_teams: delete admin" on public.seasons_teams
  for delete to authenticated using ((select private.my_rol()) = 'admin');

-- Partidos y results: admin y capitán
create policy "matches: create staff" on public.matches
  for insert to authenticated
  with check ((select private.my_rol()) in ('admin', 'capitan'));
create policy "matches: edit staff" on public.matches
  for update to authenticated
  using ((select private.my_rol()) in ('admin', 'capitan'))
  with check ((select private.my_rol()) in ('admin', 'capitan'));
create policy "matches: delete staff" on public.matches
  for delete to authenticated
  using ((select private.my_rol()) in ('admin', 'capitan'));