import { supabase } from "@/lib/supabase"

export type MvpResult = {
  player_id: string
  votes: number
  is_mvp: boolean
  pending_tie: boolean
}

export type MvpStatus = {
  open: boolean
  closedByHand: boolean
  voters: number
  votes: number
  myPlayerId: string | null
  myVote: string | null
  results: MvpResult[]
}

type Result = string | null

export async function getMvp(
  matchId: string,
  memberId: string | undefined,
): Promise<{ status: MvpStatus | null; error: string | null }> {
  const failure = { status: null, error: "No se pudo cargar la votación del MVP." }

  const { data: view, error } = await supabase
    .from("voting_mvp")
    .select("open, closed_by_hand, voters, votes")
    .eq("match_id", matchId)
    .maybeSingle()
  if (error) return failure
  if (!view) return { status: null, error: null }

  const open = view.open ?? false

  let myPlayerId: string | null = null
  if (memberId) {
    const { data } = await supabase
      .from("players")
      .select("id")
      .eq("member_id", memberId)
      .maybeSingle()
    myPlayerId = data?.id ?? null
  }

  let myVote: string | null = null
  if (myPlayerId) {
    const { data } = await supabase
      .from("votes_mvp")
      .select("candidate_id")
      .eq("match_id", matchId)
      .eq("voter_id", myPlayerId)
      .maybeSingle()
    myVote = data?.candidate_id ?? null
  }

  let results: MvpResult[] = []
  if (!open) {
    const { data, error: errorResults } = await supabase.rpc("results_mvp", {
      p_match: matchId,
    })
    if (errorResults) return failure
    results = data ?? []
  }

  return {
    status: {
      open,
      closedByHand: view.closed_by_hand ?? false,
      voters: view.voters ?? 0,
      votes: view.votes ?? 0,
      myPlayerId,
      myVote,
      results,
    },
    error: null,
  }
}

function errorMessageMvp(error: { code?: string; message: string }): string {
  const m = error.message
  if (m.includes("votes_mvp_no_selfvoting")) return "No puedes votarte a ti mismo."
  if (m.includes("votes_mvp_candidate_fkey") || m.includes("mvp_tiebreakers_player_fkey"))
    return "Solo se puede elegir a quienes jugaron el partido."
  if (m.includes("votes_mvp_voter_fkey"))
    return "Solo votan los jugadores que han jugado el partido."
  if (error.code === "42501" || m.includes("row-level security"))
    return "La votación está abierta o no puedes votar en este partido."
  return "Algo ha fallado. Inténtalo de nuevo."
}

export async function voteForMvp(
  matchId: string,
  voterId: string,
  candidateId: string,
): Promise<Result> {
  // First, an attempt is made to change the existing vote; if there is none, one is created
  const { data, error } = await supabase
    .from("votes_mvp")
    .update({ candidate_id: candidateId })
    .eq("match_id", matchId)
    .eq("voter_id", voterId)
    .select("match_id")
  if (error) return errorMessageMvp(error)
  if (data.length > 0) return null

  const { error: creationError } = await supabase
    .from("votes_mvp")
    .insert({ match_id: matchId, voter_id: voterId, candidate_id: candidateId })
  return creationError ? errorMessageMvp(creationError) : null
}

export async function removeVote(matchId: string, voterId: string): Promise<Result> {
  const { data, error } = await supabase
    .from("votes_mvp")
    .delete()
    .eq("match_id", matchId)
    .eq("voter_id", voterId)
    .select("match_id")
  if (error) return errorMessageMvp(error)
  if (data.length === 0) return "No se pudo retirar el voto."
  return null
}

// Close or reopen the manual vote (admin and captain)
export async function changeVote(matchId: string, open: boolean): Promise<Result> {
  const { data, error } = await supabase
    .from("matches")
    .update({ voting_closed_at: open ? new Date().toISOString() : null })
    .eq("id", matchId)
    .select("id")
  if (error) return "Algo ha fallado. Inténtalo de nuevo."
  if (data.length === 0) return "No se pudo cambiar la votación."
  return null
}

// MVP tie-breaker (admin and captain)
export async function mvpTiebreaker(
  matchId: string,
  player_id: string,
): Promise<Result> {
  const { data, error } = await supabase
    .from("mvp_tiebreakers")
    .update({ player_id: player_id })
    .eq("match_id", matchId)
    .select("match_id")
  if (error) return errorMessageMvp(error)
  if (data.length > 0) return null

  const { error: creationError } = await supabase
    .from("mvp_tiebreakers")
    .insert({ match_id: matchId, player_id: player_id })
  return creationError ? errorMessageMvp(creationError) : null
}

export type PendingVotes = {
  match_id: string
  round: number
  date: string | null
  home: string
  away: string
}

// Matches played by this member, with voting open and excluding their own vote
export async function getPendingVotes(
  memberId: string | undefined,
): Promise<{ pending: PendingVotes[]; error: string | null }> {
  const failure = { pending: [], error: "No se pudieron cargar las votaciones pendientes." }
  if (!memberId) return { pending: [], error: null }

  const { data: perfil, error } = await supabase
    .from("players")
    .select("id")
    .eq("member_id", memberId)
    .maybeSingle()
  if (error) return failure
  if (!perfil) return { pending: [], error: null }

  const { data: appearances, error: errorPart } = await supabase
    .from("appearances")
    .select("match_id")
    .eq("player_id", perfil.id)
  if (errorPart) return failure
  const played = appearances.map((a) => a.match_id)
  if (played.length === 0) return { pending: [], error: null }

  const [open, votes] = await Promise.all([
    supabase.from("voting_mvp").select("match_id").eq("open", true).in("match_id", played),
    supabase.from("votes_mvp").select("match_id").in("match_id", played),
  ])
  if (open.error || votes.error) return failure

  const voted = new Set(votes.data.map((v) => v.match_id))
  const pendingIds = open.data.flatMap((a) =>
    a.match_id && !voted.has(a.match_id) ? [a.match_id] : [],
  )
  if (pendingIds.length === 0) return { pending: [], error: null }

  const [matches, teams] = await Promise.all([
    supabase
      .from("matches")
      .select("id, round, date, home_id, away_id")
      .in("id", pendingIds)
      .order("date"),
    supabase.from("teams").select("id, name"),
  ])
  if (matches.error || teams.error) return failure

  const names = new Map(teams.data.map((t) => [t.id, t.name]))
  return {
    pending: matches.data.map((m) => ({
      match_id: m.id,
      round: m.round,
      date: m.date,
      home: names.get(m.home_id) ?? "Equipo",
      away: names.get(m.away_id) ?? "Equipo",
    })),
    error: null,
  }
}