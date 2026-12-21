import { useState } from "react"
import { SeasonSelector } from "@/components/seasons/SeasonSelector"
import { PlayerRankings } from "@/components/stats/PlayerRankings"
import { StatsTable } from "@/components/stats/StatsTable"
import { Button } from "@/components/ui/button"
import { useSeasons } from "@/hooks/useSeasons"
import { useStats } from "@/hooks/useStats"
import { ranking } from "@/lib/ranking"

export function Stats() {
  const [selection, setSelection] = useState<string | null>(null)
  const { seasons } = useSeasons()
  const { stats, loading, error, reload } = useStats(selection ?? undefined)

  const header = (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Estadísticas</h1>
        <p className="text-muted-foreground">
          {stats ? stats.season.name : "Goleadores, asistentes y más"}
        </p>
      </div>
      <SeasonSelector seasons={seasons} selection={selection} onChange={setSelection} />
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

  if (!stats) {
    return (
      <div className="flex flex-col gap-4">
        {header}
        <p className="text-muted-foreground">Todavía no hay una temporada actual configurada.</p>
      </div>
    )
  }

  const { players } = stats
  const own = ranking(players, "own_goals", 99)

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      {header}

      <div className="grid gap-4 md:grid-cols-2 md:gap-6 xl:grid-cols-3">
        <PlayerRankings
          title="Goleadores"
          ranking="goals"
          rows={ranking(players, "goals")}
          empty="Todavía no se ha registrado ningún gol."
        />
        <PlayerRankings
          title="Asistentes"
          ranking="assists"
          rows={ranking(players, "assists")}
          empty="Todavía no se ha registrado ninguna asistencia."
        />
        <PlayerRankings
          title="MVP"
          ranking="mvps"
          rows={ranking(players, "mvps")}
          empty="Todavía no se ha decidido ningún MVP."
        />
      </div>

      <StatsTable players={players} />

      {own.length > 0 && (
        <section
          aria-label="Propias puertas"
          className="rounded-xl border border-border bg-card px-4 py-3"
        >
          <h2 className="font-semibold">Propias puertas</h2>
          <p className="text-sm text-muted-foreground">
            No cuentan como gol del jugador.{" "}
            {own.map(({ player }) => `${player.fullname} (${player.own_goals})`).join(", ")}
          </p>
        </section>
      )}
    </div>
  )
}