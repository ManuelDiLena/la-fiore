import type { MatchResult, NextMatch, Player, TeamRecord } from "@/types"

export const TEAM_NAME = "La Fiore"

export const nextMatch: NextMatch = {
  rival: "Atlético Norte",
  date: "2026-12-05T18:00:00",
  venue: "Polideportivo Municipal · Campo 2",
  round: 9,
  isHome: true,
}

export const results: MatchResult[] = [
  { id: 1, rival: "Racing Olivar", date: "2026-10-10", goalsFor: 4, goalsAgainst: 2 },
  { id: 2, rival: "Atlético Norte", date: "2026-10-17", goalsFor: 2, goalsAgainst: 3 },
  { id: 3, rival: "CD Los Pinos", date: "2026-10-24", goalsFor: 5, goalsAgainst: 1 },
  { id: 4, rival: "Unión La Plaza", date: "2026-10-31", goalsFor: 3, goalsAgainst: 3 },
  { id: 5, rival: "Inter Molino", date: "2026-11-07", goalsFor: 6, goalsAgainst: 2 },
  { id: 6, rival: "Deportivo Almendro", date: "2026-11-14", goalsFor: 1, goalsAgainst: 2 },
  { id: 7, rival: "Sporting Faro", date: "2026-11-21", goalsFor: 4, goalsAgainst: 1 },
  { id: 8, rival: "Racing Olivar", date: "2026-11-28", goalsFor: 3, goalsAgainst: 2 },
]

export const players: Player[] = [
  { id: 1, name: "Jugador Uno", number: 1, position: "Arquero" },
  { id: 2, name: "Jugador Dos", number: 3, position: "Defensa" },
  { id: 3, name: "Jugador Tres", number: 4, position: "Defensa" },
  { id: 4, name: "Jugador Cuatro", number: 8, position: "Mediocampista" },
  { id: 5, name: "Jugador Cinco", number: 10, position: "Mediocampista" },
  { id: 6, name: "Jugador Seis", number: 9, position: "Delantero" },
]

export const standings: TeamRecord[] = [
  { team: "Atlético Norte", won: 6, drawn: 1, lost: 1, goalsFor: 30, goalsAgainst: 15 },
  { team: TEAM_NAME, won: 5, drawn: 1, lost: 2, goalsFor: 28, goalsAgainst: 16 },
  { team: "Deportivo Almendro", won: 5, drawn: 0, lost: 3, goalsFor: 25, goalsAgainst: 19 },
  { team: "Racing Olivar", won: 4, drawn: 1, lost: 3, goalsFor: 22, goalsAgainst: 20 },
  { team: "Unión La Plaza", won: 3, drawn: 2, lost: 3, goalsFor: 20, goalsAgainst: 21 },
  { team: "Sporting Faro", won: 2, drawn: 1, lost: 5, goalsFor: 17, goalsAgainst: 24 },
  { team: "CD Los Pinos", won: 1, drawn: 2, lost: 5, goalsFor: 14, goalsAgainst: 27 },
  { team: "Inter Molino", won: 1, drawn: 2, lost: 5, goalsFor: 12, goalsAgainst: 26 },
]