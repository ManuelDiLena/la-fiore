import { supabase } from "@/lib/supabase"

export type Season = {
  id: string
  name: string
  start_date: string
  end_date: string | null
  victory_points: number
  draw_points: number
  defeat_points: number
  current: boolean
}

export type SummarySeason = Season & { teams: number; matches: number }

export type SeasonData = {
  name: string
  start_date: string
  end_date: string | null
  victory_points: number
  draw_points: number
  defeat_points: number
}

export type BasicTeam = { id: string; name: string; our_own: boolean }

type Result = string | null
type DbError = { code?: string; message: string }

function errorMessage(error: DbError): string {
  const m = error.message
  if (m.includes("seasons_dates_check"))
    return "La fecha de fin no puede ser anterior a la de inicio."
  if (m.includes("seasons_points_check"))
    return "Los puntos deben cumplir: victoria ≥ empate ≥ derrota."
  if (m.includes("seasons_points_")) return "Los puntos deben estar entre 0 y 10."
  if (m.includes("seasons_name_check"))
    return "El nombre de la temporada debe tener entre 1 y 100 caracteres."
  if (m.includes("teams_name_idx")) return "Ya existe un equipo con ese nombre."
  if (m.includes("teams_name_check"))
    return "El nombre del equipo debe tener entre 1 y 60 caracteres."
  if (m.includes("matches_home_fkey") || m.includes("matches_away_fkey"))
    return "Alguno de los equipos que quitas tiene partidos en esta temporada. Elimina esos partidos primero."
  if (error.code === "42501" || m.includes("Solo el admin"))
    return "Solo el admin puede hacer esto."
  return "Algo ha fallado. Inténtalo de nuevo."
}

function count(rows: { season_id: string }[]): Map<string, number> {
  const total = new Map<string, number>()
  for (const r of rows) total.set(r.season_id, (total.get(r.season_id) ?? 0) + 1)
  return total
}

export async function getSeasons(): Promise<{
  seasons: SummarySeason[]
  error: string | null
}> {
  const [seasons, teams, matches] = await Promise.all([
    supabase.from("seasons").select("*").order("start_date", { ascending: false }),
    supabase.from("season_teams").select("season_id"),
    supabase.from("matches").select("season_id"),
  ])
  if (seasons.error || teams.error || matches.error) {
    return { seasons: [], error: "No se pudieron cargar las temporadas." }
  }

  const teamsFor = count(teams.data)
  const matchesFor = count(matches.data)
  return {
    seasons: seasons.data.map((s) => ({
      ...s,
      teams: teamsFor.get(s.id) ?? 0,
      matches: matchesFor.get(s.id) ?? 0,
    })),
    error: null,
  }
}

export async function createSeason(
  data: SeasonData,
  copyTeamsFrom: string | null,
): Promise<Result> {
  const { error } = await supabase.rpc("create_season", {
    p_name: data.name,
    p_start_date: data.start_date,
    p_victory_points: data.victory_points,
    p_draw_points: data.draw_points,
    p_defeat_points: data.defeat_points,
    p_end_date: data.end_date ?? undefined,
    p_copy_from: copyTeamsFrom ?? undefined,
  })
  return error ? errorMessage(error) : null
}

export async function updateSeason(id: string, dataSeason: SeasonData): Promise<Result> {
  const { data, error } = await supabase
    .from("seasons")
    .update(dataSeason)
    .eq("id", id)
    .select("id")
  if (error) return errorMessage(error)
  if (data.length === 0) return "No se pudo guardar el cambio."
  return null
}

export async function setCurrentSeason(id: string): Promise<Result> {
  const { error } = await supabase.rpc("set_current_season", { p_season: id })
  return error ? errorMessage(error) : null
}

export async function getTeams(): Promise<{ teams: BasicTeam[]; error: string | null }> {
  const { data, error } = await supabase
    .from("teams")
    .select("id, name, our_own")
    .order("name")
  if (error) return { teams: [], error: "No se pudieron cargar los equipos." }
  return { teams: data, error: null }
}

export async function seasonTeams(
  seasonId: string,
): Promise<{ ids: string[]; error: string | null }> {
  const { data, error } = await supabase
    .from("season_teams")
    .select("team_id")
    .eq("season_id", seasonId)
  if (error) return { ids: [], error: "No se pudieron cargar los equipos de la temporada." }
  return { ids: data.map((e) => e.team_id), error: null }
}

export async function createTeam(
  name: string,
): Promise<{ team: BasicTeam | null; error: string | null }> {
  const { data, error } = await supabase
    .from("teams")
    .insert({ name })
    .select("id, name, our_own")
    .single()
  if (error) return { team: null, error: errorMessage(error) }
  return { team: data, error: null }
}

export async function saveSeasonTeams(
  seasonId: string,
  current: string[],
  selection: string[],
): Promise<Result> {
  const newTeams = selection.filter((id) => !current.includes(id))
  const removeTeams = current.filter((id) => !selection.includes(id))

  if (removeTeams.length > 0) {
    const { data, error } = await supabase
      .from("season_teams")
      .delete()
      .eq("season_id", seasonId)
      .in("team_id", removeTeams)
      .select("team_id")
    if (error) return errorMessage(error)
    if (data.length !== removeTeams.length) return "No se pudo quitar a todos los equipos."
  }

  if (newTeams.length > 0) {
    const { error } = await supabase
      .from("season_teams")
      .insert(newTeams.map((team_id) => ({ season_id: seasonId, team_id })))
    if (error) return errorMessage(error)
  }

  return null
}