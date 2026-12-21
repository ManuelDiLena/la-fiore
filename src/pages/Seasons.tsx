import { ArrowLeft, Plus } from "lucide-react"
import { useState } from "react"
import { Link } from "react-router"
import { SeasonTeamsModal } from "@/components/seasons/SeasonTeamsModal"
import { SeasonModal } from "@/components/seasons/SeasonModal"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useSeasons } from "@/hooks/useSeasons"
import { setCurrentSeason, type SummarySeason } from "@/lib/seasons"

function shortDate(date: string): string {
  return new Date(`${date}T12:00:00`).toLocaleDateString("es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

export function Seasons() {
  const { seasons, loading, error, reload } = useSeasons()
  const [editing, setEditing] = useState<SummarySeason | null | undefined>(undefined)
  const [withTeams, setWithTeams] = useState<SummarySeason | undefined>(undefined)
  const [toActivate, setToActivate] = useState<SummarySeason | undefined>(undefined)
  const [message, setMessage] = useState<string | null>(null)

  const current = seasons.find((s) => s.current) ?? null

  async function activate(season: SummarySeason) {
    setMessage(null)
    const result = await setCurrentSeason(season.id)
    if (result) setMessage(result)
    reload()
  }

  const header = (
    <div className="flex flex-col gap-2">
      <Button variant="ghost" size="sm" asChild className="self-start cursor-pointer">
        <Link to="/administracion">
          <ArrowLeft aria-hidden="true" />
          Administración
        </Link>
      </Button>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">Temporadas</h1>
          <p className="text-muted-foreground">Crea una temporada nueva y elige cuál es la actual</p>
        </div>
        <Button className="cursor-pointer" onClick={() => setEditing(null)}>
          <Plus aria-hidden="true" />
          Nueva temporada
        </Button>
      </div>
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

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      {header}

      <p className="text-sm text-muted-foreground">
        Los partidos de cada temporada se añaden desde el Calendario, que trabaja siempre con la
        temporada actual.
      </p>

      {message && (
        <p role="alert" className="text-sm text-destructive">
          {message}
        </p>
      )}

      {seasons.length === 0 ? (
        <p className="text-muted-foreground">Todavía no hay ninguna temporada.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {seasons.map((s) => (
            <li
              key={s.id}
              className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-semibold">{s.name}</h2>
                {s.current && <Badge>Actual</Badge>}
              </div>
              <p className="text-sm text-muted-foreground">
                {shortDate(s.start_date)}
                {s.end_date && ` – ${shortDate(s.end_date)}`} · {s.teams}{" "}
                {s.teams === 1 ? "equipo" : "equipos"} · {s.matches}{" "}
                {s.matches === 1 ? "partido" : "partidos"} · Victoria {s.victory_points}, empate {s.draw_points}, derrota {s.defeat_points}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button className="cursor-pointer" size="sm" variant="outline" onClick={() => setWithTeams(s)}>
                  Equipos
                </Button>
                <Button className="cursor-pointer" size="sm" variant="outline" onClick={() => setEditing(s)}>
                  Editar
                </Button>
                {!s.current && (
                  <Button className="cursor-pointer" size="sm" onClick={() => setToActivate(s)}>
                    Marcar como actual
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing !== undefined && (
        <SeasonModal
          season={editing}
          copyFrom={current}
          onClose={() => setEditing(undefined)}
          onSave={() => {
            setEditing(undefined)
            reload()
          }}
        />
      )}

      {withTeams && (
        <SeasonTeamsModal
          season={withTeams}
          onClose={() => setWithTeams(undefined)}
          onSave={() => {
            setWithTeams(undefined)
            reload()
          }}
        />
      )}

      <AlertDialog
        open={toActivate !== undefined}
        onOpenChange={(open) => !open && setToActivate(undefined)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Marcar {toActivate?.name} como actual?</AlertDialogTitle>
            <AlertDialogDescription>
              El Calendario, el Dashboard y las páginas pasarán a mostrar esta temporada. La
              anterior queda guardada y se podrá consultar desde el selector de temporada y el
              historial de partidos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (toActivate) void activate(toActivate)
              }}
            >
              Marcar como actual
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}