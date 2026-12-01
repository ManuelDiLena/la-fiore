import type { MatchResult, NextMatch, Player, TeamRecord } from "@/types"

export const TEAM_NAME = "La Fiore"

export const nextMatch: NextMatch = {
  rival: "Edelgays",
  date: "2026-12-01T22:00:00",
  venue: "Club Deportivo El Rumbo",
  round: 9,
  isHome: true,
}

// Ordenados del más antiguo al más reciente
export const results: MatchResult[] = [
  { id: 1, rival: "Valhalla", date: "2026-10-06", goalsFor: 3, goalsAgainst: 1 },
  { id: 2, rival: "Llave Maestra", date: "2026-10-13", goalsFor: 6, goalsAgainst: 3 },
  { id: 3, rival: "La Vuole Negra", date: "2026-10-20", goalsFor: 3, goalsAgainst: 5 },
  { id: 4, rival: "Mestralleta", date: "2026-10-27", goalsFor: 0, goalsAgainst: 1 },
  { id: 5, rival: "Piedrabuena", date: "2026-11-03", goalsFor: 3, goalsAgainst: 4 },
  { id: 6, rival: "Pescaojarco", date: "2026-11-10", goalsFor: 1, goalsAgainst: 4 },
  { id: 7, rival: "Rayo Valenciano", date: "2026-11-17", goalsFor: 3, goalsAgainst: 4 },
  { id: 8, rival: "Mattiolis", date: "2026-11-24", goalsFor: 0, goalsAgainst: 1 },
]

export const players: Player[] = [
  { id: 1, name: "Dario Portero", number: 1, position: "Arquero" },
  { id: 2, name: "Manu Di Lena", number: 3, position: "Defensa" },
  { id: 3, name: "Rodrigo Sanchis", number: 14, position: "Defensa" },
  { id: 4, name: "Facundo Villarroel", number: 4, position: "Defensa" },
  { id: 5, name: "Juan Ignacio Alberghetti", number: 5, position: "Mediocampista" },
  { id: 6, name: "Emanuel Salinas", number: 10, position: "Mediocampista" },
  { id: 7, name: "Fabricio Flores", number: 17, position: "Mediocampista" },
  { id: 8, name: "Fernando Maldonado", number: 69, position: "Mediocampista" },
  { id: 9, name: "Juan Manuel Gilardi", number: 8, position: "Delantero" },
  { id: 10, name: "Santiago Maggi", number: 11, position: "Delantero" },
  { id: 11, name: "Nicolas Jorajuria", number: 7, position: "Delantero" },
]

export const standings: TeamRecord[] = [
  { team: "Pescaojarco", won: 7, drawn: 0, lost: 1, goalsFor: 48, goalsAgainst: 14 },
  { team: "Mattiolis", won: 6, drawn: 1, lost: 1, goalsFor: 27, goalsAgainst: 14 },
  { team: "Piedrabuena", won: 6, drawn: 0, lost: 2, goalsFor: 24, goalsAgainst: 22 },
  { team: "La Vuole Negra", won: 5, drawn: 0, lost: 3, goalsFor: 31, goalsAgainst: 18 },
  { team: "Mestralleta", won: 4, drawn: 0, lost: 4, goalsFor: 18, goalsAgainst: 24 },
  { team: "Rayo Valenciano", won: 3, drawn: 0, lost: 5, goalsFor: 23, goalsAgainst: 29 },
  { team: "Valhalla", won: 3, drawn: 0, lost: 5, goalsFor: 21, goalsAgainst: 28 },
  { team: TEAM_NAME, won: 2, drawn: 0, lost: 6, goalsFor: 19, goalsAgainst: 23 },
  { team: "Edelgays", won: 2, drawn: 0, lost: 6, goalsFor: 23, goalsAgainst: 45 },
  { team: "Llave Maestra", won: 1, drawn: 1, lost: 6, goalsFor: 14, goalsAgainst: 31 },
]