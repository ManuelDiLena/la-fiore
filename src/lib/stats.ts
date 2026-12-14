import type { MatchResult, TeamRecord } from "@/types"

export type Outcome = "G" | "E" | "D"

export function getOutcome({ goalsFor, goalsAgainst }: MatchResult): Outcome {
  if (goalsFor > goalsAgainst) return "G"
  if (goalsFor < goalsAgainst) return "D"
  return "E"
}

export function getSummary(results: MatchResult[]) {
  const count = (outcome: Outcome) =>
    results.filter((result) => getOutcome(result) === outcome).length

  return {
    played: results.length,
    won: count("G"),
    drawn: count("E"),
    lost: count("D"),
    goalsFor: results.reduce((total, r) => total + r.goalsFor, 0),
    goalsAgainst: results.reduce((total, r) => total + r.goalsAgainst, 0),
  }
}

export function buildStandings(records: TeamRecord[]) {
  return records
    .map((r) => ({
      ...r,
      played: r.won + r.drawn + r.lost,
      goalDifference: r.goalsFor - r.goalsAgainst,
      points: r.won * 3 + r.drawn,
    }))
    .sort(
      (a, b) =>
        b.points - a.points ||
        b.goalDifference - a.goalDifference ||
        b.goalsFor - a.goalsFor,
    )
}

export type StandingRow = ReturnType<typeof buildStandings>[number]