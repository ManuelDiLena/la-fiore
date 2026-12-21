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

// League null with no error = there is not yet a season marked as current
export async function getLeague(): Promise<{ league: League | null; error: string | null }> {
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
      .order("round")
      .order("date")
      .order("pitch"),
  ])
  if (teams.error || matches.error) {
    return { league: null, error: "No se pudieron cargar los partidos." }
  }
  return {
    league: { season, teams: teams.data, matches: matches.data },
    error: null,
  }
}

export const teamPlay = (match: Match, teamId: string) =>
  match.home_id === teamId || match.away_id === teamId

// The team’s next scheduled match, from now on
export function nextMatch(matches: Match[], teamId: string, now: Date) {
  return matches
    .filter(
      (m) =>
        m.status === "programado" &&
        m.date !== null &&
        teamPlay(m, teamId) &&
        new Date(m.date) >= now,
    )
    .sort((a, b) => Date.parse(a.date ?? "") - Date.parse(b.date ?? ""))[0]
}

// G, E or D from the team’s perspective; null if there is no result
export function resultFor(match: Match, teamId: string) {
  if (
    !teamPlay(match, teamId) ||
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

export type MatchStatus = Match["status"]

export type MatchData = {
  round: number
  date: string | null
  pitch: string | null
  home_id: string
  away_id: string
  status: MatchStatus
  goals_home: number | null
  goals_away: number | null
}

type Result = string | null

function errorMessageMatch(error: { code?: string; message: string }) {
  const m = error.message
  if (m.includes("matches_teams_different"))
    return "El local y el visitante deben ser equipos distintos."
  if (m.includes("matches_date_required"))
    return "Indica el día y la hora del partido (solo un partido aplazado puede quedar sin fecha). Puedes hacerlo con el lápiz."
  if (m.includes("matches_played_with_score") || m.includes("matches_goals_together"))
    return "Un partido jugado necesita marcador, y solo los partidos jugados lo tienen."
  if (m.includes("matches_goals_")) return "Los goles deben estar entre 0 y 99."
  if (m.includes("matches_round_check")) return "La jornada debe ser mayor que 0."
  if (m.includes("matches_home_fkey") || m.includes("matches_away_fkey"))
    return "Los dos equipos deben participar en esta temporada."
  if (m.includes("matches_pitch_check"))
    return "El campo puede tener 100 caracteres como máximo."
  if (error.code === "42501") return "No tienes permiso para hacer esto."
  return "Algo ha fallado. Inténtalo de nuevo."
}

// Returns the number if it is an integer between 0 and 99, and null otherwise
export function parseGoals(value: string): number | null {
  if (value.trim() === "") return null
  const nbr = Number(value)
  return Number.isInteger(nbr) && nbr >= 0 && nbr <= 99 ? nbr : null
}

export async function createMatch(
  seasonId: string,
  data: MatchData,
): Promise<Result> {
  const { error } = await supabase
    .from("matches")
    .insert({ ...data, season_id: seasonId })
  return error ? errorMessageMatch(error) : null
}

export async function updateMatch(
  id: string,
  changes: Partial<MatchData>,
): Promise<Result> {
  const { data, error } = await supabase
    .from("matches")
    .update(changes)
    .eq("id", id)
    .select("id")
  if (error) return errorMessageMatch(error)
  if (!data?.length) return "No se pudo aplicar el cambio."
  return null
}

export async function deleteMatch(id: string): Promise<Result> {
  const { data, error } = await supabase
    .from("matches")
    .delete()
    .eq("id", id)
    .select("id")
  if (error) return errorMessageMatch(error)
  if (!data?.length) return "No se pudo eliminar el partido."
  return null
}