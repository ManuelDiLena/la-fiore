-- Stats for each player by season, calculated based on games played.
-- Own goals do not count as goals: they are listed in their own column.
create view public.players_stats with (security_invoker = true) as
with matchesPlayed as (
  select id as match_id, season_id
  from public.matches
  where status = 'jugado'
),
matches_player as (
  select mp.season_id, a.player_id, count(*)::int as matches
  from public.appearances a
  join matchesPlayed mp on mp.match_id = a.match_id
  group by mp.season_id, a.player_id
),
goals_scored as (
  select
    mp.season_id,
    g.player_id,
    (count(*) filter (where not g.own_goal))::int as goals,
    (count(*) filter (where g.own_goal))::int as own_goals
  from public.goals g
  join matchesPlayed mp on mp.match_id = g.match_id
  where g.player_id is not null
  group by mp.season_id, g.player_id
),
goals_assisted as (
  select mp.season_id, g.assistant_id as player_id, count(*)::int as assists
  from public.goals g
  join matchesPlayed mp on mp.match_id = g.match_id
  where g.assistant_id is not null
  group by mp.season_id, g.assistant_id
)
select
  mp.season_id,
  mp.player_id,
  mp.matches,
  coalesce(gs.goals, 0) as goals,
  coalesce(ga.assists, 0) as assists,
  coalesce(gs.own_goals, 0) as own_goals
from matches_player mp
left join goals_scored gs
  on gs.season_id = mp.season_id and gs.player_id = mp.player_id
left join goals_assisted ga
  on ga.season_id = mp.season_id and ga.player_id = mp.player_id;

revoke all on public.players_stats from anon, authenticated;
grant select on public.players_stats to authenticated;
grant all on public.players_stats to service_role;