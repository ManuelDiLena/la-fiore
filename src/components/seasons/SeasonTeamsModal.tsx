import { useEffect, useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
  createTeam,
  getTeams,
  saveSeasonTeams,
  seasonTeams,
  type BasicTeam,
  type SummarySeason,
} from "@/lib/seasons"

type Props = {
  season: SummarySeason
  onClose: () => void
  onSave: () => void
}

function Form({ season, onClose, onSave }: Props) {
  const [teams, setTeams] = useState<BasicTeam[]>([])
  const [current, setCurrent] = useState<string[]>([])
  const [selection, setSelection] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [newTeam, setNewTeam] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let current = true
    void Promise.all([getTeams(), seasonTeams(season.id)]).then(
      ([all, fromSeason]) => {
        if (!current) return
        if (all.error || fromSeason.error) {
          setError(all.error ?? fromSeason.error)
        } else {
          setTeams(all.teams)
          setCurrent(fromSeason.ids)
          setSelection(fromSeason.ids)
        }
        setLoading(false)
      },
    )
    return () => {
      current = false
    }
  }, [season.id])

  function alternate(id: string) {
    setSelection((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )
  }

  async function addTeam() {
    if (newTeam.trim() === "") return
    setError(null)
    setSaving(true)
    const { team, error: message } = await createTeam(newTeam.trim())
    setSaving(false)
    if (message || !team) {
      setError(message)
      return
    }
    setTeams((previous) =>
      [...previous, team].sort((a, b) => a.name.localeCompare(b.name, "es")),
    )
    setSelection((prev) => [...prev, team.id])
    setNewTeam("")
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSaving(true)
    const message = await saveSeasonTeams(season.id, current, selection)
    setSaving(false)
    if (message) setError(message)
    else onSave()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>Equipos de {season.name}</DialogTitle>
        <DialogDescription>
          Marca los equipos que participan ({selection.length} seleccionados). Un equipo con partidos en la temporada no se puede quitar.
        </DialogDescription>
      </DialogHeader>

      {loading ? (
        <p role="status" className="text-sm text-muted-foreground">
          Cargando...
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-border rounded-lg border border-border">
          {teams.map((team) => (
            <li key={team.id}>
              <label className="flex cursor-pointer items-center gap-3 px-3 py-2.5 text-sm">
                <input
                  type="checkbox"
                  className="size-4 accent-primary"
                  checked={selection.includes(team.id)}
                  disabled={team.our_own}
                  onChange={() => alternate(team.id)}
                />
                <span>{team.name}</span>
                {team.our_own && (
                  <span className="text-xs text-muted-foreground">(tu equipo)</span>
                )}
              </label>
            </li>
          ))}
        </ul>
      )}

      <div className="flex gap-2">
        <Input
          aria-label="Nombre del nuevo equipo"
          placeholder="Nuevo equipo"
          maxLength={60}
          value={newTeam}
          onChange={(e) => setNewTeam(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              void addTeam()
            }
          }}
        />
        <Button
          className="cursor-pointer"
          type="button"
          variant="outline"
          disabled={saving || newTeam.trim() === ""}
          onClick={() => void addTeam()}
        >
          Añadir
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        Un equipo nuevo se crea al pulsar Añadir y queda marcado en esta temporada.
      </p>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <DialogFooter>
        <Button className="cursor-pointer" type="button" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button className="cursor-pointer" type="submit" disabled={saving || loading}>
          {saving ? "Guardando..." : "Guardar"}
        </Button>
      </DialogFooter>
    </form>
  )
}

export function SeasonTeamsModal(props: Props) {
  return (
    <Dialog open onOpenChange={(open) => !open && props.onClose()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-md">
        <Form {...props} />
      </DialogContent>
    </Dialog>
  )
}