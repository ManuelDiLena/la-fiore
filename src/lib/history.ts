import type { Team, Match } from "@/lib/matches"
import { supabase } from "@/lib/supabase"

export type SeasonHistory = {
  id: string
  name: string
  start_date: string
  current: boolean
}

export type History = {
  own: Team
  seasons: SeasonHistory[]
  teams: Team[]
  matches: Match[]
}

export async function getHistory(): Promise<{
  history: History | null
  error: string | null
}> {
  const failure = { history: null, error: "No se pudo cargar el historial." }

  const teams = await supabase.from("teams").select("*").order("name")
  if (teams.error) return failure

  const own = teams.data.find((t) => t.our_own)
  if (!own) return { history: null, error: null }

  const [seasons, matches] = await Promise.all([
    supabase
      .from("seasons")
      .select("id, name, start_date, current")
      .order("start_date", { ascending: false }),
    supabase
      .from("matches")
      .select("*")
      .eq("status", "jugado")
      .or(`home_id.eq.${own.id},away_id.eq.${own.id}`)
      .order("date", { ascending: false }),
  ])
  if (seasons.error || matches.error) return failure

  return {
    history: {
      own,
      seasons: seasons.data,
      teams: teams.data,
      matches: matches.data,
    },
    error: null,
  }
}