import { useState } from "react"
import { MatchRow } from "@/components/calendar/MatchRow"
import { Button } from "@/components/ui/button"
import { useLeague } from "@/hooks/useLeague"
import { matchDay, formatDateLongMatch } from "@/lib/format"
import { teamPlay, nextMatch, type Match } from "@/lib/matches"

type View = "upcomingMatches" | "matchPlayed"
type Scope = "fiore" | "league"

export function Calendar() {
  const { league, loading, error, reload } = useLeague()
  const [view, setView] = useState<View>("upcomingMatches")
  const [scope, setScope] = useState<Scope>("fiore")
  const [now] = useState(() => new Date())

  const header = (
    <div>
      <h1 className="text-2xl font-bold md:text-3xl">Calendario</h1>
      <p className="text-muted-foreground">
        {league ? league.season.name : "Partidos próximos y matchPlayed"}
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
  const withinTheScope = league.matches.filter(
    (m) => scope === "league" || !own || teamPlay(m, own.id),
  )
  const upcomingMatches = withinTheScope.filter((m) => m.status !== "jugado")
  const matchPlayed = withinTheScope.filter((m) => m.status === "jugado")
  const matchesDisplayed = view === "upcomingMatches" ? upcomingMatches : matchPlayed
  const next = own ? nextMatch(league.matches, own.id, now) : undefined

  const perRound = new Map<number, Match[]>()
  for (const match of matchesDisplayed) {
    perRound.set(match.round, [...(perRound.get(match.round) ?? []), match])
  }
  const rounds = [...perRound.keys()].sort((a, b) =>
    view === "upcomingMatches" ? a - b : b - a,
  )

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      {header}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2" role="group" aria-label="Tipo de partidos">
          <Button
            size="sm"
            variant={view === "upcomingMatches" ? "default" : "outline"}
            aria-pressed={view === "upcomingMatches"}
            onClick={() => setView("upcomingMatches")}
          >
            Próximos ({upcomingMatches.length})
          </Button>
          <Button
            size="sm"
            variant={view === "matchPlayed" ? "default" : "outline"}
            aria-pressed={view === "matchPlayed"}
            onClick={() => setView("matchPlayed")}
          >
            Disputados ({matchPlayed.length})
          </Button>
        </div>

        <div className="flex gap-2" role="group" aria-label="Qué partidos ver">
          <Button
            size="sm"
            variant={scope === "fiore" ? "secondary" : "outline"}
            aria-pressed={scope === "fiore"}
            onClick={() => setScope("fiore")}
          >
            La Fiore
          </Button>
          <Button
            size="sm"
            variant={scope === "league" ? "secondary" : "outline"}
            aria-pressed={scope === "league"}
            onClick={() => setScope("league")}
          >
            Toda la liga
          </Button>
        </div>
      </div>

      {rounds.length === 0 ? (
        <p className="text-muted-foreground">
          {view === "upcomingMatches"
            ? "No quedan partidos por jugar."
            : "Todavía no se ha jugado ningún partido."}
        </p>
      ) : (
        rounds.map((n) => {
          const matches = perRound.get(n) ?? []
          const first = matches
            .map((p) => p.date)
            .filter((f): f is string => f !== null)
            .sort()[0]

          return (
            <section
              key={n}
              aria-label={`Jornada ${n}`}
              className="rounded-xl border border-border bg-card"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 border-b border-border px-4 py-3">
                <h2 className="font-semibold">Jornada {n}</h2>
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
                  />
                ))}
              </ul>
            </section>
          )
        })
      )}
    </div>
  )
}