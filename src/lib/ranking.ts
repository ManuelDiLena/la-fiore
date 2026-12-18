export type Ranking = "goals" | "assists" | "own_goals" | "mvps"
export type Criterion = "goals" | "assists" | "ga" | "matches" | "mvps"

type WithStats = {
  fullname: string
  matches: number
  goals: number
  assists: number
  own_goals: number
  mvps: number
}

// Course ranking: only those with a score of at least 1. Ties share the same position (1, 2, 2, 4).
// This includes all those that fall within the position limit.
export function ranking<T extends WithStats>(
  players: T[],
  ranking: Ranking,
  limit = 10,
): { position: number; player: T }[] {
  const sort = players
    .filter((p) => p[ranking] > 0)
    .sort((a, b) => b[ranking] - a[ranking] || a.fullname.localeCompare(b.fullname, "es"))
  return sort
    .map((player) => ({
      player,
      position: sort.findIndex((o) => o[ranking] === player[ranking]) + 1,
    }))
    .filter((row) => row.position <= limit)
}

const value = (p: WithStats, criterion: Criterion) =>
  criterion === "ga" ? p.goals + p.assists : p[criterion]

// Sort order for the full table: by the chosen criterion, then goals + assists, and then fullfullname
export function sortTable<T extends WithStats>(players: T[], criterion: Criterion): T[] {
  return [...players].sort(
    (a, b) =>
      value(b, criterion) - value(a, criterion) ||
      b.goals + b.assists - (a.goals + a.assists) ||
      a.fullname.localeCompare(b.fullname, "es"),
  )
}