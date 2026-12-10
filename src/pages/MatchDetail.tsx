import { ArrowLeft, Pencil, Plus } from "lucide-react"
import { useState } from "react"
import { Link, useParams } from "react-router"
import { GoalDialog } from "@/components/match/GoalDialog"
import { ParticipantsDialog } from "@/components/match/ParticipantsDialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useMatchDetail } from "@/hooks/useMatchDetail"
import { goalsScored, type Goal } from "@/lib/matchDetail"
import { formatLongDateMatch, formatTimeMatch } from "@/lib/format"
import { useAuthStore } from "@/stores/auth-store"

function ReturnToCalendar() {
  return (
    <Button variant="ghost" size="sm" asChild className="self-start">
      <Link to="/calendario">
        <ArrowLeft aria-hidden="true" />
        Calendario
      </Link>
    </Button>
  )
}

export function MatchDetail() {
  const { id } = useParams()
  const { detail, loading, error, reload } = useMatchDetail(id)
  const role = useAuthStore((state) => state.member?.rol)
  const [editingPlayers, setEditingPlayers] = useState(false)
  const [goalEdition, setGoalEdition] = useState<Goal | null | undefined>(undefined)

  const isStaff = role === "admin" || role === "capitan"

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <ReturnToCalendar />
        <p role="status" className="text-muted-foreground">
          Cargando...
        </p>
      </div>
    )
  }

  if (error || !detail) {
    return (
      <div className="flex flex-col items-start gap-4">
        <ReturnToCalendar />
        <p role={error ? "alert" : undefined} className="text-muted-foreground">
          {error ?? "No existe este partido."}
        </p>
        {error && (
          <Button variant="outline" onClick={reload}>
            Reintentar
          </Button>
        )}
      </div>
    )
  }

  const { match, home, away, players, participants, goals } = detail
  const played = match.status === "jugado"
  const itsOurs = home.is_own || away.is_own
  const ourScore = home.is_own ? match.goals_home : match.goals_away
  const map = new Map(players.map((p) => [p.id, p]))
  const playerName = (playerId: string | null) =>
    (playerId && map.get(playerId)?.fullname) || "Jugador"
  const whoPlayed = participants
    .map((playerId) => map.get(playerId))
    .filter((p) => p !== undefined)
    .sort((a, b) => a.fullname.localeCompare(b.fullname, "es"))

  const header = (
    <div className="flex flex-col gap-1">
      <h1 className="text-2xl font-bold md:text-3xl">
        {home.name}
        <span className="mx-3 tabular-nums">
          {played ? `${match.goals_home} - ${match.goals_away}` : "vs"}
        </span>
        {away.name}
      </h1>
      <p className="text-muted-foreground">
        Jornada {match.match_day}
        {match.date &&
          ` · ${formatLongDateMatch(match.date)}, ${formatTimeMatch(match.date)}`}
        {match.place && ` · Campo ${match.place}`}
      </p>
    </div>
  )

  if (!played || !itsOurs) {
    return (
      <div className="flex flex-col gap-4">
        <ReturnToCalendar />
        {header}
        <p className="text-muted-foreground">
          {!itsOurs
            ? "Solo se registra el detalle de los partidos de La Fiore."
            : "El detalle estará disponible cuando se registre el resultado."}
        </p>
      </div>
    )
  }

  const registered = goalsScored(goals)
  const warning =
    ourScore === null || registered === ourScore
      ? null
      : registered < ourScore
        ? `Faltan ${ourScore - registered} goles por registrar.`
        : "Hay más goles registrados que en el marcador. Revisa el resultado o los goles."

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <ReturnToCalendar />
      {header}
      <section aria-label="Quién jugó" className="rounded-xl border border-border bg-card">
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
          <h2 className="font-semibold">Quién jugó ({whoPlayed.length})</h2>
          {isStaff && (
            <Button size="sm" variant="outline" onClick={() => setEditingPlayers(true)}>
              <Pencil aria-hidden="true" />
              Editar
            </Button>
          )}
        </div>
        {whoPlayed.length === 0 ? (
          <p className="px-4 py-3 text-sm text-muted-foreground">
            Todavía no se ha indicado quién jugó.
          </p>
        ) : (
          <ul className="flex flex-wrap gap-2 p-4">
            {whoPlayed.map((p) => (
              <li key={p.id} className="rounded-full bg-muted px-3 py-1 text-sm">
                {p.dorsal ? `${p.dorsal} · ` : ""}
                {p.fullname}
              </li>
            ))}
          </ul>
        )}
      </section>
      <section aria-label="Goles" className="rounded-xl border border-border bg-card">
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
          <div>
            <h2 className="font-semibold">Goles de La Fiore</h2>
            {ourScore !== null && (
              <p className="text-xs text-muted-foreground">
                Registrados {registered} de {ourScore}
              </p>
            )}
          </div>
          {isStaff && (
            <Button size="sm" onClick={() => setGoalEdition(null)}>
              <Plus aria-hidden="true" />
              Añadir gol
            </Button>
          )}
        </div>
        {warning && (
          <p className="border-b border-border px-4 py-2 text-sm text-empate">{warning}</p>
        )}
        {goals.length === 0 ? (
          <p className="px-4 py-3 text-sm text-muted-foreground">
            Todavía no se ha registrado ningún gol.
          </p>
        ) : (
          <ul className="divide-y divide-border p-1">
            {goals.map((goal) => (
              <li key={goal.id} className="flex items-center justify-between gap-3 px-3 py-3">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                  {!goal.own_goal && (
                    <>
                      <span className="font-medium">{playerName(goal.player_id)}</span>
                      {goal.assistant_id && (
                        <span className="text-muted-foreground">
                          · Asistencia de {playerName(goal.assistant_id)}
                        </span>
                      )}
                    </>
                  )}
                  {goal.own_goal && goal.player_id && (
                    <>
                      <span className="font-medium">
                        Propia puerta de {playerName(goal.player_id)}
                      </span>
                      <Badge variant="outline">Gol del rival</Badge>
                    </>
                  )}
                  {goal.own_goal && !goal.player_id && (
                    <>
                      <span className="font-medium">Propia puerta del rival</span>
                      <Badge variant="outline">Gol de La Fiore</Badge>
                    </>
                  )}
                </div>
                {isStaff && (
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="Editar el goal"
                    onClick={() => setGoalEdition(goal)}
                  >
                    <Pencil aria-hidden="true" />
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
      {editingPlayers && (
        <ParticipantsDialog
          matchId={match.id}
          players={players}
          current={participants}
          onClose={() => setEditingPlayers(false)}
          onSave={() => {
            setEditingPlayers(false)
            reload()
          }}
        />
      )}
      {goalEdition !== undefined && (
        <GoalDialog
          matchId={match.id}
          goal={goalEdition}
          participants={whoPlayed}
          onClose={() => setGoalEdition(undefined)}
          onSave={() => {
            setGoalEdition(undefined)
            reload()
          }}
        />
      )}
    </div>
  )
}