import type { Position } from "@/config/positions"

export type AvailabilitySummary = {
  state: "sin abrir" | "abierta" | "cerrada"
  going: string[]
  doubt: number
  notGoing: number
  pending: number
  mine: "si" | "no" | "duda" | null
}

export type NextMatch = {
  id: string
  ownName: string
  rival: string
  date: string
  venue: string
  round: number
  isHome: boolean
  availability?: AvailabilitySummary
}

export type MatchResult = {
  id: string
  rival: string
  date: string
  goalsFor: number
  goalsAgainst: number
}

export type Player = {
  id: string
  name: string
  number: number | null
  position: Position
}
