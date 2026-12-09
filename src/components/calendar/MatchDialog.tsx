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
import { madridAISO } from "@/lib/dates"
import { dayOfMatch, formatTimeMatch } from "@/lib/format"
import {
  updateMatch,
  deleteMatch,
  createMatch,
  parseGoals,
  type MatchData,
  type Team,
  type MatchStatus,
  type Match,
} from "@/lib/matches"

const matchStatus: { value: MatchStatus; name: string }[] = [
  { value: "programado", name: "Programado" },
  { value: "jugado", name: "Jugado" },
  { value: "aplazado", name: "Aplazado" },
]

type TeamSelectorProps = {
  id: string
  label: string
  value: string
  teams: Team[]
  onChange: (value: string) => void
}

function TeamSelector({ id, label, value, teams, onChange }: TeamSelectorProps) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue placeholder="Elige un equipo" />
        </SelectTrigger>
        <SelectContent>
          {teams.map((team) => (
            <SelectItem key={team.id} value={team.id}>
              {team.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

type Props = {
  match: Match | null // null = crear uno nuevo
  seassonId: string
  teams: Team[]
  places: string[]
  firstMatchDay: number
  onClose: () => void
  onSave: () => void
}

function Form({
  match,
  seassonId,
  teams,
  places,
  firstMatchDay,
  onClose,
  onSave,
}: Props) {
  const [matchDay, setMatchDay] = useState((match?.match_day ?? firstMatchDay).toString())
  const [home, setHome] = useState(match?.home_id ?? "")
  const [away, setAway] = useState(match?.away_id ?? "")
  const [day, setDay] = useState(match?.date ? dayOfMatch(match.date) : "")
  const [time, setTime] = useState(match?.date ? formatTimeMatch(match.date) : "")
  const [place, setPlace] = useState(match?.place ?? "")
  const [status, setStatus] = useState<MatchStatus>(match?.status ?? "programado")
  const [goalsHome, setGoalsHome] = useState(match?.goals_home?.toString() ?? "")
  const [goalsAway, setGoalsAway] = useState(match?.goals_away?.toString() ?? "")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const numberMatchDay = Number(matchDay)
    if (!Number.isInteger(numberMatchDay) || numberMatchDay < 1 || numberMatchDay > 99) {
      setError("La jornada debe ser un número entre 1 y 99.")
      return
    }
    if (!home || !away) {
      setError("Elige los dos equipos.")
      return
    }
    if (home === away) {
      setError("El local y el visitante deben ser equipos distintos.")
      return
    }
    if ((day !== "") !== (time !== "")) {
      setError("Indica el día y la hora, o deja los dos vacíos.")
      return
    }
    if (status !== "aplazado" && day === "") {
      setError("Indica el día y la hora del partido.")
      return
    }
    let homeScore: number | null = null
    let awayScore: number | null = null
    if (status === "jugado") {
      homeScore = parseGoals(goalsHome)
      awayScore = parseGoals(goalsAway)
      if (homeScore === null || awayScore === null) {
        setError("Escribe el marcador con números del 0 al 99.")
        return
      }
    }
    const data: MatchData = {
      match_day: numberMatchDay,
      date: day !== "" ? madridAISO(day, time) : null,
      place: place.trim() || null,
      home_id: home,
      away_id: away,
      status,
      goals_home: homeScore,
      goals_away: awayScore,
    }
    setLoading(true)
    const message = match
      ? await updateMatch(match.id, data)
      : await createMatch(seassonId, data)
    setLoading(false)
    if (message) setError(message)
    else onSave()
  }

  async function handleDelete(id: string) {
    setError(null)
    setLoading(true)
    const message = await deleteMatch(id)
    setLoading(false)
    if (message) setError(message)
    else onSave()
  }

  const homeName = teams.find((e) => e.id === home)?.name ?? "Local"
  const awayName = teams.find((e) => e.id === away)?.name ?? "Visitante"

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>{match ? "Editar partido" : "Añadir partido"}</DialogTitle>
        <DialogDescription>
          Las horas son de España peninsular. Un partido aplazado puede quedar sin
          fecha hasta que se decida.
        </DialogDescription>
      </DialogHeader>
      <div className="grid grid-cols-[6rem_1fr] gap-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor="match-matchDay">Jornada</Label>
          <Input
            id="match-matchDay"
            type="number"
            inputMode="numeric"
            min={1}
            max={99}
            required
            value={matchDay}
            onChange={(e) => setMatchDay(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="match-status">Estado</Label>
          <Select value={status} onValueChange={(v) => setStatus(v as MatchStatus)}>
            <SelectTrigger id="match-status" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {matchStatus.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <TeamSelector
        id="match-home"
        label="Equipo local"
        value={home}
        teams={teams}
        onChange={setHome}
      />
      <TeamSelector
        id="match-away"
        label="Equipo visitante"
        value={away}
        teams={teams}
        onChange={setAway}
      />
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor="match-day">Día</Label>
          <Input
            id="match-day"
            type="date"
            value={day}
            onChange={(e) => setDay(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="match-time">Hora</Label>
          <Input
            id="match-time"
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="match-place">Campo (opcional)</Label>
        <Input
          id="match-place"
          list="places-match"
          maxLength={100}
          autoComplete="off"
          value={place}
          onChange={(e) => setPlace(e.target.value)}
        />
        <datalist id="places-match">
          {places.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
      </div>
      {status === "jugado" && (
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-2">
            <Label htmlFor="match-goles-home">Goles de {homeName}</Label>
            <Input
              id="match-goles-home"
              type="number"
              inputMode="numeric"
              min={0}
              max={99}
              value={goalsHome}
              onChange={(e) => setGoalsHome(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="match-goles-away">Goles de {awayName}</Label>
            <Input
              id="match-goles-away"
              type="number"
              inputMode="numeric"
              min={0}
              max={99}
              value={goalsAway}
              onChange={(e) => setGoalsAway(e.target.value)}
            />
          </div>
        </div>
      )}
      {match && (
        <div className="border-t border-border pt-4">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button type="button" variant="outline" disabled={loading}>
                Eliminar partido
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Eliminar este partido?</AlertDialogTitle>
                <AlertDialogDescription>
                  Se borrará del calendario junto con su resultado. Esta acción no se
                  puede deshacer.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={() => void handleDelete(match.id)}>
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

export function MatchDialog(props: Props) {
  return (
    <Dialog open onOpenChange={(open) => !open && props.onClose()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-md">
        <Form {...props} />
      </DialogContent>
    </Dialog>
  )
}