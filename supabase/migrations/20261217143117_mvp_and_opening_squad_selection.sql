-- MVP vote (anonymous), opening of nominations and MVPs in the stats

-- The squad selection for each match is opened manually (by an admin or captain).
-- Voting for the MVP of a match can also be closed manually.
alter table public.matches
  add column squad_selection_open_at timestamptz,
  add column voting_closed_at timestamptz;

-- A player can only indicate their availability if the squad selection is open
create or replace function private.can_mark_availability(p_match uuid, p_player uuid)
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
        and m.squad_selection_open_at is not null
        and m.squad_selection_closed_at is null
        and m.date > now()
    )
  end
$$;

-- Can we vote for the MVP of this match? Yes, if the match has been played; it hasn’t been manually closed.
-- and no further matches have yet been announced (nor have any been played).
create function private.open_vote(p_match uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.matches m
    join public.teams t on t.id in (m.home_id, m.away_id) and t.our_own
    where m.id = p_match
      and m.status = 'jugado'
      and m.voting_closed_at is null
      and not exists (
        select 1
        from public.matches s
        join public.teams e2 on e2.id in (s.home_id, s.away_id) and e2.our_own
        where s.id <> m.id
          and s.date > m.date
          and (s.squad_selection_open_at is not null or s.status = 'jugado')
      )
  )
$$;

