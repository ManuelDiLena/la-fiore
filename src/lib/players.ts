import { supabase } from "@/lib/supabase"
import type { Database } from "@/types/database"

export type Player = Database["public"]["Tables"]["players"]["Row"]

export async function getPlayers() {
  return supabase
    .from("players")
    .select("*")
    .order("jerseynumber", { ascending: true, nullsFirst: false })
    .order("fullname")
}