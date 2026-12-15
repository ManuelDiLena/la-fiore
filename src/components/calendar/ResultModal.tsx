import { useState, type FormEvent } from "react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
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
import { Label } from "@/components/ui/label"
import {
  parseGoals,
  updateMatch,
  type Team,
  type Match,
} from "@/lib/matches"

type Props = {
  match: Match
  teams: Map<string, Team>
  onClose: () => void
  onSave: () => void
}

function Form({ match, teams, onClose, onSave }: Props) {
  const home = teams.get(match.home_id)?.name ?? "Local"
  const away = teams.get(match.away_id)?.name ?? "Visitante"
  const [goalsHome, setGoalsHome] = useState(match.goals_home?.toString() ?? "")
  const [goalsAway, setGoalsAway] = useState(match.goals_away?.toString() ?? "")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function save(action: () => Promise<string | null>) {
    setError(null)
    setLoading(true)
    const message = await action()
    setLoading(false)
    if (message) setError(message)
    else onSave()
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const h = parseGoals(goalsHome)
    const a = parseGoals(goalsAway)
    if (h === null || a === null) {
      setError("Escribe el marcador con números del 0 al 99.")
      return
    }
    void save(() =>
      updateMatch(match.id, {
        status: "jugado",
        goals_home: h,
        goals_away: a,
      }),
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>Resultado</DialogTitle>
        <DialogDescription>
          Jornada {match.round} · {home} VS {away}
        </DialogDescription>
      </DialogHeader>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor="goles-home">{home}</Label>
          <Input
            id="goles-home"
            type="number"
            inputMode="numeric"
            min={0}
            max={99}
            required
            autoFocus
            value={goalsHome}
            onChange={(e) => setGoalsHome(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="goles-away">{away}</Label>
          <Input
            id="goles-away"
            type="number"
            inputMode="numeric"
            min={0}
            max={99}
            required
            value={goalsAway}
            onChange={(e) => setGoalsAway(e.target.value)}
          />
        </div>
      </div>

      {match.status === "jugado" && (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button className="cursor-pointer" type="button" variant="outline" disabled={loading}>
              Quitar resultado
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>¿Quitar el resultado?</AlertDialogTitle>
              <AlertDialogDescription>
                El partido volverá a estar programado y dejará de contar en la clasificación.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                onClick={() =>
                  void save(() =>
                    updateMatch(match.id, {
                      status: "programado",
                      goals_home: null,
                      goals_away: null,
                    }),
                  )
                }
              >
                Quitar resultado
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <DialogFooter>
        <Button className="cursor-pointer" type="button" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button className="cursor-pointer" type="submit" disabled={loading}>
          {loading ? "Guardando..." : "Guardar resultado"}
        </Button>
      </DialogFooter>
    </form>
  )
}

export function ResultModal(props: Props) {
  return (
    <Dialog open onOpenChange={(open) => !open && props.onClose()}>
      <DialogContent className="sm:max-w-sm">
        <Form {...props} />
      </DialogContent>
    </Dialog>
  )
}