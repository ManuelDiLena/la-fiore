import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { answers } from "@/config/answers"
import {
  setAvailability,
  type Availability,
  type PlayerCallUp,
  type Answer,
} from "@/lib/callUps"
import { formatLongDateMatch, formatTimeMatch } from "@/lib/format"
import type { Match } from "@/lib/matches"
import { cn } from "@/lib/utils"

const playerStatus: Record<string, string> = {
  injured: "Lesionado",
  absent: "Ausente",
  other: "No disponible",
}

type Props = {
  match: Match
  title: string
  players: PlayerCallUp[]
  availability: Availability[]
  closed: boolean
  myPlayer: PlayerCallUp | undefined
  featured: boolean
  onChange: () => void
}

export function CallUpCard({
  match,
  title,
  players,
  availability,
  closed,
  myPlayer,
  featured,
  onChange,
}: Props) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const perPlayer = new Map(availability.map((a) => [a.player_id, a.response]))
  const count = (value: Answer) =>
    players.filter((p) => perPlayer.get(p.id) === value).length
  const withoutReplying = players.filter((p) => !perPlayer.has(p.id)).length
  const myReply = myPlayer ? perPlayer.get(myPlayer.id) : undefined

  async function reply(response: Answer) {
    if (!myPlayer) return
    setError(null)
    setBusy(true)
    const message = await setAvailability(match.id, myPlayer.id, response)
    setBusy(false)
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
            Jornada {match.match_day}
            {match.date &&
              ` · ${formatLongDateMatch(match.date)}, ${formatTimeMatch(match.date)}`}
            {match.place && ` · Campo ${match.place}`}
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
              {answers.map((r) => (
                <Button
                  key={r.value}
                  size="sm"
                  variant={myReply === r.value ? "default" : "outline"}
                  aria-pressed={myReply === r.value}
                  disabled={busy || closed}
                  onClick={() => void reply(r.value)}
                >
                  {r.button}
                </Button>
              ))}
            </div>
            {closed && (
              <p className="text-sm text-muted-foreground">
                La convocatoria está cerrada. Si necesitas cambiar tu respuesta, habla con el
                capitán.
              </p>
            )}
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            Tu cuenta no tiene una ficha de jugador vinculada, así que no puedes marcar tu
            disponibilidad.
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>
      <p className="text-sm text-muted-foreground">
        {count("si")} van · {count("duda")} con duda · {count("no")} no van · {withoutReplying}{" "}
        sin respuesta
      </p>

      <details className="group">
        <summary className="cursor-pointer text-sm font-medium text-primary">
          Ver quién ha respondido
        </summary>
        <ul className="mt-2 divide-y divide-border rounded-lg border border-border">
          {players.map((player) => {
            const response = answers.find((r) => r.value === perPlayer.get(player.id))
            const warning = playerStatus[player.status]
            return (
              <li
                key={player.id}
                className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm"
              >
                <span className="flex flex-wrap items-center gap-2">
                  {player.dorsal ? `${player.dorsal} · ` : ""}
                  {player.fullname}
                  {warning && (
                    <Badge variant="outline" title={player.reason_status ?? undefined}>
                      {warning}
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