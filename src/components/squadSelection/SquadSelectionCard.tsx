import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { responses } from "@/config/responses"
import {
  setAvailability,
  type Availability,
  type SquadSelectionPlayer,
  type Response,
} from "@/lib/squadSelection"
import { formatDateLongMatch, formatTimeMatch } from "@/lib/format"
import type { Match } from "@/lib/matches"
import { cn } from "@/lib/utils"

const playerStates: Record<string, string> = {
  injured: "Lesionado",
  absent: "Ausente",
  other: "No disponible",
}

type Props = {
  match: Match
  title: string
  players: SquadSelectionPlayer[]
  availabilities: Availability[]
  closed: boolean
  myPlayer: SquadSelectionPlayer | undefined
  featured: boolean
  onChange: () => void
}

export function SquadSelectionCard({
  match,
  title,
  players,
  availabilities,
  closed,
  myPlayer,
  featured,
  onChange,
}: Props) {
  const [taken, setTaken] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const perPlayer = new Map(availabilities.map((a) => [a.player_id, a.response]))
  const count = (value: Response) => players.filter((p) => perPlayer.get(p.id) === value).length
  const withoutResponse = players.filter((p) => !perPlayer.has(p.id)).length
  const myResponse = myPlayer ? perPlayer.get(myPlayer.id) : undefined

  async function respond(response: Response) {
    if (!myPlayer) return
    setError(null)
    setTaken(true)
    const message = await setAvailability(match.id, myPlayer.id, response)
    setTaken(false)
    if (message) setError(message)
    onChange()
  }

  return (
    <section
      aria-label={title}
      className={cn(
        "flex flex-col gap-4 rounded-xl border bg-card p-4",
        featured ? "border-primary" : "border-border",
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <h2 className="font-semibold">{title}</h2>
          <p className="text-sm text-muted-foreground">
            Jornada {match.round}
            {match.date &&
              ` · ${formatDateLongMatch(match.date)}, ${formatTimeMatch(match.date)}`}
            {match.pitch && ` · Campo ${match.pitch}`}
          </p>
        </div>
        <div className="flex gap-2">
          {featured && <Badge>Próximo</Badge>}
          <Badge variant="outline">{closed ? "Convocatoria cerrada" : "Convocatoria abierta"}</Badge>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {myPlayer ? (
          <>
            <p className="text-sm font-medium">Tu respuesta</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Tu respuesta">
              {responses.map((r) => (
                <Button
                  key={r.value}
                  size="sm"
                  className="cursor-pointer"
                  variant={myResponse === r.value ? "default" : "outline"}
                  aria-pressed={myResponse === r.value}
                  disabled={taken || closed}
                  onClick={() => void respond(r.value)}
                >
                  {r.button}
                </Button>
              ))}
            </div>
            {closed && (
              <p className="text-sm text-muted-foreground">
                La convocatoria está cerrada. Si necesitas cambiar tu respuesta, habla con el capitán.
              </p>
            )}
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            Tu cuenta no tiene una ficha de player vinculada, así que no puedes marcar tu disponibilidad.
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>

      <p className="text-sm text-muted-foreground">
        {count("si")} van · {count("duda")} con duda · {count("no")} no van · {withoutResponse}{" "}
        sin respuesta
      </p>

      <details className="group">
        <summary className="cursor-pointer text-sm font-medium text-primary">
          Ver quién ha respondido
        </summary>
        <ul className="mt-2 divide-y divide-border rounded-lg border border-border">
          {players.map((player) => {
            const response = responses.find((r) => r.value === perPlayer.get(player.id))
            const aviso = playerStates[player.status]
            return (
              <li
                key={player.id}
                className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm"
              >
                <span className="flex flex-wrap items-center gap-2">
                  {player.jersey_number ? `${player.jersey_number} · ` : ""}
                  {player.fullname}
                  {aviso && (
                    <Badge variant="outline" title={player.reason_status ?? undefined}>
                      {aviso}
                    </Badge>
                  )}
                </span>
                {response ? (
                  <Badge className={response.className}>{response.label}</Badge>
                ) : (
                  <span className="text-muted-foreground">Sin respuesta</span>
                )}
              </li>
            )
          })}
        </ul>
      </details>
    </section>
  )
}