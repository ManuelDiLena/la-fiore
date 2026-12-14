import { supabase } from "@/lib/supabase"
import type { Role } from "@/stores/auth-store"
import type { Database } from "@/types/database"

export type AdminMember = Database["public"]["Tables"]["members"]["Row"]

type Result = string | null

export function errorMessage(error: { code?: string; message: string }) {
  if (error.code === "23505") return "Ese correo ya está registrado."
  if (error.code === "23514") return "El correo no es válido."
  if (error.message.includes("administrador")) {
    return "Debe quedar al menos un administrador activo."
  }
  if (error.code === "42501") return "No tienes permiso para hacer esto."
  return "Algo ha fallado. Inténtalo de nuevo."
}

export async function getMembers() {
  return supabase.from("members").select("*").order("created_at")
}

export async function createMember(email: string, role: Role): Promise<Result> {
  const { error } = await supabase.from("members").insert({ email, role })
  return error ? errorMessage(error) : null
}

export async function updateMember(
  id: string,
  changes: { role?: Role; active?: boolean },
): Promise<Result> {
  const { data, error } = await supabase
    .from("members")
    .update(changes)
    .eq("id", id)
    .select("id")
  if (error) return errorMessage(error)
  if (!data?.length) return "No se pudo aplicar el cambio."
  return null
}

export async function deleteMember(id: string): Promise<Result> {
  const { data, error } = await supabase
    .from("members")
    .delete()
    .eq("id", id)
    .select("id")
  if (error) return errorMessage(error)
  if (!data?.length) return "No se pudo eliminar el acceso."
  return null
}