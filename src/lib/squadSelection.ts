import { supabase } from "@/lib/supabase"

export type Response = "si" | "no" | "duda"

export type SquadSelectionPlayer = {
  id: string
  fullname: string
  jersey_number: number | null
  member_id: string | null
  status: string
  reason_status: string | null
}

export type Availability = {
  match_id: string
  player_id: string
  response: Response
}

export type SquadSelectionData = {
  players: SquadSelectionPlayer[]
  availabilities: Availability[]
  closed: string[]
  open: string[]
}

type Result = string | null

export async function getSquadSelectionData(
  matchIds: string[],
): Promise<{ data: SquadSelectionData | null; error: string | null }> {
  const failure = { data: null, error: "No se pudo cargar la convocatoria." }
  const players = await supabase
    .from("players")
    .select("id, fullname, jersey_number, member_id, status, reason_status")
    .eq("active", true)
    .order("fullname")
  if (players.error) return failure
  if (matchIds.length === 0) {
    return { data: { players: players.data, availabilities: [], closed: [], open: [] }, error: null }
  }
  const [availabilities, matches] = await Promise.all([
    supabase
      .from("availabilities")
      .select("match_id, player_id, response")
      .in("match_id", matchIds),
    supabase.from("matches").select("id, squad_selection_open_at, squad_selection_closed_at").in("id", matchIds),
  ])
  if (availabilities.error || matches.error) return failure
  return {
    data: {
      players: players.data,
      availabilities: availabilities.data,
      closed: matches.data.filter((m) => m.squad_selection_closed_at !== null).map((m) => m.id),
      open: matches.data.filter((m) => m.squad_selection_open_at !== null).map((m) => m.id)
    },
    error: null,
  }
}

function errorMessageAvailability(error: { code?: string; message: string }): string {
  if (error.code === "42501" || error.message.includes("row-level security"))
    return "La convocatoria está cerrada o el partido ya ha empezado, así que no se puede cambiar esta respuesta."
  if (error.message.includes("Solo se marca la disponibilidad"))
    return "Solo se marca la disponibilidad en partidos programados de La Fiore."
  return "Algo ha fallado. Inténtalo de nuevo."
}

export async function setAvailability(
  matchId: string,
  playerId: string,
  response: Response,
): Promise<Result> {
  // first, the system attempts to modify the existing response; if none exists, it creates one
  const { data, error } = await supabase
    .from("availabilities")
    .update({ response })
    .eq("match_id", matchId)
    .eq("player_id", playerId)
    .select("match_id")
  if (error) return errorMessageAvailability(error)
  if (data.length > 0) return null
  const { error: creationError } = await supabase
    .from("availabilities")
    .insert({ match_id: matchId, player_id: playerId, response })
  return creationError ? errorMessageAvailability(creationError) : null
}

export async function removeAvailability(
  matchId: string,
  playerId: string,
): Promise<Result> {
  const { data, error } = await supabase
    .from("availabilities")
    .delete()
    .eq("match_id", matchId)
    .eq("player_id", playerId)
    .select("match_id")
  if (error) return errorMessageAvailability(error)
  if (data.length === 0) return "No se pudo quitar la respuesta."
  return null
}

export async function changeSquadSelection(
  matchId: string,
  closed: boolean,
): Promise<Result> {
  const { data, error } = await supabase
    .from("matches")
    .update({ squad_selection_closed_at: closed ? new Date().toISOString() : null })
    .eq("id", matchId)
    .select("id")
  if (error) return "Algo ha fallado. Inténtalo de nuevo."
  if (data.length === 0) return "No se pudo cambiar la convocatoria."
  return null
}

export async function openSquadSelection(matchId: string): Promise<Result> {
  const { data, error } = await supabase
    .from("matches")
    .update({ squad_selection_open_at: new Date().toISOString() })
    .eq("id", matchId)
    .select("id")
  if (error) return "Algo ha fallado. Inténtalo de nuevo."
  if (data.length === 0) return "No se pudo abrir la convocatoria."
  return null
}