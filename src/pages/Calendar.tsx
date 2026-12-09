import { Plus } from "lucide-react"
import { useState } from "react"
import { MatchDialog } from "@/components/calendar/MatchDialog"
import { ResultDialog } from "@/components/calendar/ResultDialog"
import { MatchRow } from "@/components/calendar/MatchRow"
import { Button } from "@/components/ui/button"
import { useLeague } from "@/hooks/useLeague"
import { dayOfMatch, formatLongDateMatch } from "@/lib/format"
import { teamPlaying, nextMatch, type Match } from "@/lib/matches"
import { useAuthStore } from "@/stores/auth-store"

type View = "upcoming" | "played"
type Scope = "fiore" | "league"

export function Calendar() {
  const { league, loading, error, reload } = useLeague()
  const role = useAuthStore((state) => state.member?.rol)
  const [view, setView] = useState<View>("upcoming")
  const [scope, setScope] = useState<Scope>("fiore")
  const [now] = useState(() => new Date())
  const [edition, setEdition] = useState<Match | null | undefined>(undefined)
  const [withResult, setWithResult] = useState<Match | undefined>(undefined)

  const isStaff = role === "admin" || role === "capitan"

  const header = (
    <div>
      <h1 className="text-2xl font-bold md:text-3xl">Calendario</h1>
      <p className="text-muted-foreground">
        {league ? league.season.name : "Partidos próximos y played"}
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

  const own = league.teams.find((e) => e.is_own)
  const teams = new Map(league.teams.map((e) => [e.id, e]))
  const fromScope = league.matches.filter((m) => scope === "league" || !own || teamPlaying(m, own.id))
  const upcoming = fromScope.filter((m) => m.status !== "jugado")
  const played = fromScope.filter((m) => m.status === "jugado")
  const shown = view === "upcoming" ? upcoming : played
  const next = own ? nextMatch(league.matches, own.id, now) : undefined
  const places = [
    ...new Set(league.matches.map((m) => m.place).filter((l): l is string => l !== null)),
  ].sort()

  const byMatchDay = new Map<number, Match[]>()
  for (const match of shown) {
    byMatchDay.set(match.match_day, [...(byMatchDay.get(match.match_day) ?? []), match])
  }
  const sessions = [...byMatchDay.keys()].sort((a, b) =>
    view === "upcoming" ? a - b : b - a,
  )

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        {header}
        {isStaff && (
          <Button onClick={() => setEdition(null)}>
            <Plus aria-hidden="true" />
            Añadir partido
          </Button>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2" role="group" aria-label="Tipo de partidos">
          <Button
            size="sm"
            variant={view === "upcoming" ? "default" : "outline"}
            aria-pressed={view === "upcoming"}
            onClick={() => setView("upcoming")}
          >
            Próximos ({upcoming.length})
          </Button>
          <Button
            size="sm"
            variant={view === "played" ? "default" : "outline"}
            aria-pressed={view === "played"}
            onClick={() => setView("played")}
          >
            Disputados ({played.length})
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
      {sessions.length === 0 ? (
        <p className="text-muted-foreground">
          {view === "upcoming"
            ? "No quedan partidos por jugar."
            : "Todavía no se ha jugado ningún partido."}
        </p>
      ) : (
        sessions.map((nbr) => {
          const matches = byMatchDay.get(nbr) ?? []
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
                    {formatLongDateMatch(first)}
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
                    matchDay={first ? dayOfMatch(first) : null}
                    isNext={match.id === next?.id}
                    now={now}
                    onEdit={isStaff ? () => setEdition(match) : undefined}
                    onResult={isStaff ? () => setWithResult(match) : undefined}
                  />
                ))}
              </ul>
            </section>
          )
        })
      )}
      {edition !== undefined && (
        <MatchDialog
          match={edition}
          seassonId={league.season.id}
          teams={league.teams}
          places={places}
          firstMatchDay={next?.match_day ?? 1}
          onClose={() => setEdition(undefined)}
          onSave={() => {
            setEdition(undefined)
            void reload()
          }}
        />
      )}
      {withResult && (
        <ResultDialog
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