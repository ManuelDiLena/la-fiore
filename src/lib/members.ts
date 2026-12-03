import { supabase } from "@/lib/supabase"
import type { Role } from "@/stores/auth-store"
import type { Database } from "@/types/database"

export type AdminMember = Database["public"]["Tables"]["members"]["Row"]

// Actions return an error message, or null if everything went well.
type Result = string | null

export function errorMessage(error: { code?: string; message: string }) {
  if (error.code === "23505") return "Correo ya registrado."
  if (error.code === "23514") return "Correo invalido."
  if (error.message.includes("administrator")) return "Debe haber al menos un admin activo."
  if (error.code === "42501") return "No tienes permiso para hacer esto."
  return "Algo salió mal. Inténtalo de nuevo."
}

export async function listMembers() {
  return supabase.from("members").select("*").order("created_at")
}

export async function createMember(email: string, rol: Role): Promise<Result> {
  const { error } = await supabase.from("members").insert({ email, rol })
  return error ? errorMessage(error) : null
}

export async function updateMember(
  id: string,
  changes: { rol?: Role; active?: boolean },
): Promise<Result> {
  const { data, error } = await supabase
    .from("members")
    .update(changes)
    .eq("id", id)
    .select("id")
  if (error) return errorMessage(error)
  // RLS can block without throwing an error; consequently, no rows are modified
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