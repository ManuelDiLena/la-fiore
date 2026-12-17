import { Link } from "react-router"
import { Pencil } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  matchDay,
  formatDateShortMatch,
  formatTimeMatch,
} from "@/lib/format"
import { resultFor, type Team, type Match } from "@/lib/matches"
import { cn } from "@/lib/utils"

const results = {
  G: { text: "Victoria", className: "bg-victory text-black" },
  E: { text: "Empate", className: "bg-draw text-black" },
  D: { text: "Derrota", className: "bg-defeat text-black" },
}

type MatchRowProps = {
  match: Match
  teams: Map<string, Team>
  ownId: string | undefined
  roundDay: string | null
  isNext: boolean
  now: Date
  onEdit?: () => void
  onResult?: () => void
}

export function MatchRow({
  match,
  teams,
  ownId,
  roundDay,
  isNext,
  now,
  onEdit,
  onResult,
}: MatchRowProps) {
  console.log('OWN ID:', ownId);
  const home = teams.get(match.home_id)?.name ?? "Team"
  const away = teams.get(match.away_id)?.name ?? "Team"
  const homeIsOurs = ownId !== undefined && match.home_id === ownId
  const awayIsOurs = ownId !== undefined && match.away_id === ownId
  const isOurs = homeIsOurs || awayIsOurs

  const result = isOurs && ownId ? resultFor(match, ownId) : null
  console.log('RESULT:', result);
  const playedMatch = match.status === "jugado"
  const pendingMatch =
    match.status === "programado" &&
    match.date !== null &&
    new Date(match.date) < now

  // The date is rescheduled only if the game is not played on its scheduled day.
  let when = "Fecha por decidir"
  if (match.date !== null) {
    const time = formatTimeMatch(match.date)
    when =
      matchDay(match.date) === roundDay
        ? time
        : `${formatDateShortMatch(match.date)} · ${time}`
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
        {match.pitch && <span>Campo {match.pitch}</span>}
      </div>

      <div className="grid flex-1 grid-cols-[1fr_auto_1fr] items-center gap-2 text-sm">
        <span className={cn("text-right text-balance", homeIsOurs && "font-bold")}>
          {home}
        </span>
        <span className="min-w-14 rounded-md bg-muted px-2 py-1 text-center font-bold tabular-nums">
          {playedMatch ? `${match.goals_home} - ${match.goals_away}` : "vs"}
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
        {pendingMatch && <Badge variant="outline">Sin resultado</Badge>}
        {match.status === "aplazado" && <Badge variant="outline">Aplazado</Badge>}

        {playedMatch && isOurs && (
          <Button size="sm" variant="ghost" asChild>
            <Link
              to={`/partidos/${match.id}`}
              aria-label={`Ver el detalle de ${home} vs ${away}`}
            >
              Detalle
            </Link>
          </Button>
        )}

        {onResult && (
          <Button
            className="cursor-pointer"
            size="sm"
            variant={playedMatch ? "ghost" : "outline"}
            aria-label={`${playedMatch ? "Corregir" : "Registrar"} el resultado de ${home} vs ${away}`}
            onClick={onResult}
          >
            {playedMatch ? "Corregir" : "Resultado"}
          </Button>
        )}
        {onEdit && (
          <Button
            className="cursor-pointer"
            size="icon"
            variant="ghost"
            aria-label={`Editar el partido ${home} vs ${away}`}
            onClick={onEdit}
          >
            <Pencil aria-hidden="true" />
          </Button>
        )}
      </div>
    </li>
  )
}