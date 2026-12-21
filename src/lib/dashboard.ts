import type { Match, Team } from "@/lib/matches"
import type { Player as PlayerRow } from "@/lib/players"
import type { Availability, SquadSelectionPlayer } from "@/lib/squadSelection"
import type { AvailabilitySummary, MatchResult, NextMatch, Player } from "@/types"

export type Outcome = "G" | "E" | "D"

export function getOutcome({
  goalsFor,
  goalsAgainst,
}: Pick<MatchResult, "goalsFor" | "goalsAgainst">): Outcome {
  if (goalsFor > goalsAgainst) return "G"
  if (goalsFor < goalsAgainst) return "D"
  return "E"
}

// "37%" of the matches played; without matches there is no percentage
export function winPercentage(won: number, played: number): number | null {
  return played > 0 ? Math.round((won / played) * 100) : null
}

// Latest results of the own team (most recent first); only matches that have been played
export function latestResults(
  matches: Match[],
  teams: Team[],
  ownId: string,
  limit = 5,
): MatchResult[] {
  const names = new Map(teams.map((t) => [t.id, t.name]))
  return matches
    .flatMap((m): MatchResult[] => {
      if (m.status !== "jugado" || m.date === null) return []
      if (m.goals_home === null || m.goals_away === null) return []
      const isHome = m.home_id === ownId
      if (!isHome && m.away_id !== ownId) return []
      const rivalId = isHome ? m.away_id : m.home_id
      return [
        {
          id: m.id,
          rival: names.get(rivalId) ?? "Rival",
          date: m.date,
          goalsFor: isHome ? m.goals_home : m.goals_away,
          goalsAgainst: isHome ? m.goals_away : m.goals_home,
        },
      ]
    })
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
    .slice(0, limit)
}

// Active players, ordered by jersey number (those without a number go last)
export function squadPreview(rows: PlayerRow[]): Player[] {
  return rows
    .filter((p) => p.active)
    .sort(
      (a, b) =>
        (a.jersey_number ?? 1000) - (b.jersey_number ?? 1000) ||
        a.fullname.localeCompare(b.fullname, "es"),
    )
    .map((p) => ({
      id: p.id,
      name: p.fullname,
      number: p.jersey_number,
      position: p.position,
    }))
}

export function summarizeAvailability(
  players: SquadSelectionPlayer[],
  availabilities: Availability[],
  open: boolean,
  closed: boolean,
  myPlayerId: string | undefined,
): AvailabilitySummary {
  const perPlayer = new Map(availabilities.map((a) => [a.player_id, a.response]))
  const going = players
    .filter((p) => perPlayer.get(p.id) === "si")
    .sort(
      (a, b) =>
        (a.jersey_number ?? 1000) - (b.jersey_number ?? 1000) ||
        a.fullname.localeCompare(b.fullname, "es"),
    )
    .map((p) => p.fullname)
  const count = (value: "no" | "duda") =>
    players.filter((p) => perPlayer.get(p.id) === value).length
  return {
    state: !open ? "sin abrir" : closed ? "cerrada" : "abierta",
    going,
    doubt: count("duda"),
    notGoing: count("no"),
    pending: players.filter((p) => !perPlayer.has(p.id)).length,
    mine: myPlayerId ? (perPlayer.get(myPlayerId) ?? null) : null,
  }
}

export function buildNextMatch(
  match: Match,
  own: Team,
  teams: Team[],
  availability?: AvailabilitySummary,
): NextMatch | null {
  if (match.date === null) return null
  const isHome = match.home_id === own.id
  const rivalId = isHome ? match.away_id : match.home_id
  return {
    id: match.id,
    ownName: own.name,
    rival: teams.find((t) => t.id === rivalId)?.name ?? "Rival",
    date: match.date,
    venue: match.pitch ? `Campo ${match.pitch}` : "Campo por confirmar",
    round: match.round,
    isHome,
    availability,
  }
}
