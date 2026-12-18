export type MatchPlayed = {
  home_id: string
  away_id: string
  goals_home: number | null
  goals_away: number | null
}

export type Balance = {
  pj: number
  g: number
  e: number
  d: number
  gf: number
  gc: number
}

// A team’s record in a list of matches. Matches in which the team does not play or for which no score is available are ignored.
export function balance(matches: MatchPlayed[], teamId: string): Balance {
  const total: Balance = { pj: 0, g: 0, e: 0, d: 0, gf: 0, gc: 0 }
  for (const m of matches) {
    if (m.goals_home === null || m.goals_away === null) continue
    const isHome = m.home_id === teamId
    if (!isHome && m.away_id !== teamId) continue
    const own = isHome ? m.goals_home : m.goals_away
    const rivals = isHome ? m.goals_away : m.goals_home
    total.pj++
    total.gf += own
    total.gc += rivals
    if (own > rivals) total.g++
    else if (own === rivals) total.e++
    else total.d++
  }
  return total
}