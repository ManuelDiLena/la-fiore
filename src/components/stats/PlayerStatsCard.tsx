import { useStats } from "@/hooks/useStats"

function Data({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-lg bg-muted px-3 py-2">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-xl font-bold tabular-nums">{value}</dd>
    </div>
  )
}

export function PlayerStatsCard({ playerId }: { playerId: string }) {
  const { stats, loading, error } = useStats()
  const player = stats?.players.find((p) => p.player_id === playerId)

  return (
    <section aria-label="Estadísticas" className="rounded-xl border border-border bg-card p-4">
      <h2 className="font-semibold">Estadísticas de la temporada</h2>
      {loading ? (
        <p role="status" className="mt-2 text-sm text-muted-foreground">
          Cargando...
        </p>
      ) : error || !player ? (
        <p className="mt-2 text-sm text-muted-foreground">
          {error ?? "No hay estadísticas disponibles."}
        </p>
      ) : player.matches === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">Todavía no ha jugado ningún partido.</p>
      ) : (
        <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-6">
          <Data label="Partidos" value={player.matches} />
          <Data label="Goles" value={player.goals} />
          <Data label="Asistencias" value={player.assists} />
          <Data label="MVP" value={player.mvps} />
          <Data label="Goles por partido" value={(player.goals / player.matches).toFixed(2)} />
          <Data label="Propias puertas" value={player.own_goals} />
        </dl>
      )}
    </section>
  )
}