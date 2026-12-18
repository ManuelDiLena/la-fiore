import { supabase } from "@/lib/supabase"

export type PlayerStats = {
  player_id: string
  fullname: string
  jersey_number: number | null
  active: boolean
  matches: number
  goals: number
  assists: number
  own_goals: number
  mvps: number
}

export type Stats = {
  season: { id: string; name: string }
  players: PlayerStats[]
}

export async function getStats(seasonId?: string): Promise<{
  stats: Stats | null
  error: string | null
}> {
  const failure = { stats: null, error: "No se pudieron cargar las estadísticas." }

  const query = supabase.from("seasons").select("id, name, current")
  const { data: season, error } = await (
    seasonId ? query.eq("id", seasonId) : query.eq("current", true)
  ).maybeSingle()
  if (error) return failure
  if (!season) return { stats: null, error: null }

  const [players, view] = await Promise.all([
    supabase.from("players").select("id, fullname, jersey_number, active").order("fullname"),
    supabase.from("players_stats").select("*").eq("season_id", season.id),
  ])
  if (players.error || view.error) return failure

  const perPlayer = new Map(
    view.data.flatMap((f) => (f.player_id ? [[f.player_id, f] as const] : [])),
  )

  const rows: PlayerStats[] = players.data
    .map((p) => {
      const f = perPlayer.get(p.id)
      return {
        player_id: p.id,
        fullname: p.fullname,
        jersey_number: p.jersey_number,
        active: p.active,
        matches: f?.matches ?? 0,
        goals: f?.goals ?? 0,
        assists: f?.assists ?? 0,
        own_goals: f?.own_goals ?? 0,
        mvps: f?.mvps ?? 0,
      }
    })
    // Players who are no longer in the squad are only listed if they played this season
    .filter((p) => (season.current ? p.active || p.matches > 0 : p.matches > 0))

  return { stats: { season: { id: season.id, name: season.name }, players: rows }, error: null }
}




import type { MatchResult, TeamRecord } from "@/types"

export type Outcome = "G" | "E" | "D"

export function getOutcome({ goalsFor, goalsAgainst }: MatchResult): Outcome {
  if (goalsFor > goalsAgainst) return "G"
  if (goalsFor < goalsAgainst) return "D"
  return "E"
}

export function getSummary(results: MatchResult[]) {
  const count = (outcome: Outcome) =>
    results.filter((result) => getOutcome(result) === outcome).length

  return {
    played: results.length,
    won: count("G"),
    drawn: count("E"),
    lost: count("D"),
    goalsFor: results.reduce((total, r) => total + r.goalsFor, 0),
    goalsAgainst: results.reduce((total, r) => total + r.goalsAgainst, 0),
  }
}

export function buildStandings(records: TeamRecord[]) {
  return records
    .map((r) => ({
      ...r,
      played: r.won + r.drawn + r.lost,
      goalDifference: r.goalsFor - r.goalsAgainst,
      points: r.won * 3 + r.drawn,
    }))
    .sort(
      (a, b) =>
        b.points - a.points ||
        b.goalDifference - a.goalDifference ||
        b.goalsFor - a.goalsFor,
    )
}

export type StandingRow = ReturnType<typeof buildStandings>[number]