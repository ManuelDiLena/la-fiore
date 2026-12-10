import { Link } from "react-router"
import { Pencil } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
  matchDay: string | null
  isNext: boolean
  now: Date
  onEdit?: () => void
  onResult?: () => void
}

export function MatchRow({
  match,
  teams,
  ownId,
  matchDay,
  isNext,
  now,
  onEdit,
  onResult,
}: MatchRowProps) {
  const home = teams.get(match.home_id)?.name ?? "Equipo"
  const away = teams.get(match.away_id)?.name ?? "Equipo"
  const homeIsOurs = ownId !== undefined && match.home_id === ownId
  const awayIsOurs = ownId !== undefined && match.away_id === ownId
  const isOurs = homeIsOurs || awayIsOurs

  const result = ownId ? resultFor(match, ownId) : null
  const played = match.status === "jugado"
  const pending =
    match.status === "programado" &&
    match.date !== null &&
    new Date(match.date) < now

  // A matchday is only repeated if the match is not played on its scheduled date.
  let when = "Fecha por decidir"
  if (match.date !== null) {
    const hour = formatTimeMatch(match.date)
    when =
      dayOfMatch(match.date) === matchDay
        ? hour
        : `${formatShortDateMatch(match.date)} · ${hour}`
  }

  return (
    <li
      className={cn(
        "flex flex-col gap-2 px-3 py-3 sm:flex-row sm:items-center sm:gap-4",
        isOurs && "rounded-lg bg-primary/15",
      )}
    >
      <div className="flex items-center gap-2 text-xs text-muted-foreground sm:w-36 sm:shrink-0 sm:flex-col sm:items-start sm:gap-0.5">
        <span className="font-medium text-foreground tabular-nums">{when}</span>
        {match.place && <span>Campo {match.place}</span>}
      </div>
      <div className="grid flex-1 grid-cols-[1fr_auto_1fr] items-center gap-2 text-sm">
        <span className={cn("text-right text-balance", homeIsOurs && "font-bold")}>
          {home}
        </span>
        <span className="min-w-14 rounded-md bg-muted px-2 py-1 text-center font-bold tabular-nums">
          {played ? `${match.goals_home} - ${match.goals_away}` : "vs"}
        </span>
        <span className={cn("text-balance", awayIsOurs && "font-bold")}>
          {away}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
        {isNext && <Badge>Próximo</Badge>}
        {result && (
          <Badge className={results[result].className}>
            {results[result].text}
          </Badge>
        )}
        {pending && <Badge variant="outline">Sin resultado</Badge>}
        {match.status === "aplazado" && <Badge variant="outline">Aplazado</Badge>}
        {played && isOurs && (
          <Button size="sm" variant="ghost" asChild>
            <Link
              to={`/partidos/${match.id}`}
              aria-label={`Ver el detalle de ${home} contra ${away}`}
            >
              Detalle
            </Link>
          </Button>
        )}
        {onResult && (
          <Button
            size="sm"
            variant={played ? "ghost" : "outline"}
            aria-label={`${played ? "Corregir" : "Registrar"} el resultado de ${home} contra ${away}`}
            onClick={onResult}
          >
            {played ? "Corregir" : "Resultado"}
          </Button>
        )}
        {onEdit && (
          <Button
            size="icon"
            variant="ghost"
            aria-label={`Editar el partido ${home} contra ${away}`}
            onClick={onEdit}
          >
            <Pencil aria-hidden="true" />
          </Button>
        )}
      </div>
    </li>
  )
}