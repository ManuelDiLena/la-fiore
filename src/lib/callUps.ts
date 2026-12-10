import { supabase } from "@/lib/supabase"

export type Answer = "si" | "no" | "duda"

export type PlayerCallUp = {
  id: string
  fullname: string
  dorsal: number | null
  member_id: string | null
  status: string
  reason_status: string | null
}

export type Availability = {
  match_id: string
  player_id: string
  response: Answer
}

export type CallUpData = {
  players: PlayerCallUp[]
  availability: Availability[]
  closed: string[]
}

type Result = string | null

export async function loadCallUpData(
  matchIds: string[],
): Promise<{ data: CallUpData | null; error: string | null }> {
  const failed = { data: null, error: "No se pudo cargar la convocatoria." }
  const players = await supabase
    .from("players")
    .select("id, fullname, dorsal, member_id, status, reason_status")
    .eq("active", true)
    .order("fullname")
  if (players.error) return failed
  if (matchIds.length === 0) {
    return { data: { players: players.data, availability: [], closed: [] }, error: null }
  }
  const [availability, matches] = await Promise.all([
    supabase
      .from("availability")
      .select("match_id, player_id, response")
      .in("match_id", matchIds),
    supabase.from("matches").select("id, applications_closed_at").in("id", matchIds),
  ])
  if (availability.error || matches.error) return failed
  return {
    data: {
      players: players.data,
      availability: availability.data,
      closed: matches.data.filter((m) => m.applications_closed_at !== null).map((m) => m.id),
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
  response: Answer,
): Promise<Result> {
  const { data, error } = await supabase
    .from("availability")
    .update({ response })
    .eq("match_id", matchId)
    .eq("player_id", playerId)
    .select("match_id")
  if (error) return errorMessageAvailability(error)
  if (data.length > 0) return null
  const { error: creationError } = await supabase
    .from("availability")
    .insert({ match_id: matchId, player_id: playerId, response })
  return creationError ? errorMessageAvailability(creationError) : null
}