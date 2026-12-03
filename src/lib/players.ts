import { supabase } from "@/lib/supabase"
import type { Database } from "@/types/database"

export type Player = Database["public"]["Tables"]["players"]["Row"]

export async function listPlayers() {
  return supabase
    .from("players")
    .select("*")
    .order("dorsal", { ascending: true, nullsFirst: false })
    .order("fullname")
}