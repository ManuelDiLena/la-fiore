import type { Team, Match } from "@/lib/matches"
import { supabase } from "@/lib/supabase"

export type BasicPlayer = {
  id: string
  fullname: string
  nickname: string | null
  dorsal: number | null
  active: boolean
}

export type Goal = {
  id: string
  player_id: string | null
  assistant_id: string | null
  own_goal: boolean
}

export type GoalData = {
  player_id: string | null
  assistant_id: string | null
  own_goal: boolean
}

export type MatchDetail = {
  match: Match
  home: Team
  away: Team
  players: BasicPlayer[]
  participants: string[]
  goals: Goal[]
}

type Result = string | null

export function playerLabel(jugador: BasicPlayer): string {
  return jugador.dorsal ? `${jugador.dorsal} · ${jugador.fullname}` : jugador.fullname
}

// Goals that count for La Fiore: their own, plus opponents' own goals
export function goalsScored(goals: Goal[]): number {
  return goals.filter((g) => !g.own_goal || g.player_id === null).length
}

export async function loadMatchDetail(
  id: string,
): Promise<{ detail: MatchDetail | null; error: string | null }> {
  const failed = { detail: null, error: "No se pudo cargar el detalle del partido." }
  const { data: match, error } = await supabase
    .from("matches")
    .select("*")
    .eq("id", id)
    .maybeSingle()
  if (error) return failed
  if (!match) return { detail: null, error: null }
  const [teams, players, contributions, goals] = await Promise.all([
    supabase.from("teams").select("*").in("id", [match.home_id, match.away_id]),
    supabase.from("players").select("id, fullname, nickname, dorsal, active").order("fullname"),
    supabase.from("contributions").select("player_id").eq("match_id", id),
    supabase
      .from("goals")
      .select("id, player_id, assistant_id, own_goal")
      .eq("match_id", id)
      .order("created_at")
      .order("id"),
  ])
  if (teams.error || players.error || contributions.error || goals.error) return failed
  const home = teams.data.find((t) => t.id === match.home_id)
  const away = teams.data.find((t) => t.id === match.away_id)
  if (!home || !away) return failed
  return {
    detail: {
      match,
      home,
      away,
      players: players.data,
      participants: contributions.data.map((p) => p.player_id),
      goals: goals.data,
    },
    error: null,
  }
}

type ErrorDb = { code?: string; message: string }

function errorMessageGoal(error: ErrorDb): string {
  const m = error.message
  if (m.includes("goals_player_fkey") || m.includes("goals_assistant_fkey"))
    return "Quien marca y quien asiste deben figurar entre los jugadores del partido."
  if (m.includes("goals_assistant_different")) return "Quien asiste no puede ser quien marca."
  if (m.includes("own_goals_without_assistant")) return "Una propia puerta no tiene asistencia."
  if (m.includes("goals_player_required") || m.includes("goles_asistente_con_goleador"))
    return "Elige quién marca el gol."
  if (m.includes("Solo se registran jugadores y goles"))
    return "Solo se registran en paprtidos jugados de La Fiore."
  if (error.code === "42501") return "No tienes permiso para hacer esto."
  return "Algo ha fallado. Inténtalo de nuevo."
}

function errorMessagePlayers(error: ErrorDb): string {
  const m = error.message
  if (m.includes("goals_player_fkey") || m.includes("goals_assistant_fkey"))
    return "Alguno de los jugadores que quitas tiene goles o asistencias en este partido. Edita o elimina esos goles primero."
  if (m.includes("Solo se registran jugadores y goles"))
    return "Solo se registran en partidos jugados de La Fiore."
  if (error.code === "23505") return "Ese jugador ya figura en el partido."
  if (error.code === "42501") return "No tienes permiso para hacer esto."
  return "Algo ha fallado. Inténtalo de nuevo."
}

export async function saveParticipants(
  matchId: string,
  current: string[],
  selection: string[],
): Promise<Result> {
  const newPlayers = selection.filter((id) => !current.includes(id))
  const removedPlayers = current.filter((id) => !selection.includes(id))
  if (removedPlayers.length > 0) {
    const { data, error } = await supabase
      .from("contributions")
      .delete()
      .eq("match_id", matchId)
      .in("player_id", removedPlayers)
      .select("player_id")
    if (error) return errorMessagePlayers(error)
    if ((data?.length ?? 0) !== removedPlayers.length) return "No se pudo quitar a todos los jugadores."
  }
  if (newPlayers.length > 0) {
    const { error } = await supabase
      .from("contributions")
      .insert(newPlayers.map((player_id) => ({ match_id: matchId, player_id })))
    if (error) return errorMessagePlayers(error)
  }
  return null
}

export async function createGoal(matchId: string, goalData: GoalData): Promise<Result> {
  const { error } = await supabase.from("goals").insert({ ...goalData, match_id: matchId })
  return error ? errorMessageGoal(error) : null
}

export async function updateGoal(id: string, goalData: GoalData): Promise<Result> {
  const { data, error } = await supabase.from("goals").update(goalData).eq("id", id).select("id")
  if (error) return errorMessageGoal(error)
  if (!data?.length) return "No se pudo aplicar el cambio."
  return null
}

export async function deleteGoal(id: string): Promise<Result> {
  const { data, error } = await supabase.from("goals").delete().eq("id", id).select("id")
  if (error) return errorMessageGoal(error)
  if (!data?.length) return "No se pudo eliminar el gol."
  return null
}