create function private.is_my_profile(p_player uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select (select private.my_role()) is not null
    and exists (
      select 1 from public.players p
      where p.id = p_player and p.member_id = (select private.my_member_id())
    )
$$;

create function private.can_vote(p_match uuid, p_voter uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select private.is_my_profile(p_voter) and private.open_vote(p_match)
$$;

-- Votes: one per player per match. Only those who played may vote and receive votes.
create table public.votes_mvp (
  match_id uuid not null,
  voter_id uuid not null,
  candidate_id uuid not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (match_id, voter_id),
  constraint votes_mvp_voter_fkey foreign key (match_id, voter_id)
    references public.appearances (match_id, player_id) on delete cascade,
  constraint votes_mvp_candidate_fkey foreign key (match_id, candidate_id)
    references public.appearances (match_id, player_id) on delete cascade,
  constraint votes_mvp_no_selfvoting check (voter_id <> candidate_id)
);

create index votes_mvp_candidate_idx on public.votes_mvp (match_id, candidate_id);

create trigger votes_mvp_10_updated_at before update on public.votes_mvp
  for each row execute function private.set_updated_at();

-- How many votes have been cast (without knowing who cast them): any member can see this
create function private.votes_cast(p_match uuid)
returns int
language sql stable security definer set search_path = ''
as $$
  select case when (select private.my_role()) is null then 0
    else (select count(*)::int from public.votes_mvp where match_id = p_match) end
$$;

-- MVP tie-breaker: decided by the captain (or the admin) once voting has closed
create table public.mvp_tiebreakers (
  match_id uuid primary key references public.matches (id) on delete cascade,
  player_id uuid not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint mvp_tiebreakers_player_fkey foreign key (match_id, player_id)
    references public.appearances (match_id, player_id) on delete cascade
);

create trigger mvp_tiebreakers_10_updated_at before update on public.mvp_tiebreakers
  for each row execute function private.set_updated_at();

-- Voting results for each match played (without revealing who voted for whom)
create view public.voting_mvp with (security_invoker = true) as
select
  m.id as match_id,
  m.season_id,
  private.open_vote(m.id) as open,
  (m.voting_closed_at is not null) as closed_by_hand,
  (select count(*) from public.appearances x where x.match_id = m.id)::int as voters,
  private.votes_cast(m.id) as votes
from public.matches m
join public.teams t on t.id in (m.home_id, m.away_id) and t.our_own
where m.status = 'jugado';

-- MVP results for the matches, with voting now closed.
--  * The player with the most votes wins.
--  * In the event of a tie: the captain wins if they are one of the tied players; otherwise, the captain decides
--    (or the admin) using mvp_tiebreakers; until then, the tie remains unresolved.
create function public.results_mvp(p_match uuid default null)
returns table (
  match_id uuid,
  player_id uuid,
  votes int,
  is_mvp boolean,
  pending_tie boolean
)
language sql stable security definer set search_path = ''
as $$
  with closed as (
    select m.id
    from public.matches m
    join public.teams t on t.id in (m.home_id, m.away_id) and t.our_own
    where m.status = 'jugado'
      and (p_match is null or m.id = p_match)
      and (select private.my_role()) is not null
      and not private.open_vote(m.id)
  ),
  count as (
    select v.match_id, v.candidate_id as player_id, count(*)::int as votes
    from public.votes_mvp v
    join closed c on c.id = v.match_id
    group by v.match_id, v.candidate_id
  ),
  maximums as (
    select c.match_id, max(c.votes) as max from count c group by c.match_id
  ),
  tied as (
    select c.match_id, c.player_id
    from count c
    join maximums m on m.match_id = c.match_id and c.votes = m.max
  ),
  captains as (
    select p.id
    from public.players p
    join public.members me on me.id = p.member_id
    where me.role = 'capitan' and me.active
  ),
  summary as (
    select t.match_id,
      count(*) as n,
      count(*) filter (where t.player_id in (select id from captains)) as n_capitanes
    from tied t
    group by t.match_id
  ),
  winner as (
    select r.match_id,
      case
        when r.n = 1 then
          (select t.player_id from tied t where t.match_id = r.match_id)
        when r.n_capitanes = 1 then
          (select t.player_id from tied t
            where t.match_id = r.match_id and t.player_id in (select id from captains))
        else
          (select d.player_id from public.mvp_tiebreakers d
            where d.match_id = r.match_id
            and d.player_id in (select t.player_id from tied t where t.match_id = r.match_id))
      end as player_id
    from summary r
  )
  select
    c.match_id,
    c.player_id,
    c.votes,
    coalesce(g.player_id = c.player_id, false) as is_mvp,
    (g.player_id is null and c.votes = m.max) as pending_tie
  from count c
  join maximums m on m.match_id = c.match_id
  join winner g on g.match_id = c.match_id
$$;

-- Player stats, now including MVP awards (new column at the end)
create or replace view public.players_stats with (security_invoker = true) as
with matchesPlayed as (
  select id as match_id, season_id
  from public.matches
  where status = 'jugado'
),
matches_player as (
  select p.season_id, m.player_id, count(*)::int as matches
  from public.appearances m
  join matchesPlayed p on p.match_id = m.match_id
  group by p.season_id, m.player_id
),
goals_scored as (
  select
    p.season_id,
    g.player_id,
    (count(*) filter (where not g.own_goal))::int as goals,
    (count(*) filter (where g.own_goal))::int as own_goals
  from public.goals g
  join matchesPlayed p on p.match_id = g.match_id
  where g.player_id is not null
  group by p.season_id, g.player_id
),
goals_assisted as (
  select p.season_id, g.assistant_id as player_id, count(*)::int as assists
  from public.goals g
  join matchesPlayed p on p.match_id = g.match_id
  where g.assistant_id is not null
  group by p.season_id, g.assistant_id
),
mvps_wins as (
  select pa.season_id, r.player_id, count(*)::int as mvps
  from public.results_mvp() r
  join public.matches pa on pa.id = r.match_id
  where r.is_mvp
  group by pa.season_id, r.player_id
)
select
  pj.season_id,
  pj.player_id,
  pj.matches,
  coalesce(m.goals, 0) as goals,
  coalesce(a.assists, 0) as assists,
  coalesce(m.own_goals, 0) as own_goals,
  coalesce(mv.mvps, 0) as mvps
from matches_player pj
left join goals_scored m
  on m.season_id = pj.season_id and m.player_id = pj.player_id
left join goals_assisted a
  on a.season_id = pj.season_id and a.player_id = pj.player_id
left join mvps_wins mv
  on mv.season_id = pj.season_id and mv.player_id = pj.player_id;

-- Role permissions
revoke execute on function
  private.open_vote(uuid), private.is_my_profile(uuid),
  private.can_vote(uuid, uuid), private.votes_cast(uuid)
  from public;
grant execute on function
  private.open_vote(uuid), private.is_my_profile(uuid),
  private.can_vote(uuid, uuid), private.votes_cast(uuid)
  to authenticated;
revoke execute on function public.results_mvp(uuid) from public, anon;
grant execute on function public.results_mvp(uuid) to authenticated, service_role;

-- Table and view permissions
revoke all on public.votes_mvp, public.mvp_tiebreakers, public.voting_mvp from anon, authenticated;
grant select, insert, delete on public.votes_mvp to authenticated;
-- You can only change who you vote for
grant update (candidate_id) on public.votes_mvp to authenticated;
grant select, insert, update, delete on public.mvp_tiebreakers to authenticated;
grant select on public.voting_mvp to authenticated;
grant all on public.votes_mvp, public.mvp_tiebreakers, public.voting_mvp to service_role;

alter table public.votes_mvp enable row level security;
alter table public.mvp_tiebreakers enable row level security;

-- Anonymous: each player can only see and manage their own vote, and only whilst voting is open
create policy "votos_mvp: ver el propio" on public.votes_mvp
  for select to authenticated using ((select private.is_my_profile(voter_id)));
create policy "votos_mvp: votar" on public.votes_mvp
  for insert to authenticated
  with check ((select private.can_vote(match_id, voter_id)));
create policy "votos_mvp: cambiar el voto" on public.votes_mvp
  for update to authenticated
  using ((select private.can_vote(match_id, voter_id)))
  with check ((select private.can_vote(match_id, voter_id)));
create policy "votos_mvp: retirar el voto" on public.votes_mvp
  for delete to authenticated
  using ((select private.can_vote(match_id, voter_id)));

-- Tie-breaker: admin and captain only, with voting now closed
create policy "mvp_desempates: ver staff" on public.mvp_tiebreakers
  for select to authenticated
  using ((select private.my_role()) in ('admin', 'capitan'));
create policy "mvp_desempates: crear staff" on public.mvp_tiebreakers
  for insert to authenticated
  with check (
    (select private.my_role()) in ('admin', 'capitan')
    and not (select private.open_vote(match_id))
  );
create policy "mvp_desempates: editar staff" on public.mvp_tiebreakers
  for update to authenticated
  using ((select private.my_role()) in ('admin', 'capitan'))
  with check (
    (select private.my_role()) in ('admin', 'capitan')
    and not (select private.open_vote(match_id))
  );
create policy "mvp_desempates: borrar staff" on public.mvp_tiebreakers
  for delete to authenticated
  using ((select private.my_role()) in ('admin', 'capitan'));