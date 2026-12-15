-- Who played in each match and La Fiore’s goals (including assists and own goals)

-- Appearances: La Fiore players who played one match
create table public.appearances (
  match_id uuid not null references public.matches (id) on delete cascade,
  player_id uuid not null references public.players (id),
  created_at timestamptz not null default now(),
  primary key (match_id, player_id)
);

create index appearances_player_idx on public.appearances (player_id);

-- Goals by La Fiore.
--  * Standard goal: player_id = the scorer, assistant_id optional.
--  * Own goal by a La Fiore player: own_goal = true and player_id = the player who scores it.
--    It’s a goal for the opponent.
--  * Own goal by an opponent: own_goal = true and player_id is empty.
--    It’s a goal for La Fiore, with no scorer credited.
create table public.goals (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches (id) on delete cascade,
  player_id uuid,
  assistant_id uuid,
  own_goal boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- The player who scores and the player who provides the assist must have played in that match
  constraint goals_player_fkey foreign key (match_id, player_id)
    references public.appearances (match_id, player_id),
  constraint goals_assistant_fkey foreign key (match_id, assistant_id)
    references public.appearances (match_id, player_id),
  constraint goals_player_required check (own_goal or player_id is not null),
  constraint goals_assistant_with_top_scorer check (assistant_id is null or player_id is not null),
  constraint goals_assistant_different check (assistant_id is null or assistant_id <> player_id),
  constraint own_goals_without_assistant check (not own_goal or assistant_id is null)
);

create index goals_match_idx on public.goals (match_id);
create index goals_player_idx on public.goals (player_id);
create index goals_assistant_idx on public.goals (assistant_id);

-- Only players and goals are recorded in matches in which La Fiore are playing
create function private.validate_fiore_match()
returns trigger language plpgsql set search_path = ''
as $$
begin
  if not exists (
    select 1
    from public.matches m
    join public.teams t on t.id in (m.home_id, m.away_id) and t.our_own
    where m.id = new.match_id and m.status = 'jugado'
  ) then
    raise exception 'Solo se registran jugadores y goles en partidos jugados de La Fiore'
      using constraint = 'fiore_match';
  end if;
  return new;
end
$$;

create trigger appearances_10_validate before insert or update on public.appearances
  for each row execute function private.validate_fiore_match();
create trigger goals_10_validate before insert or update on public.goals
  for each row execute function private.validate_fiore_match();
create trigger goals_20_updated_at before update on public.goals
  for each row execute function private.set_updated_at();

revoke execute on function private.validate_fiore_match() from public;

-- Table permissions
revoke all on public.appearances, public.goals from anon, authenticated;
grant select, insert, delete on public.appearances to authenticated;
grant select, insert, update, delete on public.goals to authenticated;
grant all on public.appearances, public.goals to service_role;

-- Row Level Security
alter table public.appearances enable row level security;
alter table public.goals enable row level security;

create policy "contribuciones: ver si es miembro" on public.appearances
  for select to authenticated using ((select private.my_role()) is not null);
create policy "contribuciones: crear staff" on public.appearances
  for insert to authenticated
  with check ((select private.my_role()) in ('admin', 'capitan'));
create policy "contribuciones: borrar staff" on public.appearances
  for delete to authenticated
  using ((select private.my_role()) in ('admin', 'capitan'));

create policy "goles: ver si es miembro" on public.goals
  for select to authenticated using ((select private.my_role()) is not null);
create policy "goles: crear staff" on public.goals
  for insert to authenticated
  with check ((select private.my_role()) in ('admin', 'capitan'));
create policy "goles: editar staff" on public.goals
  for update to authenticated
  using ((select private.my_role()) in ('admin', 'capitan'))
  with check ((select private.my_role()) in ('admin', 'capitan'));
create policy "goles: borrar staff" on public.goals
  for delete to authenticated
  using ((select private.my_role()) in ('admin', 'capitan'));