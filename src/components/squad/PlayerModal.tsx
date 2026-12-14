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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { playerStatus, type PlayerStatus } from "@/config/states"
import { positions, type Position } from "@/config/positions"
import { createPlayer, updatePlayer, type Player } from "@/lib/players"

type FormProps = {
  player: Player | null
  onClose: () => void
  onSave: () => void
}

function Form({ player, onClose, onSave }: FormProps) {
  const [fullname, setFullname] = useState(player?.fullname ?? "")
  const [nickname, setNickname] = useState(player?.nickname ?? "")
  const [jerseyNumber, setJerseyNumber] = useState(player?.jersey_number?.toString() ?? "")
  const [position, setPosition] = useState<Position>(player?.position ?? "mediocampista")
  const [status, setStatus] = useState<PlayerStatus>(player?.status ?? "disponible")
  const [reason, setReason] = useState(player?.reason_status ?? "")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const cleanFullname = fullname.trim()
    if (!cleanFullname) {
      setError("El nombre es obligatorio.")
      return
    }
    const cleanReason = status === "disponible" ? null : reason.trim() || null
    if (status === "otro" && !cleanReason) {
      setError("Indica el motivo cuando eliges «Otro motivo».")
      return
    }
    const dorsal = jerseyNumber.trim() === "" ? null : Number(jerseyNumber)
    if (dorsal !== null && (!Number.isInteger(dorsal) || dorsal < 1 || dorsal > 99)) {
      setError("El dorsal debe ser un número entre 1 y 99.")
      return
    }
    const data = {
      fullname: cleanFullname,
      nickname: nickname.trim() || null,
      jersey_number: dorsal,
      position,
      status,
      reason_status: cleanReason,
    }
    setLoading(true)
    const message = player
      ? await updatePlayer(player.id, data)
      : await createPlayer(data)
    setLoading(false)
    if (message) setError(message)
    else onSave()
  }

  async function changeActive(id: string, active: boolean) {
    setError(null)
    setLoading(true)
    const message = await updatePlayer(id, { active })
    setLoading(false)
    if (message) setError(message)
    else onSave()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>{player ? "Editar jugador" : "Añadir jugador"}</DialogTitle>
        <DialogDescription>
          {player
            ? "Cambia los datos, el estado o la pertenencia al equipo."
            : "Crea la ficha del jugador. Podrás vincularla a su acceso más adelante."}
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-2">
        <Label htmlFor="player-fullname">Nombre</Label>
        <Input
          id="player-fullname"
          required
          maxLength={80}
          autoComplete="off"
          value={fullname}
          onChange={(e) => setFullname(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-[1fr_6rem] gap-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor="player-nickname">Apodo (opcional)</Label>
          <Input
            id="player-nickname"
            maxLength={30}
            autoComplete="off"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="player-jerseyNumber">Dorsal</Label>
          <Input
            id="player-jerseyNumber"
            type="number"
            inputMode="numeric"
            min={1}
            max={99}
            value={jerseyNumber}
            onChange={(e) => setJerseyNumber(e.target.value)}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="player-position">Posición</Label>
        <Select value={position} onValueChange={(v) => setPosition(v as Position)}>
          <SelectTrigger id="player-position" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {positions.map((p) => (
              <SelectItem key={p.value} value={p.value}>
                {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="player-status">Estado</Label>
        <Select value={status} onValueChange={(v) => setStatus(v as PlayerStatus)}>
          <SelectTrigger id="player-status" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {playerStatus.map((e) => (
              <SelectItem key={e.value} value={e.value}>
                {e.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {status !== "disponible" && (
        <div className="flex flex-col gap-2">
          <Label htmlFor="player-reason">
            Motivo {status === "otro" ? "(obligatorio)" : "(opcional)"}
          </Label>
          <Input
            id="player-reason"
            maxLength={140}
            placeholder="Ej.: vuelve en enero"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            Lo verá todo el equipo. {reason.length}/140
          </p>
        </div>
      )}

      {player && (
        <div className="flex flex-col gap-2 border-t border-border pt-4">
          <p className="text-sm font-medium">Pertenencia al equipo</p>
          {player.active ? (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button type="button" variant="outline" disabled={loading}>
                  Dar de baja del equipo
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>¿Dar de baja a {player.fullname}?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Saldrá de la plantilla en activo y pasará a «Fuera del equipo».
                    Su ficha y su historial se conservan, y podrás reincorporarlo.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => void changeActive(player.id, false)}
                  >
                    Dar de baja
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          ) : (
            <Button
              type="button"
              variant="outline"
              disabled={loading}
              onClick={() => void changeActive(player.id, true)}
            >
              Reincorporar al equipo
            </Button>
          )}
        </div>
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

type PlayerModalProps = FormProps

// It is loaded only when it is open, so the form starts fresh each time
export function PlayerModal(props: PlayerModalProps) {
  return (
    <Dialog open onOpenChange={(open) => !open && props.onClose()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-md">
        <Form {...props} />
      </DialogContent>
    </Dialog>
  )
}