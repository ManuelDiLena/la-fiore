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
    return "La votación está open o no puedes votar en este partido."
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