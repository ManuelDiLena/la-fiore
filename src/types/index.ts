export type NextMatch = {
  rival: string
  date: string
  venue: string
  round: number
  isHome: boolean
}

export type MatchResult = {
  id: number
  rival: string
  date: string
  goalsFor: number
  goalsAgainst: number
}

export type Player = {
  id: number
  name: string
  number: number
  position: "Arquero" | "Defensa" | "Mediocampista" | "Delantero"
}

export type TeamRecord = {
  team: string
  won: number
  drawn: number
  lost: number
  goalsFor: number
  goalsAgainst: number
}