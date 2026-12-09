import { Badge } from "@/components/ui/badge"
import {
  dayOfMatch,
  formatShortDateMatch,
  formatTimeMatch,
} from "@/lib/format"
import { resultFor, type Team, type Match } from "@/lib/matches"
import { cn } from "@/lib/utils"

const results = {
  G: { text: "Victoria", className: "bg-win text-black" },
  E: { text: "Empate", className: "bg-draw text-black" },
  D: { text: "Derrota", className: "bg-lose text-black" },
}

type MatchRowProps = {
  match: Match
  teams: Map<string, Team>
  ownId: string | undefined
  dayMatch: string | null
  isNext: boolean
  now: Date
}

export function MatchRow({
  match,
  teams,
  ownId,
  dayMatch,
  isNext,
  now,
}: MatchRowProps) {
  const home = teams.get(match.home_id)?.name ?? "Team"
  const away = teams.get(match.away_id)?.name ?? "Team"
  const homeIsOwn = ownId !== undefined && match.home_id === ownId
  const awayIsOwn = ownId !== undefined && match.away_id === ownId
  const isOwn = homeIsOwn || awayIsOwn

  const result = ownId ? resultFor(match, ownId) : null
  const played = match.status === "jugado"
  const pending =
    match.status === "programado" &&
    match.date !== null &&
    new Date(match.date) < now

  // A date is only repeated if the match is not played on its scheduled date.
  let when = "Fecha por decidir"
  if (match.date !== null) {
    const time = formatTimeMatch(match.date)
    when =
      dayOfMatch(match.date) === dayMatch
        ? time
        : `${formatShortDateMatch(match.date)} · ${time}`
  }

  return (
    <li
      className={cn(
        "flex flex-col gap-2 px-3 py-3 sm:flex-row sm:items-center sm:gap-4",
        isOwn && "rounded-lg bg-primary/15",
      )}
    >
      <div className="flex items-center gap-2 text-xs text-muted-foreground sm:w-36 sm:shrink-0 sm:flex-col sm:items-start sm:gap-0.5">
        <span className="font-medium text-foreground tabular-nums">{when}</span>
        {match.place && <span>Campo {match.place}</span>}
      </div>
      <div className="grid flex-1 grid-cols-[1fr_auto_1fr] items-center gap-2 text-sm">
        <span className={cn("text-right text-balance", homeIsOwn && "font-bold")}>
          {home}
        </span>
        <span className="min-w-14 rounded-md bg-muted px-2 py-1 text-center font-bold tabular-nums">
          {played ? `${match.goals_home} - ${match.goals_away}` : "vs"}
        </span>
        <span className={cn("text-balance", awayIsOwn && "font-bold")}>
          {away}
        </span>
      </div>
      <div className="flex flex-wrap gap-2 sm:w-28 sm:justify-end">
        {isNext && <Badge>Próximo</Badge>}
        {result && (
          <Badge className={results[result].className}>
            {results[result].text}
          </Badge>
        )}
        {pending && <Badge variant="outline">Sin resultado</Badge>}
        {match.status === "aplazado" && <Badge variant="outline">Aplazado</Badge>}
      </div>
    </li>
  )
}