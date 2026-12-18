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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  createSeason,
  updateSeason,
  type SeasonData,
  type Season,
  type SummarySeason,
} from "@/lib/seasons"

type Props = {
  season: SummarySeason | null
  copyFrom: Season | null
  onClose: () => void
  onSave: () => void
}

function isScore(value: string): boolean {
  const n = Number(value)
  return value.trim() !== "" && Number.isInteger(n) && n >= 0 && n <= 10
}

function Form({ season, copyFrom, onClose, onSave }: Props) {
  const [name, setName] = useState(season?.name ?? "")
  const [start, setStart] = useState(season?.start_date ?? "")
  const [end, setEnd] = useState(season?.end_date ?? "")
  const [victory, setVictory] = useState((season?.victory_points ?? 3).toString())
  const [draw, setDraw] = useState((season?.draw_points ?? 1).toString())
  const [defeat, setDefeat] = useState((season?.defeat_points ?? 0).toString())
  const [copy, setCopy] = useState(copyFrom !== null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    if (name.trim() === "") {
      setError("Escribe el nombre de la temporada.")
      return
    }
    if (start === "") {
      setError("Indica la fecha de inicio.")
      return
    }
    if (end !== "" && end < start) {
      setError("La fecha de fin no puede ser anterior a la de inicio.")
      return
    }
    if (!isScore(victory) || !isScore(draw) || !isScore(defeat)) {
      setError("Los puntos deben ser números enteros entre 0 y 10.")
      return
    }
    if (Number(victory) < Number(draw) || Number(draw) < Number(defeat)) {
      setError("Los puntos deben cumplir: victoria ≥ empate ≥ derrota.")
      return
    }

    const data: SeasonData = {
      name: name.trim(),
      start_date: start,
      end_date: end === "" ? null : end,
      victory_points: Number(victory),
      draw_points: Number(draw),
      defeat_points: Number(defeat),
    }

    setLoading(true)
    const message = season
      ? await updateSeason(season.id, data)
      : await createSeason(data, copy && copyFrom ? copyFrom.id : null)
    setLoading(false)
    if (message) setError(message)
    else onSave()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>{season ? "Editar temporada" : "Nueva temporada"}</DialogTitle>
        <DialogDescription>
          {season
            ? "Si cambias los puntos, la clasificación se recalcula con los nuevos valores."
            : "Se crea sin ser la temporada actual. Después eliges sus equipos y la marcas como actual."}
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-2">
        <Label htmlFor="season-name">Nombre</Label>
        <Input
          id="season-name"
          maxLength={100}
          required
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor="season-start">Inicio</Label>
          <Input
            id="season-start"
            type="date"
            required
            value={start}
            onChange={(e) => setStart(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="season-end">Fin (opcional)</Label>
          <Input
            id="season-end"
            type="date"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor="season-victory">Victoria</Label>
          <Input
            id="season-victory"
            type="number"
            inputMode="numeric"
            min={0}
            max={10}
            value={victory}
            onChange={(e) => setVictory(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="season-draw">Empate</Label>
          <Input
            id="season-draw"
            type="number"
            inputMode="numeric"
            min={0}
            max={10}
            value={draw}
            onChange={(e) => setDraw(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="season-defeat">Derrota</Label>
          <Input
            id="season-defeat"
            type="number"
            inputMode="numeric"
            min={0}
            max={10}
            value={defeat}
            onChange={(e) => setDefeat(e.target.value)}
          />
        </div>
      </div>

      {!season && copyFrom && (
        <label className="flex cursor-pointer items-center gap-3 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-primary"
            checked={copy}
            onChange={(e) => setCopy(e.target.checked)}
          />
          Copiar los equipos de {copyFrom.name}
        </label>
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

export function SeasonModal(props: Props) {
  return (
    <Dialog open onOpenChange={(open) => !open && props.onClose()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-md">
        <Form {...props} />
      </DialogContent>
    </Dialog>
  )
}