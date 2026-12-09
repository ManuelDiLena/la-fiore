import { supabase } from "@/lib/supabase"
import type { Database } from "@/types/database"

export type Match = Database["public"]["Tables"]["matches"]["Row"]
export type Team = Database["public"]["Tables"]["teams"]["Row"]
export type Season = Database["public"]["Tables"]["seasons"]["Row"]

export type League = {
  season: Season
  teams: Team[]
  matches: Match[]
}

// null league with no error = no season has been marked as current yet
export async function loadLeague(): Promise<{ league: League | null; error: string | null }> {
  const { data: season, error } = await supabase
    .from("seasons")
    .select("*")
    .eq("current", true)
    .maybeSingle()
  if (error) return { league: null, error: "No se pudo cargar la temporada." }
  if (!season) return { league: null, error: null }
  const [teams, matches] = await Promise.all([
    supabase.from("teams").select("*").order("name"),
    supabase
      .from("matches")
      .select("*")
      .eq("season_id", season.id)
      .order("match_day")
      .order("date")
      .order("place"),
  ])
  if (teams.error || matches.error) {
    return { league: null, error: "No se pudieron cargar los partidos." }
  }
  return {
    league: { season, teams: teams.data, matches: matches.data },
    error: null,
  }
}

export const teamPlaying = (match: Match, teamId: string) =>
  match.home_id === teamId || match.away_id === teamId

// The team's next scheduled match, from this point on
export function nextMatch(matches: Match[], teamId: string, now: Date) {
  return matches
    .filter(
      (m) =>
        m.status === "programado" &&
        m.date !== null &&
        teamPlaying(m, teamId) &&
        new Date(m.date) >= now,
    )
    .sort((a, b) => Date.parse(a.date ?? "") - Date.parse(b.date ?? ""))[0]
}

// G, E, or D from the team's perspective; null if there is no result
export function resultFor(match: Match, teamId: string) {
  if (
    match.status !== "jugado" ||
    match.goals_home === null ||
    match.goals_away === null
  ) {
    return null
  }
  const isHome = match.home_id === teamId
  const own = isHome ? match.goals_home : match.goals_away
  const rival = isHome ? match.goals_away : match.goals_home
  if (own > rival) return "G"
  if (own < rival) return "D"
  return "E"
}