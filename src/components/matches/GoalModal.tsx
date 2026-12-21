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
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  createGoal,
  deleteGoal,
  updateGoal,
  playerLabel,
  type GoalData,
  type Goal,
  type BasicPlayer,
} from "@/lib/matchDetail"

type GoalType = "goal" | "own_goal" | "rival_goal"

const NONE = "ninguno"

const types: { value: GoalType; name: string }[] = [
  { value: "goal", name: "Gol de La Fiore" },
  { value: "own_goal", name: "Propia puerta de un jugador de La Fiore" },
  { value: "rival_goal", name: "Propia puerta de un rival" },
]

type Props = {
  matchId: string
  goal: Goal | null
  participants: BasicPlayer[]
  onClose: () => void
  onSave: () => void
}

function startType(goal: Goal | null): GoalType {
  if (!goal || !goal.own_goal) return "goal"
  return goal.player_id ? "own_goal" : "rival_goal"
}

function Form({ matchId, goal, participants, onClose, onSave }: Props) {
  const [type, setType] = useState<GoalType>(startType(goal))
  const [player, setPlayer] = useState(goal?.player_id ?? "")
  const [assistant, setAssistant] = useState(goal?.assistant_id ?? NONE)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function execute(action: () => Promise<string | null>) {
    setError(null)
    setLoading(true)
    const message = await action()
    setLoading(false)
    if (message) setError(message)
    else onSave()
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    let data: GoalData
    if (type === "rival_goal") {
      data = { player_id: null, assistant_id: null, own_goal: true }
    } else {
      if (!player) {
        setError(type === "goal" ? "Elige quién marca el gol." : "Elige quién la marca.")
        return
      }
      if (type === "goal" && assistant !== NONE && assistant === player) {
        setError("Quien asiste no puede ser quien marca.")
        return
      }
      data = {
        player_id: player,
        assistant_id: type === "goal" && assistant !== NONE ? assistant : null,
        own_goal: type === "own_goal",
      }
    }
    void execute(() => (goal ? updateGoal(goal.id, data) : createGoal(matchId, data)))
  }

  const noPlayers = type !== "rival_goal" && participants.length === 0

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>{goal ? "Editar gol" : "Añadir gol"}</DialogTitle>
        <DialogDescription>
          Solo aparecen los jugadores que figuran como participantes del partido.
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-2">
        <Label htmlFor="goal-type">Tipo</Label>
        <Select value={type} onValueChange={(v) => setType(v as GoalType)}>
          <SelectTrigger id="goal-type" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {types.map((t) => (
              <SelectItem key={t.value} value={t.value}>
                {t.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {type === "rival_goal" ? (
        <p className="text-sm text-muted-foreground">
          Cuenta como gol a favor de La Fiore, sin goleador.
        </p>
      ) : (
        <>
          {type === "own_goal" && (
            <p className="text-sm text-muted-foreground">
              Cuenta como gol a favor del rival.
            </p>
          )}

          <div className="flex flex-col gap-2">
            <Label htmlFor="goal-player">
              {type === "goal" ? "Quién marca" : "Quién la marca"}
            </Label>
            <Select value={player} onValueChange={setPlayer}>
              <SelectTrigger id="goal-player" className="w-full">
                <SelectValue placeholder="Elige un jugador" />
              </SelectTrigger>
              <SelectContent>
                {participants.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {playerLabel(p)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {type === "goal" && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="goal-assistant">Asistencia (opcional)</Label>
              <Select value={assistant} onValueChange={setAssistant}>
                <SelectTrigger id="goal-assistant" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>Sin asistencia</SelectItem>
                  {participants
                    .filter((p) => p.id !== player)
                    .map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {playerLabel(p)}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </>
      )}

      {noPlayers && (
        <p className="text-sm text-muted-foreground">
          Primero indica quién jugó el partido.
        </p>
      )}

      {goal && (
        <div className="border-t border-border pt-4">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button className="cursor-pointer" type="button" variant="outline" disabled={loading}>
                Eliminar gol
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>¿Eliminar este gol?</AlertDialogTitle>
                <AlertDialogDescription>
                  Dejará de contar en las estadísticas. Esta acción no se puede deshacer.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={() => void execute(() => deleteGoal(goal.id))}>
                  Eliminar
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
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
        <Button className="cursor-pointer" type="submit" disabled={loading || noPlayers}>
          {loading ? "Guardando..." : "Guardar"}
        </Button>
      </DialogFooter>
    </form>
  )
}

export function GoalModal(props: Props) {
  return (
    <Dialog open onOpenChange={(open) => !open && props.onClose()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-md">
        <Form {...props} />
      </DialogContent>
    </Dialog>
  )
}