import { useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  playerLabel,
  saveParticipants,
  type BasicPlayer,
} from "@/lib/matchDetail"

type Props = {
  matchId: string
  players: BasicPlayer[]
  current: string[]
  onClose: () => void
  onSave: () => void
}

function Form({ matchId, players, current, onClose, onSave }: Props) {
  const [selection, setSelection] = useState<string[]>(current)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  // Active players, as well as those who have played in the past even if they are no longer on the team today
  const list = players.filter((j) => j.active || current.includes(j.id))

  function alternate(id: string) {
    setSelection((previous) =>
      previous.includes(id) ? previous.filter((x) => x !== id) : [...previous, id],
    )
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const message = await saveParticipants(matchId, current, selection)
    setLoading(false)
    if (message) setError(message)
    else onSave()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>Quién jugó</DialogTitle>
        <DialogDescription>
          Marca a los jugadores que participaron en el partido ({selection.length}{" "}
          seleccionados).
        </DialogDescription>
      </DialogHeader>
      {list.length === 0 ? (
        <p className="text-sm text-muted-foreground">No hay jugadores en la plantilla.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-border rounded-lg border border-border">
          {list.map((player) => (
            <li key={player.id}>
              <label className="flex cursor-pointer items-center gap-3 px-3 py-2.5 text-sm">
                <input
                  type="checkbox"
                  className="size-4 accent-primary"
                  checked={selection.includes(player.id)}
                  onChange={() => alternate(player.id)}
                />
                <span>{playerLabel(player)}</span>
                {!player.active && (
                  <span className="text-xs text-muted-foreground">(fuera del equipo)</span>
                )}
              </label>
            </li>
          ))}
        </ul>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? "Guardando..." : "Guardar"}
        </Button>
      </DialogFooter>
    </form>
  )
}

export function ParticipantsDialog(props: Props) {
  return (
    <Dialog open onOpenChange={(open) => !open && props.onClose()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-md">
        <Form {...props} />
      </DialogContent>
    </Dialog>
  )
}