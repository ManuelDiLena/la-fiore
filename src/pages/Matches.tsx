import { useState } from "react"
import { MatchRow } from "@/components/calendar/MatchRow"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useHistory } from "@/hooks/useHistory"
import { balance, type Balance } from "@/lib/balance"
import { cn } from "@/lib/utils"

const ALL = "todos"

function Data({ label, value, className }: { label: string; value: string | number; className?: string }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-lg bg-muted px-3 py-2">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={cn("text-xl font-bold tabular-nums", className)}>{value}</dd>
    </div>
  )
}

function BalanceSummary({ data }: { data: Balance }) {
  const dif = data.gf - data.gc
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      <Data label="Partidos" value={data.pj} />
      <Data label="Victorias" value={data.g} className="text-victory" />
      <Data label="Empates" value={data.e} className="text-draw" />
      <Data label="Derrotas" value={data.d} className="text-defeat" />
      <Data
        label="Goles"
        value={`${data.gf} - ${data.gc} (${dif > 0 ? `+${dif}` : dif})`}
      />
    </dl>
  )
}

export function Matches() {
  const { history, loading, error, reload } = useHistory()
  const [season, setSeason] = useState(ALL)
  const [rival, setRival] = useState(ALL)
  const [now] = useState(() => new Date())

  const header = (
    <div>
      <h1 className="text-2xl font-bold md:text-3xl">Partidos</h1>
      <p className="text-muted-foreground">Historial de La Fiore en todas las temporadas</p>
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
        <Button className="cursor-pointer" variant="outline" onClick={reload}>
          Reintentar
        </Button>
      </div>
    )
  }

  if (!history || history.matches.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        {header}
        <p className="text-muted-foreground">
          Todavía no se ha jugado ningún partido. Aquí irá quedando el historial de todas las temporadas.
        </p>
      </div>
    )
  }

  const { own, seasons, teams, matches } = history
  const teamsById = new Map(teams.map((t) => [t.id, t]))

  // Opponents we have played against at some point
  const idsRivals = new Set(matches.map((m) => (m.home_id === own.id ? m.away_id : m.home_id)))
  const rivals = teams.filter((t) => idsRivals.has(t.id))

  const filtered = matches.filter(
    (m) =>
      (season === ALL || m.season_id === season) &&
      (rival === ALL || m.home_id === rival || m.away_id === rival),
  )
  const rivalName = teamsById.get(rival)?.name
  const sections = seasons
    .map((s) => ({ season: s, matches: filtered.filter((f) => f.season_id === s.id) }))
    .filter((s) => s.matches.length > 0)

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      {header}

      <div className="flex flex-wrap gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="filtro-season" className="text-sm font-medium">
            Temporada
          </label>
          <Select value={season} onValueChange={setSeason}>
            <SelectTrigger id="filtro-season" className="w-64 max-w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Todas las temporadas</SelectItem>
              {seasons.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="filtro-rival" className="text-sm font-medium">
            Rival
          </label>
          <Select value={rival} onValueChange={setRival}>
            <SelectTrigger id="filtro-rival" className="w-64 max-w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Todos los rivales</SelectItem>
              {rivals.map((r) => (
                <SelectItem key={r.id} value={r.id}>
                  {r.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <section aria-label="Balance" className="flex flex-col gap-2">
        <h2 className="font-semibold">
          {rivalName ? `Enfrentamientos contra ${rivalName}` : "Balance"}
        </h2>
        <BalanceSummary data={balance(filtered, own.id)} />
      </section>

      {sections.length === 0 ? (
        <p className="text-muted-foreground">No hay partidos con esos filtros.</p>
      ) : (
        sections.map(({ season: t, matches: ofTheSeason }) => {
          const summary = balance(ofTheSeason, own.id)
          return (
            <section
              key={t.id}
              aria-label={t.name}
              className="rounded-xl border border-border bg-card"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 border-b border-border px-4 py-3">
                <h2 className="font-semibold">
                  {t.name}
                  {t.current && <span className="ml-2 text-xs text-muted-foreground">(actual)</span>}
                </h2>
                <span className="text-sm text-muted-foreground tabular-nums">
                  {summary.pj} PJ · {summary.g} G · {summary.e} E · {summary.d} P ·{" "}
                  {summary.gf}-{summary.gc}
                </span>
              </div>
              <ul className="divide-y divide-border p-1">
                {ofTheSeason.map((match) => (
                  <MatchRow
                    key={match.id}
                    match={match}
                    teams={teamsById}
                    ownId={own.id}
                    roundDay={null}
                    isNext={false}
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