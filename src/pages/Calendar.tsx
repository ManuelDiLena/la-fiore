import { Plus } from "lucide-react"
import { useState } from "react"
import { MatchModal } from "@/components/calendar/MatchModal"
import { ResultModal } from "@/components/calendar/ResultModal"
import { MatchRow } from "@/components/calendar/MatchRow"
import { Button } from "@/components/ui/button"
import { useLeague } from "@/hooks/useLeague"
import { matchDay, formatDateLongMatch } from "@/lib/format"
import { teamPlay, nextMatch, type Match } from "@/lib/matches"
import { useAuthStore } from "@/stores/auth-store"

type View = "nextMatches" | "playedMatches"
type Scope = "fiore" | "liga"

export function Calendar() {
  const { league, loading, error, reload } = useLeague()
  const role = useAuthStore((state) => state.member?.role)
  const [view, setView] = useState<View>("nextMatches")
  const [scope, setScope] = useState<Scope>("fiore")
  const [now] = useState(() => new Date())
  const [editing, setEditing] = useState<Match | null | undefined>(undefined)
  const [withResult, setWithResult] = useState<Match | undefined>(undefined)

  const isStaff = role === "admin" || role === "capitan"

  const header = (
    <div>
      <h1 className="text-2xl font-bold md:text-3xl">Calendario</h1>
      <p className="text-muted-foreground">
        {league ? league.season.name : "Partidos próximos y playedMatches"}
      </p>
    </div>
  )

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        {header}
        <p role="status" className="text-muted-foreground">
          Cargando...
        </p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-start gap-4">
        {header}
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
        <Button variant="outline" onClick={() => void reload()}>
          Reintentar
        </Button>
      </div>
    )
  }

  if (!league) {
    return (
      <div className="flex flex-col gap-4">
        {header}
        <p className="text-muted-foreground">
          Todavía no hay una temporada actual configurada.
        </p>
      </div>
    )
  }

  const own = league.teams.find((t) => t.our_own)
  const teams = new Map(league.teams.map((t) => [t.id, t]))
  const fromScope = league.matches.filter(
    (m) => scope === "liga" || !own || teamPlay(m, own.id),
  )
  const nextMatches = fromScope.filter((m) => m.status !== "jugado")
  const playedMatches = fromScope.filter((m) => m.status === "jugado")
  const displayedMatches = view === "nextMatches" ? nextMatches : playedMatches
  const next = own ? nextMatch(league.matches, own.id, now) : undefined
  const pitches = [
    ...new Set(league.matches.map((m) => m.pitch).filter((l): l is string => l !== null)),
  ].sort()

  const perRound = new Map<number, Match[]>()
  for (const match of displayedMatches) {
    perRound.set(match.round, [...(perRound.get(match.round) ?? []), match])
  }
  const sessions = [...perRound.keys()].sort((a, b) =>
    view === "nextMatches" ? a - b : b - a,
  )

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        {header}
        {isStaff && (
          <Button className="cursor-pointer" onClick={() => setEditing(null)}>
            <Plus aria-hidden="true" />
            Añadir partido
          </Button>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2" role="group" aria-label="Tipo de partidos">
          <Button
            className="cursor-pointer"
            size="sm"
            variant={view === "nextMatches" ? "default" : "outline"}
            aria-pressed={view === "nextMatches"}
            onClick={() => setView("nextMatches")}
          >
            Próximos ({nextMatches.length})
          </Button>
          <Button
            className="cursor-pointer"
            size="sm"
            variant={view === "playedMatches" ? "default" : "outline"}
            aria-pressed={view === "playedMatches"}
            onClick={() => setView("playedMatches")}
          >
            Disputados ({playedMatches.length})
          </Button>
        </div>

        <div className="flex gap-2" role="group" aria-label="Qué partidos ver">
          <Button
            className="cursor-pointer"
            size="sm"
            variant={scope === "fiore" ? "secondary" : "outline"}
            aria-pressed={scope === "fiore"}
            onClick={() => setScope("fiore")}
          >
            La Fiore
          </Button>
          <Button
            className="cursor-pointer"
            size="sm"
            variant={scope === "liga" ? "secondary" : "outline"}
            aria-pressed={scope === "liga"}
            onClick={() => setScope("liga")}
          >
            Toda la liga
          </Button>
        </div>
      </div>

      {sessions.length === 0 ? (
        <p className="text-muted-foreground">
          {view === "nextMatches"
            ? "No quedan partidos por jugar."
            : "Todavía no se ha jugado ningún partido."}
        </p>
      ) : (
        sessions.map((nbr) => {
          const matches = perRound.get(nbr) ?? []
          const first = matches
            .map((m) => m.date)
            .filter((f): f is string => f !== null)
            .sort()[0]

          return (
            <section
              key={nbr}
              aria-label={`Jornada ${nbr}`}
              className="rounded-xl border border-border bg-card"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 border-b border-border px-4 py-3">
                <h2 className="font-semibold">Jornada {nbr}</h2>
                {first && (
                  <span className="text-sm text-muted-foreground first-letter:uppercase">
                    {formatDateLongMatch(first)}
                  </span>
                )}
              </div>
              <ul className="divide-y divide-border p-1">
                {matches.map((match) => (
                  <MatchRow
                    key={match.id}
                    match={match}
                    teams={teams}
                    ownId={own?.id}
                    roundDay={first ? matchDay(first) : null}
                    isNext={match.id === next?.id}
                    now={now}
                    onEdit={isStaff ? () => setEditing(match) : undefined}
                    onResult={isStaff ? () => setWithResult(match) : undefined}
                  />
                ))}
              </ul>
            </section>
          )
        })
      )}

      {editing !== undefined && (
        <MatchModal
          match={editing}
          seasonId={league.season.id}
          teams={league.teams}
          pitches={pitches}
          startRound={next?.round ?? 1}
          onClose={() => setEditing(undefined)}
          onSave={() => {
            setEditing(undefined)
            void reload()
          }}
        />
      )}

      {withResult && (
        <ResultModal
          match={withResult}
          teams={teams}
          onClose={() => setWithResult(undefined)}
          onSave={() => {
            setWithResult(undefined)
            void reload()
          }}
        />
      )}
    </div>
  )
}