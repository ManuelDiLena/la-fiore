export type TableRow = {
  team_id: string
  name: string
  our_own: boolean
  pj: number
  g: number
  e: number
  d: number
  gf: number
  gc: number
  dg: number
  pts: number
}

export type MatchResult = {
  home_id: string
  away_id: string
  goals_home: number
  goals_away: number
}

export type PointsPerResult = { victory: number; draw: number; defeat: number }

export type Tiebreaker = "directo" | "dg" | "gf" | "igualdad"

export type SortRow = TableRow & {
  position: number
  tiebreaker: Tiebreaker | null
}

// Ranking: points; in the event of a tie, head-to-head record between the tied teams
// (mini-league, repeated for any teams still tied), then goal difference
// and goals scored throughout the season. If they are still tied, they are ranked by name
// and are labeled as “equality.”
export function sortStandings(
  rows: TableRow[],
  matches: MatchResult[],
  points: PointsPerResult,
): SortRow[] {
  const byId = new Map(rows.map((r) => [r.team_id, r]))
  const reasons = new Map<string, Tiebreaker>()

  function directPoints(ids: string[]): Map<string, number> {
    const atHome = new Set(ids)
    const total = new Map(ids.map((id) => [id, 0]))
    for (const m of matches) {
      if (!atHome.has(m.home_id) || !atHome.has(m.away_id)) continue
      const home = m.goals_home > m.goals_away ? points.victory
        : m.goals_home === m.goals_away ? points.draw : points.defeat
      const away = m.goals_away > m.goals_home ? points.victory
        : m.goals_home === m.goals_away ? points.draw : points.defeat
      total.set(m.home_id, (total.get(m.home_id) ?? 0) + home)
      total.set(m.away_id, (total.get(m.away_id) ?? 0) + away)
    }
    return total
  }

  function group(ids: string[], value: (id: string) => string): string[][] {
    const groups = new Map<string, string[]>()
    for (const id of ids) {
      const key = value(id)
      groups.set(key, [...(groups.get(key) ?? []), id])
    }
    return [...groups.values()]
  }

  function perGoals(ids: string[]): string[] {
    const data = (id: string) => byId.get(id)
    const sort = [...ids].sort((a, b) => {
      const fa = data(a)
      const fb = data(b)
      return (
        (fb?.dg ?? 0) - (fa?.dg ?? 0) ||
        (fb?.gf ?? 0) - (fa?.gf ?? 0) ||
        (fa?.name ?? "").localeCompare(fb?.name ?? "", "es")
      )
    })
    for (const id of ids) {
      const r = data(id)
      const sameDg = ids.filter((o) => data(o)?.dg === r?.dg)
      if (sameDg.length === 1) reasons.set(id, "dg")
      else if (sameDg.filter((o) => data(o)?.gf === r?.gf).length === 1) reasons.set(id, "gf")
      else reasons.set(id, "igualdad")
    }
    return sort
  }

  function solve(ids: string[]): string[] {
    if (ids.length === 1) return ids
    const direct = directPoints(ids)
    const groups = group(ids, (id) => String(direct.get(id) ?? 0)).sort(
      (a, b) => (direct.get(b[0]) ?? 0) - (direct.get(a[0]) ?? 0),
    )
    if (groups.length === 1) return perGoals(ids)
    for (const id of ids) reasons.set(id, "directo")
    return groups.flatMap((g) => solve(g))
  }

  const perPoints = group(
    rows.map((r) => r.team_id),
    (id) => String(byId.get(id)?.pts ?? 0),
  ).sort((a, b) => (byId.get(b[0])?.pts ?? 0) - (byId.get(a[0])?.pts ?? 0))

  const order = perPoints.flatMap((group) => solve(group))

  return order.map((id, index) => ({
    ...(byId.get(id) as TableRow),
    position: index + 1,
    tiebreaker: reasons.get(id) ?? null,
  }))
}