import {
  sortStandings,
  type SortRow,
  type TableRow,
  type MatchResult,
} from "@/lib/sortStandings"
import { supabase } from "@/lib/supabase"

export type Standings = {
  season: { id: string; name: string }
  rows: SortRow[]
}

export async function getStandings(seasonId?: string): Promise<{
  standings: Standings | null
  error: string | null
}> {
  const failure = { standings: null, error: "No se pudo cargar la clasificación." }
  const query = supabase
    .from("seasons")
    .select("id, name, victory_points, draw_points, defeat_points")
  const { data: season, error } = await (
    seasonId ? query.eq("id", seasonId) : query.eq("current", true)
  ).maybeSingle()
  if (error) return failure
  if (!season) return { standings: null, error: null }

  const [view, teams, matches] = await Promise.all([
    supabase.from("standings").select("*").eq("season_id", season.id),
    supabase.from("teams").select("id, name, our_own"),
    supabase
      .from("matches")
      .select("home_id, away_id, goals_home, goals_away")
      .eq("season_id", season.id)
      .eq("status", "jugado"),
  ])
  if (view.error || teams.error || matches.error) return failure

  const byId = new Map(teams.data.map((t) => [t.id, t]))

  // The columns in a view are returned as “may be null”: they are padded with zeros
  const rows: TableRow[] = view.data.flatMap((r) => {
    const team = r.team_id ? byId.get(r.team_id) : undefined
    if (!team) return []
    return [
      {
        team_id: team.id,
        name: team.name,
        our_own: team.our_own,
        pj: r.pj ?? 0,
        g: r.g ?? 0,
        e: r.e ?? 0,
        d: r.d ?? 0,
        gf: r.gf ?? 0,
        gc: r.gc ?? 0,
        dg: r.dg ?? 0,
        pts: r.pts ?? 0,
      },
    ]
  })

  const results: MatchResult[] = matches.data.flatMap((m) =>
    m.goals_home === null || m.goals_away === null
      ? []
      : [
          {
            home_id: m.home_id,
            away_id: m.away_id,
            goals_home: m.goals_home,
            goals_away: m.goals_away,
          },
        ],
  )

  return {
    standings: {
      season: { id: season.id, name: season.name },
      rows: sortStandings(rows, results, {
        victory: season.victory_points,
        draw: season.draw_points,
        defeat: season.defeat_points,
      }),
    },
    error: null,
  }
}