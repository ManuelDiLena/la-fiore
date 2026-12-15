import { useEffect, useState, type FormEvent } from "react"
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
import { playerStates, type PlayerStatus } from "@/config/states"
import { positions, type Position } from "@/config/positions"
import {
  createPlayer,
  updatePlayer,
  type PlayerData,
  type Player,
} from "@/lib/players"
import { getMembers, type AdminMember } from "@/lib/members"
import { useAuthStore } from "@/stores/auth-store"

const NO_ACCESS = "sin-acceso"

type FormProps = {
  player: Player | null
  players: Player[]
  onClose: () => void
  onSave: () => void
}

function Form({ player, players, onClose, onSave }: FormProps) {
  const isAdmin = useAuthStore((state) => state.member?.role === "admin")

  const [fullname, setFullname] = useState(player?.fullname ?? "")
  const [nickname, setNickname] = useState(player?.nickname ?? "")
  const [jerseyNumber, setJerseyNumber] = useState(player?.jersey_number?.toString() ?? "")
  const [position, setPosition] = useState<Position>(player?.position ?? "mediocampista")
  const [status, setStatus] = useState<PlayerStatus>(player?.status ?? "disponible")
  const [reason, setReason] = useState(player?.reason_status ?? "")
  const [memberId, setMemberId] = useState(player?.member_id ?? NO_ACCESS)
  const [members, setMembers] = useState<AdminMember[] | null>(null)
  const [accessError, setAccessError] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  // Only the admin can view access logs
  useEffect(() => {
    if (!isAdmin) return
    let canceled = false
    void getMembers().then(({ data, error }) => {
      if (canceled) return
      if (error) setAccessError(true)
      else setMembers(data)
    })
    return () => {
      canceled = true
    }
  }, [isAdmin])

  const inUse = new Set(
    players
      .filter((p) => p.id !== player?.id && p.member_id !== null)
      .map((p) => p.member_id),
  )
  const freeAccess = (members ?? []).filter((m) => !inUse.has(m.id))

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
    const datos: PlayerData = {
      fullname: cleanFullname,
      nickname: nickname.trim() || null,
      jersey_number: dorsal,
      position,
      status,
      reason_status: cleanReason,
    }
    // the captain does not submit this field: the database only allows it to be submitted by the admin
    if (isAdmin) datos.member_id = memberId === NO_ACCESS ? null : memberId
    setLoading(true)
    const message = player
      ? await updatePlayer(player.id, datos)
      : await createPlayer(datos)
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
            : "Crea la ficha del jugador."}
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
            {playerStates.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.name}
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

      {isAdmin && (
        <div className="flex flex-col gap-2">
          <Label htmlFor="player-acceso">Acceso vinculado</Label>
          <Select
            value={memberId}
            onValueChange={setMemberId}
            disabled={members === null}
          >
            <SelectTrigger id="player-acceso" className="w-full">
              <SelectValue placeholder="Cargando..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NO_ACCESS}>Sin vincular</SelectItem>
              {freeAccess.map((m) => (
                <SelectItem key={m.id} value={m.id}>
                  {m.email}
                  {!m.active && " (desactivado)"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {accessError ? (
            <p role="alert" className="text-xs text-destructive">
              No se pudieron cargar los accesos. Cierra y vuelve a abrir.
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Une la ficha con el correo con el que el jugador entra a la app.
              Así podrá editar su apodo y, más adelante, confirmar su asistencia.
            </p>
          )}
        </div>
      )}

      {player && (
        <div className="flex flex-col gap-2 border-t border-border pt-4">
          <p className="text-sm font-medium">Pertenencia al equipo</p>
          {player.active ? (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button className="cursor-pointer" type="button" variant="outline" disabled={loading}>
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
              className="cursor-pointer"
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
        <Button className="cursor-pointer" type="button" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button className="cursor-pointer" type="submit" disabled={loading}>
          {loading ? "Guardando..." : "Guardar"}
        </Button>
      </DialogFooter>
    </form>
  )
}

export function PlayerModal(props: FormProps) {
  return (
    <Dialog open onOpenChange={(open) => !open && props.onClose()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-md">
        <Form {...props} />
      </DialogContent>
    </Dialog>
  )
}