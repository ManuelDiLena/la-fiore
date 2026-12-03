import type { PlayerStatus } from "@/config/status"
import type { Position } from "@/config/positions"
import { supabase } from "@/lib/supabase"
import type { Database } from "@/types/database"

export type Player = Database["public"]["Tables"]["players"]["Row"]

export type PlayerData = {
  fullname: string
  nickname: string | null
  dorsal: number | null
  position: Position
  status: PlayerStatus
  reason_status: string | null
  member_id?: string | null
}

type Result = string | null

function errorMessage(error: { code?: string; message: string }) {
  const m = error.message
  if (m.includes("players_dorsal_active_idx"))
    return "Ese dorsal ya lo tiene otro jugador en activo."
  if (m.includes("players_dorsal_check"))
    return "El dorsal debe estar entre 1 y 99."
  if (m.includes("players_fullname_check"))
    return "El nombre es obligatorio (máximo 80 caracteres)."
  if (m.includes("players_nickname_check"))
    return "El apodo puede tener 30 caracteres como máximo."
  if (m.includes("players_other_requires_reason"))
    return "Indica el motivo cuando eliges «Otro motivo»."
  if (m.includes("players_long_reason_status"))
    return "El motivo puede tener 140 caracteres como máximo."
  if (m.includes("players_member_id_key"))
    return "Ese acceso ya está vinculado a otra ficha."
  if (m.includes("administrator"))
    return "Solo el administrador puede vincular fichas con accesos."
  if (error.code === "42501") return "No tienes permiso para hacer esto."
  return "Algo ha fallado. Inténtalo de nuevo."
}

export async function listPlayers() {
  return supabase
    .from("players")
    .select("*")
    .order("dorsal", { ascending: true, nullsFirst: false })
    .order("fullname")
}

export async function createPlayer(data: PlayerData): Promise<Result> {
  const { error } = await supabase.from("players").insert(data)
  return error ? errorMessage(error) : null
}

export async function updatePlayer(
  id: string,
  changes: Partial<PlayerData> & { active?: boolean },
): Promise<Result> {
  const { data, error } = await supabase
    .from("players")
    .update(changes)
    .eq("id", id)
    .select("id")
  if (error) return errorMessage(error)
  if (!data?.length) return "No se pudo aplicar el cambio."
  return null
}