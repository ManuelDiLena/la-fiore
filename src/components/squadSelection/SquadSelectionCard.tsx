import { useState } from "react"
import { Copy, MessageCircle } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { responses } from "@/config/responses"
import {
  changeSquadSelection,
  openSquadSelection,
  removeAvailability,
  setAvailability,
  type Availability,
  type SquadSelectionPlayer,
  type Response,
} from "@/lib/squadSelection"
import { formatDateLongMatch, formatTimeMatch } from "@/lib/format"
import { buildWhatsappMessage, whatsappUrl } from "@/lib/whatsapp"
import type { Match } from "@/lib/matches"
import { cn } from "@/lib/utils"

// Keys = values of the DB enum player_status ("disponible" shows no warning)
const playerStates: Record<string, string> = {
  lesionado: "Lesionado",
  ausente: "Ausente",
  otro: "No disponible",
}

const NO_RESPONSE = "sin"

type Props = {
  match: Match
  title: string
  homeName: string
  awayName: string
  players: SquadSelectionPlayer[]
  availabilities: Availability[]
  closed: boolean
  open: boolean
  myPlayer: SquadSelectionPlayer | undefined
  isStaff: boolean
  featured: boolean
  onChange: () => void
}

export function SquadSelectionCard({
  match,
  title,
  homeName,
  awayName,
  players,
  availabilities,
  closed,
  open,
  myPlayer,
  isStaff,
  featured,
  onChange,
}: Props) {
  const [taken, setTaken] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const perPlayer = new Map(availabilities.map((a) => [a.player_id, a.response]))
  const count = (value: Response) =>
    players.filter((p) => perPlayer.get(p.id) === value).length
  const withoutResponse = players.filter((p) => !perPlayer.has(p.id)).length
  const everyoneHasResponse = players.length > 0 && withoutResponse === 0
  const myResponse = myPlayer ? perPlayer.get(myPlayer.id) : undefined

  // Message for the WhatsApp group: only when the squad selection is closed
  const message = buildWhatsappMessage({
    home: homeName,
    away: awayName,
    round: match.round,
    dateText: match.date ? formatDateLongMatch(match.date) : null,
    timeText: match.date ? formatTimeMatch(match.date) : null,
    pitch: match.pitch,
    going: players
      .filter((p) => perPlayer.get(p.id) === "si")
      .sort(
        (a, b) =>
          (a.jersey_number ?? 1000) - (b.jersey_number ?? 1000) ||
          a.fullname.localeCompare(b.fullname, "es"),
      )
      .map((p) => p.fullname),
  })

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      setError("No se pudo copiar el mensaje. Selecciónalo y cópialo a mano.")
    }
  }

  // Perform an action, display any errors and always reload: the status may have changed
  async function execute(action: () => Promise<string | null>) {
    setError(null)
    setTaken(true)
    const message = await action()
    setTaken(false)
    if (message) setError(message)
    onChange()
  }

  function reply(response: Response) {
    if (!myPlayer) return
    void execute(() => setAvailability(match.id, myPlayer.id, response))
  }

  function replyFor(player: SquadSelectionPlayer, value: string) {
    if (value === NO_RESPONSE) {
      if (perPlayer.has(player.id)) {
        void execute(() => removeAvailability(match.id, player.id))
      }
      return
    }
    void execute(() => setAvailability(match.id, player.id, value as Response))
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
        <div className="flex flex-wrap gap-2">
          {featured && <Badge>Próximo</Badge>}
          <Badge variant="outline">
            {!open
              ? "Convocatoria sin abrir"
              : closed
                ? "Convocatoria cerrada"
                : "Convocatoria abierta"}
          </Badge>
          {everyoneHasResponse && <Badge variant="outline">Todos han respondido</Badge>}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {myPlayer ? (
          <>
            <p className="text-sm font-medium">Tu respuesta</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Tu respuesta">
              {responses.map((r) => (
                <Button
                  className="cursor-pointer"
                  key={r.value}
                  size="sm"
                  variant={myResponse === r.value ? "default" : "outline"}
                  aria-pressed={myResponse === r.value}
                  disabled={taken || (!isStaff && (!open || closed))}
                  onClick={() => reply(r.value)}
                >
                  {r.button}
                </Button>
              ))}
            </div>
            {!isStaff && !open && (
              <p className="text-sm text-muted-foreground">
                La convocatoria todavía no está abierta. El capitán la abrirá próximamente.
              </p>
            )}
            {!isStaff && open && closed && (
              <p className="text-sm text-muted-foreground">
                La convocatoria está cerrada. Si necesitas cambiar tu respuesta, habla con el capitán.
              </p>
            )}
          </>
        ) : (
          !isStaff && (
            <p className="text-sm text-muted-foreground">
              Tu cuenta no tiene una ficha de jugador vinculada, así que no puedes marcar tu disponibilidad.
            </p>
          )
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>

      <p className="text-sm text-muted-foreground">
        {count("si")} van · {count("duda")} con duda · {count("no")} no van · {withoutResponse}{" "}
        sin responder
      </p>

      {open ? (
        <Button
          size="sm"
          className="cursor-pointer"
          variant={closed ? "outline" : "default"}
          disabled={taken}
          onClick={() => void execute(() => changeSquadSelection(match.id, !closed))}
        >
          {closed ? "Reabrir convocatoria" : "Cerrar convocatoria"}
        </Button>
      ) : (
        <>
          <Button
            size="sm"
            className="cursor-pointer"
            disabled={taken}
            onClick={() => void execute(() => openSquadSelection(match.id))}
          >
            Abrir convocatoria
          </Button>
          <span className="text-sm text-muted-foreground">
            Al abrirla se cierra la votación del MVP de los partidos anteriores.
          </span>
        </>
      )}

      {isStaff && open && closed && (
        <div className="flex flex-col gap-2 rounded-lg border border-border p-3">
          <p className="text-sm font-medium">Avisar al grupo de WhatsApp</p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" className="cursor-pointer" asChild>
              <a href={whatsappUrl(message)} target="_blank" rel="noopener noreferrer">
                <MessageCircle aria-hidden="true" />
                Enviar al grupo de WhatsApp
                <span className="sr-only"> (se abre en una pestaña nueva)</span>
              </a>
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="cursor-pointer"
              onClick={() => void copyMessage()}
            >
              <Copy aria-hidden="true" />
              Copiar mensaje
            </Button>
            <span role="status" className="self-center text-sm text-muted-foreground">
              {copied ? "Mensaje copiado" : ""}
            </span>
          </div>
          <details>
            <summary className="cursor-pointer text-sm text-lavanda">Ver el mensaje</summary>
            <pre className="mt-2 font-sans text-sm whitespace-pre-wrap">{message}</pre>
          </details>
        </div>
      )}

      <details className="group">
        <summary className="cursor-pointer text-sm font-medium text-lavanda">
          {isStaff ? "Ver y editar las respuestas" : "Ver quién ha respondido"}
        </summary>
        <ul className="mt-2 divide-y divide-border rounded-lg border border-border">
          {players.map((player) => {
            const value = perPlayer.get(player.id)
            const response = responses.find((r) => r.value === value)
            const warning = playerStates[player.status]
            return (
              <li
                key={player.id}
                className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm"
              >
                <span className="flex flex-wrap items-center gap-2">
                  {player.jersey_number ? `${player.jersey_number} · ` : ""}
                  {player.fullname}
                  {warning && (
                    <Badge variant="outline" title={player.reason_status ?? undefined}>
                      {warning}
                    </Badge>
                  )}
                </span>
                {isStaff ? (
                  <Select
                    value={value ?? NO_RESPONSE}
                    onValueChange={(n) => replyFor(player, n)}
                    disabled={taken}
                  >
                    <SelectTrigger
                      size="sm"
                      className="w-36"
                      aria-label={`Respuesta de ${player.fullname}`}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={NO_RESPONSE}>Sin responder</SelectItem>
                      {responses.map((r) => (
                        <SelectItem key={r.value} value={r.value}>
                          {r.button}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : response ? (
                  <Badge className={response.className}>{response.label}</Badge>
                ) : (
                  <span className="text-muted-foreground">Sin responder</span>
                )}
              </li>
            )
          })}
        </ul>
      </details>
    </section>
  )
}