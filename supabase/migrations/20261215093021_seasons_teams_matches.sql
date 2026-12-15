-- Seasons, teams and matches, with their league positions

create type public.match_status as enum ('programado', 'jugado', 'aplazado');

create table public.seasons (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 100),
  start_date date not null,
  end_date date,
  victory_points smallint not null default 3 check (victory_points between 0 and 10),
  draw_points smallint not null default 1 check (draw_points between 0 and 10),
  defeat_points smallint not null default 0 check (defeat_points between 0 and 10),
  current boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint seasons_dates_check check (end_date is null or end_date >= start_date),
  constraint seasons_points_check check (
    victory_points >= draw_points and draw_points >= defeat_points
  )
);

-- Just the current season
create unique index seasons_one_current_idx on public.seasons (current) where current;

create table public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  our_own boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index teams_name_idx on public.teams (lower(name));
-- Just one team of our own (La Fiore)
create unique index teams_our_own_idx on public.teams (our_own) where our_own;

-- Which teams play each season (this is how they appear in the table, even if they haven’t played)
create table public.season_teams (
  season_id uuid not null references public.seasons (id) on delete cascade,
  team_id uuid not null references public.teams (id) on delete restrict,
  primary key (season_id, team_id)
);

create table public.matches (
  id uuid primary key default gen_random_uuid(),
  season_id uuid not null,
  round smallint not null check (round > 0),
  date timestamptz,
  pitch text check (char_length(pitch) <= 100),
  home_id uuid not null,
  away_id uuid not null,
  status public.match_status not null default 'programado',
  goals_home smallint check (goals_home between 0 and 99),
  goals_away smallint check (goals_away between 0 and 99),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Both teams must take part in that season
  constraint matches_home_fkey foreign key (season_id, home_id)
    references public.season_teams (season_id, team_id) on delete restrict,
  constraint matches_away_fkey foreign key (season_id, away_id)
    references public.season_teams (season_id, team_id) on delete restrict,
  constraint matches_teams_different check (home_id <> away_id),
  constraint matches_goals_together check ((goals_home is null) = (goals_away is null)),
  -- There is a score if and only if the match has been played
  constraint matches_played_with_score check ((status = 'jugado') = (goals_home is not null)),
  constraint matches_date_required check (date is not null or status = 'aplazado')
);

create index matches_season_date_idx on public.matches (season_id, date);

-- Remove any extra spaces from the names
create function private.truncate_names()
returns trigger language plpgsql set search_path = ''
as $$
begin
  new.name := btrim(new.name);
  return new;
end
$$;

create trigger teams_10_truncate before insert or update on public.teams
  for each row execute function private.truncate_names();
create trigger teams_20_updated_at before update on public.teams
  for each row execute function private.set_updated_at();
create trigger seasons_10_updated_at before update on public.seasons
  for each row execute function private.set_updated_at();
create trigger matches_10_updated_at before update on public.matches
  for each row execute function private.set_updated_at();

revoke execute on function private.truncate_names() from public;

-- Ranking calculated based on matches played
create view public.standings with (security_invoker = true) as
with results as (
  select season_id, home_id as team_id, goals_home as gf, goals_away as gc
  from public.matches where status = 'jugado'
  union all
  select season_id, away_id, goals_away, goals_home
  from public.matches where status = 'jugado'
)
select
  te.season_id,
  te.team_id,
  count(r.gf)::int as pj,
  (count(*) filter (where r.gf > r.gc))::int as g,
  (count(*) filter (where r.gf = r.gc))::int as e,
  (count(*) filter (where r.gf < r.gc))::int as d,
  coalesce(sum(r.gf), 0)::int as gf,
  coalesce(sum(r.gc), 0)::int as gc,
  (coalesce(sum(r.gf), 0) - coalesce(sum(r.gc), 0))::int as dg,
  ((count(*) filter (where r.gf > r.gc)) * t.victory_points
   + (count(*) filter (where r.gf = r.gc)) * t.draw_points
   + (count(*) filter (where r.gf < r.gc)) * t.defeat_points)::int as pts
from public.season_teams te
join public.seasons t on t.id = te.season_id
left join results r
  on r.season_id = te.season_id and r.team_id = te.team_id
group by te.season_id, te.team_id,
  t.victory_points, t.draw_points, t.defeat_points;

-- Table permissions
revoke all on public.seasons, public.teams, public.season_teams,
  public.matches, public.standings from anon, authenticated;

grant select, insert, update, delete on public.seasons to authenticated;
grant select, insert, update, delete on public.teams to authenticated;
grant select, insert, delete on public.season_teams to authenticated;
grant select, insert, update, delete on public.matches to authenticated;
grant select on public.standings to authenticated;
grant all on public.seasons, public.teams, public.season_teams,
  public.matches, public.standings to service_role;

-- Row Level Security
alter table public.seasons enable row level security;
alter table public.teams enable row level security;
alter table public.season_teams enable row level security;
alter table public.matches enable row level security;

-- Reading: any active member
create policy "temporadas: ver si es miembro" on public.seasons
  for select to authenticated using ((select private.my_role()) is not null);
create policy "equipos: ver si es miembro" on public.teams
  for select to authenticated using ((select private.my_role()) is not null);
create policy "termporada_equipos: ver si es miembro" on public.season_teams
  for select to authenticated using ((select private.my_role()) is not null);
create policy "partidos: ver si es miembro" on public.matches
  for select to authenticated using ((select private.my_role()) is not null);

-- Seasons, teams and their participation: admin only
create policy "temporadas: crear admin" on public.seasons
  for insert to authenticated with check ((select private.my_role()) = 'admin');
create policy "temporadas: editar admin" on public.seasons
  for update to authenticated using ((select private.my_role()) = 'admin')
  with check ((select private.my_role()) = 'admin');
create policy "temporadas: borrar admin" on public.seasons
  for delete to authenticated using ((select private.my_role()) = 'admin');

create policy "equipos: crear admin" on public.teams
  for insert to authenticated with check ((select private.my_role()) = 'admin');
create policy "equipos: editar admin" on public.teams
  for update to authenticated using ((select private.my_role()) = 'admin')
  with check ((select private.my_role()) = 'admin');
create policy "equipos: borrar admin" on public.teams
  for delete to authenticated using ((select private.my_role()) = 'admin');

create policy "temporada_equipos: crear admin" on public.season_teams
  for insert to authenticated with check ((select private.my_role()) = 'admin');
create policy "temporada_equipos: borrar admin" on public.season_teams
  for delete to authenticated using ((select private.my_role()) = 'admin');

-- Matches and results: admin and captain
create policy "partidos: crear staff" on public.matches
  for insert to authenticated
  with check ((select private.my_role()) in ('admin', 'capitan'));
create policy "partidos: editar staff" on public.matches
  for update to authenticated
  using ((select private.my_role()) in ('admin', 'capitan'))
  with check ((select private.my_role()) in ('admin', 'capitan'));
create policy "partidos: borrar staff" on public.matches
  for delete to authenticated
  using ((select private.my_role()) in ('admin', 'capitan'));