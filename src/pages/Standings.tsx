import { useState } from "react"
import { StandingsTable } from "@/components/standings/StandingsTable"
import { SeasonSelector } from "@/components/seasons/SeasonSelector"
import { Button } from "@/components/ui/button"
import { useStandings } from "@/hooks/useStandings"
import { useSeasons } from "@/hooks/useSeasons"

export function Standings() {
  const [selection, setSelection] = useState<string | null>(null)
  const { seasons } = useSeasons()
  const { standings, loading, error, reload } = useStandings(selection ?? undefined)

  const header = (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Clasificación</h1>
        <p className="text-muted-foreground">
          {standings ? standings.season.name : "Tabla de la liga"}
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
        <Button variant="outline" onClick={reload}>
          Reintentar
        </Button>
      </div>
    )
  }

  if (!standings) {
    return (
      <div className="flex flex-col gap-4">
        {header}
        <p className="text-muted-foreground">Todavía no hay una temporada actual configurada.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      {header}
      <StandingsTable rows={standings.rows} />
      <p className="text-sm text-muted-foreground">
        PJ: jugados · G: ganados · E: empatados · P: perdidos · GF: goles a favor · GC: goles en
        contra · DG: diferencia de goles. En caso de empate a puntos se decide por enfrentamiento
        directo entre los equipos empatados, después por diferencia de goles y por goles a favor.
      </p>
    </div>
  )
}